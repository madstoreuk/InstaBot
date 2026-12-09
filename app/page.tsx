"use client";

import { useEffect, useMemo, useState } from "react";
import { SignOutButton } from "@/components/sign-out-button";

type Variant = { id: number; label: string; stock: string; price: string; active: boolean };
type Product = { id: string; title: string; price: string; source: string; status: "Чернетка" | "Опубліковано"; stock: string; photo: string; variants: Variant[]; supplierUrl?: string; facts?: any[]; description?: string };
type Section = "products" | "orders" | "customers" | "settings";

const navigation: { id: Section; label: string; icon: string }[] = [
  { id: "products", label: "Товари", icon: "▦" }, { id: "orders", label: "Замовлення", icon: "▤" },
  { id: "customers", label: "Діалоги", icon: "◌" }, { id: "settings", label: "Налаштування", icon: "⚙" }
];
const emptyForm = { title: "", price: "", source: "AliExpress", stock: "0", photo: "", description: "", supplierUrl: "" };
const captureBookmarklet = "javascript:(()=>{const imgs=[...document.images].map(i=>i.currentSrc||i.src||i.getAttribute(\"data-src\")).filter(Boolean).filter(u=>{try{const h=new URL(u).hostname;return h===\"alicdn.com\"||h.endsWith(\".alicdn.com\")||h===\"aliexpress-media.com\"||h.endsWith(\".aliexpress-media.com\")}catch{return false}});const data={url:location.href,title:document.title,pageText:(document.body?.innerText||\"\").slice(0,42000),images:[...new Set(imgs)].slice(0,6)};const t=document.createElement(\"textarea\");t.value=JSON.stringify(data);document.body.appendChild(t);t.select();const ok=document.execCommand(\"copy\");t.remove();alert(ok?\"Дані сторінки скопійовано. Поверніться в адмінку та вставте їх у поле парсера.\":\"Не вдалося скопіювати. Спробуйте звичайне копіювання тексту сторінки.\");})()";

