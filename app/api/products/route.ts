import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { requireAdminUser } from "@/lib/admin-auth";

export const runtime = "nodejs";

async function savePrimaryImage(productId: string, imageUrl: unknown) {
  const { error: clearError } = await supabaseAdmin.from("product_images").delete().eq("product_id", productId).eq("is_primary", true);
  if (clearError) throw clearError;
  if (typeof imageUrl !== "string" || !imageUrl.trim()) return;
  const { error } = await supabaseAdmin.from("product_images").insert({ product_id: productId, image_url: imageUrl.trim(), is_primary: true, sort_order: 0 });
  if (error) throw error;
}

async function replaceVariants(productId: string, colors: any[], sizes: any[]) {
  const safeColors = Array.isArray(colors) ? colors : [];
  const safeSizes = Array.isArray(sizes) ? sizes : [];
  const { error: deleteColorsError } = await supabaseAdmin.from("product_colors").delete().eq("product_id", productId);
  if (deleteColorsError) throw deleteColorsError;
  const { error: deleteSizesError } = await supabaseAdmin.from("product_sizes").delete().eq("product_id", productId).is("color_id", null);
  if (deleteSizesError) throw deleteSizesError;
  for (let index = 0; index < safeColors.length; index++) {
    const color = safeColors[index];
    if (typeof color.name !== "string" || !color.name.trim()) continue;
    const { data: savedColor, error } = await supabaseAdmin.from("product_colors").insert({
      product_id: productId, name: color.name.trim(),
      image_url: typeof color.imageUrl === "string" && color.imageUrl.trim() ? color.imageUrl.trim() : null,
      stock_quantity: Math.max(0, Math.floor(Number(color.stock) || 0)),
      expected_quantity: Math.max(0, Math.floor(Number(color.expected) || 0)),
      sort_order: index,
    }).select("id").single();
    if (error) throw error;
    const childSizes = Array.isArray(color.sizes) ? color.sizes : [];
    if (childSizes.length) {
      const rows = childSizes.filter((size:any)=>typeof size.name==="string" && size.name.trim()).map((size:any, sizeIndex:number)=>({
        product_id:productId,color_id:savedColor.id,name:size.name.trim(),
        stock_quantity:Math.max(0,Math.floor(Number(size.stock)||0)),
        expected_quantity:Math.max(0,Math.floor(Number(size.expected)||0)),sort_order:sizeIndex,
      }));
      if (rows.length) { const {error:sizeError}=await supabaseAdmin.from("product_sizes").insert(rows); if(sizeError) throw sizeError; }
    }
  }
  const standaloneRows = safeSizes.filter((size:any)=>typeof size.name==="string" && size.name.trim()).map((size:any,index:number)=>({
    product_id:productId,color_id:null,name:size.name.trim(),
    stock_quantity:Math.max(0,Math.floor(Number(size.stock)||0)),
    expected_quantity:Math.max(0,Math.floor(Number(size.expected)||0)),sort_order:index,
  }));
  if (standaloneRows.length) { const {error}=await supabaseAdmin.from("product_sizes").insert(standaloneRows); if(error) throw error; }
}

export async function GET() {
  try {
    if (!await requireAdminUser()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const { data, error } = await supabaseAdmin.from("products")
      .select("id,name,price,short_description,description,availability_status,is_published,stock_quantity,expected_quantity,supplier_url,supplier_source,product_facts,product_images(image_url,is_primary,sort_order),product_colors(id,name,image_url,stock_quantity,expected_quantity,sort_order,product_sizes(id,name,stock_quantity,expected_quantity,sort_order)),product_sizes(id,name,color_id,stock_quantity,expected_quantity,sort_order)")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return NextResponse.json({ products: data ?? [] });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Не вдалося завантажити товари." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    if (!await requireAdminUser()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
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
    await savePrimaryImage(body.id, body.photo);
    await replaceVariants(body.id, body.colors, body.sizes);
    return NextResponse.json({ product: data });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Не вдалося оновити товар." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    if (!await requireAdminUser()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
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
    await savePrimaryImage(data.id, body.photo);
    await replaceVariants(data.id, body.colors, body.sizes);
    return NextResponse.json({ product: data }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Не вдалося зберегти товар." }, { status: 500 });
  }
}
