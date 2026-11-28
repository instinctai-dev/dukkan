import { cloud, getSession, restore, signOut, cloudAuth, demoSignIn, repo, publicRepo } from './api.js';
import { initLang, getLang, setLang, t, fmtMoney, fmtNum, fmtDate, fmtDay } from './i18n.js';

initLang();
restore();
const root = document.getElementById('app');
const modalRoot = document.getElementById('modal-root');
const toastRoot = document.getElementById('toast-root');

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const qs = (sel, elx = document) => elx.querySelector(sel);
const el = (html) => { const d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstChild; };
function toast(msg) { const n = el(`<div class="toast">${esc(msg)}</div>`); toastRoot.appendChild(n); setTimeout(() => n.remove(), 2600); }
function openModal(html) {
  modalRoot.innerHTML = `<div class="modal-back"><div class="modal" role="dialog" aria-modal="true">${html}</div></div>`;
  qs('.modal-back').addEventListener('click', (e) => { if (e.target.classList.contains('modal-back')) closeModal(); });
  return modalRoot.firstChild;
}
function closeModal() { modalRoot.innerHTML = ''; }
const I = {
  dash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></svg>',
  box: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8l-9-5-9 5v8l9 5 9-5V8z"/><path d="M3 8l9 5 9-5"/><path d="M12 13v8"/></svg>',
  cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="20" r="1.6"/><circle cx="17" cy="20" r="1.6"/><path d="M3 3h2l2.5 12h10L21 7H6"/></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1 1.55V21a2 2 0 1 1-4 0v-.09a1.7 1.7 0 0 0-1-1.55 1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.55-1H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-1.55V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1 1.55 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.7 1.7 0 0 0 19.4 9c.22.63.86 1 1.55 1H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.51 1z"/></svg>',
  store: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10v10h16V10"/><path d="M2 6l2-4h16l2 4c0 2-1.5 3.5-3.5 3.5S15 8 15 6c0 2-1.5 3.5-3.5 3.5S8 8 8 6c0 2-1.5 3.5-3.5 3.5S2 8 2 6z"/><path d="M9 20v-6h6v6"/></svg>',
  out: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/></svg>',
  sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></svg>',
  moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/></svg>',
  menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>',
  wa: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.4 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5s.8 1.9.8 2c.1.1.1.3 0 .5-.3.6-.7.9-.5 1.2.7 1.2 1.6 2 2.8 2.6.3.2.5.1.7-.1l.9-1c.2-.3.4-.2.7-.1l2 .9c.3.2.5.2.6.4 0 .1 0 .8-.2 1.3z"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  truck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 8h13v9H1zM14 11h4l3 3v3h-7"/><circle cx="6" cy="19" r="1.8"/><circle cx="17" cy="19" r="1.8"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
  edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>',
  download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M6 11l6 6 6-6"/><path d="M4 21h16"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>',
  bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8h12l-1.2 12.2a1.5 1.5 0 0 1-1.5 1.3H8.7a1.5 1.5 0 0 1-1.5-1.3L6 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
  wallet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="2" y="6" width="20" height="14" rx="3"/><path d="M2 10h20M6 15h4"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></svg>',
};
const brandSvg = '<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="14" fill="#10b981"/><path d="M14 26h36l-3 24a4 4 0 0 1-4 3.6H21A4 4 0 0 1 17 50l-3-24z" fill="#0d1526"/><path d="M22 26a10 10 0 0 1 20 0" fill="none" stroke="#0d1526" stroke-width="4" stroke-linecap="round"/><circle cx="26" cy="40" r="3" fill="#fff"/><circle cx="38" cy="40" r="3" fill="#fff"/></svg>';

function initTheme() { let th = 'light'; try { th = localStorage.getItem('dk.theme') === 'dark' ? 'dark' : 'light'; } catch { /* ignore */ } document.documentElement.dataset.theme = th; }
function toggleTheme() { const n = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = n; try { localStorage.setItem('dk.theme', n); } catch { /* ignore */ } }
initTheme();

let store = null;
let products = [];
let orders = [];
let ordersFilter = 'all';

