// Data layer: Supabase (real mode) or localStorage (demo mode), one interface.
import { CONFIG } from './config.js';

export const cloud = () => !!(CONFIG.supabaseUrl && CONFIG.supabaseAnonKey);

const SK = 'dk.session.v1';
const DEMO_KEY = 'dk.demo.v1';
let session = null;

export const getSession = () => session;
function persist() { try { session ? sessionStorage.setItem(SK, JSON.stringify(session)) : sessionStorage.removeItem(SK); } catch { /* ignore */ } }
export function restore() {
  try { const s = JSON.parse(sessionStorage.getItem(SK)); if (s && s.demo === !cloud()) session = s; } catch { /* ignore */ }
  return session;
}
export function signOut() { session = null; persist(); }

async function gotrue(path, body) {
  const res = await fetch(`${CONFIG.supabaseUrl}/auth/v1${path}`, { method: 'POST', headers: { apikey: CONFIG.supabaseAnonKey, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const json = await res.json().catch(() => ({}));
  return { ok: res.ok, json };
}
function errKey(json, status) {
  const code = String(json.error_code || json.code || json.error || '').toLowerCase();
  const msg = String(json.msg || json.error_description || json.message || '').toLowerCase();
  if (code.includes('signup_disabled') || msg.includes('signups not allowed')) return 'auth.closed';
  if (code.includes('email_not_confirmed') || msg.includes('not confirmed')) return 'auth.confirm';
  if (code.includes('over_') || msg.includes('rate limit') || status === 429) return 'auth.rate';
  return 'auth.bad';
}
export async function cloudAuth(email, password, signup) {
  const { ok, json } = signup ? await gotrue('/signup', { email, password }) : await gotrue('/token?grant_type=password', { email, password });
  if (ok && !json.access_token) return { error: 'auth.confirm' };
  if (!ok || !json.access_token) return { error: errKey(json, json.status) };
  session = { email: json.user.email, token: json.access_token, userId: json.user.id, demo: false };
  persist();
  return { ok: true };
}
export function demoSignIn() {
  if (cloud()) return false;
  session = { email: 'demo@dukkan.local', demo: true };
  persist();
  return true;
}

// ---------- Supabase REST ----------
function sb(token) {
  const base = `${CONFIG.supabaseUrl}/rest/v1`;
  const headers = (extra = {}) => ({ apikey: CONFIG.supabaseAnonKey, Authorization: `Bearer ${token || CONFIG.supabaseAnonKey}`, 'Content-Type': 'application/json', ...extra });
  const req = async (method, path, body, extra) => {
    const res = await fetch(`${base}${path}`, { method, headers: headers(extra), body: body === undefined ? undefined : JSON.stringify(body) });
    if (res.status === 401) { signOut(); throw new Error('unauthorized'); }
    if (!res.ok) { const j = await res.json().catch(() => ({})); const e = new Error(j.message || `HTTP ${res.status}`); e.code = j.code; throw e; }
    if (method === 'HEAD') return null;
    const text = await res.text();
    return text ? JSON.parse(text) : null;
  };
  return {
    get: (p) => req('GET', p),
    post: (p, b) => req('POST', p, b, { Prefer: 'return=representation' }),
    postMin: (p, b) => req('POST', p, b, { Prefer: 'return=minimal' }),
    patch: (p, b) => req('PATCH', p, b, { Prefer: 'return=representation' }),
    del: (p) => req('DELETE', p),
  };
}

// ---------- Real repository (Supabase) ----------
function realRepo() {
  const authed = () => sb(session && session.token);
  const anon = () => sb(null);
  return {
    mode: 'cloud',
    async myStore() {
      const rows = await authed().get(`/stores?owner=eq.${session.userId}&select=*&limit=1`);
      return rows[0] || null;
    },
    async createStore(data) {
      const rows = await authed().post('/stores', { ...data, owner: session.userId });
      return rows[0];
    },
    async updateStore(id, data) {
      const rows = await authed().patch(`/stores?id=eq.${id}`, data);
      return rows[0];
    },
    async storeBySlug(slug) {
      const rows = await anon().get(`/stores?slug=eq.${encodeURIComponent(slug)}&published=eq.true&select=id,slug,name,whatsapp,currency,delivery_fee,about&limit=1`);
      return rows[0] || null;
    },
    async listProducts(storeId, includeInactive) {
      let q = `/products?store_id=eq.${storeId}&select=*&order=sort_order.asc,created_at.asc`;
      if (!includeInactive) q += '&active=eq.true';
      return authedOrAnon(includeInactive).get(q);
      function authedOrAnon(priv) { return priv ? authed() : anon(); }
    },
    async createProduct(data) { return (await authed().post('/products', data))[0]; },
    async updateProduct(id, data) { return (await authed().patch(`/products?id=eq.${id}`, data))[0]; },
    async deleteProduct(id) { return authed().del(`/products?id=eq.${id}`); },
    async listOrders(storeId) {
      return authed().get(`/orders?store_id=eq.${storeId}&select=*&order=created_at.desc&limit=500`);
    },
    async updateOrderStatus(id, status) { return (await authed().patch(`/orders?id=eq.${id}`, { status }))[0]; },
    async placeOrder(order) {
      // Anonymous customers can insert but not read orders (RLS), so generate the id client-side.
      const saved = { ...order, id: rid(), status: 'new', created_at: new Date().toISOString() };
      await anon().postMin('/orders', { ...order, id: saved.id });
      return saved;
    },
  };
}

// ---------- Demo repository (localStorage) ----------
const rid = () => (crypto.randomUUID ? crypto.randomUUID() : `id-${Date.now()}-${Math.random().toString(36).slice(2)}`);
function demoSeed() {
  const storeId = rid();
  const now = Date.now();
  const day = 86400000;
  const store = { id: storeId, slug: 'demo-store', name: 'متجر ديمو', whatsapp: '201095097334', currency: 'EGP', delivery_fee: 50, published: true, about: 'ملابس ستريت وير بتصميمات أصلية', created_at: new Date(now - 20 * day).toISOString() };
  const products = [
    { name: 'هودي أوفرسايز أسود', name_en: 'Oversized black hoodie', price: 850, category: 'هوديز', stock: 12, sort_order: 1, description: 'قطن تقيل 400 جرام، طباعة شاشة', image_url: '' },
    { name: 'تيشيرت جرافيك أبيض', name_en: 'White graphic tee', price: 450, category: 'تيشيرتات', stock: 30, sort_order: 2, description: 'قطن 100%، مقاسات S إلى XXL', image_url: '' },
    { name: 'كاب مطرز', name_en: 'Embroidered cap', price: 300, category: 'إكسسوارات', stock: 8, sort_order: 3, description: 'تطريز يدوي، حجم قابل للتعديل', image_url: '' },
    { name: 'بنطلون كارجو', name_en: 'Cargo pants', price: 1100, category: 'بناطيل', stock: 5, sort_order: 4, description: '٦ جيوب، خامة مقاومة للماء', image_url: '' },
    { name: 'جاكيت بومبر', name_en: 'Bomber jacket', price: 1800, category: 'جاكيتات', stock: 0, sort_order: 5, description: 'مبطن، سحاب نحاسي', image_url: '' },
  ].map((p) => ({ id: rid(), store_id: storeId, active: true, created_at: new Date(now - 15 * day).toISOString(), ...p }));
  const customers = [['أحمد سامي', '201012345678', '١٥ شارع مصطفى النحاس، مدينة نصر، القاهرة'], ['مريم خالد', '201123456789', '٤٢ شارع الجامعة، الدقي، الجيزة'], ['يوسف عمر', '201155566677', 'برج الأطباء، شارع الجلاء، المنصورة'], ['سلمى حسن', '201098765432', '١٠ شارع البحر، المعادي، القاهرة']];
  const mk = (daysAgo, status, cust, items) => {
    const its = items.map(([pi, qty]) => ({ product_id: products[pi].id, name: products[pi].name, price: products[pi].price, qty }));
    const subtotal = its.reduce((s, i) => s + i.price * i.qty, 0);
    const d = new Date(now - daysAgo * day - Math.floor(Math.random() * 8) * 3600000);
    return { id: rid(), store_id: storeId, customer_name: cust[0], customer_phone: cust[1], address: cust[2], notes: '', items: its, subtotal, delivery_fee: store.delivery_fee, total: subtotal + store.delivery_fee, status, created_at: d.toISOString() };
  };
  const statuses = ['done', 'done', 'done', 'shipped', 'shipped', 'confirmed', 'confirmed', 'new', 'new'];
  const orders = [];
  for (let i = 0; i < 14; i++) {
    const daysAgo = i < 3 ? 0 : i < 5 ? 1 : i < 7 ? 2 : i < 9 ? 3 : i < 11 ? 5 : 6;
    const cust = customers[i % customers.length];
    const items = [[i % 5, 1 + (i % 2)], [(i + 2) % 5, 1]].slice(0, 1 + (i % 2));
    orders.push(mk(daysAgo, statuses[i % statuses.length], cust, items));
  }
  return { store, products, orders };
}
function demoLoad() {
  try {
    const raw = localStorage.getItem(DEMO_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  const seeded = demoSeed();
  demoSave(seeded);
  return seeded;
}
function demoSave(db) { try { localStorage.setItem(DEMO_KEY, JSON.stringify(db)); } catch { /* ignore */ } }

function demoRepo() {
  return {
    mode: 'demo',
    async myStore() { return demoLoad().store; },
    async createStore(data) { const db = demoLoad(); db.store = { id: rid(), currency: 'EGP', delivery_fee: 0, published: true, created_at: new Date().toISOString(), ...data }; demoSave(db); return db.store; },
    async updateStore(id, data) { const db = demoLoad(); db.store = { ...db.store, ...data }; demoSave(db); return db.store; },
    async storeBySlug(slug) { const db = demoLoad(); return db.store.slug === slug && db.store.published !== false ? db.store : null; },
    async listProducts(storeId, includeInactive) {
      const db = demoLoad();
      return db.products.filter((p) => includeInactive || p.active).sort((a, b) => a.sort_order - b.sort_order);
    },
    async createProduct(data) { const db = demoLoad(); const p = { id: rid(), store_id: db.store.id, active: true, sort_order: db.products.length + 1, created_at: new Date().toISOString(), ...data }; db.products.push(p); demoSave(db); return p; },
    async updateProduct(id, data) { const db = demoLoad(); const i = db.products.findIndex((p) => p.id === id); if (i >= 0) { db.products[i] = { ...db.products[i], ...data }; demoSave(db); return db.products[i]; } throw new Error('not found'); },
    async deleteProduct(id) { const db = demoLoad(); db.products = db.products.filter((p) => p.id !== id); demoSave(db); },
    async listOrders() { const db = demoLoad(); return db.orders.slice().sort((a, b) => b.created_at.localeCompare(a.created_at)); },
    async updateOrderStatus(id, status) { const db = demoLoad(); const o = db.orders.find((x) => x.id === id); if (o) { o.status = status; demoSave(db); } return o; },
    async placeOrder(order) { const db = demoLoad(); const o = { id: rid(), store_id: db.store.id, status: 'new', created_at: new Date().toISOString(), ...order }; db.orders.push(o); demoSave(db); return o; },
  };
}

export function repo() { return session && session.demo ? demoRepo() : realRepo(); }
// Public storefront calls work without a session too.
export function publicRepo() { return cloud() ? realRepo() : demoRepo(); }
