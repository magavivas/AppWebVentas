# Development and production environments

Each environment has its own Supabase project. Nothing done on a development
computer should reach the data, pictures or users that customers see.

## Current state (2026-12-14)

**Partly separated.** The development project does not exist yet.

- Frontend production values are in `frontend/.env.production.local`.
- `frontend/.env.development.local` points to the local API; its Supabase values
  are empty.
- `backend/.env` has no Supabase values, so the local API cannot reach a
  database. A copy of the production values is in
  `backend/.env.production.backup`, ignored by Git. Delete it once the database
  password is in the password manager.

Delete this section when the development project is set up.

## Target

| | Development | Production |
|---|---|---|
| Supabase project | `malva-store-dev` | The current one |
| API | `http://localhost:3001` on your computer | Render |
| Store and panel | `npm run dev` | Cloudflare |
| Backend variables | `backend/.env` | Render dashboard |
| Frontend variables | `frontend/.env.development.local` | `frontend/.env.production.local` |

`frontend/.env` and `frontend/.env.local` must not exist: Vite would apply them to
both environments. All the files with values are ignored by Git.

The local files never leave your computer. Render and Vercel build from Git, so
they only see the variables of their own dashboards. The Cloudflare store is the
exception: it is built on your computer, with `.env.production.local`.

Vite reads `.env.development.local` for `npm run dev` and `.env.production.local`
for `npm run build`. A variable set in the terminal wins over every file, for Vite,
Prisma and the API.

## Set up the development project

### 1. Keep the production values of the frontend

Do this first, or a later build would publish the site with development values.
In the repository folder, in PowerShell:

```
Move-Item -LiteralPath frontend\.env -Destination frontend\.env.production.local
Get-ChildItem frontend -Force -Filter .env* | Select-Object Name
```

The list must show `.env.example` and `.env.production.local`. `Move-Item` stops
if the destination already exists. Check that `VITE_API_URL` in the moved file is
the Render address.

### 2. Create the project in Supabase

The free plan allows [two active projects](https://supabase.com/docs/guides/platform/billing-faq)
per account; paused ones do not count.

1. *New project*, named `malva-store-dev`, in the same region as production, with
   a new database password. Keep the password in a password manager.
2. *Project Settings → JWT Keys*: the current signing key must be asymmetric
   (ES256). The API rejects tokens signed with a shared secret.
3. *Authentication*: turn off new sign-ups.
4. *Authentication → Users*: add an administrator with a password that is not the
   production one. Copy the user id.
5. *Storage*: create the `product-images` bucket, public, 5 MB limit, only
   `image/jpeg`, `image/png` and `image/webp`.

### 3. Write the local variables

First save the production database password in the password manager: it is in
`DATABASE_URL`, between the second `:` and the `@`. Render keeps a copy of the
production values except `DIRECT_URL`.

Then edit `backend/.env` and replace **every** value of Supabase. Do not copy the
example over it. The names are those of `backend/.env.example`:

| Variable | Value in the development project |
|---|---|
| `PORT` | `3001` |
| `FRONTEND_URL` | `http://localhost:5173` |
| `DATABASE_URL` | *Connect* → Transaction pooler (port 6543) |
| `DIRECT_URL` | *Connect* → Session pooler (port 5432) |
| `SUPABASE_URL` | Project URL |
| `SUPABASE_PUBLISHABLE_KEY` | *API Keys* → publishable |
| `SUPABASE_SECRET_KEY` | *API Keys* → secret |
| `ADMIN_USER_ID` | Id of the development administrator |

Create the frontend file, only if it does not exist yet, and fill it in:

```
if (-not (Test-Path frontend\.env.development.local)) { Copy-Item frontend\.env.example frontend\.env.development.local }
```

| Variable | Value |
|---|---|
| `VITE_API_URL` | `http://localhost:3001/api/v1` |
| `VITE_SUPABASE_URL` | Development project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Development publishable key |

Never paste passwords or keys into a chat, an issue or a commit.

### 4. Check which project each file uses

In the repository folder. It prints the first four letters of the project id and
no secrets:

```
Select-String -Path backend\.env, frontend\.env.*.local -Pattern '(?:postgres\.|https://)([a-z]{4})[a-z]{16}(?::|\.supabase\.co)' | ForEach-Object { '{0}  {1}  {2}...' -f $_.Filename, ($_.Line -split '=')[0], $_.Matches[0].Groups[1].Value }
```

It must print five lines:

| File | Variables | Project |
|---|---|---|
| `.env` (backend) | `DATABASE_URL`, `DIRECT_URL`, `SUPABASE_URL` | Development |
| `.env.development.local` | `VITE_SUPABASE_URL` | Development |
| `.env.production.local` | `VITE_SUPABASE_URL` | Production |

A missing line means that the value is empty or mistyped.

The database host does not tell the projects apart: both use the same pooler
address. Look at the project id.

### 5. Create the tables

The new project is empty, so the app does not work until the existing migrations
are applied. Only after step 4, in a **new** PowerShell window (a `DIRECT_URL` left
in the terminal would win over the file):

```
Set-Location backend
npm run db:deploy
```

## Working against production

Only to publish. The production database password stays out of the project files.

### Migrations

In a PowerShell window used only for this, one block at a time.

1. Ask for the connection string. `Read-Host` keeps it out of the command history.
   Run this line alone, paste the value without quotes and press Enter:

```
Set-Location backend
$secure = Read-Host "Production DIRECT_URL" -AsSecureString
```

2. Check the project. It must print the first letters of the **production** id:

```
$env:DIRECT_URL = [System.Net.NetworkCredential]::new('', $secure).Password
($env:DIRECT_URL -split 'postgres\.')[1].Substring(0, 4)
```

3. Only if it did, look at what is pending, then apply it:

```
npx prisma migrate status
```

```
npm run db:deploy
```

4. Always finish by removing the value, and close the window:

```
Remove-Item Env:DIRECT_URL
```

Never run `npm run db:migrate` (`migrate dev`) against production: it can offer to
reset the database.

### Site build

See [Publishing the store](Deployment.md). `npm run preview` serves the production
build, so it works on the real catalog too.
