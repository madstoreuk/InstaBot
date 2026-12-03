import { createHmac, timingSafeEqual } from "node:crypto";
import { after, NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import {
  cancelRestockSubscription,
  processRestockJobs,
  subscribeCustomerToRestock,
} from "@/lib/instagram/restock";
import { encryptMarketingToken, hashMarketingToken } from "@/lib/instagram/token-crypto";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type InstagramMessagingEvent = {
  sender?: { id?: string };
  timestamp?: number;
  message?: {
    mid?: string;
    text?: string;
    is_echo?: boolean;
    quick_reply?: { payload?: string };
  };
  postback?: { payload?: string };
  optin?: {
    type?: string;
    notification_messages_token?: string;
    title?: string;
    token_expiry_timestamp?: number | string;
    notification_messages_status?: string;
    user_token_status?: string;
  };
};

function validSignature(rawBody: string, signature: string | null) {
  const secret = process.env.META_APP_SECRET;
  if (!secret || !signature?.startsWith("sha256=")) return false;
  const expected = createHmac("sha256", secret).update(rawBody).digest();
  const received = Buffer.from(signature.slice(7), "hex");
  return received.length === expected.length && timingSafeEqual(received, expected);
}

function timestampToIso(value: number | string | undefined) {
  if (value === undefined) return null;
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return null;
  return new Date(numeric * 1000).toISOString();
}

async function storeOptIn(event: InstagramMessagingEvent) {
  const instagramUserId = event.sender?.id;
  const token = event.optin?.notification_messages_token;
  if (!instagramUserId || !token || event.optin?.type !== "notification_messages") return;

  const encrypted = encryptMarketingToken(token);
  const tokenHash = hashMarketingToken(token);
  const { error } = await supabaseAdmin
    .from("instagram_marketing_tokens")
    .upsert(
      {
        instagram_user_id: instagramUserId,
        token_hash: tokenHash,
        ...encrypted,
        title: event.optin?.title ?? "Повідомлення про наявність товарів",
        token_expires_at: timestampToIso(event.optin?.token_expiry_timestamp),
        status: "active",
        updated_at: new Date().toISOString(),
      },
      { onConflict: "token_hash" },
    );

  if (error) throw error;
}

async function updateLastCustomerInteraction(instagramUserId: string, timestamp?: number) {
  const lastMessageAt = new Date(timestamp ?? Date.now()).toISOString();
  const { data: existing, error: lookupError } = await supabaseAdmin
    .from("customer_conversations")
    .select("id")
    .eq("platform", "instagram")
    .eq("platform_user_id", instagramUserId)
    .maybeSingle();

  if (lookupError) throw lookupError;

  if (existing) {
    const { error } = await supabaseAdmin
      .from("customer_conversations")
      .update({ last_message_at: lastMessageAt, updated_at: new Date().toISOString() })
      .eq("id", existing.id);
    if (error) throw error;
  } else {
    const { error } = await supabaseAdmin
      .from("customer_conversations")
      .insert({
        platform: "instagram",
        platform_user_id: instagramUserId,
        last_message_at: lastMessageAt,
      });
    if (error) throw error;
  }
}

async function handleCustomerEvent(event: InstagramMessagingEvent) {
  const instagramUserId = event.sender?.id;
  if (
    !instagramUserId ||
    event.message?.is_echo ||
    (!event.message && !event.postback)
  ) return false;

  const payload = event.postback?.payload ?? event.message?.quick_reply?.payload;
  await updateLastCustomerInteraction(instagramUserId, event.timestamp);

  if (payload?.startsWith("RESTOCK_SUBSCRIBE:")) {
    const productId = payload.slice("RESTOCK_SUBSCRIBE:".length);
    await subscribeCustomerToRestock({ productId, instagramUserId });
  } else if (payload?.startsWith("RESTOCK_CANCEL:")) {
    const productId = payload.slice("RESTOCK_CANCEL:".length);
    await cancelRestockSubscription({ productId, instagramUserId });
  }

  const { data: subscriptions, error } = await supabaseAdmin
    .from("restock_subscriptions")
    .select("id")
    .eq("instagram_user_id", instagramUserId)
    .eq("status", "active");
  if (error) throw error;

  if (subscriptions?.length) {
    const { error: requeueError } = await supabaseAdmin
      .from("restock_notification_jobs")
      .update({ status: "pending", last_error: null, scheduled_at: new Date().toISOString() })
      .in("subscription_id", subscriptions.map((item) => item.id))
      .eq("status", "blocked");
    if (requeueError) throw requeueError;
  }

  return true;
}

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const mode = url.searchParams.get("hub.mode");
  const token = url.searchParams.get("hub.verify_token");
  const challenge = url.searchParams.get("hub.challenge");
  if (
    mode === "subscribe" &&
    token &&
    token === process.env.META_WEBHOOK_VERIFY_TOKEN &&
    challenge
  ) {
    return new NextResponse(challenge, { status: 200 });
  }
  return NextResponse.json({ ok: false }, { status: 403 });
}

export async function POST(request: NextRequest) {
  const rawBody = await request.text();
  if (!validSignature(rawBody, request.headers.get("x-hub-signature-256"))) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  try {
    const body = JSON.parse(rawBody) as {
      object?: string;
      entry?: Array<{ messaging?: InstagramMessagingEvent[] }>;
    };
    if (body.object !== "page" && body.object !== "instagram") {
      return NextResponse.json({ ok: true });
    }

    let shouldProcessRestockQueue = false;
    for (const entry of body.entry ?? []) {
      for (const event of entry.messaging ?? []) {
        if (event.optin) {
          await storeOptIn(event);
          continue;
        }
        if (await handleCustomerEvent(event)) shouldProcessRestockQueue = true;
      }
    }

    if (shouldProcessRestockQueue) {
      after(async () => {
        try {
          await processRestockJobs();
        } catch (error) {
          console.error("Restock processing after Instagram interaction failed", error);
        }
      });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Instagram webhook processing failed", error);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
