import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { requireAdminUser } from "@/lib/admin-auth";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    if (!await requireAdminUser()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const body = await request.json();
    if (!Array.isArray(body.lines) || body.lines.length < 1 || body.lines.length > 50) {
      return NextResponse.json({ error: "Додайте від 1 до 50 позицій." }, { status: 400 });
    }
    const lines = body.lines.map((line: any) => ({
      product_id: line.product_id,
      color_id: line.color_id || null,
      size_id: line.size_id || null,
      product_name: typeof line.product_name === "string" ? line.product_name.slice(0, 200) : "",
      variant_snapshot: typeof line.variant_snapshot === "string" ? line.variant_snapshot.slice(0, 200) : null,
      unit_price: Number(line.unit_price),
      quantity: Number(line.quantity),
    }));
    if (lines.some((line: any) =>
      typeof line.product_id !== "string" ||
      !/^[0-9a-f-]{36}$/i.test(line.product_id) ||
      (line.color_id && !/^[0-9a-f-]{36}$/i.test(line.color_id)) ||
      (line.size_id && !/^[0-9a-f-]{36}$/i.test(line.size_id)) ||
      !Number.isSafeInteger(line.quantity) || line.quantity < 1 ||
      !Number.isFinite(line.unit_price) || line.unit_price <= 0
    )) {
      return NextResponse.json({ error: "Перевірте товари, кількість і ціну в кожній позиції." }, { status: 400 });
    }
    const prepayment = Number(body.prepayment ?? 0);
    if (!Number.isFinite(prepayment) || prepayment < 0) {
      return NextResponse.json({ error: "Некоректна передоплата." }, { status: 400 });
    }
    const customerName = typeof body.customer_name === "string" ? body.customer_name.trim().slice(0, 200) : "";
    const phone = typeof body.phone === "string" ? body.phone.trim().slice(0, 40) : "";
    const city = typeof body.city === "string" ? body.city.trim().slice(0, 160) : "";
    const deliveryDetails = typeof body.delivery_details === "string" ? body.delivery_details.trim().slice(0, 300) : "";
    if (!customerName || !phone || !city || !deliveryDetails) {
      return NextResponse.json({ error: "Заповніть ім’я, телефон, місто та відділення або адресу доставки." }, { status: 400 });
    }
    const { data, error } = await supabaseAdmin.rpc("create_catalog_order", {
      p_lines: lines,
      p_prepayment: prepayment,
      p_customer_name: customerName,
      p_phone: phone,
      p_city: city,
      p_delivery_details: deliveryDetails,
    });
    if (error) throw error;
    return NextResponse.json({ order: data?.[0] ?? null }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Не вдалося створити замовлення." }, { status: 400 });
  }
}


export async function GET() {
  try {
    if (!await requireAdminUser()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const { data, error } = await supabaseAdmin.from("orders")
      .select("id,order_number,status,customer_name,phone,city,delivery_details,customer_note,total_amount,prepayment_amount,remaining_amount,tracking_number,created_at,shipped_at,order_items(id,product_id,color_id,size_id,product_name_snapshot,variant_snapshot,unit_price,quantity)")
      .in("status", ["created", "awaiting_shipment", "shipped"])
      .order("created_at", { ascending: false });
    if (error) throw error;
    return NextResponse.json({ orders: data ?? [] });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Не вдалося завантажити замовлення." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    if (!await requireAdminUser()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const body = await request.json();
    if (typeof body.id !== "string" || !/^[0-9a-f-]{36}$/i.test(body.id)) {
      return NextResponse.json({ error: "Некоректний номер замовлення." }, { status: 400 });
    }

    const trackingNumber = typeof body.tracking_number === "string" ? body.tracking_number.trim() : "";
    const status = trackingNumber ? "shipped" : body.status;
    if (!["awaiting_shipment", "shipped", "delivered", "refused"].includes(status)) {
      return NextResponse.json({ error: "Некоректний статус замовлення." }, { status: 400 });
    }

    const { data, error } = await supabaseAdmin.rpc("update_catalog_order_status", {
      p_order_id: body.id,
      p_status: status,
      p_tracking_number: trackingNumber || null,
    });
    if (error) throw error;
    return NextResponse.json({ order: data?.[0] ?? null });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Не вдалося оновити замовлення." }, { status: 400 });
  }
}
