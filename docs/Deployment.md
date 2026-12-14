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

The store is https://malva-store.malvastore.workers.dev. The Vercel address
`malva-store.vercel.app` still answers with the first prototype, which has no API:
it is not the store.

Production has its own Supabase project, apart from development. See
[Environments](Environments.md), including its current state.

## 1. Database

Only when the change added a folder to `backend/prisma/migrations/`. Migrations
applied in development are **not** in production: follow
[Migrations](Environments.md#migrations).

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

Vite writes the addresses into the build, so it needs
`frontend/.env.production.local`:

| Variable | Value |
|---|---|
| `VITE_API_URL` | `https://<render-service>.onrender.com/api/v1` |
| `VITE_SUPABASE_URL` | Production project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Production publishable key |

Build in a new PowerShell window, from the repository folder:

```
Set-Location frontend
npm run build
```

Check what went into the build. The project id is in the Supabase address
(`https://<project-id>.supabase.co`):

```
Select-String -Path dist\assets\*.js -Pattern '<production-project-id>' -List
Select-String -Path dist\assets\*.js -Pattern '\.onrender\.com/api/v1' -List
Select-String -Path dist\assets\*.js -Pattern 'localhost:300' -List
```

The first two must print a file and the third nothing. Only then publish:

```
npx wrangler deploy
```


- A `VITE_` variable left in the terminal wins over the file.
- `wrangler.jsonc` says that the files come from `dist` and that addresses such
  as `/admin` are answered by the app.
- Reload the page with `Ctrl+F5` to see the new version.

## Order for a change that touches everything

1. [Migration](Environments.md#migrations), if there is one.
2. API on Render.
3. Store on Cloudflare.

With the API before the store, the new panel never talks to an API that does not
know its fields.

## If something fails

| What you see | Probable cause |
|---|---|
| "Sin conexión" in the published store | Built without `VITE_API_URL`, or `FRONTEND_URL` in Render is not the store address |
| "Falta configurar" or the administrator cannot log in | Built without `.env.production.local`, or with development values |
| The store does not show the changes | It was not built and uploaded again, or the browser shows the old version (`Ctrl+F5`) |
| The banner or a new field fails after a deploy | The migration is missing in the database, or the API was not deployed |
| The first visit takes a minute | Render woke up after a pause |
