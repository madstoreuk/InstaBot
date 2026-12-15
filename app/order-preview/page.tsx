"use client";

import { useEffect, useMemo, useState } from "react";

type Size = { id: string; label: string; stock: number };
type Color = { id: string; label: string; stock?: number; sizes?: Size[] };
type Product = {
  id: string;
  name: string;
  kind: string;
  stock?: number;
  colors?: Color[];
  sizes?: Size[];
};
type Line = {
  key: string;
  productId: string;
  colorId: string | null;
  sizeId: string | null;
  name: string;
  variant: string;
  stockAtAdd: number;
  quantity: number;
  price: string;
};

function getAvailable(product: Product, colorId: string, sizeId: string) {
  if (product.colors?.length) {
    const color = product.colors.find((item) => item.id === colorId) ?? product.colors[0];
    if (color.sizes?.length) return color.sizes.find((item) => item.id === sizeId)?.stock ?? 0;
    return color.stock ?? 0;
  }
  if (product.sizes?.length) return product.sizes.find((item) => item.id === sizeId)?.stock ?? 0;
  return product.stock ?? 0;
}

export default function OrderPreviewPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [stockBusy, setStockBusy] = useState(false);
  const [stockQuantity, setStockQuantity] = useState("1");
  const [selectedColors, setSelectedColors] = useState<Record<string, string>>({});
  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>({});
  const [lines, setLines] = useState<Line[]>([]);
  const [prepayment, setPrepayment] = useState("0");
  const [createdOrder, setCreatedOrder] = useState<number | null>(null);
  const [copied, setCopied] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => { void refreshProducts(); }, []);

  const refreshProducts = async () => {
    try {
      const response = await fetch("/api/products", { cache: "no-store" });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Не вдалося завантажити товари.");
      const mapped: Product[] = (payload.products ?? []).map((item: any) => {
        const colors = (item.product_colors ?? []).map((color: any) => ({
          id: color.id, label: color.name, stock: color.stock_quantity,
          sizes: (color.product_sizes ?? []).map((size: any) => ({ id: size.id, label: size.name, stock: size.stock_quantity })),
        }));
        const sizes = (item.product_sizes ?? []).filter((size: any) => !size.color_id)
          .map((size: any) => ({ id: size.id, label: size.name, stock: size.stock_quantity }));
        const kind = colors.length ? (colors.some((color: any) => color.sizes?.length) ? "Кольори з власними розмірами" : "Кілька кольорів")
          : sizes.length ? "Тільки розміри" : "Без кольорів і розмірів";
        return { id: item.id, name: item.name, kind, stock: item.stock_quantity, colors, sizes };
      });
      setProducts(mapped);
      setLoadError("");
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Помилка завантаження.");
    } finally {
      setLoading(false);
    }
  };

  const applyStockMovement = async (product: Product, movementType: "receipt" | "adjustment", sign: 1 | -1) => {
    const selected = selectionFor(product);
    const quantity = Math.floor(Number(stockQuantity));
    if (!Number.isSafeInteger(quantity) || quantity < 1) { setNotice("Вкажіть кількість від 1."); return; }
    setStockBusy(true);
    setNotice("");
    try {
      const response = await fetch("/api/inventory/movements", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product_id: product.id, color_id: selected.color?.id ?? null, size_id: selected.size?.id ?? null,
          movement_type: movementType, quantity_delta: quantity * sign,
          note: movementType === "receipt" ? "Тестове надходження" : "Тестове ручне коригування",
        }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Не вдалося змінити залишок.");
      await refreshProducts();
      setNotice(movementType === "receipt" ? "Надходження записано, залишок оновлено." : "Коригування записано, залишок оновлено.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Помилка складської операції.");
    } finally {
      setStockBusy(false);
    }
  };

  const total = useMemo(() => lines.reduce((sum, line) => sum + Number(line.price || 0) * line.quantity, 0), [lines]);
  const paid = Math.max(0, Number(prepayment || 0));
  const remainder = Math.max(0, total - paid);

  const selectionFor = (product: Product) => {
    const color = product.colors?.find((item) => item.id === selectedColors[product.id]) ?? product.colors?.[0];
    const size = (color?.sizes ?? product.sizes ?? []).find((item) => item.id === selectedSizes[product.id]) ?? (color?.sizes ?? product.sizes ?? [])[0];
    const variant = [color?.label, size?.label ? `Розмір ${size.label}` : ""].filter(Boolean).join(" · ") || "Без варіантів";
    const key = [product.id, color?.id ?? "", size?.id ?? ""].join(":");
    return { color, size, variant, key, stock: getAvailable(product, color?.id ?? "", size?.id ?? "") };
  };

  const addProduct = (product: Product) => {
    const selected = selectionFor(product);
    if (selected.stock < 1) { setNotice("Цього варіанта зараз немає в наявності."); return; }
    setNotice("");
    setCreatedOrder(null);
    setLines((current) => {
      const existing = current.find((line) => line.key === selected.key);
      if (existing) {
        if (existing.quantity >= selected.stock) { setNotice("Не можна додати більше, ніж є на складі."); return current; }
        return current.map((line) => line.key === selected.key ? { ...line, quantity: line.quantity + 1 } : line);
      }
      return [...current, { key: selected.key, productId: product.id, colorId: selected.color?.id ?? null, sizeId: selected.size?.id ?? null, name: product.name, variant: selected.variant, stockAtAdd: selected.stock, quantity: 1, price: "" }];
    });
  };

  const updateLine = (key: string, patch: Partial<Line>) => {
    setCreatedOrder(null);
    setLines((current) => current.map((line) => line.key === key ? { ...line, ...patch } : line));
  };

  const copyText = async (value: string, key: string) => {
    try { await navigator.clipboard.writeText(value); setCopied(key); window.setTimeout(() => setCopied(""), 1600); }
    catch { setCopied("error"); }
  };

  const canCreate = lines.length > 0 && lines.every((line) => Number(line.price) > 0 && line.quantity <= line.stockAtAdd) && Number(prepayment) >= 0 && paid <= total;
  const commitOrder = async () => {
    if (!canCreate || saving) return;
    setSaving(true);
    setNotice("");
    try {
      const response = await fetch("/api/orders/catalog", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prepayment: paid,
          lines: lines.map((line) => ({
            product_id: line.productId, color_id: line.colorId, size_id: line.sizeId,
            product_name: line.name, variant_snapshot: line.variant,
            unit_price: Number(line.price), quantity: line.quantity,
          })),
        }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Не вдалося створити замовлення.");
      setCreatedOrder(Number(payload.order.order_number));
      await refreshProducts();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Помилка створення замовлення.");
    } finally {
      setSaving(false);
    }
  };

  const resetForNext = () => { setLines([]); setPrepayment("0"); setCreatedOrder(null); setNotice(""); };

  return (
    <main className="order-preview">
      <header className="preview-top"><a href="/" className="back-link">← До адмінки</a><span className="preview-tag">ТЕСТОВИЙ КАТАЛОГ · PREVIEW</span></header>
      <div className="preview-content">
        <div className="intro"><p className="eyebrow">ПЕРЕВІРКА КАТАЛОГУ ТА ЗАМОВЛЕННЯ</p><h1>Тестові товари</h1><p>Тестові записи з бази даних. Замовлення та складські операції зберігаються.</p></div>
        {createdOrder !== null ? (
          <section className="created-card">
            <div className="created-icon">✓</div><p className="eyebrow">ЗАМОВЛЕННЯ ЗАПИСАНО</p><h2>Замовлення №{createdOrder}</h2>
            <p className="created-note">Замовлення збережене в базі, залишки списані та записані в історію складу.</p>
            <div className="copy-row"><div><span>Номер замовлення</span><strong>№{createdOrder}</strong></div><button onClick={() => copyText(String(createdOrder), "number")}>{copied === "number" ? "Скопійовано" : "Копіювати номер"}</button></div>
            <div className="copy-message"><span>Текст для покупця</span><p>Ваше замовлення №{createdOrder} прийнято. Дякуємо! 💛</p><button onClick={() => copyText(`Ваше замовлення №${createdOrder} прийнято. Дякуємо! 💛`, "message")}>{copied === "message" ? "Скопійовано" : "Копіювати текст"}</button></div>
            <button className="primary wide" onClick={resetForNext}>Перевірити наступне замовлення</button>
          </section>
        ) : (
          <>
            <section className="section-card">
              <div className="section-heading"><div><h2>Каталог для тестування</h2><p>Тестові товари з бази Supabase</p></div><span className="step">01</span></div>
              {loading ? <p>Завантаження товарів…</p> : loadError ? <p className="notice">{loadError}</p> : null}
              <div className="catalogue-list">
                {products.map((product) => {
                  const selected = selectionFor(product);
                  const color = selected.color;
                  const sizeOptions = color?.sizes ?? product.sizes ?? [];
                  return <article className="catalogue-item" key={product.id}>
                    <div className="product-placeholder">▧</div>
                    <div className="product-info">
                      <strong>{product.name}</strong><span>{product.kind}</span>
                      {product.colors?.length ? <div className="variant-block"><small>Колір</small><div className="chips">{product.colors.map((item) => <button key={item.id} className={color?.id === item.id ? "chip selected" : "chip"} onClick={() => { setSelectedColors((old) => ({ ...old, [product.id]: item.id })); setSelectedSizes((old) => ({ ...old, [product.id]: item.sizes?.[0]?.id ?? "" })); }}>{item.label}</button>)}</div></div> : null}
                      {sizeOptions.length ? <div className="variant-block"><small>Розмір</small><div className="chips">{sizeOptions.map((item) => <button key={item.id} disabled={item.stock < 1} className={(selected.size?.id === item.id ? "chip selected " : "chip ") + (item.stock < 1 ? "unavailable" : "")} onClick={() => setSelectedSizes((old) => ({ ...old, [product.id]: item.id }))}>{item.label} <span>{item.stock}</span></button>)}</div></div> : null}
                      <small className="stock-line">Фізично є: <b>{selected.stock}</b></small>
                    </div>
                    <div className="product-actions"><button className="add-button" disabled={selected.stock < 1} onClick={() => addProduct(product)}>＋ Додати</button><div className="stock-actions"><input aria-label="Кількість складської операції" type="number" min="1" value={stockQuantity} onChange={(event) => setStockQuantity(event.target.value)} /><button disabled={stockBusy} onClick={() => applyStockMovement(product, "receipt", 1)}>＋ Надходження</button><button disabled={stockBusy} onClick={() => applyStockMovement(product, "adjustment", 1)}>＋ Коригувати</button><button disabled={stockBusy || selected.stock < Number(stockQuantity)} onClick={() => applyStockMovement(product, "adjustment", -1)}>− Коригувати</button></div></div>
                  </article>;
                })}
              </div>
            </section>
            <section className="section-card">
              <div className="section-heading"><div><h2>Склад замовлення</h2><p>Кожен вибраний колір/розмір — окрема позиція</p></div><span className="step">02</span></div>
              {lines.length === 0 ? <div className="empty-lines">Оберіть товари та їхні варіанти вище.</div> : <div className="order-lines">{lines.map((line) => <article className="order-line" key={line.key}>
                <div className="line-heading"><div><strong>{line.name}</strong><span>{line.variant} · доступно при додаванні: {line.stockAtAdd}</span></div><button className="remove" onClick={() => setLines((current) => current.filter((item) => item.key !== line.key))}>Видалити</button></div>
                <div className="line-fields"><label>Кількість<input type="number" min="1" max={line.stockAtAdd} value={line.quantity} onChange={(event) => updateLine(line.key, { quantity: Math.min(line.stockAtAdd, Math.max(1, Number(event.target.value) || 1)) })} /></label><label>Ціна за одиницю, ₴<input type="number" min="1" placeholder="Напр. 850" value={line.price} onChange={(event) => updateLine(line.key, { price: event.target.value })} /></label></div>
                <div className="line-total"><span>Сума позиції</span><strong>{(Number(line.price || 0) * line.quantity).toLocaleString("uk-UA")} ₴</strong></div>
              </article>)}</div>}
            </section>
            <section className="section-card">
              <div className="section-heading"><div><h2>Оплата</h2><p>Передоплата може бути нульовою</p></div><span className="step">03</span></div>
              <label className="payment-input">Передоплата, ₴<input type="number" min="0" max={total} value={prepayment} onChange={(event) => setPrepayment(event.target.value)} /></label>
              <div className="totals"><div><span>Разом</span><strong>{total.toLocaleString("uk-UA")} ₴</strong></div><div><span>Передоплата</span><strong>{paid.toLocaleString("uk-UA")} ₴</strong></div><div className="remainder"><span>Залишок до оплати</span><strong>{remainder.toLocaleString("uk-UA")} ₴</strong></div></div>
            </section>
            {notice && <p className="notice">{notice}</p>}
            <div className="bottom-action"><div><span>Сума замовлення</span><strong>{total.toLocaleString("uk-UA")} ₴</strong></div><button className="primary" disabled={!canCreate || saving} onClick={commitOrder}>{saving ? "Зберігаємо…" : "Створити замовлення"}</button></div>
            <p className="prototype-note">Тестові операції записуються в базу даних. Тестові товари мають позначку [ТЕСТ] і можуть бути видалені після перевірки.</p>
          </>
        )}
      </div>
      <style jsx>{`
        .order-preview{min-height:100vh;background:#f6f7fb;color:#202438;padding-bottom:40px;font-family:Inter,ui-sans-serif,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
        .preview-top{height:58px;background:#fff;border-bottom:1px solid #eceef4;display:flex;align-items:center;justify-content:space-between;padding:0 max(18px,calc((100vw - 900px)/2))}
        .back-link{color:#6554c7;text-decoration:none;font-size:13px;font-weight:700}.preview-tag{font-size:10px;letter-spacing:1px;color:#89899a;font-weight:800}
        .preview-content{width:min(100% - 32px,900px);margin:0 auto;padding:28px 0}.intro{margin-bottom:20px}.eyebrow{font-size:10px;letter-spacing:1.2px;font-weight:800;color:#89899a;margin:0 0 8px}
        h1{font-size:28px;letter-spacing:-.8px;margin:0}.intro>p:last-child{font-size:13px;color:#85899b;line-height:1.5;margin:8px 0 0}
        .section-card,.created-card{background:#fff;border:1px solid #eceef4;border-radius:15px;padding:20px;margin-bottom:14px}.section-heading{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:14px}.section-heading h2{font-size:16px;margin:0}.section-heading p{font-size:12px;color:#85899b;margin:5px 0 0}.step{font-size:10px;font-weight:800;color:#7257e8;background:#f0edff;border-radius:8px;padding:6px 8px}
        .catalogue-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.catalogue-item{display:flex;align-items:flex-start;gap:12px;padding:14px;border:1px solid #eff0f5;border-radius:12px;min-width:0}.product-placeholder{width:42px;height:42px;display:grid;place-items:center;background:#f6f4fb;border-radius:10px;font-size:20px;flex-shrink:0;color:#85899b}.product-info{min-width:0;flex:1}.product-info>strong,.product-info>span,.product-info>small{display:block}.product-info>strong{font-size:13px}.product-info>span{font-size:11px;color:#85899b;margin-top:4px}.variant-block{margin-top:10px}.variant-block>small{font-size:10px;color:#777b8b;font-weight:700}.chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:5px}.chip{border:1px solid #e4e5ed;background:#fff;color:#4c5060;border-radius:8px;padding:7px 9px;font-size:11px;min-height:34px}.chip.selected{border-color:#7660df;background:#f2efff;color:#5e4ac7}.chip:disabled,.chip.unavailable{opacity:.4;text-decoration:line-through}.chip span{color:#8b8d9a;margin-left:3px}.stock-line{display:block;margin-top:10px;color:#85899b;font-size:11px}.stock-line b{color:#21966a}.add-button{border:1px solid #e3defb;background:#f7f5ff;color:#6853d3;border-radius:9px;padding:9px 10px;font-size:11px;font-weight:750;white-space:nowrap}.add-button:disabled{opacity:.35}.product-actions{display:flex;flex-direction:column;gap:8px}.stock-actions{display:grid;gap:5px}.stock-actions input{width:58px;padding:7px;border:1px solid #e4e5ed;border-radius:7px}.stock-actions button{border:1px solid #e4e5ed;background:#fff;border-radius:7px;padding:7px;font-size:10px}.stock-actions button:disabled{opacity:.4}
        .empty-lines{padding:22px 8px;text-align:center;color:#999;font-size:12px;background:#fafafd;border-radius:10px}.order-line{padding:14px 0;border-top:1px solid #f0f0f4}.line-heading{display:flex;justify-content:space-between;gap:10px}.line-heading strong,.line-heading span{display:block}.line-heading strong{font-size:13px}.line-heading span{font-size:11px;color:#85899b;margin-top:4px}.remove{border:0;background:none;color:#b56b6b;font-size:11px}.line-fields{display:grid;grid-template-columns:1fr 1.5fr;gap:12px;margin-top:12px}.line-fields label,.payment-input{font-size:11px;color:#6f7282;font-weight:650}.line-fields input,.payment-input input{display:block;width:100%;margin-top:6px;padding:12px;border:1px solid #e4e5ec;border-radius:9px;font-size:14px;color:#202438;background:#fff;min-width:0}.line-total{display:flex;justify-content:space-between;align-items:center;margin-top:10px;font-size:11px;color:#85899b}.line-total strong{font-size:13px;color:#202438}
        .payment-input{display:block;max-width:280px}.totals{border-top:1px solid #f0f0f4;margin-top:16px;padding-top:12px;display:grid;gap:10px}.totals>div{display:flex;justify-content:space-between;font-size:12px;color:#85899b}.totals strong{color:#202438;font-size:13px}.totals .remainder{padding-top:10px;border-top:1px dashed #e6e6ed;color:#202438;font-weight:700}
        .bottom-action{position:sticky;bottom:10px;display:flex;align-items:center;justify-content:space-between;gap:12px;background:#fff;border:1px solid #e8e8ef;box-shadow:0 8px 28px #20243812;border-radius:14px;padding:13px 16px;margin-top:16px}.bottom-action span,.bottom-action strong{display:block}.bottom-action span{font-size:10px;color:#85899b}.bottom-action strong{font-size:17px;margin-top:3px}.primary{border:0;border-radius:10px;background:#7257e8;color:#fff;padding:14px 18px;font-size:12px;font-weight:750}.primary:disabled{opacity:.4;cursor:not-allowed}.wide{width:100%;margin-top:16px}.notice{padding:10px 12px;background:#fff5e9;border-radius:9px;color:#95601d;font-size:12px}
        .prototype-note{font-size:11px;color:#9a9baa;line-height:1.5;text-align:center;margin:12px 8px}.created-card{max-width:600px;margin:12px auto}.created-icon{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;background:#eaf8f1;color:#21966a;font-size:21px;margin-bottom:14px}.created-card h2{font-size:23px;margin:0}.created-note{font-size:12px;line-height:1.5;color:#85899b}.copy-row,.copy-message{border:1px solid #eceef4;border-radius:11px;padding:14px;margin-top:12px}.copy-row{display:flex;align-items:center;justify-content:space-between;gap:12px}.copy-row span,.copy-row strong,.copy-message>span{display:block}.copy-row span,.copy-message>span{font-size:11px;color:#85899b}.copy-row strong{font-size:18px;margin-top:4px}.copy-row button,.copy-message button{border:1px solid #e3defb;background:#f7f5ff;color:#6853d3;border-radius:8px;padding:10px 12px;font-size:11px;font-weight:750}.copy-message p{font-size:14px;line-height:1.5;margin:8px 0 12px}
        @media(max-width:720px){.preview-content{padding-top:20px}.catalogue-list{grid-template-columns:1fr}.section-card,.created-card{padding:15px}.catalogue-item{gap:9px}.product-placeholder{width:36px;height:36px}.bottom-action{bottom:6px;align-items:flex-end}.bottom-action .primary{max-width:62%}}
      `}</style>
    </main>
  );
}
