"use client";

import { useEffect, useMemo, useState } from "react";
import { SignOutButton } from "@/components/sign-out-button";

type AdminBalance = { admin_user_id:string; label:string; physical:number; in_transit:number };
type AdminAccount = { user_id:string; label:string };
type Size = { id: string; name: string; stock: number; expected: number; inventory:AdminBalance[] };
type Color = { id: string; name: string; imageUrl: string; photos: string[]; stock: number; expected: number; inventory:AdminBalance[]; sizes: Size[] };
type Product = { id: string; name: string; photo: string; photos: string[]; extraPhotos:string[]; description: string; supplierUrl: string; stock: number; expected: number; inventory:AdminBalance[]; colors: Color[]; sizes: Size[]; facts: {category?:string;label?:string;value?:string}[] };
type Line = { key:string; productId:string; colorId:string|null; sizeId:string|null; name:string; variant:string; stock:number; quantity:number; price:string };

const number = (v: unknown) => Math.max(0, Number(v) || 0);
const validPhotoUrl = (value: string) => { try { const url = new URL(value.trim()); return url.protocol === "http:" || url.protocol === "https:"; } catch { return false; } };
const money = (v: number) => new Intl.NumberFormat("uk-UA").format(v) + " ₴";
const COLOR_PALETTE = [
  { name: "Білий", hex: "#F7F5EF" }, { name: "Чорний", hex: "#292929" },
  { name: "Сірий", hex: "#9A9A96" }, { name: "Бежевий", hex: "#D8C2A2" },
  { name: "Коричневий", hex: "#8A6044" }, { name: "Червоний", hex: "#D94A45" },
  { name: "Рожевий", hex: "#E9A8B8" }, { name: "Помаранчевий", hex: "#E99545" },
  { name: "Жовтий", hex: "#F1D35A" }, { name: "Зелений", hex: "#65966A" },
  { name: "Блакитний", hex: "#83B9D8" }, { name: "Синій", hex: "#456FB5" },
  { name: "Фіолетовий", hex: "#9272B5" }, { name: "Різнокольоровий", hex: "linear-gradient(135deg,#e95d5d 0 25%,#edcf58 25% 50%,#66a66f 50% 75%,#6c8dc9 75%)" }
];
const colorHex = (name: string) => COLOR_PALETTE.find(x => x.name === name)?.hex || "#D8C2A2";
const linkPlatform = (value: string) => { try { const host = new URL(value).hostname.toLowerCase().replace(/^www\./, ""); if (host === "aliexpress.com" || host.endsWith(".aliexpress.com")) return "AliExpress"; if (host === "temu.com" || host.endsWith(".temu.com")) return "Temu"; } catch {} return ""; };
const linkPlatforms = (value: string) => Array.from(new Set(value.split(/\r?\n/).map(linkPlatform).filter(Boolean)));


