"use client";

import { useEffect, useMemo, useState } from "react";
import { SignOutButton } from "@/components/sign-out-button";

type SizeVariant = { id: string; name: string; stock: string; expected: string };
type ColorVariant = { id: string; name: string; imageUrl: string; stock: string; expected: string; sizes: SizeVariant[] };
type Product = { id: string; title: string; price: string; source: string; status: "Чернетка" | "Опубліковано"; stock: string; expected: string; photo: string; colors: ColorVariant[]; sizes: SizeVariant[]; supplierUrl?: string; facts?: any[]; description?: string };
type Section = "products" | "orders" | "customers" | "settings";

const navigation: { id: Section; label: string; icon: string }[] = [
  { id: "products", label: "Товари", icon: "▦" }, { id: "orders", label: "Замовлення", icon: "▤" },
  { id: "customers", label: "Діалоги", icon: "◌" }, { id: "settings", label: "Налаштування", icon: "⚙" }
];
const emptyForm = { title: "", price: "", source: "AliExpress", stock: "0", expected: "0", photo: "", description: "", supplierUrl: "" };

export default function Home() {
  const [section, setSection] = useState<Section>("products");
  const [products, setProducts] = useState<Product[]>([]);
  const [parserLoading, setParserLoading] = useState(false);
  const [parserError, setParserError] = useState("");
  const [parserWarnings, setParserWarnings] = useState<string[]>([]);
  const [parsedFacts, setParsedFacts] = useState<any[]>([]);
  const [analysisImages, setAnalysisImages] = useState<File[]>([]);
  const [editing, setEditing] = useState<Product | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [colors, setColors] = useState<ColorVariant[]>([]);
  const [standaloneSizes, setStandaloneSizes] = useState<SizeVariant[]>([]);
  const [colorInput, setColorInput] = useState("");
  const [sizeInput, setSizeInput] = useState("");
  const [analysisComplete, setAnalysisComplete] = useState(false);
  const [message, setMessage] = useState("");

  const loadProducts = async () => { const response = await fetch("/api/products"); const payload = await response.json(); if (!response.ok) throw new Error(payload.error || "Не вдалося завантажити товари."); setProducts((payload.products ?? []).map((p: any) => ({ id: p.id, title: p.name, price: String(p.price ?? ""), source: p.supplier_source === "Temu" ? "Temu" : "AliExpress", status: p.is_published ? "Опубліковано" : "Чернетка", stock: String(p.stock_quantity ?? 0), expected: String(p.expected_quantity ?? 0), photo: p.product_images?.find((img: any) => img.is_primary)?.image_url || "", colors: (p.product_colors ?? []).map((c: any) => ({ id:c.id, name:c.name, imageUrl:c.image_url || "", stock:String(c.stock_quantity ?? 0), expected:String(c.expected_quantity ?? 0), sizes:(c.product_sizes ?? []).map((z:any)=>({id:z.id,name:z.name,stock:String(z.stock_quantity ?? 0),expected:String(z.expected_quantity ?? 0)})) })), sizes:(p.product_sizes ?? []).filter((z:any)=>!z.color_id).map((z:any)=>({id:z.id,name:z.name,stock:String(z.stock_quantity ?? 0),expected:String(z.expected_quantity ?? 0)})), supplierUrl: p.supplier_url || "", facts: Array.isArray(p.product_facts) ? p.product_facts : [], description: p.description || "" }))); };
  useEffect(() => { loadProducts().catch(error => setMessage(error.message)); }, []);
  const visibleProducts = useMemo(() => products, [products]);
  const openNew = () => { setEditing(null); setForm(emptyForm); setColors([]); setStandaloneSizes([]); setColorInput(""); setSizeInput(""); setAnalysisComplete(false); setParsedFacts([]); setAnalysisImages([]); setParserWarnings([]); setParserError(""); setMessage(""); setEditorOpen(true); };
  const openEdit = (product: Product) => { setEditing(product); setForm({ title: product.title, price: product.price, source: product.source, stock: product.stock, expected: product.expected || "0", photo: product.photo, description: product.description || "", supplierUrl: product.supplierUrl || "" }); setColors(product.colors || []); setStandaloneSizes(product.sizes || []); setColorInput(""); setSizeInput(""); setAnalysisComplete(true); setParsedFacts(product.facts || []); setAnalysisImages([]); setParserWarnings([]); setParserError(""); setMessage(""); setEditorOpen(true); };
  const saveProduct = async () => {
    if (!form.title.trim() || !form.price.trim()) { setMessage("Вкажіть назву та ціну товару."); return; }
    try {
      const response = await fetch("/api/products", { method: editing ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: editing?.id, name: form.title.trim(), price: form.price, description: form.description, short_description: form.description, stock_quantity: form.stock, expected_quantity: form.expected, supplier_url: form.supplierUrl, supplier_source: form.source, product_facts: parsedFacts, colors, sizes: standaloneSizes }) });
      const payload = await response.json(); if (!response.ok) throw new Error(payload.error || "Не вдалося зберегти товар.");
      await loadProducts();
      setEditorOpen(false); setMessage("Товар збережено.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Помилка збереження товару."); }
  };
  const analyseScreenshots = async () => {
    if (!analysisImages.length) { setParserError("Спочатку додайте скриншоти для аналізу."); return; }
    setParserLoading(true); setParserError(""); setParserWarnings([]);
    try {
      const data = new FormData();
      data.append("source", form.source);
      data.append("url", form.supplierUrl.trim());
      data.append("title", form.title.trim());
      analysisImages.forEach(file => data.append("images", file));
      const response = await fetch("/api/products/analyse-images", { method: "POST", body: data });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Не вдалося проаналізувати скриншоти.");
      setAnalysisComplete(true);
      setParsedFacts(payload.facts ?? []);
      setParserWarnings(payload.warnings ?? []);
      if (!form.title.trim() && payload.title) setForm(old => ({ ...old, title: payload.title }));
      if (!form.description.trim() && payload.summary) setForm(old => ({ ...old, description: payload.summary }));
      if (!payload.facts?.length) setParserError("На зображеннях не знайдено підтверджених характеристик.");
    } catch (error) { setParserError(error instanceof Error ? error.message : "Помилка аналізу скриншотів."); }
    finally { setParserLoading(false); }
  };
  const moveAnalysisImage = (index: number, direction: -1 | 1) => {
    setAnalysisImages(current => {
      const target = index + direction;
      if (target < 0 || target >= current.length) return current;
      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };
  const addColor = () => { if (!colorInput.trim()) return; setColors(old => [...old,{id:crypto.randomUUID(),name:colorInput.trim(),imageUrl:"",stock:"0",expected:"0",sizes:[]}]); setColorInput(""); };
  const addStandaloneSize = () => { if (!sizeInput.trim()) return; setStandaloneSizes(old => [...old,{id:crypto.randomUUID(),name:sizeInput.trim(),stock:"0",expected:"0"}]); setSizeInput(""); };
  const updateColor = (id:string, patch:Partial<ColorVariant>) => setColors(old=>old.map(c=>c.id===id?{...c,...patch}:c));
  const addColorSize = (colorId:string, name:string) => { if(!name.trim()) return; setColors(old=>old.map(c=>c.id===colorId?{...c,sizes:[...c.sizes,{id:crypto.randomUUID(),name:name.trim(),stock:"0",expected:"0"}]}:c)); };
  const updateColorSize = (colorId:string,sizeId:string,patch:Partial<SizeVariant>) => setColors(old=>old.map(c=>c.id===colorId?{...c,sizes:c.sizes.map(z=>z.id===sizeId?{...z,...patch}:z)}:c));
  const updateStandaloneSize = (id:string,patch:Partial<SizeVariant>) => setStandaloneSizes(old=>old.map(z=>z.id===id?{...z,...patch}:z));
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
              <article className="stat-card"><span>В наявності</span><strong>{visibleProducts.filter(p => Number(p.stock) > 0 || p.colors.some(c => Number(c.stock) > 0 || c.sizes.some(z=>Number(z.stock)>0)) || p.sizes.some(z=>Number(z.stock)>0)).length}</strong><small>За фізичним залишком</small></article>
            </div>
            <section className="panel">
              <div className="panel-heading"><div><h2>Каталог товарів</h2><p>Натисніть на товар, щоб відкрити редактор</p></div><span className="count-pill">{visibleProducts.length} товарів</span></div>
              {visibleProducts.length === 0 ? <div className="empty-state"><div className="empty-icon">▦</div><h3>Каталог поки порожній</h3><p>Додайте перший товар вручну. Посилання на AliExpress або Temu можна зберегти як джерело.</p></div> :
                <div className="product-list">{visibleProducts.map(p => <button type="button" className="product-row" key={p.id} onClick={() => openEdit(p)}><span className="product-thumb">{p.photo ? <img src={p.photo} alt="" /> : "▧"}</span><span className="product-main"><span className="product-title-line"><strong>{p.title}</strong>{(p.source === "AliExpress" || p.source === "Temu") && <span className={`source-badge ${p.source === "Temu" ? "temu" : "aliexpress"}`}>{p.source}</span>}</span><small>{(p.colors.length + p.sizes.length) ? (p.colors.length + p.sizes.length) + " груп варіантів" : "Без варіантів"}</small></span><span className="product-price">{Number(p.price).toLocaleString("uk-UA")} ₴</span><span className={p.status === "Опубліковано" ? "status published" : "status draft"}>{p.status}</span><span className="row-arrow">›</span></button>)}</div>}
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
            {!editing && <div className="field-grid"><label className="field-label">Джерело товару<select value={form.source} onChange={e => setForm({...form, source:e.target.value})}><option>AliExpress</option><option>Temu</option></select></label></div>}
            <div className="supplier-parser-box">
              <label className="field-label">Посилання на товар постачальника<input value={form.supplierUrl || ""} onChange={e => setForm({...form, supplierUrl:e.target.value, source:(e.target.value.includes("temu.com") || e.target.value.includes("temu.to")) ? "Temu" : e.target.value.includes("aliexpress") ? "AliExpress" : form.source})} placeholder="https://www.aliexpress.com/item/..." /></label>
              <p className="parser-help">Надішліть посилання розробнику. Він сам відкриє товар, зробить потрібні скриншоти й завантажить їх для аналізу. Адміністратору скриншоти робити або завантажувати не потрібно.</p>
              <label className="field-label">Скриншоти для аналізу (завантажує розробник)<input type="file" accept="image/png,image/jpeg,image/webp" multiple onChange={e => {
                const selected = Array.from(e.target.files || []);
                setAnalysisImages(current => [...current, ...selected].slice(0, 8));
                e.currentTarget.value = "";
                setParserError("");
              }} /></label>
              <small className="parser-help">До 8 зображень, загальний розмір до 12 МБ. Вони використовуються лише для аналізу й не зберігаються як фото товару.</small>
              {analysisImages.length > 0 && <div className="analysis-image-list">
                {analysisImages.map((file, index) => <div className="analysis-image" key={file.name + file.size + index}>
                  <img src={URL.createObjectURL(file)} alt={file.name} />
                  <span>{index + 1}. {file.name}</span>
                  <div><button type="button" onClick={() => moveAnalysisImage(index, -1)} disabled={index === 0}>↑</button><button type="button" onClick={() => moveAnalysisImage(index, 1)} disabled={index === analysisImages.length - 1}>↓</button><button type="button" onClick={() => setAnalysisImages(current => current.filter((_, i) => i !== index))}>×</button></div>
                </div>)}
              </div>}
              <button className="secondary-button" type="button" onClick={analyseScreenshots} disabled={parserLoading || !analysisImages.length}>{parserLoading ? "Аналізуємо скриншоти…" : `${parserError ? "Повторити аналіз" : "Проаналізувати скриншоти"} (${analysisImages.length})`}</button>
              {parserError && <p className="form-message">{parserError}</p>}
              {parserWarnings.map((warning,i) => <p className="parser-warning" key={i}>{warning}</p>)}
              {parsedFacts.length > 0 && <div className="parsed-facts"><strong>Знайдені характеристики · {parsedFacts.length}</strong>{parsedFacts.map((fact,i) => <div className="parsed-fact" key={i}><span>{fact.category} · {fact.label}</span><strong>{fact.value}</strong><small>{fact.source === "image" ? "Зображення" : "Текст"} · {fact.confidence === "high" ? "висока впевненість" : fact.confidence === "medium" ? "середня впевненість" : "потребує перевірки"}</small></div>)}</div>}
            </div>
            {analysisComplete && <>
            <div className="field-grid"><label className="field-label">Ціна продажу, ₴<input type="number" min="0" value={form.price} onChange={e => setForm({...form, price:e.target.value})} placeholder="890" /></label><label className="field-label">Посилання на фото<input value={form.photo} onChange={e => setForm({...form, photo:e.target.value})} placeholder="https://..." /></label></div>
            <label className="field-label">Опис<textarea value={form.description} onChange={e => setForm({...form, description:e.target.value})} placeholder="Короткий опис, характеристики, важливі деталі" rows={3} /></label>
            <div className="section-divider"><div><strong>Наявність товару без варіантів</strong><small>Використовуйте ці поля, лише якщо товар без кольорів і розмірів</small></div><div className="field-grid"><label className="stock-input">Фізично є<input type="number" min="0" value={form.stock} onChange={e => setForm({...form, stock:e.target.value})} /></label><label className="stock-input">Очікується<input type="number" min="0" value={form.expected} onChange={e => setForm({...form, expected:e.target.value})} /></label></div></div>
            <div className="section-divider"><div><strong>Кольори</strong><small>Додавайте вручну. Для кожного кольору можна задати власні розміри й залишки.</small></div></div>
            <div className="add-variant"><input value={colorInput} onChange={e=>setColorInput(e.target.value)} placeholder="Назва кольору, наприклад Рожевий"/><button type="button" onClick={addColor}>＋ Колір</button></div>
            {colors.map(color=><div className="variant-group" key={color.id}>
              <div className="variant-group-head"><strong>{color.name}</strong><button type="button" className="remove-variant" onClick={()=>setColors(old=>old.filter(c=>c.id!==color.id))}>×</button></div>
              <label className="field-label">Фото цього кольору (посилання)<input value={color.imageUrl} onChange={e=>updateColor(color.id,{imageUrl:e.target.value})} placeholder="https://..."/></label>
              {color.sizes.length===0 && <div className="field-grid"><label className="field-label">Фізичний залишок<input type="number" min="0" value={color.stock} onChange={e=>updateColor(color.id,{stock:e.target.value})}/></label><label className="field-label">Очікується<input type="number" min="0" value={color.expected} onChange={e=>updateColor(color.id,{expected:e.target.value})}/></label></div>}
              <div className="add-variant"><input placeholder="Розмір цього кольору" id={`size-${color.id}`} onKeyDown={e=>{if(e.key==="Enter"){e.preventDefault();const el=e.currentTarget;addColorSize(color.id,el.value);el.value="";}}}/><button type="button" onClick={()=>{const el=document.getElementById(`size-${color.id}`) as HTMLInputElement|null;if(el){addColorSize(color.id,el.value);el.value="";}}}>＋ Розмір</button></div>
              {color.sizes.map(size=><div className="variant-row" key={size.id}><strong>{size.name}</strong><label>Залишок<input type="number" min="0" value={size.stock} onChange={e=>updateColorSize(color.id,size.id,{stock:e.target.value})}/></label><label>Очікується<input type="number" min="0" value={size.expected} onChange={e=>updateColorSize(color.id,size.id,{expected:e.target.value})}/></label><button type="button" className="remove-variant" onClick={()=>updateColor(color.id,{sizes:color.sizes.filter(z=>z.id!==size.id)})}>×</button></div>)}
            </div>)}
            <div className="section-divider"><div><strong>Тільки розміри (без кольорів)</strong><small>Для товарів, у яких немає поділу на кольори</small></div></div>
            <div className="add-variant"><input value={sizeInput} onChange={e=>setSizeInput(e.target.value)} placeholder="Наприклад, S / M / L"/><button type="button" onClick={addStandaloneSize}>＋ Розмір</button></div>
            {standaloneSizes.map(size=><div className="variant-row" key={size.id}><strong>{size.name}</strong><label>Залишок<input type="number" min="0" value={size.stock} onChange={e=>updateStandaloneSize(size.id,{stock:e.target.value})}/></label><label>Очікується<input type="number" min="0" value={size.expected} onChange={e=>updateStandaloneSize(size.id,{expected:e.target.value})}/></label><button type="button" className="remove-variant" onClick={()=>setStandaloneSizes(old=>old.filter(z=>z.id!==size.id))}>×</button></div>)}
            </>}

            {message && <p className="form-message">{message}</p>}
            {!analysisComplete && <p className="parser-help">Після аналізу з’являться поля характеристик, ціни, фото та ручного додавання кольорів і розмірів.</p>}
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
