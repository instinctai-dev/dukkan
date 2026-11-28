# Dukkan | دكان

Turn WhatsApp into a store: a product catalog with one shareable link, orders that arrive on WhatsApp **and** on a dashboard. Arabic (RTL) and English, light and dark, installable PWA. Built for small stores that sell through WhatsApp and Instagram.

**Features:** product catalog (photos, prices, categories, stock), public storefront at `#/s/<your-store>`, one-tap checkout that formats the order as a WhatsApp message to the owner, orders dashboard (new → confirmed → shipped → done), sales stats and top products, CSV export, delivery fee, multi-currency.

## Structure
- `app/` the PWA (store manager + public storefront). Plain ES modules, no build step, no third-party scripts. Fonts self-hosted.
- `site/` the landing page.
- `supabase/migrations/001_schema.sql` database schema with Row Level Security.
- `.github/workflows/pages.yml` deploys the landing at `/` and the app at `/app/` to GitHub Pages.
- `.github/workflows/keepalive.yml` pings Supabase every 5 days so the free project does not pause.

## Demo mode vs. real mode
With no Supabase config the app runs in **demo mode**: a seeded demo store stored in the browser (localStorage). Nothing leaves the device. Use it to look around.

Real mode needs a Supabase project:
1. Create a project at supabase.com.
2. SQL Editor: run `supabase/migrations/001_schema.sql`.
3. Authentication → Providers: enable email. (Optionally disable "Confirm email" for instant sign-ups.)
4. GitHub repo → Settings → Secrets and variables → Actions: add `SUPABASE_URL` and `SUPABASE_ANON_KEY` (Project Settings → API), then re-run the "Deploy to GitHub Pages" workflow.

Each sign-up creates one store (the onboarding screen asks for the name, WhatsApp number and link slug). Never put the `service_role` key in the repo or in the app.

## Security
- RLS enabled on every table. The anon key can read only published stores/products and can only **insert** orders; reading or changing orders needs the store owner.
- Input validated in the client and again by SQL constraints.
- All dynamic HTML is escaped; CSV export neutralizes formula injection.
- Strict CSP (`script-src 'self'`, no inline scripts or styles), no third-party origins except your Supabase project.
- GitHub Pages cannot set HTTP headers (HSTS, frame-ancestors). Put it behind Cloudflare or similar if you need them.

## Local run
`python3 -m http.server 8099` then open http://localhost:8099/app/

## بالعربي
دكان بيحوّل واتساب لمتجر: كتالوج منتجات برابط واحد تشاركه، والطلبات توصلك على واتساب وعلى لوحة تحكم منظمة. عربي وإنجليزي، فاتح وداكن. بدون إعداد Supabase يعمل بوضع تجريبي ببيانات محلية في المتصفح. للتشغيل الفعلي: أنشئ مشروع Supabase، شغّل ملف SQL، فعّل الدخول بالبريد، وأضف السرّين `SUPABASE_URL` و `SUPABASE_ANON_KEY` في إعدادات الريبو. كل حساب ينشئ متجرًا واحدًا برقم الواتساب بتاعه.
