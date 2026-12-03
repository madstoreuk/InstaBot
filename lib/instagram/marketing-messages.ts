const graphVersion = () => process.env.META_GRAPH_API_VERSION ?? "v27.0";

function pageCredentials() {
  const pageId = process.env.INSTAGRAM_PAGE_ID;
  const accessToken = process.env.INSTAGRAM_PAGE_ACCESS_TOKEN;
  if (!pageId || !accessToken) {
    throw new Error("Instagram Marketing Messages require INSTAGRAM_PAGE_ID and INSTAGRAM_PAGE_ACCESS_TOKEN");
  }
  return { pageId, accessToken };
}

async function graphPost(path: string, body: Record<string, unknown>) {
  const { accessToken } = pageCredentials();
  const response = await fetch(
    `https://graph.facebook.com/${graphVersion()}/${path}`,
    {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify(body),
      cache: "no-store",
    },
  );
  const result = (await response.json()) as {
    recipient?: string | { id?: string; message_id?: string };
    message_id?: string;
    error?: { message?: string; code?: number; error_subcode?: number };
  };
  const messageId =
    result.message_id ??
    (typeof result.recipient === "object" ? result.recipient.message_id : undefined);
  if (!response.ok || result.error || !messageId) {
    throw new Error(
      result.error?.message ??
        `Meta Graph API request failed with status ${response.status}`,
    );
  }
  return { messageId };
}

export function isInsideInstagramStandardWindow(lastMessageAt: string | null | undefined) {
  if (!lastMessageAt) return false;
  const timestamp = new Date(lastMessageAt).getTime();
  return Number.isFinite(timestamp) && Date.now() - timestamp <= 24 * 60 * 60 * 1000;
}

export async function requestRestockMarketingOptIn(input: {
  instagramUserId: string;
  productId: string;
  lastMessageAt: string | null;
}) {
  if (!isInsideInstagramStandardWindow(input.lastMessageAt)) {
    throw new Error("Meta Marketing Messages opt-in must be requested inside the standard messaging window");
  }

  const { pageId } = pageCredentials();
  return graphPost(`${pageId}/messages`, {
    recipient: { id: input.instagramUserId },
    messaging_type: "RESPONSE",
    message: {
      attachment: {
        type: "template",
        payload: {
          template_type: "notification_messages",
          title: "Повідомлення про наявність товарів",
          notification_messages_cta_text: "GET_UPDATES",
          notification_messages_timezone: "Europe/Kyiv",
          payload: `restock:${input.productId}`,
        },
      },
    },
  });
}

export async function sendStandardRestockMessage(input: {
  instagramUserId: string;
  text: string;
}) {
  const { pageId } = pageCredentials();
  return graphPost(`${pageId}/messages`, {
    recipient: { id: input.instagramUserId },
    messaging_type: "RESPONSE",
    message: { text: input.text },
  });
}

export async function sendMarketingRestockMessage(input: {
  token: string;
  text: string;
}) {
  const { pageId } = pageCredentials();
  return graphPost(`${pageId}/messages`, {
    recipient: { notification_messages_token: input.token },
    message: {
      attachment: {
        type: "template",
        payload: {
          template_type: "generic",
          elements: [
            {
              title: "Товар знову в наявності",
              subtitle: input.text,
            },
          ],
        },
      },
    },
  });
}
