import { createHmac, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { encryptMarketingToken, hashMarketingToken } from "@/lib/instagram/token-crypto";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type OptInEvent = {
  sender?: { id?: string };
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

async function storeOptIn(event: OptInEvent) {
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
      entry?: Array<{ messaging?: OptInEvent[] }>;
    };
    if (body.object !== "page") {
      return NextResponse.json({ ok: true });
    }

    for (const entry of body.entry ?? []) {
      for (const event of entry.messaging ?? []) {
        if (event.optin) await storeOptIn(event);
      }
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Instagram webhook processing failed", error);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
