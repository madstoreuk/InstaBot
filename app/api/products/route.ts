import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { isSuperAdminUser, requireAdminUser } from "@/lib/admin-auth";

export const runtime = "nodejs";

function validateProduct(body: any, requireId = false) {
  if (requireId && typeof body.id !== "string") {
    return "Не вдалося визначити товар для редагування.";
  }
  if (typeof body.name !== "string" || !body.name.trim()) {
    return "Вкажіть назву товару.";
  }
  if (!Array.isArray(body.inventory) || !Array.isArray(body.colors) || !Array.isArray(body.sizes) ||
      body.colors.some((color: any) => !Array.isArray(color.inventory) || !Array.isArray(color.sizes) ||
        color.sizes.some((size: any) => !Array.isArray(size.inventory))) ||
      body.sizes.some((size: any) => !Array.isArray(size.inventory))) {
    return "Оновіть картку товару перед збереженням: не вистачає даних про варіанти або залишки.";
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
  if (Array.isArray(body.colors) && body.colors.length > 0) {
    if (body.colors.some((color: any) => !Array.isArray(color.photos) || !color.photos.some((url: unknown) => typeof url === "string" && /^https?:\/\//i.test(url.trim())))) return "Додайте основне фото для кожного кольору.";
  } else if (!photoUrls.some((url: unknown) => typeof url === "string" && /^https?:\/\//i.test(url.trim()))) {
    return "Додайте основне фото товару.";
  }
  const validInventory = (rows: any) => !Array.isArray(rows) || rows.every((row: any) =>
    typeof row.admin_user_id === "string" && /^[0-9a-f-]{36}$/i.test(row.admin_user_id) &&
    Number.isSafeInteger(Number(row.physical)) && Number(row.physical) >= 0 &&
    Number.isSafeInteger(Number(row.in_transit)) && Number(row.in_transit) >= 0
  );
  if (!validInventory(body.inventory) ||
      (Array.isArray(body.colors) && body.colors.some((color: any) =>
        !validInventory(color.inventory) ||
        (Array.isArray(color.sizes) && color.sizes.some((size: any) => !validInventory(size.inventory)))
      )) ||
      (Array.isArray(body.sizes) && body.sizes.some((size: any) => !validInventory(size.inventory)))) {
    return "Перевірте фізичний залишок і кількість у дорозі для кожного адміністратора.";
  }
  if (Array.isArray(body.extra_photos) && body.extra_photos.some((url: unknown) => typeof url !== "string" || !/^https?:\/\//i.test(url.trim()))) {
    return "Кожне додаткове фото має містити коректне посилання http:// або https://.";
  }
  if (body.supplier_url && (typeof body.supplier_url !== "string" || body.supplier_url.split(/\r?\n/).map((url: string) => url.trim()).filter(Boolean).some((url: string) => !/^https?:\/\//i.test(url)))) {
    return "Кожне посилання має починатися з https:// або http://.";
  }
  return null;
}

function scopeInventoryToAdmin(body: any, adminUserId: string, allowAllAdmins = false) {
  if (allowAllAdmins) return body;
  const ownRows = (rows: any) => Array.isArray(rows)
    ? rows.filter((row: any) => row?.admin_user_id === adminUserId)
    : [];
  return {
    ...body,
    inventory: ownRows(body.inventory),
    colors: Array.isArray(body.colors) ? body.colors.map((color: any) => ({
      ...color,
      inventory: ownRows(color.inventory),
      sizes: Array.isArray(color.sizes) ? color.sizes.map((size: any) => ({
        ...size,
        inventory: ownRows(size.inventory),
      })) : [],
    })) : [],
    sizes: Array.isArray(body.sizes) ? body.sizes.map((size: any) => ({
      ...size,
      inventory: ownRows(size.inventory),
    })) : [],
  };
}

async function saveProduct(body: any, adminUserId: string, allowAllAdmins = false) {
  const scopedBody = scopeInventoryToAdmin(body, adminUserId, allowAllAdmins);
  const { data, error } = await supabaseAdmin.rpc("save_catalog_product", {
    p_payload: {
      ...scopedBody,
      name: typeof body.name === "string" ? body.name.trim() : "",
      short_description: typeof body.short_description === "string" ? body.short_description : "",
      description: typeof body.description === "string" ? body.description : "",
      supplier_url: typeof body.supplier_url === "string" ? body.supplier_url.trim() : "",
      photo: typeof body.photo === "string" ? body.photo.trim() : "",
      photos: (Array.isArray(body.photos) ? body.photos : (body.photo ? [body.photo] : [])).map((url: unknown) => String(url).trim()).filter(Boolean),
      stock_quantity: Math.max(0, Math.floor(Number(body.stock_quantity) || 0)),
      expected_quantity: Math.max(0, Math.floor(Number(body.expected_quantity) || 0)),
      colors: Array.isArray(scopedBody.colors) ? scopedBody.colors.map((color: any) => {
        const colorPhotos = (Array.isArray(color.photos) ? color.photos : (color.imageUrl ? [color.imageUrl] : [])).slice(0, 1).map((url: unknown) => String(url).trim()).filter(Boolean);
        return { ...color, imageUrl: colorPhotos[0] || "", photos: colorPhotos };
      }) : [],
      sizes: Array.isArray(scopedBody.sizes) ? scopedBody.sizes : [],
    },
  });
  if (error) throw error;
  const productId = data as string;
  const primaryPhoto = Array.isArray(body.colors) && body.colors.length > 0 ? "" : (typeof body.photo === "string" ? body.photo.trim() : "");
  const extraPhotos = Array.isArray(body.extra_photos) ? body.extra_photos.map((url: unknown) => String(url).trim()).filter(Boolean) : [];
  const imageRows = [
    ...(primaryPhoto ? [{ product_id: productId, image_url: primaryPhoto, is_primary: true, sort_order: 0 }] : []),
    ...extraPhotos.map((image_url: string, index: number) => ({ product_id: productId, image_url, is_primary: false, sort_order: index + (primaryPhoto ? 1 : 0) })),
  ];
  const { error: clearImagesError } = await supabaseAdmin.from("product_images").delete().eq("product_id", productId);
  if (clearImagesError) throw clearImagesError;
  if (imageRows.length) {
    const { error: insertImagesError } = await supabaseAdmin.from("product_images").insert(imageRows);
    if (insertImagesError) throw insertImagesError;
  }
  return productId;
}

export async function GET() {
  try {
    const adminUser = await requireAdminUser();
    if (!adminUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const [{ data, error }, { data: adminRows, error: adminError }, { data: balances, error: balanceError }] = await Promise.all([
      supabaseAdmin.from("products")
        .select("id,name,short_description,description,availability_status,is_published,stock_quantity,expected_quantity,supplier_url,product_facts,product_images(image_url,is_primary,sort_order),product_colors(id,name,image_url,stock_quantity,expected_quantity,sort_order,is_active,product_color_images(image_url,sort_order),product_sizes(id,name,stock_quantity,expected_quantity,sort_order,is_active)),product_sizes(id,name,color_id,stock_quantity,expected_quantity,sort_order,is_active)")
        .order("created_at", { ascending: false }),
      supabaseAdmin.from("admin_profiles").select("user_id,email,display_name,created_at").order("created_at", { ascending: true }),
      supabaseAdmin.from("admin_inventory_balances").select("id,admin_user_id,product_id,color_id,size_id,physical_quantity,in_transit_quantity"),
    ]);
    if (error) throw error;
    if (adminError) throw adminError;
    if (balanceError) throw balanceError;
    const admins = (adminRows ?? []).map((admin: any, index: number) => ({
      user_id: admin.user_id,
      label: admin.display_name?.trim() || `Адміністратор ${index + 1}`,
    }));
    const inventoryFor = (productId: string, colorId: string | null = null, sizeId: string | null = null) =>
      admins.map((admin: any) => {
        const balance = (balances ?? []).find((item: any) =>
          item.admin_user_id === admin.user_id && item.product_id === productId &&
          (sizeId ? item.size_id === sizeId : colorId ? item.color_id === colorId && item.size_id === null : item.color_id === null && item.size_id === null)
        );
        return {
          admin_user_id: admin.user_id,
          label: admin.label,
          physical: Number(balance?.physical_quantity ?? 0),
          in_transit: Number(balance?.in_transit_quantity ?? 0),
        };
      });
    const products = (data ?? []).map((product: any) => ({
      ...product,
      inventory: inventoryFor(product.id),
      product_colors: (product.product_colors ?? [])
        .filter((color: any) => color.is_active !== false)
        .map((color: any) => ({
          ...color,
          inventory: inventoryFor(product.id, color.id),
          product_sizes: (color.product_sizes ?? []).filter((size: any) => size.is_active !== false).map((size: any) => ({
            ...size, inventory: inventoryFor(product.id, color.id, size.id),
          })),
        })),
      product_sizes: (product.product_sizes ?? []).filter((size: any) => size.is_active !== false).map((size: any) => ({
        ...size, inventory: inventoryFor(product.id, null, size.id),
      })),
    }));
    return NextResponse.json({ products, admins, currentAdminUserId: adminUser.id, isSuperAdmin: isSuperAdminUser(adminUser.id) });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Не вдалося завантажити товари." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const adminUser = await requireAdminUser();
    if (!adminUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const body = await request.json();
    const validationError = validateProduct(body, true);
    if (validationError) return NextResponse.json({ error: validationError }, { status: 400 });
    const id = await saveProduct(body, adminUser.id, isSuperAdminUser(adminUser.id));
    return NextResponse.json({ product: { id } });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Не вдалося оновити товар." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const adminUser = await requireAdminUser();
    if (!adminUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const body = await request.json();
    const validationError = validateProduct(body);
    if (validationError) return NextResponse.json({ error: validationError }, { status: 400 });
    const id = await saveProduct(body, adminUser.id, isSuperAdminUser(adminUser.id));
    return NextResponse.json({ product: { id } }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Не вдалося зберегти товар." }, { status: 500 });
  }
}
