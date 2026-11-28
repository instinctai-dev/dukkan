# Security policy

- Never commit Supabase `service_role` keys or any secret. The anon key in `app/js/config.js` is public by design; all data is protected by Postgres Row Level Security (`supabase/migrations/001_schema.sql`).
- Store owners can only read and update their own store's data. The public (anon) role can read published stores/products and insert orders only.
- Report vulnerabilities by opening a private security advisory on this repository.