export default function ProductsWorkspace() {
  const [products,setProducts] = useState<Product[]>([]);
  const [adminAccounts,setAdminAccounts] = useState<AdminAccount[]>([]);
  const [currentAdminUserId,setCurrentAdminUserId] = useState("");
  const [isSuperAdmin,setIsSuperAdmin] = useState(false);
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState("");
  const [selected,setSelected] = useState<Product|null>(null);
  const [selectedColors,setSelectedColors] = useState<Record<string,string>>({});
  const [selectedSizes,setSelectedSizes] = useState<Record<string,string>>({});
  const [editor,setEditor] = useState<"add"|"edit"|null>(null);
  const [form,setForm] = useState({name:"",description:"",photo:"",stock:"0",expected:"0",inventory:[] as AdminBalance[]});
  const [formFacts,setFormFacts] = useState<{label:string;value:string}[]>([]);
  const [formPhotos,setFormPhotos] = useState<string[]>([]);
  const [formExtraPhotos,setFormExtraPhotos] = useState<string[]>([]);
  const [formSupplierLinks,setFormSupplierLinks] = useState<string[]>([]);
  const [formError,setFormError] = useState("");
  const [editColors,setEditColors] = useState<Color[]>([]);
  const [editSizes,setEditSizes] = useState<Size[]>([]);
  const [colorDraft,setColorDraft] = useState("");
  const [colorPickerOpen,setColorPickerOpen] = useState(false);
  const [sizeDraft,setSizeDraft] = useState("");
  const [busy,setBusy] = useState(false);
  const [lines,setLines] = useState<Line[]>([]);
  const [orderOpen,setOrderOpen] = useState(false);
  const [prepayment,setPrepayment] = useState("0");
  const [orderError,setOrderError] = useState("");
  const [notice,setNotice] = useState("");
  const [navOpen,setNavOpen] = useState(false);
  const [colorSizeDrafts,setColorSizeDrafts] = useState<Record<string,string>>({});

  const load = async () => {
    const r = await fetch("/api/products",{cache:"no-store"});
    const j = await r.json();
    if(!r.ok) throw new Error(j.error || "Не вдалося завантажити товари.");
    const accounts:AdminAccount[] = j.admins||[];
    setAdminAccounts(accounts);setCurrentAdminUserId(j.currentAdminUserId||"");setIsSuperAdmin(Boolean(j.isSuperAdmin));
    const balances=(rows:any[])=>Array.isArray(rows)?rows.map((x:any)=>({admin_user_id:x.admin_user_id,label:x.label,physical:number(x.physical),in_transit:number(x.in_transit)})):[];
    const physical=(rows:AdminBalance[])=>rows.reduce((sum,row)=>sum+row.physical,0);
    const incoming=(rows:AdminBalance[])=>rows.reduce((sum,row)=>sum+row.in_transit,0);
    setProducts((j.products||[]).map((p:any)=>{
      const productInventory=balances(p.inventory);
      const colors=(p.product_colors||[]).filter((x:any)=>x.is_active!==false).map((color:any)=>{
        const colorInventory=balances(color.inventory);
        const sizes=(color.product_sizes||[]).filter((x:any)=>x.is_active!==false).map((size:any)=>{
          const inventory=balances(size.inventory);return {id:size.id,name:size.name,inventory,stock:physical(inventory),expected:incoming(inventory)};
        });
        return {id:color.id,name:color.name,imageUrl:color.image_url||"",photos:((color.product_color_images||[]).sort((a:any,b:any)=>a.sort_order-b.sort_order).map((x:any)=>x.image_url).filter(Boolean)[0]||color.image_url)?[((color.product_color_images||[]).sort((a:any,b:any)=>a.sort_order-b.sort_order).map((x:any)=>x.image_url).filter(Boolean)[0]||color.image_url)]:[],inventory:colorInventory,stock:physical(colorInventory),expected:incoming(colorInventory),sizes};
      });
      const sizes=(p.product_sizes||[]).filter((x:any)=>!x.color_id&&x.is_active!==false).map((size:any)=>{
        const inventory=balances(size.inventory);return {id:size.id,name:size.name,inventory,stock:physical(inventory),expected:incoming(inventory)};
      });
      const photos=(p.product_images||[]).sort((a:any,b:any)=>a.sort_order-b.sort_order).map((x:any)=>x.image_url).filter(Boolean);
      const productPhoto=p.product_images?.find((x:any)=>x.is_primary)?.image_url||photos[0]||"";
      return {id:p.id,name:p.name,photo:productPhoto,photos:photos.slice(0,1),extraPhotos:(p.product_colors||[]).length?photos:photos.slice(1),description:p.description||p.short_description||"",supplierUrl:p.supplier_url||"",inventory:productInventory,stock:physical(productInventory),expected:incoming(productInventory),colors,sizes,facts:Array.isArray(p.product_facts)?p.product_facts:[]};
    }));
  };
  useEffect(()=>{load().catch(e=>setError(e.message)).finally(()=>setLoading(false));},[]);

  const emptyInventory = ():AdminBalance[] => adminAccounts.map(admin=>({admin_user_id:admin.user_id,label:admin.label,physical:0,in_transit:0}));
  const inventoryTotals = (p:Product) => {
    const targets=p.colors.length?p.colors.flatMap(color=>color.sizes.length?color.sizes.map(size=>size.inventory):[color.inventory]):p.sizes.length?p.sizes.map(size=>size.inventory):[p.inventory];
    return adminAccounts.map(admin=>({admin_user_id:admin.user_id,label:admin.label,physical:targets.reduce((sum,rows)=>sum+(rows.find(row=>row.admin_user_id===admin.user_id)?.physical||0),0),in_transit:targets.reduce((sum,rows)=>sum+(rows.find(row=>row.admin_user_id===admin.user_id)?.in_transit||0),0)}));
  };
  const chosenColor = (p:Product) => p.colors.find(c=>c.id===selectedColors[p.id]) || p.colors[0];
  const chosenSize = (p:Product) => {const c=chosenColor(p);const options=c?.sizes.length?c.sizes:p.sizes;return options.find(s=>s.id===selectedSizes[p.id])||options[0];};
  const chosenInventory = (p:Product) => {const c=chosenColor(p);const s=chosenSize(p);return c?.sizes.length?s?.inventory??[]:c?c.inventory:p.sizes.length?s?.inventory??[]:p.inventory;};
  const chosenStock = (p:Product) => chosenInventory(p).find(row=>row.admin_user_id===currentAdminUserId)?.physical??0;
  const inventoryEditor = (rows:AdminBalance[],update:(next:AdminBalance[])=>void) => <div className="admin-inventory-list">{rows.map(row=><div className="admin-inventory-row" key={row.admin_user_id}><strong>{row.label}</strong><div className="field-grid"><label>Фізично є, шт.<input type="number" min="0" step="1" value={row.physical} disabled={!isSuperAdmin&&row.admin_user_id!==currentAdminUserId} onChange={e=>update(rows.map(x=>x.admin_user_id===row.admin_user_id?{...x,physical:number(e.target.value)}:x))}/></label><label>В дорозі, шт.<input type="number" min="0" step="1" value={row.in_transit} disabled={!isSuperAdmin&&row.admin_user_id!==currentAdminUserId} onChange={e=>update(rows.map(x=>x.admin_user_id===row.admin_user_id?{...x,in_transit:number(e.target.value)}:x))}/></label></div></div>)}{rows.length===0&&<p className="muted">Поки немає облікових записів адміністраторів.</p>}</div>;
  const variantLabel = (p:Product) => [chosenColor(p)?.name,chosenSize(p)?.name].filter(Boolean).join(" · ") || "Без варіантів";
  const variantIds = (p:Product) => ({colorId:chosenColor(p)?.id||null,sizeId:chosenSize(p)?.id||null});

  const beginAdd=()=>{setSelected(null);setForm({name:"",description:"",photo:"",stock:"0",expected:"0",inventory:emptyInventory()});setFormFacts([]);setFormPhotos([]);setFormExtraPhotos([]);setFormSupplierLinks([]);setEditColors([]);setEditSizes([]);setColorDraft("");setColorPickerOpen(false);setSizeDraft("");setColorSizeDrafts({});setFormError("");setEditor("add");};
  const beginEdit=()=>{if(!selected)return;const colors=selected.colors.map(x=>({...x,photos:[...x.photos],inventory:x.inventory.map(v=>({...v})),sizes:x.sizes.map(s=>({...s,inventory:s.inventory.map(v=>({...v}))}))}));setForm({name:selected.name,description:selected.description,photo:selected.photo,stock:String(selected.stock),expected:String(selected.expected),inventory:selected.inventory.map(x=>({...x}))});setFormFacts(selected.facts.map(f=>({label:f.label||f.category||"Характеристика",value:f.value||""})));setFormPhotos([...selected.photos]);setFormExtraPhotos([...selected.extraPhotos]);setFormSupplierLinks(selected.supplierUrl.split(/\r?\n/).map(x=>x.trim()).filter(Boolean));setEditColors(colors);setEditSizes(selected.sizes.map(x=>({...x,inventory:x.inventory.map(v=>({...v}))})));setColorDraft("");setColorPickerOpen(false);setSizeDraft("");setColorSizeDrafts({});setFormError("");setEditor("edit");};
  const addEditColor=()=>{if(!colorDraft.trim()||editSizes.length||editColors.some(c=>c.name===colorDraft))return;const firstPhoto=editColors.length===0?(formPhotos[0]||""):"";if(editColors.length===0)setFormPhotos([]);setEditColors(x=>[...x,{id:crypto.randomUUID(),name:colorDraft,imageUrl:"",photos:firstPhoto?[firstPhoto]:[],stock:0,expected:0,inventory:emptyInventory(),sizes:[]}]);setColorDraft("");setColorPickerOpen(false);};
  const removeEditColor=(id:string)=>{const removed=editColors.find(color=>color.id===id);const remaining=editColors.filter(color=>color.id!==id);setEditColors(remaining);if(remaining.length===0&&removed?.photos[0])setFormPhotos([removed.photos[0]]);};
  const addEditSize=()=>{if(!sizeDraft.trim()||editColors.length)return;setEditSizes(x=>[...x,{id:crypto.randomUUID(),name:sizeDraft.trim(),stock:0,expected:0,inventory:emptyInventory()}]);setSizeDraft("");};
  const addSizeToColor=(colorId:string)=>{const name=(colorSizeDrafts[colorId]||"").trim();if(!name)return;setEditColors(current=>current.map(color=>color.id===colorId?{...color,stock:0,expected:0,sizes:[...color.sizes,{id:crypto.randomUUID(),name,stock:0,expected:0,inventory:emptyInventory()}]}:color));setColorSizeDrafts(current=>({...current,[colorId]:""}));};
  const saveProduct=async()=>{
    if(!form.name.trim()){setFormError("Вкажіть назву товару.");return;}
    if(editColors.length===0&&!validPhotoUrl(formPhotos[0]||"")){setFormError("Додайте основне фото товару.");return;}
    if(editColors.some(c=>!validPhotoUrl(c.photos[0]||""))){setFormError("Додайте основне фото для кожного кольору.");return;}
    if(editColors.some(c=>!COLOR_PALETTE.some(p=>p.name===c.name))){setFormError("Оберіть колір у палітрі для кожного кольорового блоку.");return;}
    if(new Set(editColors.map(c=>c.name)).size!==editColors.length){setFormError("Кожен кольоровий блок має мати окремий колір.");return;}
    setBusy(true);setFormError("");
    try{
      const old=editor==="edit"?selected:null;
      const r=await fetch("/api/products",{method:old?"PATCH":"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({
        ...(old?{id:old.id}:{}),name:form.name.trim(),short_description:form.description,description:form.description,
        product_facts:formFacts.filter(f=>f.label.trim()&&f.value.trim()).map(f=>({label:f.label.trim(),value:f.value.trim()})),
        stock_quantity:0,expected_quantity:0,inventory:form.inventory.map(x=>({admin_user_id:x.admin_user_id,physical:number(x.physical),in_transit:number(x.in_transit)})),supplier_url:formSupplierLinks.map(x=>x.trim()).filter(Boolean).join("\n"),
        photo:editColors.length?"":(formPhotos[0]||"").trim(),photos:editColors.length?[]:formPhotos.slice(0,1).map(x=>x.trim()).filter(Boolean),extra_photos:formExtraPhotos.map(x=>x.trim()).filter(Boolean),
        colors:editColors.map(c=>({id:c.id,name:c.name,imageUrl:(c.photos[0]||"").trim(),photos:c.photos.slice(0,1).map(x=>x.trim()).filter(Boolean),stock:0,expected:0,inventory:c.inventory.map(x=>({admin_user_id:x.admin_user_id,physical:number(x.physical),in_transit:number(x.in_transit)})),sizes:c.sizes.map(s=>({...s,stock:0,expected:0,inventory:s.inventory.map(x=>({admin_user_id:x.admin_user_id,physical:number(x.physical),in_transit:number(x.in_transit)}))}))})),
        sizes:editSizes.map(s=>({...s,stock:0,expected:0,inventory:s.inventory.map(x=>({admin_user_id:x.admin_user_id,physical:number(x.physical),in_transit:number(x.in_transit)}))}))
      })});
      const j=await r.json();if(!r.ok)throw new Error(j.error||"Не вдалося зберегти товар.");
      await load();setEditor(null);setSelected(null);
      setNotice("Товар збережено.");
    }catch(e){setFormError(e instanceof Error?e.message:"Помилка збереження.");}finally{setBusy(false);}
  };

  const copyText=async(value:string)=>{try{await navigator.clipboard.writeText(value);setNotice("Скопійовано.");}catch{setNotice("Не вдалося скопіювати. Перевірте дозвіл браузера.");}};

  const addLine=(p:Product)=>{
    const stock=chosenStock(p);if(stock<1){setOrderError("Цього варіанта немає в наявності.");return;}
    const ids=variantIds(p),key=[p.id,ids.colorId||"",ids.sizeId||""].join(":");
    setLines(old=>{const found=old.find(x=>x.key===key);if(found){if(found.quantity>=stock)return old;return old.map(x=>x.key===key?{...x,quantity:x.quantity+1}:x);}
      return [...old,{key,productId:p.id,colorId:ids.colorId,sizeId:ids.sizeId,name:p.name,variant:variantLabel(p),stock,quantity:1,price:""}];});
    setOrderError("");setOrderOpen(true);
  };
  const total=useMemo(()=>lines.reduce((s,l)=>s+number(l.price)*l.quantity,0),[lines]);
  const paid=number(prepayment);
  const createOrder=async()=>{
    if(!lines.length||lines.some(l=>number(l.price)<=0||l.quantity>l.stock)||paid>total){setOrderError("Перевірте кількість, ціну та передоплату.");return;}
    setBusy(true);setOrderError("");
    try{
      const r=await fetch("/api/orders/catalog",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({prepayment:paid,lines:lines.map(l=>({product_id:l.productId,color_id:l.colorId,size_id:l.sizeId,product_name:l.name,variant_snapshot:l.variant,unit_price:number(l.price),quantity:l.quantity}))})});
      const j=await r.json();if(!r.ok)throw new Error(j.error||"Не вдалося створити замовлення.");
      setNotice("Замовлення №"+j.order.order_number+" створено.");setLines([]);setPrepayment("0");setOrderOpen(false);setSelected(null);await load();
    }catch(e){setOrderError(e instanceof Error?e.message:"Помилка створення замовлення.");}finally{setBusy(false);}
  };
  const changeStock=async(p:Product,kind:"receipt"|"adjustment",delta:number)=>{
    const ids=variantIds(p);const amount=Math.abs(delta);
    const promptText=kind==="receipt"?"Підтвердити надходження "+amount+" шт.?":"Підтвердити зміну залишку на "+(delta>0?"+":"")+delta+" шт.?";
    if(!window.confirm(promptText))return;
    setBusy(true);
    try{
      const r=await fetch("/api/inventory/movements",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({product_id:p.id,color_id:ids.colorId,size_id:ids.sizeId,movement_type:kind,quantity_delta:delta,note:kind==="receipt"?"Надходження зі сторінки товару":"Коригування зі сторінки товару"})});
      const j=await r.json();if(!r.ok)throw new Error(j.error||"Не вдалося змінити залишок.");
      await load();setSelected(null);setNotice("Залишок оновлено.");
    }catch(e){setError(e instanceof Error?e.message:"Помилка складу.");}finally{setBusy(false);}
  };

  return <main className="workspace">
    <header className="top app-header"><div className="top-left app-brand"><div className="brand">Fayniy Admin</div></div><nav className="top-nav app-nav" aria-label="Основна навігація"><a className="top-nav-link active" href="/">Товари</a><a className="top-nav-link" href="/orders">Замовлення</a><div className="top-signout"><SignOutButton/></div></nav></header>
    <div className="page-head"><div><h1>Товари</h1><p>Каталог і залишки магазину</p></div></div>
    {notice&&<p className="notice">{notice}</p>}{error&&<p className="error">{error}</p>}
    {loading?<p className="muted">Завантаження…</p>:<div className="grid">{products.map(p=><button className="tile" key={p.id} onClick={()=>{setSelected(p);setSelectedColors(old=>({...old,[p.id]:old[p.id]||p.colors[0]?.id||""}));setSelectedSizes(old=>({...old,[p.id]:old[p.id]||p.colors[0]?.sizes[0]?.id||p.sizes[0]?.id||""}));}}>
      <div className="tile-copy"><div className="product-title-line"><strong>{p.name}</strong>{linkPlatforms(p.supplierUrl).map(platform=><span className="platform-mark" title={platform} aria-label={platform} key={platform}>{platform==="AliExpress"?"A":"T"}</span>)}</div><div className="stock-pills">{inventoryTotals(p).map(row=><span className="physical" key={"physical-"+row.admin_user_id}><i/> {row.label}: {row.physical} шт.</span>)}{inventoryTotals(p).map(row=><span className="expected" key={"incoming-"+row.admin_user_id}>{row.label} · в дорозі {row.in_transit}</span>)}{(p.colors.length+p.sizes.length)>0&&<span className="variants">{p.colors.length?p.colors.length+" кольор.":p.sizes.length+" розм."}</span>}</div></div>
    </button>)}<button className="tile add-tile" onClick={beginAdd}><span className="add-tile-icon">＋</span><strong>Додати товар</strong><small>Нова картка каталогу</small></button></div>}

    {selected&&<div className="overlay" onMouseDown={e=>{if(e.target===e.currentTarget)setSelected(null);}}><section className="sheet">
      <div className="sheet-top"><button className="back" onClick={()=>setSelected(null)}>← Каталог</button><button className="close" onClick={()=>setSelected(null)}>×</button></div>
      {(selected.colors.length?chosenColor(selected)?.photos[0]:selected.photos[0])&&<div className="detail-photo"><img src={(selected.colors.length?chosenColor(selected)?.photos[0]:selected.photos[0])||""} alt={selected.name+(selected.colors.length&&chosenColor(selected)?" — "+chosenColor(selected)!.name:"")}/></div>}
      <div className="detail-body"><div className="detail-title"><div><h2>{selected.name}</h2></div><button className="quiet" onClick={beginEdit}>Редагувати</button></div>
        {selected.supplierUrl&&<div className="supplier-detail"><span>Посилання на товар</span>{selected.supplierUrl.split(/\r?\n/).map(x=>x.trim()).filter(Boolean).map((url,index)=><a href={url} target="_blank" rel="noreferrer" key={index}>{linkPlatform(url)||`Посилання ${index+1}`}</a>)}</div>}
        {selected.extraPhotos.length>0&&<section className="extra-photo-section"><h3>Дополнительные фото</h3><div className="extra-photo-slider">{selected.extraPhotos.map((url,index)=><a href={url} target="_blank" rel="noreferrer" className="extra-photo-item" key={url+index}><img src={url} alt={selected.name+" — дополнительное фото "+(index+1)}/></a>)}</div></section>}{selected.description&&<div className="copy-field"><div><span>Опис</span><p className="description">{selected.description}</p></div><button type="button" className="copy-button" onClick={()=>copyText(selected.description)}>Копіювати</button></div>}
        {selected.facts.length>0&&<div className="facts">{selected.facts.map((f,i)=><div className="fact-copy-row" key={i}><div><span>{f.label||f.category}</span><strong>{f.value}</strong></div><button type="button" className="copy-button" onClick={()=>copyText(f.value||"")}>Копіювати</button></div>)}</div>}
        {selected.colors.length>1&&<div className="variant-section"><h3>Колір</h3><div className="color-swatches">{selected.colors.map(c=>(
          <button type="button" key={c.id} title={c.name} aria-label={c.name}
            className={chosenColor(selected)?.id===c.id?"color-swatch active":"color-swatch"}
            style={{background:colorHex(c.name)}}
            onClick={()=>{setSelectedColors(o=>({...o,[selected.id]:c.id}));setSelectedSizes(o=>({...o,[selected.id]:c.sizes[0]?.id||""}));}}>
            <span className="sr-only">{c.name}</span>
          </button>
        ))}</div><p className="field-hint">{chosenColor(selected)?.name}</p></div>}
        
        {((chosenColor(selected)?.sizes.length||0)>0||(!selected.colors.length&&selected.sizes.length>0))&&<div className="variant-section"><h3>Розмір</h3><div className="chips">{(chosenColor(selected)?.sizes.length?chosenColor(selected)!.sizes:selected.sizes).map(s=><button key={s.id} className={(chosenSize(selected)?.id===s.id?"chip active":"chip")} onClick={()=>setSelectedSizes(o=>({...o,[selected.id]:s.id}))}>{s.name}</button>)}</div></div>}
        <div className="stock-card"><h3>Наявність</h3>{chosenInventory(selected).map(row=><div className="admin-stock-summary" key={row.admin_user_id}><strong>{row.label}</strong><div className="stock-number"><span>Фізично є</span><strong>{row.physical} шт.</strong></div><div className="stock-number incoming"><span>В дорозі</span><strong>{row.in_transit} шт.</strong></div></div>)}</div>
        <div className="detail-actions"><button className="secondary" disabled={busy} onClick={()=>{const v=window.prompt("Скільки одиниць доставлено?", "1");if(v&&/^\d+$/.test(v)&&Number(v)>0)changeStock(selected,"receipt",Number(v));}}>＋ Доставлено</button><button className="secondary" disabled={busy} onClick={()=>{const v=window.prompt("На скільки змінити фізичний залишок? Введіть, наприклад, +2 або -1.");if(v&&/^[+-]\d+$/.test(v))changeStock(selected,"adjustment",Number(v));}}>Змінити залишок</button></div>
        <button className="primary full" disabled={chosenStock(selected)<1} onClick={()=>addLine(selected)}>＋ Додати до замовлення</button>
      </div>
    </section></div>}

    {editor&&<div className="overlay" onMouseDown={e=>{if(e.target===e.currentTarget&&!busy)setEditor(null);}}><section className="sheet form-sheet"><div className="sheet-top"><div><h2>{editor==="add"?"Нова картка товару":"Редагування товару"}</h2><p className="sheet-subtitle">{editor==="add"?"Заповніть основне — решту можна додати пізніше.":"Зміни збережуться в цій картці товару."}</p></div><button className="close" disabled={busy} onClick={()=>setEditor(null)}>×</button></div>
      <div className="detail-body editor-body">
        <section className="editor-section"><h3>Основне</h3><label>Назва товару<input value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label>{editColors.length===0&&<label>Основне фото товару *<input required type="url" inputMode="url" placeholder="Посилання на фото" value={formPhotos[0]||""} onChange={e=>setFormPhotos(e.target.value?[e.target.value]:[])}/></label>}<div className="supplier-links"><strong>Посилання на товар</strong>{formSupplierLinks.map((link,index)=><div className="supplier-link-row" key={index}><input type="url" inputMode="url" aria-label={"Посилання на товар "+(index+1)} value={link} onChange={e=>setFormSupplierLinks(current=>current.map((x,i)=>i===index?e.target.value:x))}/><button type="button" className="remove-variant" onClick={()=>setFormSupplierLinks(current=>current.filter((_,i)=>i!==index))}>Прибрати</button></div>)}<button type="button" className="add-fact" onClick={()=>setFormSupplierLinks(current=>[...current,""])}>＋ Додати посилання</button></div><label>Опис<textarea rows={3} value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></label></section>
        <section className="editor-section"><h3>Додаткові фото</h3><p className="field-hint">Фото для додаткового показу покупцям. Вони не відображаються в каталозі.</p>{formExtraPhotos.map((url,index)=><div className="supplier-link-row" key={index}><input type="url" inputMode="url" placeholder="Посилання на фото" aria-label={"Додаткове фото "+(index+1)} value={url} onChange={e=>setFormExtraPhotos(current=>current.map((x,i)=>i===index?e.target.value:x))}/><button type="button" className="remove-variant" onClick={()=>setFormExtraPhotos(current=>current.filter((_,i)=>i!==index))}>Прибрати</button></div>)}<button type="button" className="add-fact" onClick={()=>setFormExtraPhotos(current=>[...current,""])}>＋ Додати фото</button></section>
        <section className="editor-section"><h3>Інформація для покупців</h3>{formFacts.map((fact,index)=><div className="fact-edit-row" key={index}><div className="field-grid"><label>Назва поля<input value={fact.label} onChange={e=>setFormFacts(current=>current.map((x,i)=>i===index?{...x,label:e.target.value}:x))}/></label><label>Значення<input value={fact.value} onChange={e=>setFormFacts(current=>current.map((x,i)=>i===index?{...x,value:e.target.value}:x))}/></label></div><button type="button" className="remove-variant" onClick={()=>setFormFacts(current=>current.filter((_,i)=>i!==index))}>Прибрати поле</button></div>)}<button type="button" className="add-fact" onClick={()=>setFormFacts(current=>[...current,{label:"",value:""}])}>＋ Додати характеристику</button></section>
        <section className="editor-section"><h3>Залишок</h3>{editColors.length===0&&editSizes.length===0?inventoryEditor(form.inventory,next=>setForm(current=>({...current,inventory:next}))):<p className="muted">Залишки для кожного кольору або розміру вказуються окремо.</p>}</section>
        <section className="editor-section variant-editor"><div className="section-heading"><div><h3>Кольори та розміри</h3></div></div>
          {editColors.map(color=><div className="variant-group" key={color.id}><div className="variant-group-head"><strong>Колір</strong><button className="remove-variant" type="button" onClick={()=>removeEditColor(color.id)}>Прибрати</button></div><div className="palette-field"><span>Колір</span><div className="color-palette">{COLOR_PALETTE.map(c=><button type="button" key={c.name} title={c.name} aria-label={c.name} className={color.name===c.name?"palette-swatch active":"palette-swatch"} style={{background:c.hex}} onClick={()=>setEditColors(current=>current.map(x=>x.id===color.id?{...x,name:c.name}:x))}><span className="sr-only">{c.name}</span></button>)}</div><small>{COLOR_PALETTE.some(c=>c.name===color.name)?color.name:"Оберіть колір"}</small></div><label>Основне фото кольору *<input required type="url" inputMode="url" placeholder="Посилання на фото цього кольору" value={color.photos[0]||""} onChange={e=>setEditColors(current=>current.map(x=>x.id===color.id?{...x,photos:e.target.value?[e.target.value]:[]}:x))}/></label>{color.sizes.length===0&&inventoryEditor(color.inventory,next=>setEditColors(current=>current.map(x=>x.id===color.id?{...x,inventory:next}:x)))}{color.sizes.length>0&&<p className="field-hint">Залишок цього кольору рахується за розмірами нижче.</p>}
            {color.sizes.map(size=><div className="size-variant-row" key={size.id}><div className="field-grid"><label>Розмір<input value={size.name} onChange={e=>setEditColors(current=>current.map(x=>x.id===color.id?{...x,sizes:x.sizes.map(y=>y.id===size.id?{...y,name:e.target.value}:y)}:x))}/></label></div>{inventoryEditor(size.inventory,next=>setEditColors(current=>current.map(x=>x.id===color.id?{...x,sizes:x.sizes.map(y=>y.id===size.id?{...y,inventory:next}:y)}:x)))}<button className="remove-variant" type="button" onClick={()=>setEditColors(current=>current.map(x=>x.id===color.id?{...x,sizes:x.sizes.filter(y=>y.id!==size.id)}:x))}>Прибрати розмір</button></div>)}
            <div className="add-row"><input value={colorSizeDrafts[color.id]||""} onChange={e=>setColorSizeDrafts(current=>({...current,[color.id]:e.target.value}))}/><button type="button" onClick={()=>addSizeToColor(color.id)}>＋ Розмір</button></div>
          </div>)}
          {editColors.length>0&&<div className="add-color-area">{colorPickerOpen?<><div className="color-palette">{COLOR_PALETTE.filter(c=>!editColors.some(x=>x.name===c.name)).map(c=><button type="button" key={c.name} title={c.name} aria-label={c.name} className={colorDraft===c.name?"palette-swatch active":"palette-swatch"} style={{background:c.hex}} onClick={()=>setColorDraft(c.name)}><span className="sr-only">{c.name}</span></button>)}</div><button type="button" className="add-fact" onClick={addEditColor} disabled={!colorDraft}>＋ Додати колір</button></>:<button type="button" className="add-fact" onClick={()=>{setColorDraft("");setColorPickerOpen(true);}}>＋ Створити ще один колір</button>}</div>}
          {editColors.map(color=><div className="field-hint color-assignment" key={"hint-"+color.id}>{COLOR_PALETTE.some(c=>c.name===color.name)?"✓ "+color.name:"Оберіть колір для цього блоку"}</div>)}
          {editColors.length===0&&<>{colorPickerOpen?<div className="add-color-area"><div className="color-palette">{COLOR_PALETTE.map(c=><button type="button" key={c.name} title={c.name} aria-label={c.name} className={colorDraft===c.name?"palette-swatch active":"palette-swatch"} style={{background:c.hex}} onClick={()=>setColorDraft(c.name)} disabled={editSizes.length>0}><span className="sr-only">{c.name}</span></button>)}</div><button type="button" className="add-fact" onClick={addEditColor} disabled={!colorDraft||editSizes.length>0}>＋ Додати колір</button></div>:<div className="add-color-area"><button type="button" className="add-fact" onClick={()=>setColorPickerOpen(true)} disabled={editSizes.length>0}>＋ Створити кольори</button></div>}{editSizes.length>0&&<div className="variant-group"><strong>Розміри</strong>{editSizes.map(size=><div className="size-variant-row" key={size.id}><div className="field-grid"><label>Розмір<input value={size.name} onChange={e=>setEditSizes(current=>current.map(x=>x.id===size.id?{...x,name:e.target.value}:x))}/></label></div>{inventoryEditor(size.inventory,next=>setEditSizes(current=>current.map(x=>x.id===size.id?{...x,inventory:next}:x)))}<button className="remove-variant" type="button" onClick={()=>setEditSizes(current=>current.filter(x=>x.id!==size.id))}>Прибрати розмір</button></div>)}</div>}<div className="add-row"><input value={sizeDraft} onChange={e=>setSizeDraft(e.target.value)}/><button type="button" onClick={addEditSize} disabled={!sizeDraft.trim()||editColors.length>0}>＋ Розмір</button></div></>}
        </section>
        {formError&&<p className="error">{formError}</p>}<button className="primary full save-product" disabled={busy||!form.name.trim()} onClick={saveProduct}>{busy?"Зберігаю…":"Зберегти товар"}</button>
      </div>
    </section></div>}

    {orderOpen&&<div className="overlay" onMouseDown={e=>{if(e.target===e.currentTarget)setOrderOpen(false);}}><section className="sheet form-sheet"><div className="sheet-top"><h2>Нове замовлення</h2><button className="close" onClick={()=>setOrderOpen(false)}>×</button></div><div className="detail-body">
      {lines.map(l=><div className="order-line" key={l.key}><div><strong>{l.name}</strong><small>{l.variant} · доступно {l.stock}</small></div><button className="remove" onClick={()=>setLines(old=>old.filter(x=>x.key!==l.key))}>Видалити</button><div className="line-fields"><label>Кількість<input type="number" min="1" max={l.stock} value={l.quantity} onChange={e=>setLines(old=>old.map(x=>x.key===l.key?{...x,quantity:Math.min(l.stock,Math.max(1,Number(e.target.value)||1))}:x))}/></label><label>Ціна за одиницю, ₴<input type="number" min="1" value={l.price} onChange={e=>setLines(old=>old.map(x=>x.key===l.key?{...x,price:e.target.value}:x))}/></label></div></div>)}
      <label>Передоплата, ₴<input type="number" min="0" max={total} value={prepayment} onChange={e=>setPrepayment(e.target.value)}/></label><div className="totals"><p><span>Разом</span><strong>{money(total)}</strong></p><p><span>Передоплата</span><strong>{money(paid)}</strong></p><p><span>Залишок</span><strong>{money(Math.max(0,total-paid))}</strong></p></div>
      {orderError&&<p className="error">{orderError}</p>}<button className="primary full" disabled={busy||!lines.length||lines.some(l=>number(l.price)<=0)||paid>total} onClick={createOrder}>{busy?"Зберігаю…":"Створити картку замовлення"}</button>
    </div></section></div>}
    <style jsx>{`
      .supplier-detail{display:grid;gap:8px;padding:12px 0;border-bottom:1px solid #405447}.supplier-detail>span{font-size:12px;font-weight:700}.supplier-detail a{color:#b9d5c0;font-size:13px;text-decoration:underline;text-underline-offset:3px}.extra-photo-section{margin:18px 0;padding:14px 0;border-top:1px solid #e8dccb}.extra-photo-section h3{font-size:13px;margin:0 0 10px}.extra-photo-slider{display:flex;gap:10px;overflow-x:auto;padding:2px 0 10px;scroll-snap-type:x mandatory}.extra-photo-item{display:block;flex:0 0 min(68%,260px);height:190px;border-radius:14px;overflow:hidden;background:#f0e6d7;scroll-snap-align:start}.extra-photo-item img{width:100%;height:100%;object-fit:cover}.supplier-links{display:grid;gap:9px}.supplier-links>strong{font-size:13px}.supplier-link-row{display:flex;gap:8px;align-items:center}.supplier-link-row input{flex:1;min-width:0}.palette-field{display:grid;gap:8px}.palette-field>span{font-size:12px;font-weight:650}.palette-field small{color:#aab4ad;font-size:11px}.color-palette{display:grid;grid-template-columns:repeat(7,minmax(32px,42px));gap:8px}.palette-swatch{width:100%;aspect-ratio:1;border:2px solid #59675d;border-radius:7px;box-shadow:inset 0 0 0 1px #18231c;cursor:pointer;padding:0;min-width:34px;min-height:34px}.palette-swatch.active{outline:2px solid #d8e4d9;outline-offset:2px;border-color:#f0f4ef}.add-color-area{display:grid;gap:12px;padding:12px 0}.top{position:relative}.top-left{position:absolute;left:50%;transform:translateX(-50%);text-align:center;white-space:nowrap}.brand{font-family:Georgia,'Times New Roman',serif;font-weight:700;letter-spacing:.02em;font-size:19px}.subtitle{letter-spacing:.04em}
      .workspace{background:#17231d;color:#edf2ed}.top{background:#202d26;border-color:#35483c;color:#f3f6f2}.brand{color:#f5f7f3}.subtitle{color:#b5c2b8}.page-head p,.field-hint{color:#aebbb1}.tile{background:#24352c;border-color:#405447;color:#edf2ed}.stock-pills .physical{background:#294b35;color:#c7ebcf}.stock-pills .variants{background:#35463a;color:#cdd9cf}.stock-pills .expected{background:#51462d;color:#f1dfb6}.sheet,.form-sheet{background:#24352c;color:#edf2ed;border-color:#405447}.sheet-subtitle,.muted{color:#aebbb1}.editor-section,.stock-card,.variant-group,.copy-field,.fact-copy-row,.order-line{border-color:#405447}.editor-section input,.editor-section textarea,.editor-section select,.add-row input,.add-row select,.line-fields input,.detail-body input,.detail-body textarea{background:#1b2a21;color:#edf2ed;border-color:#496050}.editor-section input::placeholder,.editor-section textarea::placeholder{color:#91a196}.primary{background:#5b8064;color:#fff}.secondary,.quiet,.back,.remove-variant,.copy-button{background:#2c4033;color:#e9f0ea;border-color:#496050}.notice{background:#294b35;color:#d9f0dd}.error{color:#f1a7a0}.variant-group{background:#1d2c23}.palette-swatch{border-color:#718176;box-shadow:inset 0 0 0 1px #18231c}.palette-swatch.active{outline-color:#e3ece4}.color-swatch{border-color:#718176}.color-swatch.active{outline-color:#dce8de}.chip{background:#2c4033;color:#e9f0ea;border-color:#496050}.chip.active{background:#5b8064;border-color:#5b8064;color:white}.add-tile{background:#203128;border-style:dashed}.add-tile-icon{color:#c8d8cb}

      @media(max-width:520px){.color-palette{grid-template-columns:repeat(5,minmax(38px,1fr));gap:9px}.supplier-link-row{align-items:stretch;flex-direction:column}.top-left{left:50%;transform:translateX(-50%);text-align:center}.top-nav{margin-left:auto}.top{padding:0 10px}.top-nav-link{font-size:11px}}

      .workspace{min-height:100vh;background:#f7f7f5;color:#292b28;padding-bottom:40px;font-family:Inter,system-ui,sans-serif}.top{height:64px;background:#fff;border-bottom:1px solid #ecece7;padding:0 22px;display:flex;align-items:center;justify-content:space-between}.brand{font-weight:800;font-size:17px;letter-spacing:-.4px}.subtitle{font-size:11px;color:#888;margin-top:2px}.page-head{max-width:1080px;margin:30px auto 20px;padding:0 22px;display:flex;justify-content:space-between;align-items:center;gap:16px}.page-head h1{font-size:27px;margin:0}.page-head p{font-size:13px;color:#888;margin:6px 0 0}.primary{border:0;background:#263d32;color:#fff;border-radius:10px;padding:13px 18px;font-weight:700;font-size:13px}.primary:disabled{opacity:.4}.full{width:100%;margin-top:16px}.grid{max-width:1080px;margin:auto;padding:0 22px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}.tile{padding:0;border:1px solid #e9e9e3;border-radius:14px;background:#fff;text-align:left;overflow:hidden;color:inherit;cursor:pointer;min-width:0}.detail-photo img{width:100%;height:100%;object-fit:cover}.tile-copy{padding:12px}.tile-copy strong{display:block;font-size:14px;line-height:1.3;min-height:36px}.stock-pills{display:flex;gap:7px;align-items:center;flex-wrap:wrap;margin-top:10px}.stock-pills span{font-size:11px;padding:5px 8px;border-radius:20px}.physical{background:#e7f4e9;color:#277440}.physical i{display:inline-block;width:6px;height:6px;border-radius:50%;background:#389653;margin-right:4px}.variants{background:#f0f0ec;color:#777}.empty{max-width:1080px;margin:40px auto;text-align:center;color:#777}.empty-symbol{font-size:36px;color:#829384}.empty h2{color:#333}.notice,.error{max-width:1080px;margin:12px auto;padding:10px 22px;font-size:13px}.notice{color:#287443}.error{color:#ad3e37}.muted{color:#888;font-size:12px}.overlay{position:fixed;inset:0;background:#17201966;z-index:30;display:flex;align-items:center;justify-content:center;padding:2vh 2vw}.sheet{height:96dvh;width:min(1120px,96vw);background:#fff;overflow:auto;box-shadow:0 12px 48px #0002;border-radius:26px}.sheet-top{position:sticky;top:0;background:#fff;z-index:2;border-bottom:1px solid #eee;padding:14px 18px;display:flex;align-items:center;justify-content:space-between}.sheet-top h2{font-size:18px;margin:0}.back,.close{border:0;background:transparent;color:#425849;font-size:14px}.close{font-size:26px;color:#777}.detail-photo{height:260px;background:#f2f2ee;display:grid;place-items:center;color:#aaa;font-size:42px;overflow:hidden}.detail-body{padding:20px}.detail-title{display:flex;justify-content:space-between;gap:12px;align-items:flex-start}.detail-title h2{font-size:23px;line-height:1.2;margin:0 0 7px}.source{font-size:10px;color:#888}.quiet{border:1px solid #e5e7e1;background:#fff;border-radius:8px;padding:9px 12px;font-size:12px;white-space:nowrap}.description{font-size:14px;line-height:1.55;color:#5e625c}.facts{margin:14px 0}.facts span,.copy-field span{display:block;color:#887967;font-size:11px;margin-bottom:5px}.fact-copy-row,.copy-field{display:flex;align-items:center;justify-content:space-between;gap:12px;border-bottom:1px solid #e9dece;padding:10px 0;font-size:13px}.fact-copy-row>div,.copy-field>div{min-width:0;flex:1}.facts strong{display:block;font-weight:700;text-align:left;overflow-wrap:anywhere}.copy-button{flex-shrink:0;border:1px solid #e2d4c0;background:#fffaf2;color:#745d43;border-radius:12px;padding:8px 11px;font-size:11px;font-weight:650}.copy-field .description{margin:0}.fact-edit-row{border-top:1px solid #e8dccb;padding:8px 0}.add-fact{margin-top:8px;border:1px dashed #cdbb9f;background:#fffaf2;color:#745d43;border-radius:12px;padding:10px 13px;font-size:12px}.color-swatches{display:flex;gap:12px;align-items:center;flex-wrap:wrap}.color-swatch{width:34px;height:34px;border:2px solid #fff;border-radius:50%;box-shadow:0 0 0 1px #cbbda9;cursor:pointer}.color-swatch.active{box-shadow:0 0 0 2px #876b49}.color-swatch[style*="292929"]{box-shadow:0 0 0 1px #9b8b79}.variant-section{margin:22px 0}.variant-section h3,.stock-card h3{font-size:13px;margin:0 0 10px}.chips{display:flex;gap:8px;flex-wrap:wrap}.chip{border:1px solid #e1e4dc;border-radius:9px;padding:10px 13px;background:#fff;color:#42483f;font-size:13px}.chip.active{border-color:#426b4f;background:#edf5ee;color:#285b36}.stock-card{margin:20px 0;padding:14px;border:1px solid #e9ece5;border-radius:12px;background:#fafbf8}.stock-number strong{color:#2b7941}.stock-number.incoming strong{color:#9a7830}.small{font-size:11px;line-height:1.45}.detail-actions{display:flex;gap:8px}.secondary{flex:1;background:#fff;border:1px solid #e2e5dd;border-radius:9px;padding:11px 8px;font-size:11px}.form-sheet .detail-body{display:grid;gap:14px}.detail-body label{display:grid;gap:6px;font-size:12px;font-weight:650;color:#555}.detail-body input,.detail-body select,.detail-body textarea{width:100%;border:1px solid #e0e3dc;border-radius:9px;padding:12px;font-size:14px;background:#fff;color:#292b28}.order-line{padding:14px 0;border-bottom:1px solid #eee;display:grid;grid-template-columns:1fr auto;gap:9px}.order-line small{display:block;color:#888;font-size:11px;margin-top:4px}.remove{border:0;background:none;color:#a44;font-size:11px}.line-fields{grid-column:1/-1;display:grid;grid-template-columns:1fr 1fr;gap:10px}.totals{border-top:1px solid #eee;padding-top:10px}.totals p{display:flex;justify-content:space-between;font-size:13px}.totals span{color:#777}.intake,.variant-editor{border:1px solid #e8eae3;border-radius:12px;padding:13px}.intake h3,.variant-editor h3{font-size:13px;margin:0 0 6px}.intake p{font-size:11px;color:#888;line-height:1.4}.add-row,.size-edit{display:flex;align-items:center;gap:8px;margin:8px 0}.add-row input{flex:1;min-width:0}.edit-variant{border-top:1px solid #eee;padding:12px 0}.variant-head{display:flex;justify-content:space-between;margin-bottom:8px}.edit-variant label,.size-edit label{font-size:10px;flex:1}.size-edit input{padding:7px}.fact-line{font-size:11px;color:#777}.admin-inventory-list{display:grid;gap:12px;margin-top:10px}.admin-inventory-row{padding:12px;border:1px solid #e5e7df;border-radius:12px}.admin-inventory-row>strong,.admin-stock-summary>strong{display:block;margin-bottom:8px;font-size:13px}.admin-stock-summary{padding:10px 0;border-bottom:1px solid #e5e7df}.admin-stock-summary:last-child{border-bottom:0}.
      @media(max-width:760px){.page-head{margin:22px auto 16px}.grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;padding:0 12px}.page-head{padding:0 12px}.top{padding:0 14px}.tile-copy{padding:10px}.tile-copy strong{font-size:12px;min-height:32px}.overlay{align-items:center;padding:1.5vh 0}.sheet{width:100%;height:97dvh;border-radius:22px!important}.detail-photo{height:220px}.detail-body{padding:17px}.page-head h1{font-size:24px}.page-head p{font-size:11px}.primary{padding:12px 13px;font-size:12px}}
      @media(max-width:360px){.grid{gap:8px}.tile-copy strong{font-size:11px}}

      .top-left{display:flex;align-items:center;gap:12px}.menu-trigger{width:38px;height:38px;border:1px solid #e2e7df;border-radius:11px;background:#fff;color:#344b3b;font-size:19px}.top-caption{font-size:11px;color:#8a9189}
      .nav-overlay{position:fixed;inset:0;background:#111a1590;z-index:60;animation:fadeIn .16s ease}.nav-drawer{height:100%;width:min(300px,84vw);background:#25382d;color:#fff;padding:20px 16px;display:flex;flex-direction:column;gap:10px;box-shadow:12px 0 35px #0003;animation:slideIn .2s ease}.nav-drawer-head{display:flex;align-items:center;justify-content:space-between;padding:8px 4px 22px;border-bottom:1px solid #ffffff24;margin-bottom:8px}.nav-drawer-head strong,.nav-drawer-head small{display:block}.nav-drawer-head strong{font-size:17px}.nav-drawer-head small{font-size:10px;color:#c3d0c5;margin-top:4px}.nav-drawer .close{color:#fff;font-size:27px}.nav-link{display:block;padding:13px 14px;border-radius:10px;color:#e8eee9;text-decoration:none;font-size:13px}.nav-link.active,.nav-link:hover{background:#ffffff18;color:#fff}.nav-drawer-bottom{margin-top:auto;padding:14px 4px 8px;border-top:1px solid #ffffff24}.nav-drawer-bottom button{color:#fff!important}
      .add-tile{aspect-ratio:.74;min-height:215px;border:1.5px dashed #b5c0b4;background:linear-gradient(145deg,#f2f5f0,#e8eee7);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:9px;text-align:center;color:#415746}.add-tile:hover{background:#e4ece3;border-color:#829785}.add-tile-icon{width:48px;height:48px;border-radius:50%;display:grid;place-items:center;background:#dbe6da;color:#3f6547;font-size:30px;font-weight:400}.add-tile strong{font-size:13px}.add-tile small{font-size:10px;color:#7c8b7e}
      .product-title-line{display:flex;align-items:center;gap:6px;min-width:0}.product-title-line strong{min-width:0;overflow:hidden;text-overflow:ellipsis}.platform-mark{display:inline-grid;place-items:center;flex-shrink:0;width:17px;height:17px;border-radius:6px;background:#f1e6d7;color:#79583b;font-size:9px;font-weight:800}.expected{background:#f5efdf;color:#94712f}
      .sheet-subtitle{font-size:11px;color:#858b83;margin:5px 0 0}.editor-body{gap:13px}.editor-section{border:1px solid #e7ebe4;border-radius:12px;padding:14px;background:#fbfcfa}.editor-section h3{font-size:13px;margin:0 0 12px;color:#35463a}.editor-section>label{margin-top:10px}.editor-section>label:first-of-type{margin-top:0}.field-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:10px}.field-grid label{min-width:0}.field-grid input:disabled{background:#f0f2ee;color:#999}.field-hint{font-size:10px;line-height:1.45;color:#818a80;margin:8px 0 0}.section-heading p{font-size:10px;line-height:1.4;color:#858b83;margin:0 0 12px}.variant-group{border:1px solid #e4e9e1;background:#fff;border-radius:10px;padding:12px;margin:10px 0}.variant-group-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;font-size:11px}.remove-variant{border:0;background:transparent;color:#9a6b60;font-size:10px;padding:5px}.size-variant-row{border-top:1px solid #edf0ea;padding-top:9px;margin-top:9px}.size-variant-row .field-grid{grid-template-columns:repeat(3,minmax(0,1fr))}.size-variant-row label{font-size:10px}.add-row button:disabled{opacity:.45}.save-product{position:sticky;bottom:0;box-shadow:0 -8px 18px #fff}

      /* Cream visual direction — first pass after user review */
      .workspace{background:#f3eee4;color:#453d34}
      .top{min-height:76px;height:auto;background:#fffaf1;border-bottom:1px solid #e8ddcb;padding:10px 28px;gap:20px}
      .brand{font-size:19px;color:#554638;letter-spacing:-.5px}
      .subtitle{font-size:11px;color:#9b8874;margin:0 0 0 2px}
      .top-left{gap:12px;flex-wrap:wrap}
      .top-nav{display:flex;align-items:center;gap:8px}
      .top-nav-link{padding:10px 16px;border-radius:999px;text-decoration:none;color:#776858;font-size:13px;font-weight:650;transition:background .18s,color .18s}
      .top-nav-link:hover,.top-nav-link.active{background:#eadcc7;color:#5b4734}
      .top-signout{margin-left:8px;padding-left:14px;border-left:1px solid #e6d9c6}
      .top-signout button{border:0!important;background:transparent!important;color:#786653!important;font-size:12px}
      .page-head h1{color:#554638}
      .page-head p{color:#93816e}
      .tile{background:#fffaf2;border:1px solid #e8dece;border-radius:22px;box-shadow:0 3px 12px #6b54300b}
      .tile:hover{border-color:#d8c4a8;box-shadow:0 8px 22px #6b543018;transform:translateY(-2px)}
      .tile,.tile-copy{transition:all .18s ease}
      
      .tile-copy{background:#fffaf2}
      .physical{background:#e6efe3;color:#4d704c}
      .variants{background:#eee7dc;color:#7b6a56}
      .expected{background:#f4ead8;color:#927348}
      .add-tile{background:#f7efe3;border:1.5px dashed #d7c3a7;color:#79634b;border-radius:22px}
      .add-tile:hover{background:#f1e5d4;border-color:#bda17c}
      .add-tile-icon{background:#eadbc5;color:#866b4d}
      .add-tile small{color:#9b8874}
      .overlay{background:#44372c80}
      .sheet{background:#fffaf2;border-radius:28px 0 0 28px}
      .sheet-top{background:#fff8ed;border-bottom-color:#eee2d0}
      .detail-photo{background:#f0e6d7}
      .detail-title h2{color:#554638}
      .description{color:#746554}
      .stock-card{background:#f5eee3;border-color:#e6d9c6;border-radius:20px}
      .stock-number{border-bottom-color:#e9dece}
      .editor-section{background:#f8f1e7;border-color:#e8dccb;border-radius:20px}
      .editor-section h3{color:#6a533d}
      .variant-group{border-color:#e8dccb;background:#fffaf3;border-radius:17px}
      .detail-body input,.detail-body select,.detail-body textarea{border-color:#e3d5c1;background:#fffdf9;color:#514538;border-radius:14px}
      .detail-body input:focus,.detail-body select:focus,.detail-body textarea:focus{outline:2px solid #c8ad88;outline-offset:1px}
      .quiet,.secondary{border-color:#e2d4c0;background:#fffaf2;color:#745d43;border-radius:14px}
      .chip{border-color:#e2d4c0;background:#fffaf2;color:#6e5b48;border-radius:999px}
      .chip.active{border-color:#b99a70;background:#eee0ca;color:#654b2e}
      .primary{background:#806648;border-radius:999px}
      .primary:hover{background:#6e563c}
      .notice{background:#edf2e8;color:#4e704b;border:1px solid #d8e4d0;border-radius:14px}
      .error{color:#a34e42}
      .form-sheet .sheet-top{background:#fff8ed}
      .editor-section .field-hint,.section-heading p{color:#94816b}
      .save-product{box-shadow:0 -8px 18px #fffaf2}
      .top-caption,.menu-trigger,.nav-overlay{display:none!important}
      @media(max-width:760px){
        .top{padding:12px 14px;align-items:flex-start;flex-direction:column;gap:8px}
        .top-left{gap:7px;flex-direction:column;align-items:flex-start}
        .top-nav{width:100%;gap:5px;justify-content:flex-start;overflow-x:auto}
        .top-nav-link{padding:8px 13px;white-space:nowrap}
        .top-signout{margin-left:auto;padding-left:10px;white-space:nowrap}
        .sheet{border-radius:24px 24px 0 0}
        .tile{border-radius:18px}
        .editor-section{border-radius:17px}
      }
      @media(min-width:761px) and (max-width:1100px){
        .grid{grid-template-columns:repeat(3,minmax(0,1fr))}
        .tile{border-radius:22px}
      }
      @media(min-width:1101px){.grid{grid-template-columns:repeat(4,minmax(0,1fr))}}

      /* Visual foundation: clearer surfaces and stronger hierarchy */
      .workspace{background:#e8ebe5;color:#26342b}
      .top{background:#263b30;border-bottom:1px solid #1d3026;color:#f7f8f4}
      .top .brand{color:#fff}
      .top .subtitle,.top-caption{color:#c5d0c6}
      .menu-trigger{background:#344d3e;border-color:#526858;color:#fff}
      .page-head h1{color:#263b30}
      .page-head p{color:#68756a}
      .tile{background:#fbfaf6;border-color:#d2d9d0;box-shadow:0 2px 7px #243b3010}
      .tile:hover{border-color:#9eae9d;box-shadow:0 5px 14px #243b3018}
      
      .tile-copy{background:#fbfaf6}
      .physical{background:#dcebdd;color:#285b36}
      .variants{background:#e5e8e1;color:#59665a}
      .expected{background:#f1e8d2;color:#80632a}
      .add-tile{background:#dce5da;border-color:#9eae9d;color:#344d3a}
      .add-tile:hover{background:#d1ddcf;border-color:#718a73}
      .add-tile-icon{background:#c4d4c2;color:#31583a}
      .add-tile small{color:#617565}
      .overlay{background:#15251dbd}
      .sheet{background:#f4f5f0}
      .sheet-top{background:#e7ebe4;border-bottom-color:#d5ddd3}
      .detail-body{color:#26342b}
      .detail-photo{background:#e1e6de}
      .detail-title h2{color:#263b30}
      .description{color:#566357}
      .stock-card{background:#e8eee6;border-color:#cbd7c9}
      .stock-number{border-bottom-color:#d4ddd1}
      .editor-section{background:#e8ede6;border-color:#cfd9ce}
      .editor-section h3{color:#304a37}
      .variant-group{border-color:#d5ded3;background:#f8f9f5}
      .detail-body input,.detail-body select,.detail-body textarea{border-color:#cbd5c9;background:#fff;color:#26342b}
      .detail-body input:focus,.detail-body select:focus,.detail-body textarea:focus{outline:2px solid #78927a;outline-offset:1px}
      .quiet,.secondary{border-color:#cbd5c9;background:#f8f9f5;color:#3e5543}
      .chip{border-color:#c6d1c4;background:#f8f9f5;color:#405343}
      .chip.active{border-color:#54785a;background:#dce9da;color:#285333}
      .notice{background:#e1eee0;color:#285b36;border:1px solid #bfd3bd}
      .error{color:#a13d35}
      .form-sheet .sheet-top{background:#e7ebe4}
      .editor-section .field-hint,.section-heading p{color:#68766a}
      .save-product{box-shadow:0 -8px 18px #f4f5f0}
      @keyframes slideIn{from{transform:translateX(-100%)}to{transform:translateX(0)}}@keyframes fadeIn{from{opacity:0}to{opacity:1}}
      @media(min-width:761px) and (max-width:1099px){.grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;padding:0 22px}}
      @media(min-width:1100px){.grid{grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;padding:0 22px}}
      @media(max-width:760px){.top-caption{display:none}.add-tile{min-height:0;aspect-ratio:.74}.field-grid{gap:8px}.size-variant-row .field-grid{grid-template-columns:1fr 1fr}.size-variant-row .field-grid label:first-child{grid-column:1/-1}.editor-section{padding:11px}.add-tile-icon{width:42px;height:42px}}

      /* Final user-approved visual overrides */
      .workspace{background:#f3eee4!important;color:#453d34}
      .top{min-height:76px;height:auto;background:#fffaf1!important;border-bottom:1px solid #e8ddcb!important;padding:10px 28px;gap:20px}
      .brand{color:#554638!important;font-size:19px;letter-spacing:-.5px}
      .subtitle{color:#9b8874!important;font-size:11px;margin:0 0 0 2px}
      .top-left{gap:12px;flex-wrap:wrap}
      .top-nav{display:flex;align-items:center;gap:8px}
      .top-nav-link{padding:10px 16px;border-radius:999px;text-decoration:none;color:#776858;font-size:13px;font-weight:650}
      .top-nav-link:hover,.top-nav-link.active{background:#eadcc7;color:#5b4734}
      .top-signout{margin-left:8px;padding-left:14px;border-left:1px solid #e6d9c6}
      .top-signout button{border:0!important;background:transparent!important;color:#786653!important;font-size:12px}
      .page-head h1{color:#554638}.page-head p{color:#93816e}
      .tile{background:#fffaf2!important;border:1px solid #e8dece!important;border-radius:22px!important;box-shadow:0 3px 12px #6b54300b}
      .tile:hover{border-color:#d8c4a8!important;box-shadow:0 8px 22px #6b543018;transform:translateY(-2px)}
      .tile,.tile-copy{transition:all .18s ease}
      .tile-copy{background:#fffaf2!important}
      .physical{background:#e6efe3!important;color:#4d704c!important}.variants{background:#eee7dc!important;color:#7b6a56!important}.expected{background:#f4ead8!important;color:#927348!important}
      .add-tile{background:#f7efe3!important;border:1.5px dashed #d7c3a7!important;color:#79634b!important;border-radius:22px!important}
      .add-tile:hover{background:#f1e5d4!important;border-color:#bda17c!important}
      .add-tile-icon{background:#eadbc5!important;color:#866b4d!important}.add-tile small{color:#9b8874!important}
      .overlay{background:#44372c80!important}.sheet{background:#fffaf2!important;border-radius:26px!important}
      .sheet-top{background:#fff8ed!important;border-bottom-color:#eee2d0!important}
      .detail-photo{background:#f0e6d7!important}.detail-title h2{color:#554638}
      .description{color:#746554}.stock-card{background:#f5eee3!important;border-color:#e6d9c6!important;border-radius:20px}
      .stock-number{border-bottom-color:#e9dece!important}
      .editor-section{background:#f8f1e7!important;border-color:#e8dccb!important;border-radius:20px}
      .editor-section h3{color:#6a533d!important}
      .variant-group{border-color:#e8dccb!important;background:#fffaf3!important;border-radius:17px}
      .detail-body input,.detail-body select,.detail-body textarea{border-color:#e3d5c1!important;background:#fffdf9!important;color:#514538!important;border-radius:14px!important}
      .detail-body input:focus,.detail-body select:focus,.detail-body textarea:focus{outline:2px solid #c8ad88;outline-offset:1px}
      .quiet,.secondary{border-color:#e2d4c0!important;background:#fffaf2!important;color:#745d43!important;border-radius:14px!important}
      .chip{border-color:#e2d4c0!important;background:#fffaf2!important;color:#6e5b48!important;border-radius:999px!important}
      .chip.active{border-color:#b99a70!important;background:#eee0ca!important;color:#654b2e!important}
      .primary{background:#806648!important;border-radius:999px!important}.primary:hover{background:#6e563c!important}
      .notice{background:#edf2e8!important;color:#4e704b!important;border:1px solid #d8e4d0!important;border-radius:14px}
      .error{color:#a34e42}.editor-section .field-hint,.section-heading p{color:#94816b!important}
      .save-product{box-shadow:0 -8px 18px #fffaf2!important}
      .top-caption,.menu-trigger,.nav-overlay{display:none!important}
      @media(max-width:760px){
        .top{padding:12px 14px!important;align-items:flex-start;flex-direction:column;gap:8px}
        .top-left{gap:7px;flex-direction:column;align-items:flex-start}
        .top-nav{width:100%;gap:5px;justify-content:flex-start;overflow-x:auto}
        .top-nav-link{padding:8px 13px;white-space:nowrap}
        .top-signout{margin-left:auto;padding-left:10px;white-space:nowrap}
        .sheet{border-radius:24px 24px 0 0!important}
        .tile{border-radius:18px!important}.editor-section{border-radius:17px!important}
      }
      @media(min-width:761px) and (max-width:1100px){.grid{grid-template-columns:repeat(3,minmax(0,1fr))}.tile{border-radius:22px!important}}
      @media(min-width:1101px){.grid{grid-template-columns:repeat(4,minmax(0,1fr))}}

      /* Shared responsive header — phone, tablet and desktop */
      .app-header{position:relative!important;display:flex!important;align-items:center!important;justify-content:flex-end!important;min-height:76px!important;height:auto!important;padding:12px 28px!important;background:#f0cbd4!important;border:1px solid #e7b6c2!important;border-radius:24px!important;box-shadow:0 6px 18px rgba(121,79,91,.12)!important;margin:12px 18px 0!important;gap:24px!important}
      .app-brand{position:absolute!important;left:50%!important;top:50%!important;transform:translate(-50%,-50%)!important;display:flex!important;align-items:center!important;justify-content:center!important;width:max-content!important;max-width:40%!important;white-space:nowrap!important}
      .app-brand .brand{font-family:Georgia,'Times New Roman',serif!important;font-size:20px!important;font-weight:700!important;letter-spacing:.02em!important;color:#654754!important;line-height:1.2!important}
      .app-nav{position:relative!important;display:flex!important;align-items:center!important;justify-content:flex-end!important;gap:8px!important;width:100%!important;min-width:0!important}
      .app-nav .top-nav-link{color:#70515d!important;padding:10px 14px!important;border-radius:999px!important;white-space:nowrap!important;font-size:13px!important}
      .app-nav .top-nav-link:hover,.app-nav .top-nav-link.active{background:#e8b1c0!important;color:#5a3545!important}
      .app-nav .top-signout{margin-left:10px!important;padding-left:16px!important;border-left:1px solid #e3aebb!important;white-space:nowrap!important;flex:0 0 auto!important}
      .app-nav .top-signout button{color:#70515d!important;background:transparent!important;border:0!important}
      @media(min-width:761px) and (max-width:1100px){.app-header{padding:12px 20px!important;margin:10px 12px 0!important;gap:14px!important}.app-brand .brand{font-size:19px!important}.app-nav{gap:4px!important}.app-nav .top-nav-link{padding:9px 10px!important;font-size:12px!important}.app-nav .top-signout{margin-left:5px!important;padding-left:10px!important}}
      @media(max-width:760px){.app-header{min-height:0!important;padding:14px 12px 10px!important;margin:10px 10px 0!important;display:flex!important;flex-direction:column!important;align-items:stretch!important;justify-content:flex-start!important;gap:12px!important}.app-brand{position:static!important;left:auto!important;top:auto!important;transform:none!important;width:100%!important;max-width:none!important;justify-content:center!important}.app-brand .brand{font-size:20px!important}.app-nav{display:flex!important;align-items:center!important;justify-content:flex-start!important;gap:6px!important;width:100%!important;overflow:visible!important}.app-nav .top-nav-link{padding:9px 13px!important;font-size:12px!important}.app-nav .top-signout{margin-left:auto!important;padding-left:12px!important;border-left:1px solid #e3aebb!important}.app-nav .top-signout button{font-size:12px!important}}
    `}
      /* Compact colour picker — first restrained pass */
      .color-palette{display:grid!important;grid-template-columns:repeat(7,28px)!important;gap:5px!important;align-items:center!important}
      .palette-swatch{width:28px!important;min-width:28px!important;min-height:28px!important;height:28px!important;border:1px solid #c7b8a7!important;border-radius:6px!important;box-shadow:0 1px 2px #4a382515!important}
      .palette-swatch.active{outline:2px solid #a98268!important;outline-offset:2px!important;border-color:#fff!important}
      @media(max-width:520px){.color-palette{grid-template-columns:repeat(7,26px)!important;gap:5px!important}.palette-swatch{width:26px!important;min-width:26px!important;min-height:26px!important;height:26px!important}}
</style>
  </main>;
}

