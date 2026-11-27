# GMC database migration

The current production system uses two Google Sheets as databases and keeps
uploaded files in Google Drive.

- `GMC Mission Archive` stores users, materials, categories, comments,
  favorites, login history, recent views, and audit logs.
- `GMC_29회기_운영 대시보드` stores members, MK members, branch status,
  events, office reservations, tasks, committee members, attendance,
  inventory, families, coordinators, unit movements, and payment requests.
- Google Drive remains the file store. Only file metadata and Drive IDs move to
  Supabase.

`gmc_initial_schema.sql` creates a lossless raw-import table and typed tables
for the existing application modules. All tables have RLS enabled and grant no
direct browser access. The Cloudflare Worker must use a server-only Supabase
secret; it must never expose that secret to `index.html` or Vercel client code.

The GMC target project is now provisioned in the existing `MRPST` organization,
but is a separate Supabase project with its own Postgres instance:

- Project: `GMC Mission Archive`
- Project ref: `xbhhvednczztiafmqrft`
- Region: Singapore (`ap-southeast-1`)
- URL: `https://xbhhvednczztiafmqrft.supabase.co`

Completed:

- Applied `gmc_initial_schema`, `gmc_add_source_row_keys`, and
  `gmc_preserve_duplicate_history_ids`.
- Imported 795 non-empty source rows into the lossless raw table.
- Imported every supported archive and operations row into typed tables.
- Preserved duplicate source IDs from login history and recent views by using a
  separate internal primary key.
- Verified all 22 tables have RLS enabled.

Remaining cutover work:

1. Configure the Cloudflare Worker variables `GMC_SUPABASE_URL` and the
   server-only secret `GMC_SUPABASE_SECRET_KEY`.
2. Deploy the Worker. `업무관리` automatically uses Supabase when both values
   exist and falls back to Google Sheets when either is missing.
3. Run authenticated create, update, delete, and refresh tests against the
   preview deployment.
4. Keep the remaining modules and Google Sheets unchanged until each module's
   production cutover is verified.