export default function Home() {
  const [section, setSection] = useState<Section>("products");
  const [products, setProducts] = useState<Product[]>([]);
  const [parserLoading, setParserLoading] = useState(false);
  const [parserError, setParserError] = useState("");
  const [parserWarnings, setParserWarnings] = useState<string[]>([]);
  const [parsedFacts, setParsedFacts] = useState<any[]>([]);
  const [temuImages, setTemuImages] = useState<File[]>([]);
  const [temuPageText, setTemuPageText] = useState("");
  const [capturedPageData, setCapturedPageData] = useState("");
  const [editing, setEditing] = useState<Product | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [variants, setVariants] = useState<Variant[]>([]);
  const [variantInput, setVariantInput] = useState("");
  const [message, setMessage] = useState("");

  const loadProducts = async () => { const response = await fetch("/api/products"); const payload = await response.json(); if (!response.ok) throw new Error(payload.error || "Не вдалося завантажити товари."); setProducts((payload.products ?? []).map((p: any) => ({ id: p.id, title: p.name, price: String(p.price ?? ""), source: p.supplier_source === "Temu" ? "Temu" : "AliExpress", status: p.is_published ? "Опубліковано" : "Чернетка", stock: String(p.stock_quantity ?? 0), photo: p.product_images?.find((img: any) => img.is_primary)?.image_url || "", variants: [], supplierUrl: p.supplier_url || "", facts: Array.isArray(p.product_facts) ? p.product_facts : [], description: p.description || "" }))); };
  useEffect(() => { loadProducts().catch(error => setMessage(error.message)); }, []);
  const visibleProducts = useMemo(() => products, [products]);
  const openNew = () => { setEditing(null); setForm(emptyForm); setVariants([]); setVariantInput(""); setParsedFacts([]); setTemuImages([]); setTemuPageText(""); setCapturedPageData(""); setParserWarnings([]); setParserError(""); setMessage(""); setEditorOpen(true); };
  const openEdit = (product: Product) => { setEditing(product); setForm({ title: product.title, price: product.price, source: product.source, stock: product.stock, photo: product.photo, description: product.description || "", supplierUrl: product.supplierUrl || "" }); setVariants(product.variants); setVariantInput(""); setParsedFacts(product.facts || []); setTemuImages([]); setTemuPageText(""); setParserWarnings([]); setParserError(""); setMessage(""); setEditorOpen(true); };
  const saveProduct = async () => {
    if (!form.title.trim() || !form.price.trim()) { setMessage("Вкажіть назву та ціну товару."); return; }
    try {
      const response = await fetch("/api/products", { method: editing ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: editing?.id, name: form.title.trim(), price: form.price, description: form.description, short_description: form.description, stock_quantity: form.stock, supplier_url: form.supplierUrl, supplier_source: form.source, product_facts: parsedFacts }) });
      const payload = await response.json(); if (!response.ok) throw new Error(payload.error || "Не вдалося зберегти товар.");
      await loadProducts();
      setEditorOpen(false); setMessage("Товар збережено.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Помилка збереження товару."); }
  };
  const parseSupplier = async () => {
    if (!form.supplierUrl?.trim()) { setParserError("Додайте посилання на товар."); return; }
    setParserLoading(true); setParserError(""); setParserWarnings([]);
    try {
      const response = await fetch("/api/products/parse", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url: form.supplierUrl!.trim() }) });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Не вдалося проаналізувати сторінку.");
      if (payload.status === "blocked") throw new Error(payload.warnings?.[0] || "Сторінка недоступна.");
      setParsedFacts(payload.facts ?? []);
      setParserWarnings(payload.warnings ?? []);
      if (!form.title.trim() && payload.title) setForm(old => ({ ...old, title: payload.title }));
      if (!form.description.trim() && payload.summary) setForm(old => ({ ...old, description: payload.summary }));
      if (!payload.facts?.length) setParserError("На сторінці не знайдено потрібних характеристик.");
    } catch (error) { setParserError(error instanceof Error ? error.message : "Помилка аналізу."); }
    finally { setParserLoading(false); }
  };
  const parseCapturedPage = async () => {
    let captured: any;
    try { captured = JSON.parse(capturedPageData); }
    catch { setParserError("Спочатку вставте скопійовані дані сторінки з браузера."); return; }
    if (!captured?.url || !captured?.pageText) { setParserError("У скопійованих даних немає тексту сторінки."); return; }
    setParserLoading(true); setParserError(""); setParserWarnings([]);
    try {
      const response = await fetch("/api/products/parse-capture", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(captured) });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Не вдалося проаналізувати дані сторінки.");
      setParsedFacts(payload.facts ?? []);
      setParserWarnings(payload.warnings ?? []);
      if (!form.title.trim() && payload.title) setForm(old => ({ ...old, title: payload.title }));
      if (!form.description.trim() && payload.summary) setForm(old => ({ ...old, description: payload.summary }));
      if (!payload.facts?.length) setParserError("У переданих даних не знайдено потрібних характеристик.");
    } catch (error) { setParserError(error instanceof Error ? error.message : "Помилка аналізу сторінки."); }
    finally { setParserLoading(false); }
  };
  const parseTemuMaterials = async () => {
    if (!form.supplierUrl?.trim()) { setParserError("Додайте посилання на товар Temu."); return; }
    if (!temuImages.length) { setParserError("Спочатку додайте скриншоти сторінки Temu."); return; }
    setParserLoading(true); setParserError(""); setParserWarnings([]);
    try {
      const data = new FormData();
      data.append("url", form.supplierUrl.trim());
      data.append("pageText", temuPageText);
      temuImages.forEach(file => data.append("images", file));
      const response = await fetch("/api/products/parse-temu", { method: "POST", body: data });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Не вдалося проаналізувати матеріали Temu.");
      setParsedFacts(payload.facts ?? []);
      setParserWarnings(payload.warnings ?? []);
      if (!form.title.trim() && payload.title) setForm(old => ({ ...old, title: payload.title }));
      if (!form.description.trim() && payload.summary) setForm(old => ({ ...old, description: payload.summary }));
      if (!payload.facts?.length) setParserError("На скриншотах не знайдено достатньо характеристик.");
    } catch (error) { setParserError(error instanceof Error ? error.message : "Помилка аналізу Temu."); }
    finally { setParserLoading(false); }
  };
  const addVariant = () => {
    if (!variantInput.trim()) return;
    setVariants(old => [...old, { id: Date.now(), label: variantInput.trim(), stock: "0", price: "", active: true }]);
    setVariantInput("");
  };
  const updateVariant = (id: number, patch: Partial<Variant>) => setVariants(old => old.map(v => v.id === id ? { ...v, ...patch } : v));
  const title = navigation.find(item => item.id === section)?.label ?? "Товари";

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="/" aria-label="InstaBot головна"><span className="brand-mark">i</span><span><strong>InstaBot</strong><small>Панель магазину</small></span></a>
        <div className="side-label">КЕРУВАННЯ</div>
        <nav className="nav-list" aria-label="Головна навігація">
          {navigation.map(item => <button key={item.id} className={section === item.id ? "nav-item active" : "nav-item"} onClick={() => setSection(item.id)} type="button"><span className="nav-icon">{item.icon}</span>{item.label}</button>)}
        </nav>
        <div className="sidebar-bottom"><span className="status-dot" /><span>Preview · робоче середовище</span></div>
      </aside>
      <section className="main-area">
        <header className="topbar"><div className="mobile-brand"><span className="brand-mark">i</span><strong>InstaBot</strong></div><div className="breadcrumb">Магазин <span>/</span> {title}</div><div className="manager"><span className="avatar">М</span><span>Менеджер</span><SignOutButton /></div></header>
        <div className="content">
          <div className="page-heading"><div><p className="eyebrow">РОБОЧИЙ ПРОСТІР</p><h1>{title}</h1><p className="subheading">Товари магазину та їхня наявність для відповідей покупцям у Direct.</p></div>{section === "products" && <button className="primary-button" type="button" onClick={openNew}>＋ Додати товар</button>}</div>
          {section === "products" && <>
            {message && <div className="success-message">{message}</div>}
            <div className="stats-grid">
              <article className="stat-card"><span>Усього товарів</span><strong>{visibleProducts.length}</strong><small>У каталозі</small></article>
              <article className="stat-card"><span>Опубліковано</span><strong>{visibleProducts.filter(p => p.status === "Опубліковано").length}</strong><small>Збережені товари</small></article>
              <article className="stat-card"><span>В наявності</span><strong>{visibleProducts.filter(p => Number(p.stock) > 0 || p.variants.some(v => Number(v.stock) > 0)).length}</strong><small>За фізичним залишком</small></article>
            </div>
            <section className="panel">
              <div className="panel-heading"><div><h2>Каталог товарів</h2><p>Натисніть на товар, щоб відкрити редактор</p></div><span className="count-pill">{visibleProducts.length} товарів</span></div>
              {visibleProducts.length === 0 ? <div className="empty-state"><div className="empty-icon">▦</div><h3>Каталог поки порожній</h3><p>Додайте перший товар вручну. Посилання на AliExpress або Temu можна зберегти як джерело.</p></div> :
                <div className="product-list">{visibleProducts.map(p => <button type="button" className="product-row" key={p.id} onClick={() => openEdit(p)}><span className="product-thumb">{p.photo ? <img src={p.photo} alt="" /> : "▧"}</span><span className="product-main"><span className="product-title-line"><strong>{p.title}</strong>{(p.source === "AliExpress" || p.source === "Temu") && <span className={`source-badge ${p.source === "Temu" ? "temu" : "aliexpress"}`}>{p.source}</span>}</span><small>{p.variants.length ? p.variants.length + " варіантів" : "Без варіантів"}</small></span><span className="product-price">{Number(p.price).toLocaleString("uk-UA")} ₴</span><span className={p.status === "Опубліковано" ? "status published" : "status draft"}>{p.status}</span><span className="row-arrow">›</span></button>)}</div>}
            </section>
          </>}
          {section === "orders" && <EmptySection title="Замовлення" description="Тут з’являтимуться замовлення та їхній статус. Підключимо після базового каталогу." />}
          {section === "customers" && <DialogHandoffSection />}
          {section === "settings" && <EmptySection title="Налаштування магазину" description="Підключення Instagram та правила магазину налаштуємо окремим кроком." />}
          <footer className="footer">InstaBot <span>•</span> Адмін-панель магазину</footer>
        </div>
      </section>
      <nav className="mobile-nav" aria-label="Мобільна навігація">{navigation.map(item => <button key={item.id} className={section === item.id ? "mobile-nav-item active" : "mobile-nav-item"} onClick={() => setSection(item.id)} type="button"><span>{item.icon}</span><small>{item.label}</small></button>)}</nav>

      {editorOpen && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setEditorOpen(false); }}>
        <section className="editor-modal" role="dialog" aria-modal="true" aria-labelledby="editor-title">
          <div className="editor-header"><div><p className="eyebrow">КАРТКА ТОВАРУ</p><h2 id="editor-title">{editing ? "Редагувати товар" : "Новий товар"}</h2></div><button className="close-button" type="button" onClick={() => setEditorOpen(false)}>×</button></div>
          <div className="editor-body">
            <label className="field-label">Назва товару<input value={form.title} onChange={e => setForm({...form, title:e.target.value})} placeholder="Наприклад, інтерактивна іграшка" /></label>
            <div className="field-grid"><label className="field-label">Ціна продажу, ₴<input type="number" min="0" value={form.price} onChange={e => setForm({...form, price:e.target.value})} placeholder="890" /></label><label className="field-label">Джерело товару<select value={form.source} onChange={e => setForm({...form, source:e.target.value})}><option>AliExpress</option><option>Temu</option></select></label></div>
            <label className="field-label">Посилання на фото<input value={form.photo} onChange={e => setForm({...form, photo:e.target.value})} placeholder="https://..." /></label>
            <div className="supplier-parser-box">
              <label className="field-label">Посилання на товар постачальника<input value={form.supplierUrl || ""} onChange={e => setForm({...form, supplierUrl:e.target.value, source:(e.target.value.includes("temu.com") || e.target.value.includes("temu.to")) ? "Temu" : e.target.value.includes("aliexpress") ? "AliExpress" : form.source})} placeholder="https://www.aliexpress.com/item/..." /></label>
              {form.source === "Temu" ? <>
                <a className="secondary-button temu-open-link" href={form.supplierUrl || "https://www.temu.com/"} target="_blank" rel="noreferrer">Відкрити товар на Temu ↗</a>
                <label className="field-label">Матеріали від продавця / фото товару<input type="file" accept="image/*" multiple onChange={e => setTemuImages(Array.from(e.target.files || []).slice(0,8))} /></label>
                <small className="parser-help">Попросіть продавця надіслати фото, інфографіку або таблицю характеристик. Також можна додати власні фото товару чи упаковки. До 8 зображень, загальний розмір — до 4 МБ.</small>
                <label className="field-label">Текст або характеристики від продавця (необов’язково)<textarea value={temuPageText} onChange={e => setTemuPageText(e.target.value)} rows={3} placeholder="Вставте текст характеристик, який надіслав продавець" /></label>
                <button className="secondary-button" type="button" onClick={parseTemuMaterials} disabled={parserLoading || !temuImages.length}>{parserLoading ? "Аналізуємо матеріали…" : `Проаналізувати матеріали товару (${temuImages.length})`}</button>
              </> : <><button className="secondary-button" type="button" onClick={parseSupplier} disabled={parserLoading}>{parserLoading ? "Аналізуємо сторінку…" : "Зібрати характеристики"}</button>
                <div className="capture-help">
                  <strong>Якщо AliExpress блокує серверний браузер</strong>
                  <p>Відкрийте товар у звичайному Chrome та прокрутіть сторінку до характеристик і опису. Один раз збережіть скрипт як закладку браузера:</p>
                  <button className="secondary-button" type="button" onClick={() => navigator.clipboard.writeText(captureBookmarklet).then(() => setParserError("Скрипт скопійовано. Створіть закладку в Chrome та вставте скрипт у поле URL закладки."), () => setParserError("Не вдалося скопіювати скрипт."))}>Скопіювати скрипт для закладки</button>
                  <p>На сторінці товару натисніть закладку — текст та посилання на зображення скопіюються. Поверніться сюди та вставте їх нижче.</p>
                  <textarea value={capturedPageData} onChange={e => setCapturedPageData(e.target.value)} rows={3} placeholder="Вставте сюди скопійовані дані сторінки AliExpress" />
                  <button className="secondary-button" type="button" onClick={parseCapturedPage} disabled={parserLoading || !capturedPageData.trim()}>{parserLoading ? "Аналізуємо дані…" : "Проаналізувати дані з браузера"}</button>
                </div>}
              {parserError && <p className="form-message">{parserError}</p>}
              {parserWarnings.map((warning,i) => <p className="parser-warning" key={i}>{warning}</p>)}
              {parsedFacts.length > 0 && <div className="parsed-facts"><strong>Знайдені характеристики · {parsedFacts.length}</strong>{parsedFacts.map((fact,i) => <div className="parsed-fact" key={i}><span>{fact.category} · {fact.label}</span><strong>{fact.value}</strong><small>{fact.source === "image" ? "Зображення" : "Текст сторінки"} · {fact.confidence === "high" ? "висока впевненість" : fact.confidence === "medium" ? "середня впевненість" : "потребує перевірки"}</small></div>)}</div>}
            </div>
            <label className="field-label">Опис<textarea value={form.description} onChange={e => setForm({...form, description:e.target.value})} placeholder="Короткий опис, характеристики, важливі деталі" rows={3} /></label>
            <div className="section-divider"><div><strong>Наявність</strong><small>Якщо товар без варіантів — вкажіть загальну кількість</small></div><label className="stock-input">Кількість<input type="number" min="0" value={form.stock} onChange={e => setForm({...form, stock:e.target.value})} /></label></div>
            {message && <p className="form-message">{message}</p>}
          </div>
          <div className="editor-footer"><button type="button" className="secondary-button" onClick={() => setEditorOpen(false)}>Скасувати</button><button type="button" className="primary-button" onClick={saveProduct}>Зберегти чернетку</button></div>
        </section>
      </div>}
    </main>
  );
}

