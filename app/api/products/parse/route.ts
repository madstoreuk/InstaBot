import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { inspectSupplierPage } from "@/lib/supplier-parser";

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

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Некоректний запит. Оновіть сторінку та спробуйте ще раз." }, { status: 400 });
    }
    if (!body || typeof body !== "object" || !("url" in body) ||
      typeof body.url !== "string" || body.url.length > 2048) {
      return NextResponse.json({ error: "Вкажіть коректне посилання на товар." }, { status: 400 });
    }

    const result = await inspectSupplierPage(body.url);
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Не вдалося обробити сторінку постачальника.";
    const status = message.startsWith("Gemini API:") ? 502 :
      /timed out|timeout|aborted/i.test(message) ? 504 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
