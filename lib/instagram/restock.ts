import { supabaseAdmin } from "@/lib/supabase-admin";
import {
  isInsideInstagramStandardWindow,
  requestRestockMarketingOptIn,
  sendMarketingRestockMessage,
  sendStandardRestockMessage,
} from "@/lib/instagram/marketing-messages";
import { decryptMarketingToken } from "@/lib/instagram/token-crypto";

export async function subscribeCustomerToRestock(input: {
  productId: string;
  instagramUserId: string;
}) {
  const { data: product, error: productError } = await supabaseAdmin
    .from("products")
    .select("id,availability_status")
    .eq("id", input.productId)
    .single();

  if (productError || !product) throw new Error("Product was not found");
  if (product.availability_status === "in_stock") {
    throw new Error("This product is already in stock");
  }

  const { data: existing, error: existingError } = await supabaseAdmin
    .from("restock_subscriptions")
    .select("id")
    .eq("product_id", input.productId)
    .eq("instagram_user_id", input.instagramUserId)
    .eq("status", "active")
    .maybeSingle();

  if (existingError) throw existingError;
  if (existing) return { subscriptionId: existing.id, created: false, marketingOptInRequested: false };

  const { data: subscription, error: insertError } = await supabaseAdmin
    .from("restock_subscriptions")
    .insert({
      product_id: input.productId,
      instagram_user_id: input.instagramUserId,
      status: "active",
    })
    .select("id")
    .single();

  if (insertError || !subscription) throw insertError ?? new Error("Could not create restock subscription");

  const { data: conversation } = await supabaseAdmin
    .from("customer_conversations")
    .select("last_message_at,restock_marketing_optin_requested_at")
    .eq("platform", "instagram")
    .eq("platform_user_id", input.instagramUserId)
    .maybeSingle();

  const { data: activeToken } = await supabaseAdmin
    .from("instagram_marketing_tokens")
    .select("id")
    .eq("instagram_user_id", input.instagramUserId)
    .eq("status", "active")
    .limit(1)
    .maybeSingle();

  const lastOptInRequestAt = conversation?.restock_marketing_optin_requested_at
    ? new Date(conversation.restock_marketing_optin_requested_at).getTime()
    : 0;
  const requestCooldownPassed = Date.now() - lastOptInRequestAt >= 7 * 24 * 60 * 60 * 1000;

  let marketingOptInRequested = false;
  if (
    !activeToken &&
    requestCooldownPassed &&
    isInsideInstagramStandardWindow(conversation?.last_message_at)
  ) {
    try {
      const { error: cooldownError } = await supabaseAdmin
        .from("customer_conversations")
        .update({
          restock_marketing_optin_requested_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq("platform", "instagram")
        .eq("platform_user_id", input.instagramUserId);
      if (cooldownError) throw cooldownError;

      await requestRestockMarketingOptIn({
        instagramUserId: input.instagramUserId,
        productId: input.productId,
        lastMessageAt: conversation?.last_message_at ?? null,
      });
      marketingOptInRequested = true;
    } catch (error) {
      console.warn("Could not request Marketing Messages opt-in", error);
    }
  }

  return { subscriptionId: subscription.id, created: true, marketingOptInRequested };
}

type PendingJob = {
  id: string;
  subscription_id: string;
  product_id: string;
  stock_cycle: number;
};

export async function cancelRestockSubscription(input: {
  productId: string;
  instagramUserId: string;
}) {
  const { error } = await supabaseAdmin
    .from("restock_subscriptions")
    .update({
      status: "cancelled",
      cancelled_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("product_id", input.productId)
    .eq("instagram_user_id", input.instagramUserId)
    .eq("status", "active");

  if (error) throw error;
}

export async function queueRestockJobs(productId: string, stockCycle: number) {
  const { data: subscriptions, error } = await supabaseAdmin
    .from("restock_subscriptions")
    .select("id,product_id")
    .eq("product_id", productId)
    .eq("status", "active");

  if (error) throw error;
  if (!subscriptions?.length) return 0;

  const jobs = subscriptions.map((subscription) => ({
    subscription_id: subscription.id,
    product_id: productId,
    stock_cycle: stockCycle,
    status: "pending",
  }));

  const { error: insertError } = await supabaseAdmin
    .from("restock_notification_jobs")
    .upsert(jobs, {
      onConflict: "subscription_id,stock_cycle",
      ignoreDuplicates: true,
    });

  if (insertError) throw insertError;
  return jobs.length;
}

async function processOneJob(job: PendingJob) {
  const { data: claimed } = await supabaseAdmin
    .from("restock_notification_jobs")
    .update({
      status: "sending",
      attempt_count: 1,
      updated_at: new Date().toISOString(),
    })
    .eq("id", job.id)
    .eq("status", "pending")
    .select("id")
    .maybeSingle();

  if (!claimed) return;

  const { data: subscription, error: subscriptionError } = await supabaseAdmin
    .from("restock_subscriptions")
    .select("id,instagram_user_id,status")
    .eq("id", job.subscription_id)
    .single();

  if (subscriptionError || !subscription || subscription.status !== "active") {
    await supabaseAdmin
      .from("restock_notification_jobs")
      .update({
        status: "blocked",
        last_error: "Subscription is no longer active",
        updated_at: new Date().toISOString(),
      })
      .eq("id", job.id);
    return;
  }

  const { data: product, error: productError } = await supabaseAdmin
    .from("products")
    .select("id,name,availability_status")
    .eq("id", job.product_id)
    .single();

  if (productError || !product || product.availability_status !== "in_stock") {
    await supabaseAdmin
      .from("restock_notification_jobs")
      .update({
        status: "blocked",
        last_error: "Product is no longer in stock",
        updated_at: new Date().toISOString(),
      })
      .eq("id", job.id);
    return;
  }

  const { data: conversation } = await supabaseAdmin
    .from("customer_conversations")
    .select("last_message_at")
    .eq("platform", "instagram")
    .eq("platform_user_id", subscription.instagram_user_id)
    .maybeSingle();

  const { data: tokens } = await supabaseAdmin
    .from("instagram_marketing_tokens")
    .select("id,token_ciphertext,token_iv,token_auth_tag,token_expires_at,next_eligible_at")
    .eq("instagram_user_id", subscription.instagram_user_id)
    .eq("status", "active")
    .order("next_eligible_at", { ascending: true, nullsFirst: true })
    .limit(5);

  const now = Date.now();
  const token = (tokens ?? []).find((candidate) => {
    const expiresAt = candidate.token_expires_at
      ? new Date(candidate.token_expires_at).getTime()
      : Number.POSITIVE_INFINITY;
    const eligibleAt = candidate.next_eligible_at
      ? new Date(candidate.next_eligible_at).getTime()
      : 0;
    return expiresAt > now && eligibleAt <= now;
  });

  const message = `Чудова новина! Товар «${product.name}» знову в наявності 💛 Напишіть нам у Direct, якщо хочете замовити.`;

  try {
    let result: { messageId: string };
    let sendMethod: "standard_window" | "marketing_messages";

    if (token) {
      const decrypted = decryptMarketingToken(token);
      result = await sendMarketingRestockMessage({ token: decrypted, text: message });
      sendMethod = "marketing_messages";
      await supabaseAdmin
        .from("instagram_marketing_tokens")
        .update({
          next_eligible_at: new Date(now + 24 * 60 * 60 * 1000).toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq("id", token.id);
    } else if (isInsideInstagramStandardWindow(conversation?.last_message_at)) {
      result = await sendStandardRestockMessage({
        instagramUserId: subscription.instagram_user_id,
        text: message,
      });
      sendMethod = "standard_window";
    } else {
      await supabaseAdmin
        .from("restock_notification_jobs")
        .update({
          status: "blocked",
          last_error: "No active Marketing Messages token and the standard 24-hour window is closed",
          updated_at: new Date().toISOString(),
        })
        .eq("id", job.id);
      return;
    }

    await supabaseAdmin
      .from("restock_notification_jobs")
      .update({
        status: "sent",
        send_method: sendMethod,
        message_id: result.messageId,
        sent_at: new Date().toISOString(),
        last_error: null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", job.id);
  } catch (error) {
    await supabaseAdmin
      .from("restock_notification_jobs")
      .update({
        status: "failed",
        attempt_count: 1,
        last_error: error instanceof Error ? error.message : "Unknown Meta API error",
        updated_at: new Date().toISOString(),
      })
      .eq("id", job.id);
  }
}

export async function processRestockJobs() {
  const { data: jobs, error } = await supabaseAdmin
    .from("restock_notification_jobs")
    .select("id,subscription_id,product_id,stock_cycle")
    .eq("status", "pending")
    .lte("scheduled_at", new Date().toISOString())
    .order("created_at", { ascending: true })
    .limit(100);

  if (error) throw error;
  for (const job of (jobs ?? []) as PendingJob[]) {
    await processOneJob(job);
  }
}
