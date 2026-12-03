"use client";

import { useState } from "react";

type Section = "products" | "orders" | "customers" | "settings";

const navigation: { id: Section; label: string; icon: string }[] = [
  { id: "products", label: "Товари", icon: "▦" },
  { id: "orders", label: "Замовлення", icon: "▤" },
  { id: "customers", label: "Діалоги", icon: "◌" },
  { id: "settings", label: "Налаштування", icon: "⚙" }
];

export default function Home() {
  const [section, setSection] = useState<Section>("products");

  const title = navigation.find((item) => item.id === section)?.label ?? "Товари";

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="/" aria-label="InstaBot головна">
          <span className="brand-mark">i</span>
          <span><strong>InstaBot</strong><small>Панель магазину</small></span>
        </a>
        <div className="side-label">КЕРУВАННЯ</div>
        <nav className="nav-list" aria-label="Головна навігація">
          {navigation.map((item) => (
            <button
              key={item.id}
              className={section === item.id ? "nav-item active" : "nav-item"}
              onClick={() => setSection(item.id)}
              type="button"
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <span className="status-dot" />
          <span>Панель готова до налаштування</span>
        </div>
      </aside>

      <section className="main-area">
        <header className="topbar">
          <div className="mobile-brand"><span className="brand-mark">i</span><strong>InstaBot</strong></div>
          <div className="breadcrumb">Магазин <span>/</span> {title}</div>
          <div className="manager"><span className="avatar">М</span><span>Менеджер</span></div>
        </header>

        <div className="content">
          <div className="page-heading">
            <div>
              <p className="eyebrow">РОБОЧИЙ ПРОСТІР</p>
              <h1>{title}</h1>
              <p className="subheading">Керуйте товарами та зверненнями покупців в одному місці.</p>
            </div>
            {section === "products" && <button className="primary-button" type="button" disabled title="Підключення збереження буде наступним кроком">＋ Додати товар</button>}
          </div>

          {section === "products" && (
            <>
              <div className="stats-grid">
                <article className="stat-card"><span>Усього товарів</span><strong>0</strong><small>У каталозі</small></article>
                <article className="stat-card"><span>В наявності</span><strong>0</strong><small>Доступні покупцям</small></article>
                <article className="stat-card"><span>Потрібно уточнити</span><strong>0</strong><small>Наявність у менеджера</small></article>
              </div>
              <section className="panel">
                <div className="panel-heading"><div><h2>Каталог товарів</h2><p>Товари, які бот зможе надсилати покупцям у Direct</p></div><span className="count-pill">0 товарів</span></div>
                <div className="empty-state">
                  <div className="empty-icon">▦</div>
                  <h3>Каталог поки порожній</h3>
                  <p>Тут з’являться товари магазину. Додамо картку товару, фото, ціну, опис, варіанти та статус наявності.</p>
                  <span className="muted-note">Збереження товарів ще не підключене</span>
                </div>
              </section>
            </>
          )}

          {section === "orders" && <EmptySection title="Замовлень поки немає" description="Коли покупець оформить замовлення через Direct, воно з’явиться тут." />}
          {section === "customers" && <EmptySection title="Діалогів поки немає" description="Тут будуть звернення покупців, передані менеджеру, та історія спілкування." />}
          {section === "settings" && <EmptySection title="Налаштування магазину" description="Підключення Instagram, правила доставки та оплати налаштуємо окремим кроком." />}
          <footer className="footer">InstaBot <span>•</span> Адмін-панель магазину</footer>
        </div>
      </section>

      <nav className="mobile-nav" aria-label="Мобільна навігація">
        {navigation.map((item) => (
          <button key={item.id} className={section === item.id ? "mobile-nav-item active" : "mobile-nav-item"} onClick={() => setSection(item.id)} type="button">
            <span>{item.icon}</span><small>{item.label}</small>
          </button>
        ))}
      </nav>
    </main>
  );
}

function EmptySection({ title, description }: { title: string; description: string }) {
  return <section className="panel empty-panel"><div className="empty-state"><div className="empty-icon">◌</div><h3>{title}</h3><p>{description}</p></div></section>;
}