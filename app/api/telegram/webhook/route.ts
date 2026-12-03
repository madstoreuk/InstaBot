import { after, NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { processRestockJobs, queueRestockJobs } from "@/lib/instagram/restock";
import {
  answerTelegramCallback,
  sendTelegramMessage,
  type TelegramUpdate,
} from "@/lib/telegram";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const availabilityLabels = {
  in_stock: "В наявності",
  check: "Уточнити наявність",
  out_of_stock: "Немає в наявності",
} as const;

type Availability = keyof typeof availabilityLabels;

function isAvailability(value: string): value is Availability {
  return value in availabilityLabels;
}

function isAdmin(userId: number) {
  const allowedIds = (process.env.TELEGRAM_ADMIN_IDS ?? "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
  return allowedIds.includes(String(userId));
}

function productKeyboard(productId: string) {
  return {
    inline_keyboard: [
      [
        { text: "🟢 В наявності", callback_data: `availability:${productId}:in_stock` },
        { text: "🟡 Уточнити", callback_data: `availability:${productId}:check` },
      ],
      [{ text: "🔴 Немає в наявності", callback_data: `availability:${productId}:out_of_stock` }],
    ],
  };
}

async function showProducts(chatId: number) {
  const { data, error } = await supabaseAdmin
    .from("products")
    .select("id,name,price,availability_status,is_published")
    .order("created_at", { ascending: false })
    .limit(30);

  if (error) throw error;
  if (!data?.length) {
    await sendTelegramMessage(chatId, "Каталог поки порожній. Додамо товари окремим кроком.");
    return;
  }

  await sendTelegramMessage(chatId, `Товари магазину: ${data.length}\nОберіть товар, щоб змінити наявність.`);
  for (const product of data) {
    const status = isAvailability(product.availability_status)
      ? availabilityLabels[product.availability_status]
      : "Статус не визначено";
    await sendTelegramMessage(
      chatId,
      `${product.name}\n£${Number(product.price).toFixed(2)} · ${status}${product.is_published ? "" : "\nЧернетка / не опубліковано"}`,
      productKeyboard(product.id),
    );
  }
}

async function handleUpdate(update: TelegramUpdate) {
  const message = update.message;
  if (message?.from && message.text) {
    if (!isAdmin(message.from.id)) {
      await sendTelegramMessage(message.chat.id, "Доступ до адмінки не надано.");
      return;
    }

    const command = message.text.trim().split(/\s+/)[0].toLowerCase();
    if (command === "/start" || command === "/menu") {
      await sendTelegramMessage(message.chat.id, "Вітаю в InstaBot 👋\nОберіть, чим займемося:", {
        inline_keyboard: [
          [{ text: "📦 Товари та наявність", callback_data: "products" }],
          [{ text: "🧾 Замовлення", callback_data: "orders" }],
        ],
      });
    } else if (command === "/products") {
      await showProducts(message.chat.id);
    } else if (command === "/help") {
      await sendTelegramMessage(message.chat.id, "/start — меню\n/products — товари");
    } else {
      await sendTelegramMessage(message.chat.id, "Скористайтеся /start, щоб відкрити меню.");
    }
    return;
  }

  const callback = update.callback_query;
  if (!callback) return;
  if (!isAdmin(callback.from.id)) {
    await answerTelegramCallback(callback.id, "Доступ не надано");
    return;
  }

  const chatId = callback.message?.chat.id;
  const data = callback.data ?? "";
  if (data === "products" && chatId) {
    await answerTelegramCallback(callback.id);
    await showProducts(chatId);
    return;
  }
  if (data === "orders" && chatId) {
    await answerTelegramCallback(callback.id);
    await sendTelegramMessage(chatId, "Розділ замовлень підключимо наступним етапом.");
    return;
  }

  const match = data.match(/^availability:([0-9a-f-]{36}):(in_stock|check|out_of_stock)$/i);
  if (!match || !chatId) {
    await answerTelegramCallback(callback.id, "Невідома дія");
    return;
  }

  const [, productId, status] = match;
  if (!isAvailability(status)) {
    await answerTelegramCallback(callback.id, "Невідомий статус");
    return;
  }

  const { data: currentProduct, error: currentError } = await supabaseAdmin
    .from("products")
    .select("name,availability_status,restock_cycle")
    .eq("id", productId)
    .single();

  if (currentError || !currentProduct) {
    await answerTelegramCallback(callback.id, "Товар не знайдено");
    return;
  }

  const becameAvailable =
    status === "in_stock" && currentProduct.availability_status !== "in_stock";
  const nextCycle = becameAvailable
    ? Number(currentProduct.restock_cycle ?? 0) + 1
    : Number(currentProduct.restock_cycle ?? 0);

  const { data: product, error } = await supabaseAdmin
    .from("products")
    .update({
      availability_status: status,
      restock_cycle: nextCycle,
      updated_at: new Date().toISOString(),
    })
    .eq("id", productId)
    .select("name")
    .single();

  if (error || !product) {
    await answerTelegramCallback(callback.id, "Не вдалося оновити наявність");
    return;
  }

  let queued = 0;
  if (becameAvailable) {
    try {
      queued = await queueRestockJobs(productId, nextCycle);
    } catch (queueError) {
      console.error("Could not queue restock notifications", queueError);
    }
  }

  await answerTelegramCallback(callback.id, "Наявність оновлено");
  await sendTelegramMessage(
    chatId,
    `✅ ${product.name}\nНовий статус: ${availabilityLabels[status]}${queued ? `\n🔔 Сповіщень у черзі: ${queued}` : ""}`,
  );

  if (queued > 0) {
    after(async () => {
      try {
        await processRestockJobs();
      } catch (processError) {
        console.error("Restock notification processing failed", processError);
      }
    });
  }
}

export async function POST(request: NextRequest) {
  const expectedSecret = process.env.TELEGRAM_WEBHOOK_SECRET;
  const receivedSecret = request.headers.get("x-telegram-bot-api-secret-token");
  if (!expectedSecret || receivedSecret !== expectedSecret) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  try {
    const update = (await request.json()) as TelegramUpdate;
    await handleUpdate(update);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Telegram webhook error", error);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
