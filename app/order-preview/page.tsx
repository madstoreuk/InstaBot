"use client";

import { useMemo, useState } from "react";

type Product = {
  id: string;
  name: string;
  variant: string;
  stock: number;
};

type Line = Product & {
  quantity: number;
  price: string;
};

const catalogue: Product[] = [
  { id: "bunny", name: "Плюшевий зайчик", variant: "Колір: молочний · 35 см", stock: 4 },
  { id: "pajama", name: "Дитяча піжама", variant: "Розмір: 98", stock: 3 },
  { id: "bear", name: "Ведмедик з бантиком", variant: "Колір: бежевий", stock: 2 },
];

export default function OrderPreviewPage() {
  const [lines, setLines] = useState<Line[]>([]);
  const [prepayment, setPrepayment] = useState("0");
  const [created, setCreated] = useState(false);
  const [copied, setCopied] = useState("");

  const total = useMemo(
    () => lines.reduce((sum, line) => sum + Number(line.price || 0) * line.quantity, 0),
    [lines],
  );
  const paid = Math.max(0, Number(prepayment || 0));
  const remainder = Math.max(0, total - paid);

  const addProduct = (product: Product) => {
    setCreated(false);
    setLines((current) => {
      const existing = current.find((line) => line.id === product.id);
      if (existing) {
        return current.map((line) =>
          line.id === product.id ? { ...line, quantity: line.quantity + 1 } : line,
        );
      }
      return [...current, { ...product, quantity: 1, price: "" }];
    });
  };

  const updateLine = (id: string, patch: Partial<Line>) => {
    setCreated(false);
    setLines((current) => current.map((line) => (line.id === id ? { ...line, ...patch } : line)));
  };

  const copyText = async (value: string, key: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(key);
      window.setTimeout(() => setCopied(""), 1800);
    } catch {
      setCopied("error");
    }
  };

  const canCreate = lines.length > 0 && lines.every((line) => Number(line.price) > 0) && paid <= total;

  return (
    <main className="order-preview">
      <header className="preview-top">
        <a href="/" className="back-link">← До каталогу</a>
        <span className="preview-tag">ВІЗУАЛЬНИЙ ПРОТОТИП</span>
      </header>

      <div className="preview-content">
        <div className="intro">
          <p className="eyebrow">КАРТКА ЗАМОВЛЕННЯ</p>
          <h1>Нове замовлення</h1>
          <p>Формуємо внутрішню картку з каталогу. Дані покупця зараз не обов’язкові.</p>
        </div>

        {created ? (
          <section className="created-card">
            <div className="created-icon">✓</div>
            <p className="eyebrow">КАРТКУ СТВОРЕНО · ДЕМО</p>
            <h2>Замовлення №1048</h2>
            <p className="created-note">Цей номер приклад для прототипу. У робочій версії номер генеруватиметься системою.</p>
            <div className="copy-row">
              <div><span>Номер замовлення</span><strong>№1048</strong></div>
              <button onClick={() => copyText("1048", "number")}>{copied === "number" ? "Скопійовано" : "Копіювати номер"}</button>
            </div>
            <div className="copy-message">
              <span>Текст для покупця</span>
              <p>Ваше замовлення №1048 прийнято. Дякуємо! 💛</p>
              <button onClick={() => copyText("Ваше замовлення №1048 прийнято. Дякуємо! 💛", "message")}>{copied === "message" ? "Скопійовано" : "Копіювати текст"}</button>
            </div>
            <button className="primary wide" onClick={() => { setCreated(false); setLines([]); setPrepayment("0"); }}>Створити ще одне</button>
          </section>
        ) : (
          <>
            <section className="section-card">
              <div className="section-heading">
                <div><h2>1. Оберіть товари</h2><p>Можна додати декілька позицій</p></div>
                <span className="step">01</span>
              </div>
              <div className="catalogue-list">
                {catalogue.map((product) => {
                  const added = lines.some((line) => line.id === product.id);
                  return (
                    <article className="catalogue-item" key={product.id}>
                      <div className="product-placeholder">{product.id === "bunny" ? "🐰" : product.id === "pajama" ? "🧸" : "🐻"}</div>
                      <div className="product-info">
                        <strong>{product.name}</strong>
                        <span>{product.variant}</span>
                        <small>Фізично є: {product.stock}</small>
                      </div>
                      <button className={added ? "add-button added" : "add-button"} onClick={() => addProduct(product)}>{added ? "＋ Ще" : "＋ Додати"}</button>
                    </article>
                  );
                })}
              </div>
            </section>

            <section className="section-card">
              <div className="section-heading">
                <div><h2>2. Склад замовлення</h2><p>Ціну вказуємо окремо для кожної позиції</p></div>
                <span className="step">02</span>
              </div>
              {lines.length === 0 ? (
                <div className="empty-lines">Поки нічого не додано. Оберіть товар вище.</div>
              ) : (
                <div className="order-lines">
                  {lines.map((line) => (
                    <article className="order-line" key={line.id}>
                      <div className="line-heading"><div><strong>{line.name}</strong><span>{line.variant}</span></div><button className="remove" onClick={() => setLines((current) => current.filter((item) => item.id !== line.id))}>Видалити</button></div>
                      <div className="line-fields">
                        <label>Кількість<input type="number" min="1" value={line.quantity} onChange={(event) => updateLine(line.id, { quantity: Math.max(1, Number(event.target.value)) })} /></label>
                        <label>Ціна за одиницю, ₴<input type="number" min="1" placeholder="Напр. 850" value={line.price} onChange={(event) => updateLine(line.id, { price: event.target.value })} /></label>
                      </div>
                      <div className="line-total">Сума позиції <strong>{(Number(line.price || 0) * line.quantity).toLocaleString("uk-UA")} ₴</strong></div>
                    </article>
                  ))}
                </div>
              )}
            </section>

            <section className="section-card">
              <div className="section-heading">
                <div><h2>3. Оплата</h2><p>Передоплата може бути нульовою</p></div>
                <span className="step">03</span>
              </div>
              <label className="payment-input">Передоплата, ₴<input type="number" min="0" max={total} value={prepayment} onChange={(event) => setPrepayment(event.target.value)} /></label>
              <div className="totals">
                <div><span>Разом</span><strong>{total.toLocaleString("uk-UA")} ₴</strong></div>
                <div><span>Передоплата</span><strong>{paid.toLocaleString("uk-UA")} ₴</strong></div>
                <div className="remainder"><span>Залишок до оплати</span><strong>{remainder.toLocaleString("uk-UA")} ₴</strong></div>
              </div>
            </section>

            <div className="bottom-action">
              <div><span>Сума замовлення</span><strong>{total.toLocaleString("uk-UA")} ₴</strong></div>
              <button className="primary" disabled={!canCreate} onClick={() => setCreated(true)}>Створити картку</button>
            </div>
            <p className="prototype-note">Демо-дані: ця сторінка показує вигляд і взаємодію. Вона ще не записує замовлення в базу та не надсилає повідомлення в Instagram.</p>
          </>
        )}
      </div>

      <style jsx>{`
        .order-preview{min-height:100vh;background:#f6f7fb;color:#202438;padding-bottom:40px;font-family:Inter,ui-sans-serif,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
        .preview-top{height:58px;background:#fff;border-bottom:1px solid #eceef4;display:flex;align-items:center;justify-content:space-between;padding:0 max(18px,calc((100vw - 760px)/2))}
        .back-link{color:#6554c7;text-decoration:none;font-size:13px;font-weight:650}
        .preview-tag{font-size:9px;letter-spacing:1px;color:#89899a;font-weight:800}
        .preview-content{width:min(100% - 32px,680px);margin:0 auto;padding:28px 0}
        .intro{margin-bottom:20px}.eyebrow{font-size:10px;letter-spacing:1.2px;font-weight:800;color:#89899a;margin:0 0 8px}
        h1{font-size:27px;letter-spacing:-.8px;margin:0}.intro>p:last-child{font-size:13px;color:#85899b;line-height:1.5;margin:8px 0 0}
        .section-card,.created-card{background:#fff;border:1px solid #eceef4;border-radius:15px;padding:18px;margin-bottom:13px}
        .section-heading{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:13px}.section-heading h2{font-size:15px;margin:0}.section-heading p{font-size:11px;color:#85899b;margin:5px 0 0}.step{font-size:10px;font-weight:800;color:#7257e8;background:#f0edff;border-radius:8px;padding:6px 8px}
        .catalogue-list{display:grid}.catalogue-item{display:flex;align-items:center;gap:11px;padding:11px 0;border-top:1px solid #f0f0f4}.product-placeholder{width:45px;height:45px;display:grid;place-items:center;background:#f6f4fb;border-radius:11px;font-size:23px;flex-shrink:0}
        .product-info{min-width:0;flex:1}.product-info strong,.product-info span,.product-info small{display:block}.product-info strong{font-size:12px}.product-info span{font-size:10px;color:#85899b;margin-top:4px}.product-info small{font-size:10px;color:#21966a;margin-top:4px}
        button{font:inherit;cursor:pointer}.add-button{border:1px solid #e3defb;background:#f7f5ff;color:#6853d3;border-radius:9px;padding:9px 10px;font-size:10px;font-weight:750;white-space:nowrap}.add-button.added{background:#fff;border-color:#eceef4;color:#777}
        .empty-lines{padding:20px 8px;text-align:center;color:#999;font-size:12px;background:#fafafd;border-radius:10px}
        .order-line{padding:13px 0;border-top:1px solid #f0f0f4}.line-heading{display:flex;justify-content:space-between;gap:10px}.line-heading strong,.line-heading span{display:block}.line-heading strong{font-size:12px}.line-heading span{font-size:10px;color:#85899b;margin-top:4px}.remove{border:0;background:none;color:#b56b6b;font-size:10px}
        .line-fields{display:grid;grid-template-columns:1fr 1.5fr;gap:10px;margin-top:12px}.line-fields label,.payment-input{font-size:10px;color:#6f7282;font-weight:650}.line-fields input,.payment-input input{display:block;width:100%;margin-top:6px;padding:11px;border:1px solid #e4e5ec;border-radius:9px;font-size:13px;color:#202438;background:#fff;min-width:0}
        .line-total{display:flex;justify-content:space-between;align-items:center;margin-top:10px;font-size:10px;color:#85899b}.line-total strong{font-size:12px;color:#202438}
        .payment-input{display:block;max-width:260px}.totals{border-top:1px solid #f0f0f4;margin-top:16px;padding-top:12px;display:grid;gap:10px}.totals>div{display:flex;justify-content:space-between;font-size:11px;color:#85899b}.totals strong{color:#202438;font-size:12px}.totals .remainder{padding-top:10px;border-top:1px dashed #e6e6ed;color:#202438;font-weight:700}
        .bottom-action{position:sticky;bottom:10px;display:flex;align-items:center;justify-content:space-between;gap:12px;background:#fff;border:1px solid #e8e8ef;box-shadow:0 8px 28px #20243812;border-radius:14px;padding:12px 14px;margin-top:16px}.bottom-action span,.bottom-action strong{display:block}.bottom-action span{font-size:9px;color:#85899b}.bottom-action strong{font-size:16px;margin-top:3px}.primary{border:0;border-radius:10px;background:#7257e8;color:#fff;padding:13px 17px;font-size:11px;font-weight:750}.primary:disabled{opacity:.4;cursor:not-allowed}.wide{width:100%;margin-top:16px}
        .prototype-note{font-size:10px;color:#9a9baa;line-height:1.5;text-align:center;margin:12px 8px}.created-card{margin-top:12px}.created-icon{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;background:#eaf8f1;color:#21966a;font-size:21px;margin-bottom:14px}.created-card h2{font-size:22px;margin:0}.created-note{font-size:11px;line-height:1.5;color:#85899b}.copy-row,.copy-message{border:1px solid #eceef4;border-radius:11px;padding:13px;margin-top:12px}.copy-row{display:flex;align-items:center;justify-content:space-between;gap:12px}.copy-row span,.copy-row strong,.copy-message>span{display:block}.copy-row span,.copy-message>span{font-size:10px;color:#85899b}.copy-row strong{font-size:17px;margin-top:4px}.copy-row button,.copy-message button{border:1px solid #e3defb;background:#f7f5ff;color:#6853d3;border-radius:8px;padding:9px 10px;font-size:10px;font-weight:750}.copy-message p{font-size:13px;line-height:1.5;margin:8px 0 12px}
        @media(max-width:480px){.preview-content{padding-top:22px}.section-card,.created-card{padding:15px;border-radius:13px}.intro h1{font-size:24px}.product-placeholder{width:40px;height:40px}.add-button{padding:8px}.line-fields{grid-template-columns:.8fr 1.2fr}.bottom-action{bottom:8px}.copy-row{align-items:flex-start;flex-direction:column}.copy-row button{width:100%}}
      `}</style>
    </main>
  );
}
