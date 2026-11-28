const STR = {
  en: {
    name: 'Dukkan', nf: 'Features', nh: 'How it works', cta: 'Start free',
    chip: 'Free · No commission · Arabic & English',
    h1: 'Turn WhatsApp into a full online store',
    sub: 'A product catalog with one link you share with customers. They order in a minute, the order reaches you on WhatsApp and on a clean dashboard — no apps, no commissions.',
    cta2: 'Create your store', demo: 'See a demo store',
    s1n: '30 sec', s1: 'to place an order', s2n: '0%', s2: 'commission on sales', s3n: '24/7', s3: 'your store never closes',
    m1: 'Oversized hoodie', m2: 'Graphic tee', m3: 'Embroidered cap', mc: 'Cart · 3 items', mp: 'EGP 1,600',
    w1: 'New order #A3F9 — hoodie ×1 + tee ×2 …',
    fh: 'Everything your store needs', fl: 'Built for small stores selling on WhatsApp and Instagram',
    f1t: 'Professional catalog', f1p: 'Your products with photos, prices and categories on one fast page that works on any phone.',
    f2t: 'WhatsApp orders', f2p: 'The customer fills the cart and taps one button — you get the order as a ready WhatsApp message.',
    f3t: 'Dashboard', f3p: 'Track new orders, confirm and ship them, and see your best sellers.',
    f4t: 'One link to share', f4p: 'Put it in your Instagram bio or on a sticker in your shop — every order in one place.',
    f5t: 'Stock and export', f5p: 'Set stock so a product pauses automatically when sold out, and export orders to CSV anytime.',
    f6t: 'Your data is yours', f6p: 'Row-level security in the database — nobody sees your orders but you.',
    hh: 'Start in three steps',
    h1t: 'Create your store', h1p: 'Store name and WhatsApp number — done, your link is ready.',
    h2t: 'Add your products', h2p: 'Photos, prices and categories. They appear on your storefront instantly.',
    h3t: 'Share the link', h3p: 'Orders reach you on WhatsApp and the dashboard in real time.',
    ch: 'Your store deserves more than a chat', cb: 'Start free — one minute',
    ft: 'Dukkan — open source',
  },
};
const root = document.documentElement;
let lang = localStorage.getItem('dk.lang') === 'en' ? 'en' : 'ar';
function applyLang() {
  root.lang = lang;
  root.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.getElementById('langBtn').textContent = lang === 'ar' ? 'EN' : 'ع';
  if (lang === 'en') {
    const d = STR.en;
    document.querySelectorAll('[data-i]').forEach((el) => { const k = el.dataset.i; if (d[k]) el.textContent = d[k]; });
  } else location.reload();
}
let theme = localStorage.getItem('dk.theme') === 'dark' ? 'dark' : 'light';
function applyTheme() { root.dataset.theme = theme; document.getElementById('themeBtn').textContent = theme === 'dark' ? '☀' : '☾'; }
document.getElementById('langBtn').onclick = () => { lang = lang === 'ar' ? 'en' : 'ar'; localStorage.setItem('dk.lang', lang); applyLang(); };
document.getElementById('themeBtn').onclick = () => { theme = theme === 'dark' ? 'light' : 'dark'; localStorage.setItem('dk.theme', theme); applyTheme(); };
applyTheme();
if (lang === 'en') applyLang();