const storeUrl = (s) => `${location.origin}${location.pathname}#/s/${s.slug}`;
const slugify = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'my-store';
const orderNo = (o) => String(o.id).replace(/-/g, '').slice(0, 6).toUpperCase();
const waLink = (phone, text) => `https://wa.me/${String(phone).replace(/[^0-9]/g, '')}?text=${encodeURIComponent(text)}`;
function fmtOrderWhatsApp(o, s) {
  const L = [`${t('store.newOrder')} #${orderNo(o)} — ${s.name}`, ''];
  o.items.forEach((i) => L.push(`- ${i.name} x ${i.qty} = ${fmtMoney(i.price * i.qty, s.currency)}`));
  L.push('', `${t('ord.subtotal')}: ${fmtMoney(o.subtotal, s.currency)}`, `${t('ord.delivery')}: ${fmtMoney(o.delivery_fee, s.currency)}`, `${t('ord.total')}: ${fmtMoney(o.total, s.currency)}`, '', `${t('ord.customer')}: ${o.customer_name}`, `${t('ord.phone')}: ${o.customer_phone}`, `${t('ord.address')}: ${o.address}`);
  if (o.notes) L.push(`${t('ord.notes')}: ${o.notes}`);
  return L.join('\n');
}
function csvSafe(v) { const s = String(v ?? ''); return /^[=+\-@]/.test(s) ? `'${s}` : s; }
function downloadCsv() {
  const head = ['id', 'date', 'status', 'customer', 'phone', 'address', 'notes', 'items', 'subtotal', 'delivery', 'total'];
  const rows = orders.map((o) => [o.id, o.created_at, o.status, o.customer_name, o.customer_phone, o.address, o.notes, o.items.map((i) => `${i.name} x${i.qty}`).join(' | '), o.subtotal, o.delivery_fee, o.total]);
  const csv = [head, ...rows].map((r) => r.map((c) => `"${csvSafe(c).replace(/"/g, '""')}"`).join(',')).join('\r\n');
  const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `orders-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

// ---------- auth ----------
function renderAuth() {
  document.title = `${t('app.name')} — ${t('auth.title')}`;
  root.innerHTML = '';
  let signupMode = false;
  const wrap = el(`<div class="auth-wrap"><div class="auth-card">
    <div class="logo" style="display:flex;gap:11px;align-items:center">${brandSvg}<div><b style="font-size:20px">${t('app.name')}</b><div style="font-size:12px;color:var(--ink-2)">${t('app.tag')}</div></div></div>
    <h2 data-a="title" style="margin:14px 0 2px">${t('auth.title')}</h2>
    <p class="sub">${t('auth.subtitle')}</p>
    <form data-a="form">
      <label>${t('auth.email')}</label>
      <input type="email" name="email" required autocomplete="email" dir="ltr">
      <label>${t('auth.password')}</label>
      <input type="password" name="password" required minlength="6" autocomplete="current-password" dir="ltr">
      <div data-a="err"></div>
      <div style="margin-top:20px"><button class="btn block" type="submit" data-a="submit">${t('auth.signin')}</button></div>
    </form>
    <div class="auth-alt"><a href="#" data-a="swap">${t('auth.needAccount')}</a></div>
    ${cloud() ? '' : `<div class="divider">${t('auth.demoNote')}</div><button class="btn ghost block" data-a="demo">${t('auth.demo')}</button>`}
    <div style="display:flex;gap:10px;justify-content:center;margin-top:22px">
      <button class="iconbtn" data-a="theme">${document.documentElement.dataset.theme === 'dark' ? I.sun : I.moon}</button>
      <button class="iconbtn" data-a="lang" style="width:auto;padding:0 13px;font-weight:800;font-size:13px">${t('set.lang')}</button>
    </div>
  </div></div>`);
  root.appendChild(wrap);
  qs('[data-a="theme"]', wrap).onclick = () => { toggleTheme(); renderAuth(); };
  qs('[data-a="lang"]', wrap).onclick = () => { setLang(getLang() === 'ar' ? 'en' : 'ar'); renderAuth(); };
  qs('[data-a="swap"]', wrap).onclick = (e) => {
    e.preventDefault();
    signupMode = !signupMode;
    qs('[data-a="title"]', wrap).textContent = signupMode ? t('auth.signup') : t('auth.title');
    qs('[data-a="submit"]', wrap).textContent = signupMode ? t('auth.signup') : t('auth.signin');
    qs('[data-a="swap"]', wrap).textContent = signupMode ? t('auth.haveAccount') : t('auth.needAccount');
  };
  const demoBtn = qs('[data-a="demo"]', wrap);
  if (demoBtn) demoBtn.onclick = () => { demoSignIn(); boot(); };
  qs('[data-a="form"]', wrap).onsubmit = async (e) => {
    e.preventDefault();
    const f = e.target;
    const btn = qs('[data-a="submit"]', wrap);
    btn.disabled = true;
    qs('[data-a="err"]', wrap).innerHTML = '';
    try {
      const r = await cloudAuth(f.email.value.trim(), f.password.value, signupMode);
      if (r.error) { qs('[data-a="err"]', wrap).innerHTML = `<div class="auth-err">${t(r.error)}</div>`; btn.disabled = false; }
      else boot();
    } catch { qs('[data-a="err"]', wrap).innerHTML = `<div class="auth-err">${t('msg.err')}</div>`; btn.disabled = false; }
  };
}

// ---------- onboarding ----------
function renderOnboarding() {
  root.innerHTML = '';
  const wrap = el(`<div class="auth-wrap"><div class="auth-card">
    <div style="display:flex;gap:11px;align-items:center">${brandSvg}<b style="font-size:20px">${t('app.name')}</b></div>
    <h2 style="margin:14px 0 2px">${t('onb.title')}</h2>
    <p class="sub">${t('onb.subtitle')}</p>
    <form data-o="form">
      <label>${t('onb.storeName')}</label>
      <input name="name" required maxlength="60">
      <label>${t('onb.whatsapp')}</label>
      <input name="whatsapp" required dir="ltr" inputmode="tel" pattern="[0-9+]{8,16}" placeholder="2010XXXXXXXX">
      <label>${t('onb.slug')}</label>
      <div style="display:flex;align-items:center;gap:8px;direction:ltr">
        <span style="color:var(--ink-2);font-size:13px;white-space:nowrap">#/s/</span>
        <input name="slug" required dir="ltr" pattern="[a-z0-9-]{3,40}" placeholder="my-store">
      </div>
      <p class="sub" style="margin-top:4px">${t('onb.slugHint')}</p>
      <div data-o="err"></div>
      <div style="margin-top:18px"><button class="btn block">${t('onb.create')}</button></div>
    </form>
  </div></div>`);
  root.appendChild(wrap);
  const form = qs('[data-o="form"]', wrap);
  form.name.oninput = () => { if (!form.slug.dataset.touched) form.slug.value = slugify(form.name.value); };
  form.slug.oninput = () => { form.slug.dataset.touched = '1'; };
  form.onsubmit = async (e) => {
    e.preventDefault();
    const btn = qs('button', form);
    btn.disabled = true;
    try {
      store = await repo().createStore({ name: form.name.value.trim(), whatsapp: form.whatsapp.value.replace(/[^0-9]/g, ''), slug: form.slug.value.trim().toLowerCase(), currency: 'EGP', delivery_fee: 0, published: true });
      location.hash = '#/';
      boot();
    } catch (err) {
      const taken = err && (err.code === '23505' || /duplicate|unique/i.test(err.message || ''));
      qs('[data-o="err"]', wrap).innerHTML = `<div class="auth-err">${t(taken ? 'onb.slugTaken' : 'msg.err')}</div>`;
      btn.disabled = false;
    }
  };
}

// ---------- shell ----------
function renderShell(page, title) {
  const s = getSession();
  const newCount = orders.filter((o) => o.status === 'new').length;
  root.innerHTML = '';
  const navItem = (route, icon, label, badge) => `<a href="#/${route}" class="${page === route ? 'on' : ''}">${icon}<span>${label}</span>${badge ? `<span class="badge">${badge}</span>` : ''}</a>`;
  const wrap = el(`<div class="shell">
    <aside class="sidebar" data-s="sidebar">
      <div class="brand">${brandSvg}<div><b>${t('app.name')}</b><small>${esc(store ? store.name : '')}</small></div></div>
      <nav class="snav">
        ${navItem('', I.dash, t('nav.dashboard'))}
        ${navItem('products', I.box, t('nav.products'))}
        ${navItem('orders', I.cart, t('nav.orders'), newCount || '')}
        ${navItem('settings', I.gear, t('nav.settings'))}
      </nav>
      <div class="side-foot">
        <a href="#" data-s="openstore">${I.store}<span>${t('nav.storefront')}</span></a>
        <a href="#" data-s="signout">${I.out}<span>${t('set.signout')}</span></a>
      </div>
    </aside>
    <div class="main">
      <div class="topbar">
        <button class="iconbtn burger" data-s="burger">${I.menu}</button>
        <h1>${title}</h1>
        ${s.demo ? '<span class="demo-chip">DEMO</span>' : ''}
        <button class="iconbtn" data-s="theme">${document.documentElement.dataset.theme === 'dark' ? I.sun : I.moon}</button>
        <button class="iconbtn" data-s="lang" style="width:auto;padding:0 13px;font-weight:800;font-size:13px">${t('set.lang')}</button>
        <div class="userchip"><span class="dot">${esc((s.email || 'D')[0].toUpperCase())}</span><span class="ue">${esc(s.email || '')}</span></div>
      </div>
      <div class="view" id="view"></div>
    </div>
  </div>`);
  root.appendChild(wrap);
  qs('[data-s="theme"]', wrap).onclick = () => { toggleTheme(); renderShell(page, title); renderPage(page); };
  qs('[data-s="lang"]', wrap).onclick = () => { setLang(getLang() === 'ar' ? 'en' : 'ar'); renderShell(page, title); renderPage(page); };
  qs('[data-s="signout"]', wrap).onclick = (e) => { e.preventDefault(); signOut(); location.hash = '#/'; boot(); };
  qs('[data-s="burger"]', wrap).onclick = () => qs('[data-s="sidebar"]', wrap).classList.toggle('open');
  qs('[data-s="openstore"]', wrap).onclick = (e) => { e.preventDefault(); window.open(storeUrl(store), '_blank'); };
  return qs('#view', wrap);
}

// ---------- dashboard ----------
function weekSeries() {
  const days = [];
  for (let i = 6; i >= 0; i--) { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - i); days.push({ d, count: 0, revenue: 0 }); }
  orders.forEach((o) => {
    if (o.status === 'cancelled') return;
    const od = new Date(o.created_at); od.setHours(0, 0, 0, 0);
    const slot = days.find((x) => x.d.getTime() === od.getTime());
    if (slot) { slot.count += 1; slot.revenue += Number(o.total); }
  });
  return days;
}
function barChart(days) {
  const max = Math.max(1, ...days.map((d) => d.count));
  return `<svg viewBox="0 0 400 160" style="width:100%;height:auto" role="img">${days.map((d, i) => {
    const h = Math.round((d.count / max) * 110);
    const x = 18 + i * 52;
    return `<g><rect x="${x}" y="${130 - h}" width="30" height="${Math.max(h, 3)}" rx="7" fill="${i === days.length - 1 ? 'var(--brand)' : 'color-mix(in srgb,var(--brand) 30%,transparent)'}"></rect><text x="${x + 15}" y="148" text-anchor="middle" font-size="11" fill="var(--ink-2)">${fmtDay(d.d)}</text>${d.count ? `<text x="${x + 15}" y="${124 - h}" text-anchor="middle" font-size="11.5" font-weight="800" fill="var(--ink)">${fmtNum(d.count)}</text>` : ''}</g>`;
  }).join('')}</svg>`;
}
function renderDashboard(view) {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const todayOrders = orders.filter((o) => new Date(o.created_at) >= today);
  const newOrders = orders.filter((o) => o.status === 'new');
  const week = weekSeries();
  const weekRevenue = week.reduce((s, d) => s + d.revenue, 0);
  const activeProducts = products.filter((p) => p.active).length;
  const top = {};
  orders.forEach((o) => { if (o.status !== 'cancelled') o.items.forEach((i) => { top[i.name] = (top[i.name] || 0) + i.qty; }); });
  const topRows = Object.entries(top).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const topMax = Math.max(1, ...topRows.map((r) => r[1]));
  const kpi = (cls, icon, label, val) => `<div class="kpi"><span class="ic ${cls}">${icon}</span><span><small>${label}</small><b>${val}</b></span></div>`;
  view.innerHTML = `
    <div class="hero">
      <svg class="art" viewBox="0 0 200 200" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"><path d="M40 80h120l-10 90a12 12 0 0 1-12 11H62a12 12 0 0 1-12-11L40 80z"/><path d="M70 80a30 30 0 0 1 60 0"/><circle cx="82" cy="125" r="8"/><circle cx="118" cy="125" r="8"/><path d="M85 155h30"/></svg>
      <h2>${t('dash.welcome')} — ${esc(store.name)}</h2>
      <p>${t('set.linkHint')}</p>
      <div class="actions">
        <button class="btn white" data-d="copy">${I.copy} ${t('dash.copyLink')}</button>
        <button class="btn ghost" data-d="open" style="background:rgba(255,255,255,.14);color:#fff;border-color:rgba(255,255,255,.3)">${I.store} ${t('dash.openStore')}</button>
      </div>
    </div>
    <div class="cards">
      ${kpi('c-green', I.cart, t('dash.todayOrders'), fmtNum(todayOrders.length))}
      ${kpi('c-blue', I.clock, t('dash.newOrders'), fmtNum(newOrders.length))}
      ${kpi('c-amber', I.wallet, t('dash.weekRevenue'), fmtMoney(weekRevenue, store.currency))}
      ${kpi('c-violet', I.box, t('dash.products'), fmtNum(activeProducts))}
    </div>
    <div class="grid2">
      <div>
        <div class="panel"><h3>${t('dash.weekChart')}</h3>${barChart(week)}</div>
        <div class="panel"><h3>${t('dash.recent')}<span class="spacer"></span><a href="#/orders" style="font-size:13px;font-weight:700">${t('ord.title')}</a></h3>
          ${orders.length === 0 ? `<div class="empty">${I.bag}<b>${t('dash.noOrders')}</b></div>` : `
          <table class="tbl"><thead><tr><th>#</th><th>${t('ord.customer')}</th><th>${t('ord.total')}</th><th>${t('ord.all')}</th><th></th></tr></thead>
          <tbody>${orders.slice(0, 6).map((o) => `<tr><td class="num">${orderNo(o)}</td><td>${esc(o.customer_name)}</td><td class="num">${fmtMoney(o.total, store.currency)}</td><td><span class="pill ${o.status}">${t('ord.' + o.status)}</span></td><td style="color:var(--ink-2);font-size:12.5px">${fmtDate(o.created_at)}</td></tr>`).join('')}</tbody></table>`}
        </div>
      </div>
      <div class="panel"><h3>${t('dash.topProducts')}</h3>
        ${topRows.length === 0 ? `<div class="empty" style="padding:26px">${I.box}<b>${t('dash.noOrders')}</b></div>` : `<div class="toplist">${topRows.map(([name, ct]) => `<div class="row"><span class="nm">${esc(name)}</span><span class="bar" style="width:${Math.round((ct / topMax) * 90)}px"></span><span class="ct">${fmtNum(ct)}</span></div>`).join('')}</div>`}
      </div>
    </div>`;
  qs('[data-d="copy"]', view).onclick = async () => { try { await navigator.clipboard.writeText(storeUrl(store)); } catch { /* ignore */ } toast(t('set.copied')); };
  qs('[data-d="open"]', view).onclick = () => window.open(storeUrl(store), '_blank');
}

// ---------- products ----------
function productModal(p) {
  const isEdit = !!p;
  const m = openModal(`
    <button class="iconbtn mclose" data-m="close" style="float:inline-end">${I.x}</button>
    <h3>${t(isEdit ? 'prod.edit' : 'prod.add')}</h3>
    <form data-m="form">
      <label>${t('prod.name')}</label>
      <input name="name" required maxlength="80" value="${esc(p?.name || '')}">
      <div class="mrow">
        <div><label>${t('prod.price')}</label><input name="price" required type="number" min="0" step="0.01" dir="ltr" value="${p?.price ?? ''}"></div>
        <div><label>${t('prod.stock')}</label><input name="stock" type="number" min="0" step="1" dir="ltr" placeholder="${t('prod.stockUnlimited')}" value="${p?.stock ?? ''}"></div>
      </div>
      <label>${t('prod.category')}</label>
      <input name="category" maxlength="40" value="${esc(p?.category || '')}">
      <label>${t('prod.desc')}</label>
      <textarea name="description" rows="2" maxlength="300">${esc(p?.description || '')}</textarea>
      <label>${t('prod.image')}</label>
      <input name="image_url" type="url" dir="ltr" placeholder="https://…" value="${esc(p?.image_url || '')}">
      <div class="switchrow"><span style="font-weight:700;font-size:14px">${t('prod.active')}</span><span class="switch"><input type="checkbox" name="active" ${!p || p.active ? 'checked' : ''}><span class="sl"></span></span></div>
      <div class="actions">
        <button type="button" class="btn ghost" data-m="cancel">${t('common.cancel')}</button>
        <button class="btn">${t('common.save')}</button>
      </div>
    </form>`);
  qs('[data-m="close"]', m).onclick = closeModal;
  qs('[data-m="cancel"]', m).onclick = closeModal;
  qs('[data-m="form"]', m).onsubmit = async (e) => {
    e.preventDefault();
    const f = e.target;
    const data = {
      name: f.name.value.trim(),
      price: Number(f.price.value || 0),
      stock: f.stock.value === '' ? null : Number(f.stock.value),
      category: f.category.value.trim(),
      description: f.description.value.trim(),
      image_url: f.image_url.value.trim(),
      active: f.active.checked,
    };
    try {
      if (isEdit) await repo().updateProduct(p.id, data);
      else await repo().createProduct({ ...data, store_id: store.id });
      closeModal();
      products = await repo().listProducts(store.id, true);
      renderPage('products');
      toast(t('set.saved'));
    } catch { toast(t('common.error')); }
  };
}
function renderProducts(view) {
  view.innerHTML = `
    <div style="display:flex;align-items:center;gap:12px;margin-bottom:18px">
      <h2 style="margin:0;flex:1">${t('prod.title')} <span style="color:var(--ink-2);font-weight:600;font-size:14px">(${fmtNum(products.length)})</span></h2>
      <button class="btn" data-p="add">${I.plus} ${t('prod.add')}</button>
    </div>
    ${products.length === 0 ? `<div class="panel"><div class="empty">${I.box}<b>${t('prod.empty')}</b><p>${t('prod.emptyCta')}</p><button class="btn" data-p="add2">${I.plus} ${t('prod.add')}</button></div></div>` : `
    <div class="pgrid">${products.map((p) => `
      <div class="pcard ${p.active ? '' : 'off'}">
        <div class="thumb">${p.image_url ? `<img src="${esc(p.image_url)}" alt="" loading="lazy" onerror="this.remove()">` : I.bag}
          ${p.stock !== null && p.stock <= 0 ? `<span class="stockchip out">${t('store.outOfStock')}</span>` : p.stock !== null ? `<span class="stockchip">${fmtNum(p.stock)} ${t('store.inStock')}</span>` : ''}
        </div>
        <div class="body">
          <span class="cat">${esc(p.category || '—')}</span>
          <b>${esc(p.name)}</b>
          ${p.description ? `<span class="muted">${esc(p.description)}</span>` : ''}
          <span class="price">${fmtMoney(p.price, store.currency)}</span>
        </div>
        <div class="foot">
          <button class="btn soft sm" data-p="edit" data-id="${p.id}">${I.edit} ${t('prod.edit')}</button>
          <button class="btn danger sm" data-p="del" data-id="${p.id}">${I.trash}</button>
        </div>
      </div>`).join('')}</div>`}`;
  qs('[data-p="add"]', view).onclick = () => productModal(null);
  const add2 = qs('[data-p="add2"]', view);
  if (add2) add2.onclick = () => productModal(null);
  view.querySelectorAll('[data-p="edit"]').forEach((b) => { b.onclick = () => productModal(products.find((x) => x.id === b.dataset.id)); });
  view.querySelectorAll('[data-p="del"]').forEach((b) => {
    b.onclick = async () => {
      if (!confirm(t('prod.deleteConfirm'))) return;
      try { await repo().deleteProduct(b.dataset.id); products = await repo().listProducts(store.id, true); renderPage('products'); } catch { toast(t('common.error')); }
    };
  });
}

// ---------- orders ----------
const NEXT = { new: ['confirmed', 'ord.confirm', I.check], confirmed: ['shipped', 'ord.ship', I.truck], shipped: ['done', 'ord.complete', I.check] };
function orderModal(o) {
  const m = openModal(`
    <button class="iconbtn mclose" data-m="close" style="float:inline-end">${I.x}</button>
    <h3>#${orderNo(o)} <span class="pill ${o.status}" style="font-size:12px">${t('ord.' + o.status)}</span></h3>
    <p style="color:var(--ink-2);font-size:13px;margin:2px 0 14px">${fmtDate(o.created_at)}</p>
    <table class="tbl"><tbody>
      ${o.items.map((i) => `<tr><td>${esc(i.name)}</td><td class="num">x${i.qty}</td><td class="num">${fmtMoney(i.price * i.qty, store.currency)}</td></tr>`).join('')}
      <tr><td style="color:var(--ink-2)">${t('ord.subtotal')}</td><td></td><td class="num">${fmtMoney(o.subtotal, store.currency)}</td></tr>
      <tr><td style="color:var(--ink-2)">${t('ord.delivery')}</td><td></td><td class="num">${fmtMoney(o.delivery_fee, store.currency)}</td></tr>
      <tr><td><b>${t('ord.total')}</b></td><td></td><td class="num"><b>${fmtMoney(o.total, store.currency)}</b></td></tr>
    </tbody></table>
    <div style="margin-top:14px;font-size:14px">
      <div><b>${t('ord.customer')}:</b> ${esc(o.customer_name)}</div>
      <div><b>${t('ord.phone')}:</b> <span dir="ltr">${esc(o.customer_phone)}</span></div>
      <div><b>${t('ord.address')}:</b> ${esc(o.address)}</div>
      ${o.notes ? `<div><b>${t('ord.notes')}:</b> ${esc(o.notes)}</div>` : ''}
    </div>
    <div class="actions">
      <a class="btn wa-btn" target="_blank" rel="noopener" href="${waLink(o.customer_phone, getLang() === 'ar' ? `أهلًا ${o.customer_name}، بخصوص طلبك #${orderNo(o)} من ${store.name}` : `Hi ${o.customer_name}, about your order #${orderNo(o)} from ${store.name}`)}">${I.wa} ${t('ord.chat')}</a>
    </div>`);
  qs('[data-m="close"]', m).onclick = closeModal;
}
async function setOrderStatus(id, status) {
  try {
    await repo().updateOrderStatus(id, status);
    const o = orders.find((x) => x.id === id);
    if (o) o.status = status;
    renderShell('orders', t('ord.title'));
    renderPage('orders');
  } catch { toast(t('common.error')); }
}
function renderOrders(view) {
  const counts = orders.reduce((acc, o) => { acc[o.status] = (acc[o.status] || 0) + 1; return acc; }, {});
  const tabs = ['all', 'new', 'confirmed', 'shipped', 'done', 'cancelled'];
  const list = orders.filter((o) => ordersFilter === 'all' || o.status === ordersFilter);
  view.innerHTML = `
    <div style="display:flex;align-items:center;gap:12px;margin-bottom:16px">
      <h2 style="margin:0;flex:1">${t('ord.title')}</h2>
      <button class="btn ghost" data-o="csv" ${orders.length ? '' : 'disabled'}>${I.download} ${t('ord.export')}</button>
    </div>
    <div class="tabs">${tabs.map((s) => `<button class="${ordersFilter === s ? 'on' : ''}" data-o="tab" data-s="${s}">${t('ord.' + s)} <span class="cnt">${s === 'all' ? orders.length : counts[s] || 0}</span></button>`).join('')}</div>
    <div class="panel" style="padding:6px 8px">
      ${list.length === 0 ? `<div class="empty">${I.cart}<b>${t('ord.empty')}</b></div>` : `
      <table class="tbl"><thead><tr><th>#</th><th>${t('ord.customer')}</th><th>${t('ord.items')}</th><th>${t('ord.total')}</th><th>${t('ord.all')}</th><th>${t('common.today') === 'Today' ? 'Date' : 'التاريخ'}</th><th></th></tr></thead>
      <tbody>${list.map((o) => `
        <tr>
          <td class="num"><a href="#" data-o="view" data-id="${o.id}">${orderNo(o)}</a></td>
          <td><b>${esc(o.customer_name)}</b><br><span style="color:var(--ink-2);font-size:12.5px" dir="ltr">${esc(o.customer_phone)}</span></td>
          <td style="font-size:13px;color:var(--ink-2)">${o.items.map((i) => `${esc(i.name)} x${i.qty}`).join('<br>')}</td>
          <td class="num">${fmtMoney(o.total, store.currency)}</td>
          <td><span class="pill ${o.status}">${t('ord.' + o.status)}</span></td>
          <td style="color:var(--ink-2);font-size:12.5px;white-space:nowrap">${fmtDate(o.created_at)}</td>
          <td style="white-space:nowrap">
            ${NEXT[o.status] ? `<button class="btn soft sm" data-o="next" data-id="${o.id}" data-s="${NEXT[o.status][0]}">${NEXT[o.status][2]} ${t(NEXT[o.status][1])}</button>` : ''}
            ${o.status !== 'cancelled' && o.status !== 'done' ? `<button class="btn danger sm" data-o="cancel" data-id="${o.id}" title="${t('ord.cancel')}">${I.trash}</button>` : ''}
          </td>
        </tr>`).join('')}</tbody></table>`}
    </div>`;
  qs('[data-o="csv"]', view).onclick = downloadCsv;
  view.querySelectorAll('[data-o="tab"]').forEach((b) => { b.onclick = () => { ordersFilter = b.dataset.s; renderPage('orders'); }; });
  view.querySelectorAll('[data-o="view"]').forEach((b) => { b.onclick = (e) => { e.preventDefault(); orderModal(orders.find((x) => x.id === b.dataset.id)); }; });
  view.querySelectorAll('[data-o="next"]').forEach((b) => { b.onclick = () => setOrderStatus(b.dataset.id, b.dataset.s); });
  view.querySelectorAll('[data-o="cancel"]').forEach((b) => { b.onclick = () => setOrderStatus(b.dataset.id, 'cancelled'); });
}

// ---------- settings ----------
function renderSettings(view) {
  const s = getSession();
  view.innerHTML = `
    <div class="panel"><h3>${t('set.linkTitle')}</h3>
      <p style="color:var(--ink-2);font-size:13.5px;margin:0 0 12px">${t('set.linkHint')}</p>
      <div class="linkbox"><code>${storeUrl(store)}</code><button class="btn soft sm" data-st="copy">${I.copy} ${t('set.copy')}</button></div>
    </div>
    <div class="panel"><h3>${t('set.store')}</h3>
      <form data-st="form">
        <div class="setgrid">
          <div><label>${t('set.name')}</label><input name="name" required maxlength="60" value="${esc(store.name)}"></div>
          <div><label>${t('set.whatsapp')}</label><input name="whatsapp" required dir="ltr" pattern="[0-9+]{8,16}" value="${esc(store.whatsapp)}"></div>
          <div><label>${t('set.currency')}</label><select name="currency" dir="ltr">${['EGP', 'USD', 'SAR', 'AED', 'KWD', 'EUR'].map((c) => `<option ${store.currency === c ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
          <div><label>${t('set.deliveryFee')}</label><input name="delivery_fee" type="number" min="0" step="0.01" dir="ltr" value="${store.delivery_fee ?? 0}"></div>
        </div>
        <label>${t('prod.desc')}</label><input name="about" maxlength="140" value="${esc(store.about || '')}">
        <div class="switchrow"><span style="font-weight:700;font-size:14px">${t('set.published')}</span><span class="switch"><input type="checkbox" name="published" ${store.published !== false ? 'checked' : ''}><span class="sl"></span></span></div>
        <div style="margin-top:16px"><button class="btn">${t('set.save')}</button></div>
      </form>
    </div>
    <div class="panel"><h3>${t('set.appearance')}</h3>
      <div class="switchrow"><span style="font-weight:700;font-size:14px">${t('set.dark')}</span><span class="switch"><input type="checkbox" data-st="dark" ${document.documentElement.dataset.theme === 'dark' ? 'checked' : ''}><span class="sl"></span></span></div>
      <div class="switchrow"><span style="font-weight:700;font-size:14px">${getLang() === 'ar' ? 'اللغة' : 'Language'}</span><button class="btn ghost sm" data-st="lang">${t('set.lang')}</button></div>
    </div>
    <div class="panel"><h3>${t('set.account')}</h3>
      <div class="switchrow"><span style="font-size:14px" dir="ltr">${esc(s.email || '')}</span><button class="btn danger sm" data-st="out">${I.out} ${t('set.signout')}</button></div>
    </div>`;
  qs('[data-st="copy"]', view).onclick = async () => { try { await navigator.clipboard.writeText(storeUrl(store)); } catch { /* ignore */ } toast(t('set.copied')); };
  qs('[data-st="dark"]', view).onchange = () => { toggleTheme(); renderPage('settings'); };
  qs('[data-st="lang"]', view).onclick = () => { setLang(getLang() === 'ar' ? 'en' : 'ar'); renderShell('settings', t('set.title')); renderPage('settings'); };
  qs('[data-st="out"]', view).onclick = () => { signOut(); location.hash = '#/'; boot(); };
  qs('[data-st="form"]', view).onsubmit = async (e) => {
    e.preventDefault();
    const f = e.target;
    try {
      store = await repo().updateStore(store.id, { name: f.name.value.trim(), whatsapp: f.whatsapp.value.replace(/[^0-9]/g, ''), currency: f.currency.value, delivery_fee: Number(f.delivery_fee.value || 0), about: f.about.value.trim(), published: f.published.checked });
      toast(t('set.saved'));
      renderShell('settings', t('set.title'));
      renderPage('settings');
    } catch { toast(t('common.error')); }
  };
}

// ---------- storefront (public) ----------
let shop = { store: null, products: [], cart: {}, cat: '', q: '' };
function cartCount() { return Object.values(shop.cart).reduce((s, n) => s + n, 0); }
function cartLines() { return Object.entries(shop.cart).map(([id, qty]) => ({ p: shop.products.find((x) => x.id === id), qty })).filter((l) => l.p && l.qty > 0); }
function saveCart() { try { localStorage.setItem(`dk.cart.${shop.store.slug}`, JSON.stringify(shop.cart)); } catch { /* ignore */ } }
function loadCart() { try { shop.cart = JSON.parse(localStorage.getItem(`dk.cart.${shop.store.slug}`)) || {}; } catch { shop.cart = {}; } }

async function renderStorefront(slug) {
  document.title = t('common.loading');
  root.innerHTML = `<div class="empty" style="padding-top:120px">${t('common.loading')}</div>`;
  const r = publicRepo();
  const s = await r.storeBySlug(slug).catch(() => null);
  if (!s) { root.innerHTML = `<div class="empty" style="padding-top:120px">${I.bag}<b>${t('store.notFound')}</b></div>`; return; }
  shop.store = s;
  document.title = s.name;
  shop.products = await r.listProducts(s.id, false).catch(() => []);
  loadCart();
  drawShop();
}
function drawShop() {
  const s = shop.store;
  const cats = [...new Set(shop.products.map((p) => p.category).filter(Boolean))];
  const shown = shop.products.filter((p) => (!shop.cat || p.category === shop.cat) && (!shop.q || p.name.toLowerCase().includes(shop.q) || (p.description || '').toLowerCase().includes(shop.q)));
  const count = cartCount();
  root.innerHTML = '';
  const wrap = el(`<div>
    <div class="shop-hero">
      <svg class="bag" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.4"><path d="M6 8h12l-1.2 12.2a1.5 1.5 0 0 1-1.5 1.3H8.7a1.5 1.5 0 0 1-1.5-1.3L6 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>
      <h1>${esc(s.name)}</h1>
      ${s.about ? `<p>${esc(s.about)}</p>` : ''}
    </div>
    <div class="shop-bar"><div class="in">
      <input data-sh="q" placeholder="${t('store.search')}" value="${esc(shop.q)}">
      <span style="flex:1"></span>
      <button class="iconbtn" data-sh="theme">${document.documentElement.dataset.theme === 'dark' ? I.sun : I.moon}</button>
      <button class="iconbtn" data-sh="lang" style="width:auto;padding:0 13px;font-weight:800;font-size:13px">${t('set.lang')}</button>
    </div></div>
    <div class="shop">
      <div class="cats">
        <button class="${shop.cat === '' ? 'on' : ''}" data-sh="cat" data-c="">${t('store.allCats')}</button>
        ${cats.map((c) => `<button class="${shop.cat === c ? 'on' : ''}" data-sh="cat" data-c="${esc(c)}">${esc(c)}</button>`).join('')}
      </div>
      ${shown.length === 0 ? `<div class="empty">${I.box}<b>${t('prod.empty')}</b></div>` : `
      <div class="pgrid" style="margin-top:16px">${shown.map((p) => {
        const out = p.stock !== null && p.stock <= 0;
        return `<div class="pcard">
          <div class="thumb">${p.image_url ? `<img src="${esc(p.image_url)}" alt="" loading="lazy" onerror="this.remove()">` : I.bag}${out ? `<span class="stockchip out">${t('store.outOfStock')}</span>` : ''}</div>
          <div class="body">
            <span class="cat">${esc(p.category || '—')}</span>
            <b>${esc(p.name)}</b>
            ${p.description ? `<span class="muted">${esc(p.description)}</span>` : ''}
            <span class="price">${fmtMoney(p.price, s.currency)}</span>
          </div>
          <div class="foot"><button class="btn ${out ? 'ghost' : ''} sm" data-sh="add" data-id="${p.id}" ${out ? 'disabled' : ''}>${I.plus} ${t('store.addToCart')}</button></div>
        </div>`;
      }).join('')}</div>`}
      <div class="powered">${t('store.powered')}</div>
    </div>
    ${count ? `<button class="cart-fab" data-sh="cart">${I.cart}<span>${t('store.cart')}</span><span class="n">${fmtNum(count)}</span></button>` : ''}
  </div>`);
  root.appendChild(wrap);
  qs('[data-sh="q"]', wrap).oninput = (e) => { shop.q = e.target.value.toLowerCase(); drawShop(); const inp = qs('[data-sh="q"]'); inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); };
  qs('[data-sh="theme"]', wrap).onclick = () => { toggleTheme(); drawShop(); };
  qs('[data-sh="lang"]', wrap).onclick = () => { setLang(getLang() === 'ar' ? 'en' : 'ar'); drawShop(); };
  wrap.querySelectorAll('[data-sh="cat"]').forEach((b) => { b.onclick = () => { shop.cat = b.dataset.c; drawShop(); }; });
  wrap.querySelectorAll('[data-sh="add"]').forEach((b) => {
    b.onclick = () => {
      const p = shop.products.find((x) => x.id === b.dataset.id);
      const cur = shop.cart[p.id] || 0;
      if (p.stock !== null && cur + 1 > p.stock) { toast(t('store.outOfStock')); return; }
      shop.cart[p.id] = cur + 1;
      saveCart();
      drawShop();
    };
  });
  const fab = qs('[data-sh="cart"]', wrap);
  if (fab) fab.onclick = drawCart;
}
function drawCart() {
  const s = shop.store;
  const lines = cartLines();
  const subtotal = lines.reduce((sum, l) => sum + l.p.price * l.qty, 0);
  const total = subtotal + Number(s.delivery_fee || 0);
  const back = el(`<div class="modal-back" style="background:rgba(8,13,25,.45)"></div>`);
  const dr = el(`<div class="drawer">
    <div class="dhead"><h3>${t('store.cart')}</h3><button class="iconbtn" data-c="close">${I.x}</button></div>
    <div class="dbody">
      ${lines.length === 0 ? `<div class="empty">${I.cart}<b>${t('store.cartEmpty')}</b></div>` : lines.map((l) => `
        <div class="cline">
          <div style="flex:1;min-width:0"><b style="font-size:14px">${esc(l.p.name)}</b><br><span style="color:var(--ink-2);font-size:12.5px">${fmtMoney(l.p.price, s.currency)}</span></div>
          <span class="q"><button data-c="dec" data-id="${l.p.id}">−</button><b>${fmtNum(l.qty)}</b><button data-c="inc" data-id="${l.p.id}">+</button></span>
          <span class="p">${fmtMoney(l.p.price * l.qty, s.currency)}</span>
        </div>`).join('')}
    </div>
    ${lines.length ? `<div class="dfoot">
      <div class="totrow"><span>${t('ord.subtotal')}</span><span>${fmtMoney(subtotal, s.currency)}</span></div>
      <div class="totrow"><span>${t('ord.delivery')}</span><span>${fmtMoney(s.delivery_fee || 0, s.currency)}</span></div>
      <div class="totrow big"><span>${t('ord.total')}</span><span>${fmtMoney(total, s.currency)}</span></div>
      <div style="margin-top:14px"><button class="btn block" data-c="checkout">${t('store.checkout')}</button></div>
    </div>` : ''}
  </div>`);
  const closeAll = () => { back.remove(); dr.remove(); };
  back.onclick = closeAll;
  qs('[data-c="close"]', dr).onclick = closeAll;
  dr.querySelectorAll('[data-c="inc"]').forEach((b) => { b.onclick = () => { const p = shop.products.find((x) => x.id === b.dataset.id); if (p.stock !== null && shop.cart[p.id] + 1 > p.stock) { toast(t('store.outOfStock')); return; } shop.cart[p.id] += 1; saveCart(); closeAll(); drawShop(); drawCart(); }; });
  dr.querySelectorAll('[data-c="dec"]').forEach((b) => { b.onclick = () => { shop.cart[b.dataset.id] -= 1; if (shop.cart[b.dataset.id] <= 0) delete shop.cart[b.dataset.id]; saveCart(); closeAll(); drawShop(); if (cartCount()) drawCart(); }; });
  const co = qs('[data-c="checkout"]', dr);
  if (co) co.onclick = () => { closeAll(); drawCheckout(subtotal, total); };
  document.body.appendChild(back);
  document.body.appendChild(dr);
}
function drawCheckout(subtotal, total) {
  const s = shop.store;
  const m = openModal(`
    <button class="iconbtn mclose" data-f="close" style="float:inline-end">${I.x}</button>
    <h3>${t('store.checkout')}</h3>
    <p style="color:var(--ink-2);font-size:13px;margin:2px 0 8px">${esc(s.name)} — ${fmtMoney(total, s.currency)}</p>
    <form data-f="form">
      <label>${t('store.yourName')}</label><input name="name" required maxlength="60">
      <label>${t('store.yourPhone')}</label><input name="phone" required dir="ltr" inputmode="tel" pattern="[0-9+]{7,16}">
      <label>${t('store.yourAddress')}</label><textarea name="address" required rows="2" maxlength="200"></textarea>
      <label>${t('store.yourNotes')}</label><input name="notes" maxlength="200">
      <div style="margin-top:18px"><button class="btn block">${t('store.place')} — ${fmtMoney(total, s.currency)}</button></div>
    </form>`);
  qs('[data-f="close"]', m).onclick = closeModal;
  qs('[data-f="form"]', m).onsubmit = async (e) => {
    e.preventDefault();
    const f = e.target;
    const btn = qs('button', f);
    btn.disabled = true;
    const lines = cartLines();
    const order = {
      store_id: s.id,
      customer_name: f.name.value.trim(),
      customer_phone: f.phone.value.trim(),
      address: f.address.value.trim(),
      notes: f.notes.value.trim(),
      items: lines.map((l) => ({ product_id: l.p.id, name: l.p.name, price: l.p.price, qty: l.qty })),
      subtotal, delivery_fee: Number(s.delivery_fee || 0), total,
      status: 'new',
    };
    try {
      const saved = await publicRepo().placeOrder(order);
      shop.cart = {};
      saveCart();
      closeModal();
      drawPlaced(saved, order);
    } catch { toast(t('common.error')); btn.disabled = false; }
  };
}
function drawPlaced(saved, order) {
  const s = shop.store;
  const url = waLink(s.whatsapp, fmtOrderWhatsApp(saved, s));
  root.innerHTML = '';
  const wrap = el(`<div class="auth-wrap"><div class="auth-card placed">
    <span class="okic">${I.check}</span>
    <h2>${t('store.placed')}</h2>
    <p class="sub">${t('store.orderNo')}: <b>#${orderNo(saved)}</b></p>
    <p style="color:var(--ink-2);font-size:14px">${t('store.placedSub')}</p>
    <a class="btn wa-btn block" style="margin-top:14px" href="${url}" target="_blank" rel="noopener">${I.wa} ${t('store.sendWhatsapp')}</a>
    <div style="margin-top:14px"><button class="btn ghost block" data-p="back">${t('common.back')}</button></div>
  </div></div>`);
  root.appendChild(wrap);
  qs('[data-p="back"]', wrap).onclick = () => drawShop();
}

// ---------- router ----------
function renderPage(page) {
  const view = qs('#view');
  if (!view) return;
  if (page === 'products') renderProducts(view);
  else if (page === 'orders') renderOrders(view);
  else if (page === 'settings') renderSettings(view);
  else renderDashboard(view);
}
const TITLES = { '': 'nav.dashboard', products: 'prod.title', orders: 'ord.title', settings: 'set.title' };
async function boot() {
  const hash = location.hash.replace(/^#\/?/, '');
  const sm = hash.match(/^s\/([a-z0-9-]+)/i);
  if (sm) { renderStorefront(sm[1]); return; }
  const s = getSession();
  if (!s) { renderAuth(); return; }
  try {
    store = await repo().myStore();
  } catch { store = null; }
  if (!store) { renderOnboarding(); return; }
  const page = ['products', 'orders', 'settings'].includes(hash) ? hash : '';
  renderShell(page, t(TITLES[page]));
  try {
    [products, orders] = await Promise.all([repo().listProducts(store.id, true), repo().listOrders(store.id)]);
  } catch { /* show what we have */ }
  renderShell(page, t(TITLES[page]));
  renderPage(page);
}
window.addEventListener('hashchange', boot);
boot();