function EmptySection({ title, description }: { title: string; description: string }) {
  return <section className="panel empty-panel"><div className="empty-state"><div className="empty-icon">◌</div><h3>{title}</h3><p>{description}</p></div></section>;
}


function DialogHandoffSection() {
  return <>
    <div className="notice handoff-notice">
      <span>ⓘ</span>
      <div>
        <strong>Як працюватиме передача адміністратору</strong>
        <small>Покупець просить людину — бот ставить діалог на паузу, звернення з’являється тут, а менеджеру надходить сповіщення в Telegram.</small>
      </div>
    </div>
    <section className="panel">
      <div className="panel-heading">
        <div><h2>Звернення до адміністратора</h2><p>Тут будуть лише діалоги, де потрібна участь менеджера.</p></div>
        <span className="count-pill">0 активних</span>
      </div>
      <div className="empty-state">
        <div className="empty-icon">◌</div>
        <h3>Поки немає звернень</h3>
        <p>Коли покупець попросить адміністратора в Instagram Direct, тут з’явиться його ім’я, останнє повідомлення та кнопка переходу до Instagram-профілю.</p>
      </div>
    </section>
    <section className="panel handoff-steps">
      <div className="panel-heading"><div><h2>Що робить менеджер</h2><p>Переписка залишається в звичайному Instagram Direct.</p></div></div>
      <ol>
        <li><strong>Відкрити Instagram-профіль покупця</strong><span>Менеджер переходить за посиланням із картки звернення та натискає «Написати».</span></li>
        <li><strong>Відповісти в Instagram</strong><span>Бот не втручається, поки звернення передано менеджеру.</span></li>
        <li><strong>Повернути бота</strong><span>Після завершення розмови менеджер вручну відновлює автоматичні відповіді тут.</span></li>
      </ol>
    </section>
    <p className="integration-footnote">Демонстраційний екран. Instagram API, збереження звернень і кнопки керування ще не підключені.</p>
  </>;
}
