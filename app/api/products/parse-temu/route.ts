import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    if (!supabaseUrl || !supabaseKey) {
      return NextResponse.json({ error: "Supabase auth is not configured." }, { status: 503 });
    }
    const supabase = createServerClient(supabaseUrl, supabaseKey, {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (values) => values.forEach(({ name, value, options }) => cookieStore.set(name, value, options)),
      },
    });
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error || !user) return NextResponse.json({ error: "Потрібно увійти в адмінку." }, { status: 401 });

    const form = await request.formData();
    const url = String(form.get("url") || "").trim();
    let parsedUrl: URL;
    try { parsedUrl = new URL(url); } catch { return NextResponse.json({ error: "Додайте коректне посилання Temu." }, { status: 400 }); }
    if (parsedUrl.protocol !== "https:" || !(parsedUrl.hostname === "temu.com" || parsedUrl.hostname.endsWith(".temu.com") || parsedUrl.hostname === "temu.to")) {
      return NextResponse.json({ error: "Додайте HTTPS-посилання Temu." }, { status: 400 });
    }
    const pageText = String(form.get("pageText") || "").slice(0, 18000);
    const images = form.getAll("images").filter((item): item is File => item instanceof File);
    if (!images.length) {
      return NextResponse.json({ error: "Додайте матеріали від продавця або власні фото товару." }, { status: 400 });
    }
    if (images.length > 8 || images.some((file) => !file.type.startsWith("image/") || file.size > 4 * 1024 * 1024) || images.reduce((total, file) => total + file.size, 0) > 4 * 1024 * 1024) {
      return NextResponse.json({ error: "Дозволено до 8 зображень загальним розміром не більше 4 МБ." }, { status: 400 });
    }
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return NextResponse.json({ error: "У Preview не налаштовано Gemini API." }, { status: 503 });
    const model = process.env.GEMINI_MODEL || "gemini-3.8-flash";
    const prompt = `Ти — помічник магазину. Проаналізуй фото, інфографіку, таблиці та текстові характеристики, які менеджер отримав безпосередньо від продавця або створив сам (наприклад, власні фото товару чи упаковки). Не витягуй і не відтворюй вміст сторінки Temu. Поверни лише JSON:
{"title":string|null,"summary":string,"facts":[{"category":string,"label":string,"value":string,"source":"page_text"|"image","confidence":"high"|"medium"|"low"}],"warnings":string[]}
Відповідай українською. Витягай тільки факти про товар: матеріал/склад, розміри, вагу, розмірні таблиці, комплектацію, функції, властивості, технічні характеристики, інструкції та догляд. Читай текст і написи на інфографіці. Не вигадуй дані, не підміняй невідоме припущенням, позначай нечіткі/суперечливі відомості в warnings. Не додавай ціни, знижки, купони, рейтинг продавця, продажі, SKU, варіанти або рекламні формулювання. summary — короткий нейтральний опис лише за підтвердженими даними. URL джерела: ${url}
Текст характеристик від продавця або менеджера:
${pageText}`;
    const parts: Array<Record<string, unknown>> = [{ text: prompt }];
    for (const file of images) {
      const bytes = Buffer.from(await file.arrayBuffer());
      parts.push({ inline_data: { mime_type: file.type, data: bytes.toString("base64") } });
    }
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ role: "user", parts }], generationConfig: { responseMimeType: "application/json", temperature: 0.1 } }),
      signal: AbortSignal.timeout(30000),
    });
    if (!response.ok) {
      const detail = await response.text();
      return NextResponse.json({ error: `Gemini API: ${response.status} ${detail.slice(0, 400)}` }, { status: 502 });
    }
    const payload = await response.json();
    const output = payload.candidates?.[0]?.content?.parts?.map((part: { text?: string }) => part.text ?? "").join("") ?? "";
    const parsed = JSON.parse(output);
    return NextResponse.json({
      status: parsed.facts?.length ? "success" : "not_found",
      title: parsed.title || null,
      summary: typeof parsed.summary === "string" ? parsed.summary : "",
      facts: Array.isArray(parsed.facts) ? parsed.facts : [],
      warnings: Array.isArray(parsed.warnings) ? parsed.warnings : [],
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Не вдалося проаналізувати матеріали Temu.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
