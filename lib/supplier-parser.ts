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
  let parsedUrl: URL;
  try {
    parsedUrl = new URL(rawUrl);
  } catch {
    throw new Error("Додайте коректне HTTPS-посилання на товар AliExpress.");
  }
  if (parsedUrl.hostname === "temu.com" || parsedUrl.hostname.endsWith(".temu.com") || parsedUrl.hostname === "temu.to") {
    throw new Error("Автоматичне зчитування Temu поки не ввімкнено. Використовуйте матеріали, які продавець надав безпосередньо.");
  }
  if (!isAllowedSupplierUrl(rawUrl)) throw new Error("Дозволені лише HTTPS-посилання AliExpress.");
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("У Preview не налаштовано GEMINI_API_KEY.");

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
    await page.waitForTimeout(1800);

    const initialState = await page.evaluate(() => ({
      url: location.href,
      title: document.title,
      text: document.body?.innerText ?? "",
    }));

    const blockedText = /captcha|verify you are human|robot check|unusual traffic|access denied|安全验证|滑动验证/i;
    if (blockedText.test(initialState.title + " " + initialState.text.slice(0, 5000))) {
      return {
        status: "blocked",
        title: initialState.title || null,
        facts: [],
        summary: "",
        warnings: ["Сторінка показала CAPTCHA або обмеження доступу. Захист не обходився."],
      };
    }

    // Read the rendered document text as a person would copy it from the page.
    // Scroll through the page so lazy-loaded sections (including product reviews/overviews)
    // have a chance to appear before the final text is sent to Gemini.
    const textLines = new Set<string>();
    const screenshots: string[] = [];
    const maxScrollSteps = 16;
    let previousHeight = 0;

    for (let step = 0; step < maxScrollSteps; step += 1) {
      const snapshot = await page.evaluate(() => ({
        text: document.body?.innerText ?? "",
        scrollY: window.scrollY,
        viewportHeight: window.innerHeight,
        pageHeight: Math.max(document.body?.scrollHeight ?? 0, document.documentElement.scrollHeight),
      }));

      for (const rawLine of snapshot.text.split(/\r?\n/)) {
        const line = rawLine.trim();
        if (line) textLines.add(line);
      }

      if (step === 0 || step === 4 || step === 8 || step === 12 || step === maxScrollSteps - 1) {
        const shot = await page.screenshot({ type: "jpeg", quality: 68, fullPage: false });
        screenshots.push(shot.toString("base64"));
      }

      const nextY = Math.min(
        snapshot.pageHeight,
        snapshot.scrollY + Math.max(650, Math.floor(snapshot.viewportHeight * 0.8)),
      );
      const atBottom = snapshot.scrollY + snapshot.viewportHeight >= snapshot.pageHeight - 10;
      if (atBottom && snapshot.pageHeight === previousHeight) break;

      previousHeight = snapshot.pageHeight;
      await page.evaluate((y) => window.scrollTo(0, y), nextY);
      await page.waitForTimeout(450);
    }

    // Capture the final state after the last lazy-loaded section has had time to render.
    const finalText = await page.locator("body").innerText().catch(() => "");
    for (const rawLine of finalText.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (line) textLines.add(line);
    }
    const pageText = Array.from(textLines).join("\n").slice(0, 42000);

    if (pageText.length < 120) {
      return {
        status: "not_found",
        title: initialState.title || null,
        facts: [],
        summary: "",
        warnings: ["Браузер не зміг отримати достатньо видимого тексту зі сторінки."],
      };
    }

    const model = process.env.GEMINI_MODEL || "gemini-3.8-flash";
    const prompt = `Ти — помічник з витягання ФАКТІВ про товар із сторінки постачальника. Проаналізуй повний видимий текст сторінки та скриншоти, зокрема блоки огляду/AI Review, якщо вони присутні. Відповідай українською і поверни лише JSON такого формату:
{"title":string|null,"summary":string,"facts":[{"category":string,"label":string,"value":string,"source":"page_text"|"image"|"inference","confidence":"high"|"medium"|"low"}],"warnings":string[]}
Збирай тільки: матеріали/склад; фізичні розміри та виміри; вагу; комплектацію/кількість предметів; властивості, функції й технічні характеристики; використання та догляд; інші конкретні факти, корисні для відповіді покупцю.
Не збирай ціни, знижки, купони, продажі, рейтинг продавця, склад постачальника, SKU чи комбінації варіантів. Не створюй маркетинговий опис. Не вигадуй відсутні значення. Якщо факт не підтверджений, не додавай його як встановлений факт; за потреби додай попередження. Значення з інфографіки позначай source=image. source=inference використовуй лише для обережного висновку, а не для фактичної характеристики. Всі одиниці зберігай як на сторінці; не конвертуй невизначені числа.
Заголовок сторінки: ${initialState.title}
URL: ${initialState.url}
Повний видимий текст сторінки (зібраний під час прокручування):
${pageText}`;

    const parts: Array<Record<string, unknown>> = [{ text: prompt }];
    for (const data of screenshots) {
      parts.push({ inline_data: { mime_type: "image/jpeg", data } });
    }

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
      title: parsed.title || initialState.title || null,
      facts: Array.isArray(parsed.facts) ? parsed.facts : [],
      summary: typeof parsed.summary === "string" ? parsed.summary : "",
      warnings: Array.isArray(parsed.warnings) ? parsed.warnings : [],
    };
  } finally {
    await browser.close();
  }
}
