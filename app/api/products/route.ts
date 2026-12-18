import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { requireAdminUser } from "@/lib/admin-auth";

export const runtime = "nodejs";

function validateProduct(body: any, requireId = false) {
  if (requireId && typeof body.id !== "string") {
    return "Не вдалося визначити товар для редагування.";
  }
  if (typeof body.name !== "string" || !body.name.trim()) {
    return "Вкажіть назву товару.";
  }
  const photoUrls = Array.isArray(body.photos) ? body.photos : (body.photo ? [body.photo] : []);
  if (photoUrls.some((url: unknown) => typeof url !== "string" || !/^https?:\/\//i.test(url.trim()))) {
    return "Кожне посилання на фото має починатися з https:// або http://.";
  }
  if (Array.isArray(body.colors) && body.colors.some((color: any) =>
    Array.isArray(color.photos) && color.photos.some((url: unknown) => typeof url !== "string" || !/^https?:\/\//i.test(url.trim()))
  )) {
    return "Кожне посилання на фото кольору має починатися з https:// або http://.";
  }
  if (body.supplier_url && (typeof body.supplier_url !== "string" || body.supplier_url.split(/\r?\n/).map((url: string) => url.trim()).filter(Boolean).some((url: string) => !/^https?:\/\//i.test(url)))) {
    return "Кожне посилання має починатися з https:// або http://.";
  }
  return null;
}

async function saveProduct(body: any) {
  const { data, error } = await supabaseAdmin.rpc("save_catalog_product", {
    p_payload: {
      ...body,
      name: typeof body.name === "string" ? body.name.trim() : "",
      short_description: typeof body.short_description === "string" ? body.short_description : "",
      description: typeof body.description === "string" ? body.description : "",
      supplier_url: typeof body.supplier_url === "string" ? body.supplier_url.trim() : "",
      photo: typeof body.photo === "string" ? body.photo.trim() : "",
      photos: Array.isArray(body.photos) ? body.photos.map((url: unknown) => String(url).trim()).filter(Boolean) : (body.photo ? [String(body.photo).trim()] : []),
      stock_quantity: Math.max(0, Math.floor(Number(body.stock_quantity) || 0)),
      expected_quantity: Math.max(0, Math.floor(Number(body.expected_quantity) || 0)),
      colors: Array.isArray(body.colors) ? body.colors : [],
      sizes: Array.isArray(body.sizes) ? body.sizes : [],
    },
  });
  if (error) throw error;
  return data as string;
}

export async function GET() {
  try {
    if (!await requireAdminUser()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const { data, error } = await supabaseAdmin.from("products")
      .select("id,name,short_description,description,availability_status,is_published,stock_quantity,expected_quantity,supplier_url,product_facts,product_images(image_url,is_primary,sort_order),product_colors(id,name,image_url,stock_quantity,expected_quantity,sort_order,is_active,product_color_images(image_url,sort_order),product_sizes(id,name,stock_quantity,expected_quantity,sort_order,is_active)),product_sizes(id,name,color_id,stock_quantity,expected_quantity,sort_order,is_active)")
      .order("created_at", { ascending: false });
    if (error) throw error;
    const products = (data ?? []).map((product: any) => ({
      ...product,
      product_colors: (product.product_colors ?? [])
        .filter((color: any) => color.is_active !== false)
        .map((color: any) => ({
          ...color,
          product_sizes: (color.product_sizes ?? []).filter((size: any) => size.is_active !== false),
        })),
      product_sizes: (product.product_sizes ?? []).filter((size: any) => size.is_active !== false),
    }));
    return NextResponse.json({ products });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Не вдалося завантажити товари." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    if (!await requireAdminUser()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const body = await request.json();
    const validationError = validateProduct(body, true);
    if (validationError) return NextResponse.json({ error: validationError }, { status: 400 });
    const id = await saveProduct(body);
    return NextResponse.json({ product: { id } });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Не вдалося оновити товар." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    if (!await requireAdminUser()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const body = await request.json();
    const validationError = validateProduct(body);
    if (validationError) return NextResponse.json({ error: validationError }, { status: 400 });
    const id = await saveProduct(body);
    return NextResponse.json({ product: { id } }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Не вдалося зберегти товар." }, { status: 500 });
  }
}
