"use client";

import { useCallback, useEffect, useState } from "react";
import { SignOutButton } from "@/components/sign-out-button";

type OrderItem = {
  id: string;
  product_name_snapshot: string;
  variant_snapshot: string | null;
  unit_price: number | string;
  quantity: number;
};
type Order = {
  id: string;
  order_number: number;
  status: "created" | "awaiting_shipment" | "shipped";
  customer_name: string | null;
  phone: string | null;
  city: string | null;
  delivery_details: string | null;
  total_amount: number | string;
  prepayment_amount: number | string;
  remaining_amount: number | string;
  tracking_number: string | null;
  created_at: string;
  order_items: OrderItem[];
};

const money = (value: number | string) =>
  new Intl.NumberFormat("uk-UA").format(Number(value) || 0) + " ₴";
const statusLabel = (status: Order["status"]) =>
  status === "created" ? "Створено" :
  status === "awaiting_shipment" ? "Очікує відправлення" : "Відправлено";

export default function OrdersWorkspace() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");
  const [ttnSearch, setTtnSearch] = useState("");
  const [searching, setSearching] = useState(false);

  const load = useCallback(async (ttn = "") => {
    const response = await fetch("/api/orders/catalog" + (ttn ? "?ttn=" + encodeURIComponent(ttn) : ""), { cache: "no-store" });
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.error || "Не вдалося завантажити замовлення.");
    setOrders(payload.orders || []);
  }, []);

  useEffect(() => {
    load().catch((e) => setError(e instanceof Error ? e.message : "Помилка завантаження."))
      .finally(() => setLoading(false));
  }, [load]);

  const update = async (order: Order, patch: { status?: string; tracking_number?: string }) => {
    setBusyId(order.id);
    setError("");
    try {
      const response = await fetch("/api/orders/catalog", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: order.id, ...patch }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Не вдалося оновити замовлення.");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Помилка оновлення замовлення.");
    } finally {
      setBusyId("");
    }
  };

  const enterTracking = (order: Order) => {
    const value = window.prompt("Введіть номер ТТН Нової пошти:", order.tracking_number || "");
    if (value === null || !value.trim()) return;
    update(order, { tracking_number: value.trim() });
  };

  const resolve = (order: Order, status: "delivered" | "refused") => {
    const label = status === "delivered" ? "доставленим" : "відмовленим";
    if (window.confirm(`Підтвердити, що замовлення №${order.order_number} стало ${label}?`)) {
      update(order, { status });
    }
  };

  return (
    <main className="orders-page">
      <header className="top app-header">
        <div className="orders-brand app-brand"><div className="brand">Fayniy Admin</div></div>
        <nav className="top-actions app-nav" aria-label="Основна навігація">
          <a href="/" className="nav-link">Товари</a>
          <a href="/orders" className="nav-link active">Замовлення</a>
          <div className="top-signout"><SignOutButton /></div>
        </nav>
      </header>

      <div className="page-head">
        <div><h1>Замовлення</h1><p>Активні картки та обробка відправлень</p></div>
        <button className="refresh" onClick={() => { setTtnSearch(""); setLoading(true); load().catch(e => setError(e.message)).finally(() => setLoading(false)); }}>Оновити</button>
      </div>
      <form className="ttn-search" onSubmit={e => { e.preventDefault(); setSearching(true); setLoading(true); load(ttnSearch.trim()).catch(e => setError(e.message)).finally(() => { setLoading(false); setSearching(false); }); }}>
        <input value={ttnSearch} onChange={e => setTtnSearch(e.target.value)} placeholder="Знайти замовлення за номером ТТН" />
        <button type="submit" disabled={searching || !ttnSearch.trim()}>Знайти</button>
        {ttnSearch && <button type="button" onClick={() => { setTtnSearch(""); setLoading(true); load().catch(e => setError(e.message)).finally(() => setLoading(false)); }}>Очистити</button>}
      </form>

      {error && <p className="error">{error}</p>}
      {loading ? <p className="muted">Завантаження…</p> :
        orders.length === 0 ? (
          <div className="empty"><div className="empty-symbol">□</div><h2>Активних замовлень немає</h2><p>Створені картки з каталогу з'являтимуться тут.</p></div>
        ) : (
          <section className="order-list">
            {orders.map(order => (
              <article className="order-card" key={order.id}>
                <div className="card-head">
                  <div><h2>Замовлення №{order.order_number}</h2><p>{new Date(order.created_at).toLocaleString("uk-UA", { dateStyle: "medium", timeStyle: "short" })}</p></div>
                  <span className={`status status-${order.status}`}>{statusLabel(order.status)}</span>
                </div>
                {(order.customer_name || order.phone || order.city || order.delivery_details) && (
                  <div className="customer">
                    {order.customer_name && <strong>{order.customer_name}</strong>}
                    {order.phone && <span>{order.phone}</span>}
                    {order.city && <span>{order.city}</span>}
                    {order.delivery_details && <span>{order.delivery_details}</span>}
                  </div>
                )}
                <div className="items">
                  {order.order_items?.map(item => (
                    <div className="item" key={item.id}>
                      <div><strong>{item.product_name_snapshot}</strong>{item.variant_snapshot && <small>{item.variant_snapshot}</small>}</div>
                      <span>{item.quantity} × {money(item.unit_price)}</span>
                      <b>{money(Number(item.unit_price) * item.quantity)}</b>
                    </div>
                  ))}
                </div>
                <div className="totals">
                  <p><span>Сума</span><strong>{money(order.total_amount)}</strong></p>
                  <p><span>Передоплата</span><strong>{money(order.prepayment_amount)}</strong></p>
                  <p><span>Залишок</span><strong>{money(order.remaining_amount)}</strong></p>
                </div>
                {order.tracking_number && <div className="tracking"><span>ТТН</span><strong>{order.tracking_number}</strong></div>}
                <div className="actions">
                  {order.status === "created" && <button disabled={busyId === order.id} onClick={() => update(order, { status: "awaiting_shipment" })}>Очікує відправлення</button>}
                  {order.status !== "shipped" && <button className="primary" disabled={busyId === order.id} onClick={() => enterTracking(order)}>Внести ТТН · Відправити</button>}
                  {order.status === "shipped" && <>
                    <button disabled={busyId === order.id} onClick={() => enterTracking(order)}>Змінити ТТН</button>
                    <button disabled={busyId === order.id} onClick={() => resolve(order, "delivered")}>Доставлено</button>
                    <button className="danger" disabled={busyId === order.id} onClick={() => resolve(order, "refused")}>Відмова</button>
                  </>}
                </div>
              </article>
            ))}
          </section>
        )
      }

      <style jsx>{`
        .orders-page{background:#17231d;color:#edf2ed}.top{position:relative;background:#202d26;border-bottom:1px solid #35483c}.orders-brand{position:absolute;left:50%;transform:translateX(-50%);text-align:center;white-space:nowrap}.brand{font-family:Georgia,'Times New Roman',serif;font-size:19px;font-weight:700;letter-spacing:.02em}.subtitle{color:#b5c2b8;letter-spacing:.04em}.page-head p{color:#aebbb1}.ttn-search input{background:#24352c;color:#edf2ed;border-color:#405447}.ttn-search input::placeholder{color:#9aab9f}.ttn-search button{background:#496b55;border-color:#496b55}.refresh{background:#24352c;color:#e8efe9;border-color:#405447}.order-card{background:#24352c;color:#edf2ed;border-color:#405447;box-shadow:0 4px 16px #0003}.card-head p,.customer,.item span,.totals span,.empty,.empty p{color:#aebbb1}.customer{background:#1d2c23}.items,.item{border-color:#3b4c40}.status{background:#35463a;color:#dce7de}.status-shipped{background:#2c4552;color:#c5dfef}.status-awaiting_shipment{background:#51462d;color:#f1dfb6}.tracking{background:#1d2c23;color:#edf2ed}.actions button{background:#2c4033;color:#e9f0ea;border-color:#496050}.actions button.primary{background:#5b8064;color:#fff;border-color:#5b8064}.actions button.danger{background:#482f2d;color:#f2c7c2;border-color:#70433e}.empty h2{color:#e5ede6}.muted{color:#aebbb1}.error{color:#f1a7a0}
        @media(max-width:600px){.orders-brand{left:50%;transform:translateX(-50%);text-align:center}.top-actions{margin-left:auto;gap:8px}.top{padding:0 10px}.nav-link{font-size:11px}}

        .orders-page{min-height:100vh;background:#f2f3f0;color:#252c27;padding-bottom:44px;font-family:Inter,system-ui,sans-serif}
        .top{height:64px;background:#202d26;color:#f4f6f1;padding:0 22px;display:flex;align-items:center;justify-content:space-between}
        .brand{font-weight:800;font-size:16px}.subtitle{font-size:11px;color:#c0c9c0;margin-top:2px}
        .top-actions{display:flex;align-items:center;gap:18px}.nav-link{color:#f4f6f1;text-decoration:none;font-size:13px;font-weight:650}
        .ttn-search{max-width:900px;margin:0 auto 16px;padding:0 18px;display:flex;gap:8px}.ttn-search input{flex:1;min-width:0;border:1px solid #d9dfd8;border-radius:9px;padding:11px 12px;background:white;color:#26342b}.ttn-search button{border:1px solid #d6ded6;background:#294737;color:white;border-radius:9px;padding:10px 14px;font-size:12px;font-weight:650}.ttn-search button:disabled{opacity:.5}.page-head{max-width:900px;margin:28px auto 18px;padding:0 18px;display:flex;justify-content:space-between;align-items:center}
        h1{font-size:25px;margin:0}.page-head p{font-size:12px;color:#68736a;margin:5px 0 0}
        .refresh{background:#fff;border:1px solid #d9dfd8;border-radius:9px;padding:10px 14px;color:#334239}
        .order-list{max-width:900px;margin:auto;padding:0 18px;display:grid;gap:14px}
        .order-card{background:#fff;border:1px solid #dce2db;border-radius:14px;padding:17px;box-shadow:0 3px 12px #1d35240a}
        .card-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}.card-head h2{font-size:17px;margin:0}.card-head p{font-size:11px;color:#7c877e;margin:5px 0 0}
        .status{font-size:11px;font-weight:700;border-radius:20px;padding:7px 10px;white-space:nowrap;background:#edf0ec;color:#4b5a4f}
        .status-shipped{background:#e6edf6;color:#365c80}.status-awaiting_shipment{background:#f5efe0;color:#80652f}
        .customer{display:grid;gap:4px;margin-top:13px;padding:10px;background:#f5f7f3;border-radius:9px;font-size:12px;color:#556158}
        .items{margin-top:12px;border-top:1px solid #edf0ec}.item{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:12px;align-items:center;padding:10px 0;border-bottom:1px solid #edf0ec;font-size:12px}.item small{display:block;color:#7c877e;margin-top:3px}.item span{color:#647067;white-space:nowrap}.item b{white-space:nowrap}
        .totals{margin:10px 0 0 auto;max-width:280px}.totals p{display:flex;justify-content:space-between;margin:5px 0;font-size:12px}.totals span{color:#718076}
        .tracking{display:flex;justify-content:space-between;margin-top:12px;padding:10px;background:#f1f5f1;border-radius:8px;font-size:12px}
        .actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:15px}.actions button{border:1px solid #d6ded6;background:#f8faf7;color:#34443a;border-radius:9px;padding:11px 13px;font-size:12px;font-weight:650}.actions button.primary{background:#294737;color:white;border-color:#294737}.actions button.danger{color:#9b3933;background:#fff8f7;border-color:#efd6d3}.actions button:disabled{opacity:.5}
        .empty{max-width:900px;margin:50px auto;text-align:center;color:#7a857c;padding:0 18px}.empty h2{color:#37433a;font-size:18px}.empty p{font-size:12px}
        .empty-symbol{font-size:32px}.muted,.error{max-width:900px;margin:12px auto;padding:0 18px;font-size:13px}.error{color:#a23e37}
        @media(max-width:600px){.ttn-search{padding:0 10px;flex-wrap:wrap}.ttn-search input{flex-basis:100%}.top{padding:0 13px}.top-actions{gap:12px}.page-head{margin:22px auto 14px;padding:0 13px}.order-list{padding:0 10px}.order-card{padding:14px}.item{grid-template-columns:minmax(0,1fr) auto;gap:6px}.item b{grid-column:2}.card-head h2{font-size:15px}.status{font-size:10px;padding:6px 8px}}
        /* Shared responsive header — same structure as the catalogue */
      .app-header{position:relative!important;display:flex!important;align-items:center!important;justify-content:flex-end!important;min-height:76px!important;height:auto!important;padding:12px 28px!important;background:#f0cbd4!important;border:1px solid #e7b6c2!important;border-radius:24px!important;box-shadow:0 6px 18px rgba(121,79,91,.12)!important;margin:12px 18px 0!important;gap:24px!important}
      .app-brand{position:absolute!important;left:50%!important;top:50%!important;transform:translate(-50%,-50%)!important;display:flex!important;align-items:center!important;justify-content:center!important;width:max-content!important;max-width:40%!important;white-space:nowrap!important}
      .app-brand .brand{font-family:Georgia,'Times New Roman',serif!important;font-size:20px!important;font-weight:700!important;letter-spacing:.02em!important;color:#654754!important;line-height:1.2!important}
      .app-nav{position:relative!important;display:flex!important;align-items:center!important;justify-content:flex-end!important;gap:8px!important;width:100%!important;min-width:0!important}
      .app-nav .nav-link{color:#70515d!important;padding:10px 14px!important;border-radius:999px!important;white-space:nowrap!important;font-size:13px!important}
      .app-nav .nav-link:hover,.app-nav .nav-link.active{background:#e8b1c0!important;color:#5a3545!important}
      .app-nav .top-signout{margin-left:10px!important;padding-left:16px!important;border-left:1px solid #e3aebb!important;white-space:nowrap!important;flex:0 0 auto!important}
      .app-nav .top-signout button{color:#70515d!important;background:transparent!important;border:0!important}
      @media(min-width:761px) and (max-width:1100px){.app-header{padding:12px 20px!important;gap:14px!important}.app-brand .brand{font-size:19px!important}.app-nav{gap:4px!important}.app-nav .nav-link{padding:9px 10px!important;font-size:12px!important}.app-nav .top-signout{margin-left:5px!important;padding-left:10px!important}}
      @media(max-width:760px){.app-header{min-height:0!important;padding:14px 12px 10px!important;margin:10px 10px 0!important;display:flex!important;flex-direction:column!important;align-items:stretch!important;justify-content:flex-start!important;gap:12px!important}.app-brand{position:static!important;left:auto!important;top:auto!important;transform:none!important;width:100%!important;max-width:none!important;justify-content:center!important}.app-brand .brand{font-size:20px!important}.app-nav{display:flex!important;align-items:center!important;justify-content:flex-start!important;gap:6px!important;width:100%!important;overflow:visible!important}.app-nav .nav-link{padding:9px 13px!important;font-size:12px!important}.app-nav .top-signout{margin-left:auto!important;padding-left:12px!important}.app-nav .top-signout button{font-size:12px!important}}
    `}</style>
    </main>
  );
}

