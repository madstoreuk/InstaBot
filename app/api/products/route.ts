import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const runtime = "nodejs";

async function requireUser() {
  const cookieStore = await cookies();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (values) => values.forEach(({ name, value, options }) => cookieStore.set(name, value, options)),
    },
  });
  const { data: { user }, error } = await supabase.auth.getUser();
  return error || !user ? null : user;
}

export async function GET() {
  try {
    if (!await requireUser()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const { data, error } = await supabaseAdmin.from("products")
      .select("id,name,price,short_description,description,availability_status,is_published,stock_quantity,expected_quantity,supplier_url,supplier_source,product_facts,product_images(image_url,is_primary,sort_order)")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return NextResponse.json({ products: data ?? [] });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Не вдалося завантажити товари." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    if (!await requireUser()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const body = await request.json();
    if (typeof body.id !== "string") return NextResponse.json({ error: "Missing product id." }, { status: 400 });
    if (body.supplier_source !== "AliExpress" && body.supplier_source !== "Temu") return NextResponse.json({ error: "Оберіть джерело товару: AliExpress або Temu." }, { status: 400 });
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const price = Number(body.price);
    if (!name || !Number.isFinite(price) || price < 0) return NextResponse.json({ error: "Вкажіть назву та коректну ціну." }, { status: 400 });
    const { data, error } = await supabaseAdmin.from("products").update({
      name, price,
      short_description: typeof body.short_description === "string" ? body.short_description : null,
      description: typeof body.description === "string" ? body.description : null,
      stock_quantity: Math.max(0, Math.floor(Number(body.stock_quantity) || 0)),
      expected_quantity: Math.max(0, Math.floor(Number(body.expected_quantity) || 0)),
      supplier_url: typeof body.supplier_url === "string" ? body.supplier_url : null,
      supplier_source: typeof body.supplier_source === "string" ? body.supplier_source : null,
      product_facts: Array.isArray(body.product_facts) ? body.product_facts : [],
      updated_at: new Date().toISOString(),
    }).eq("id", body.id).select("id").single();
    if (error) throw error;
    return NextResponse.json({ product: data });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Не вдалося оновити товар." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    if (!await requireUser()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const body = await request.json();
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const price = Number(body.price);
    if (!name || !Number.isFinite(price) || price < 0) {
      return NextResponse.json({ error: "Вкажіть назву товару та коректну ціну." }, { status: 400 });
    }
    if (body.supplier_source !== "AliExpress" && body.supplier_source !== "Temu") return NextResponse.json({ error: "Оберіть джерело товару: AliExpress або Temu." }, { status: 400 });
    const facts = Array.isArray(body.product_facts) ? body.product_facts : [];
    const record = {
      name,
      price,
      short_description: typeof body.short_description === "string" ? body.short_description : null,
      description: typeof body.description === "string" ? body.description : null,
      availability_status: Number(body.stock_quantity) > 0 ? "in_stock" : "check",
      stock_quantity: Math.max(0, Math.floor(Number(body.stock_quantity) || 0)),
      expected_quantity: Math.max(0, Math.floor(Number(body.expected_quantity) || 0)),
      supplier_url: typeof body.supplier_url === "string" ? body.supplier_url : null,
      supplier_source: typeof body.supplier_source === "string" ? body.supplier_source : null,
      product_facts: facts,
      is_published: false,
    };
    const { data, error } = await supabaseAdmin.from("products").insert(record).select("id").single();
    if (error) throw error;
    return NextResponse.json({ product: data }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Не вдалося зберегти товар." }, { status: 500 });
  }
}
