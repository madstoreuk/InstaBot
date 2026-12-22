import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { isSuperAdminUser, requireAdminUser } from "@/lib/admin-auth";

export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    const adminUser = await requireAdminUser();
    if (!adminUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const { searchParams } = new URL(request.url);
    const productId = searchParams.get("product_id");
    let query = supabaseAdmin.from("inventory_movements")
      .select("id,product_id,color_id,size_id,admin_user_id,movement_type,quantity_delta,note,created_at,products(name)")
      .order("created_at", { ascending: false }).limit(100);
    if (productId) query = query.eq("product_id", productId);
    const { data, error } = await query;
    if (error) throw error;
    return NextResponse.json({ movements: data ?? [] });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Не вдалося завантажити історію складу." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const adminUser = await requireAdminUser();
    if (!adminUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const body = await request.json();
    const productId = typeof body.product_id === "string" ? body.product_id : "";
    const colorId = typeof body.color_id === "string" && body.color_id ? body.color_id : null;
    const sizeId = typeof body.size_id === "string" && body.size_id ? body.size_id : null;
    const type = body.movement_type;
    const delta = Number(body.quantity_delta);
    const note = typeof body.note === "string" ? body.note.trim().slice(0, 500) : null;
    const requestedAdminUserId = typeof body.admin_user_id === "string" ? body.admin_user_id : adminUser.id;
    const targetAdminUserId = isSuperAdminUser(adminUser.id) ? requestedAdminUserId : adminUser.id;
    if (!/^[0-9a-f-]{36}$/i.test(targetAdminUserId)) return NextResponse.json({ error: "Некоректний обліковий запис адміністратора." }, { status: 400 });
    if (!/^[0-9a-f-]{36}$/i.test(productId) || (colorId && !/^[0-9a-f-]{36}$/i.test(colorId)) || (sizeId && !/^[0-9a-f-]{36}$/i.test(sizeId))) {
      return NextResponse.json({ error: "Некоректний товар або варіант." }, { status: 400 });
    }
    if (!["receipt", "adjustment", "sale", "return"].includes(type) || !Number.isSafeInteger(delta) || delta === 0) {
      return NextResponse.json({ error: "Перевірте тип операції та кількість." }, { status: 400 });
    }
    const { data, error } = await supabaseAdmin.rpc("record_admin_inventory_movement", {
      p_product_id: productId,
      p_admin_user_id: targetAdminUserId,
      p_movement_type: type,
      p_quantity_delta: delta,
      p_color_id: colorId,
      p_size_id: sizeId,
      p_note: note,
    });
    if (error) throw error;
    return NextResponse.json({ movement_id: data }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Не вдалося змінити залишок." }, { status: 400 });
  }
}
