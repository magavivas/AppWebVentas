# Publishing the store

Nothing is published when you push to GitHub. Both parts are published by hand,
so the order below matters.

| Part | Where | How it is published |
|---|---|---|
| Database | Supabase | Migrations, applied from a computer |
| API (`backend/`) | Render | Manual deploy of a branch |
| Store and panel (`frontend/`) | Cloudflare (Workers, static files) | Built on a computer and uploaded with Wrangler |

In the Cloudflare panel, every entry under *Implementations* says "Manually
implemented": there is no link with the Git repository.

## 1. Database

Only when the change added a folder to `backend/prisma/migrations/`. In
`backend`:

```
npm run db:deploy
```

The local `.env` and the published API use the same Supabase project, so
migrations applied while developing are already in place. Check with
`npx prisma migrate status`.

Add columns before publishing the code that uses them: the old API ignores a
new nullable column, but the new API fails without it.

## 2. API (Render)

1. Push the branch to GitHub.
2. In the Render service, check *Settings → Branch* and press
   *Manual Deploy → Deploy latest commit*.
3. The first request after a pause takes about a minute (free plan).

The API only accepts requests from the address in `FRONTEND_URL`. It must be
the address of the published store, without a trailing slash.

## 3. Store and panel (Cloudflare)

In `frontend`, in PowerShell. Use the address of the Render service:

```
$env:VITE_API_URL = "https://<render-service>.onrender.com/api/v1"
npm run build
npx wrangler deploy
```

Why the variable is set by hand: `frontend/.env` points to
`http://localhost:3001/api/v1` for development, and Vite writes that address
into the build. Without the line above, the published store would look for the
API on the visitor's own computer and show "Sin conexión".

- The variable only lives in that terminal. It does not change `.env`.
- `wrangler.jsonc` says that the files come from `dist` and that addresses such
  as `/admin` are answered by the app.
- Reload the page with `Ctrl+F5` to see the new version.

## Order for a change that touches everything

1. Migration (`db:deploy`), if there is one.
2. API on Render.
3. Store on Cloudflare.

With the API before the store, the new panel never talks to an API that does not
know its fields.

## If something fails

| What you see | Probable cause |
|---|---|
| "Sin conexión" in the published store | Built without `VITE_API_URL`, or `FRONTEND_URL` in Render is not the store address |
| The store does not show the changes | It was not built and uploaded again, or the browser shows the old version (`Ctrl+F5`) |
| The banner or a new field fails after a deploy | The migration is missing in the database, or the API was not deployed |
| The first visit takes a minute | Render woke up after a pause |
