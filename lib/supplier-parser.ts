import chromium from "@sparticuz/chromium";
import { chromium as playwright } from "playwright-core";

export type SupplierFact = {
  category: string;
  label: string;
  value: string;
  source: "page_text" | "image" | "inference";
  confidence: "high" | "medium" | "low";
};

export type SupplierParseResult = {
  status: "success" | "blocked" | "not_found";
  title: string | null;
  facts: SupplierFact[];
  summary: string;
  warnings: string[];
};

const ALLOWED_HOSTS = ["aliexpress.com", "aliexpress.us"];

function isAllowedSupplierUrl(raw: string) {
  try {
    const url = new URL(raw);
    return url.protocol === "https:" &&
      ALLOWED_HOSTS.some((host) => url.hostname === host || url.hostname.endsWith("." + host));
  } catch {
    return false;
  }
}

export async function inspectSupplierPage(rawUrl: string): Promise<SupplierParseResult> {
  if (new URL(rawUrl).hostname === "temu.com" || new URL(rawUrl).hostname.endsWith(".temu.com")) throw new Error("Для Temu використовуйте аналіз матеріалів сторінки: автоматичне зчитування Temu не ввімкнено без дозволу платформи.");
  if (!isAllowedSupplierUrl(rawUrl)) throw new Error("Дозволені лише HTTPS-посилання AliExpress.");
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("У Vercel Preview ще не додано GEMINI_API_KEY.");

  const browser = await playwright.launch({
    args: chromium.args,
    executablePath: await chromium.executablePath(),
    headless: true,
  });

  try {
    const page = await browser.newPage({
      viewport: { width: 1365, height: 1000 },
      locale: "en-GB",
      timezoneId: "Europe/London",
      deviceScaleFactor: 1,
    });
    await page.goto(rawUrl, { waitUntil: "domcontentloaded", timeout: 20000 });
    await page.waitForTimeout(2500);

    const pageState = await page.evaluate(() => ({
      url: location.href,
      title: document.title,
      text: document.body?.innerText?.slice(0, 26000) ?? "",
      height: Math.max(document.body?.scrollHeight ?? 0, document.documentElement.scrollHeight),
    }));

    const blockedText = /captcha|verify you are human|robot check|unusual traffic|access denied|安全验证|滑动验证/i;
    if (blockedText.test(pageState.title + " " + pageState.text.slice(0, 5000))) {
      return { status: "blocked", title: pageState.title || null, facts: [], summary: "", warnings: ["Сторінка показала CAPTCHA або обмеження доступу. Захист не обходився."] };
    }

    const screenshots: string[] = [];
    const maxShots = 5;
    const step = Math.max(850, Math.floor(pageState.height / maxShots));
    for (let y = 0; y < pageState.height && screenshots.length < maxShots; y += step) {
      await page.evaluate((scrollY) => window.scrollTo(0, scrollY), y);
      await page.waitForTimeout(350);
      const shot = await page.screenshot({ type: "jpeg", quality: 68, fullPage: false });
      screenshots.push(shot.toString("base64"));
    }

    const model = process.env.GEMINI_MODEL || "gemini-3.8-flash";
    const prompt = `Ти — помічник з витягання ФАКТІВ про товар із сторінки постачальника. Проаналізуй видимий текст сторінки та скриншоти. Відповідай українською і поверни лише JSON такого формату:
{"title":string|null,"summary":string,"facts":[{"category":string,"label":string,"value":string,"source":"page_text"|"image"|"inference","confidence":"high"|"medium"|"low"}],"warnings":string[]}
Збирай тільки: матеріали/склад; розміри та виміри; вагу; розмірні таблиці; комплектацію/кількість предметів; властивості, функції й технічні характеристики; використання та догляд; інші конкретні факти, корисні для відповіді покупцю.
Не збирай ціни, знижки, купони, продажі, рейтинг продавця, склад постачальника, SKU чи комбінації варіантів. Не створюй маркетинговий опис. Не вигадуй відсутні значення. Якщо факт не підтверджений, не додавай його як встановлений факт; за потреби додай попередження. Значення з інфографіки позначай source=image. source=inference використовуй лише для обережного висновку, а не для фактичної характеристики. Всі одиниці зберігай як на сторінці; не конвертуй невизначені числа.
Заголовок сторінки: ${pageState.title}
URL: ${pageState.url}
Видимий текст:
${pageState.text}`;

    const parts: Array<Record<string, unknown>> = [{ text: prompt }];
    for (const data of screenshots) parts.push({ inline_data: { mime_type: "image/jpeg", data } });

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts }],
        generationConfig: { responseMimeType: "application/json", temperature: 0.1 },
      }),
      signal: AbortSignal.timeout(25000),
    });
    if (!response.ok) {
      const detail = await response.text();
      throw new Error(`Gemini API: ${response.status} ${detail.slice(0, 500)}`);
    }
    const payload = await response.json();
    const text = payload.candidates?.[0]?.content?.parts?.map((part: { text?: string }) => part.text ?? "").join("") ?? "";
    const parsed = JSON.parse(text) as Omit<SupplierParseResult, "status">;
    return {
      status: parsed.facts?.length ? "success" : "not_found",
      title: parsed.title || pageState.title || null,
      facts: Array.isArray(parsed.facts) ? parsed.facts : [],
      summary: typeof parsed.summary === "string" ? parsed.summary : "",
      warnings: Array.isArray(parsed.warnings) ? parsed.warnings : [],
    };
  } finally {
    await browser.close();
  }
}
