# Sprint 4 plan: admin panel

Goal: the owner manages the whole catalog and the home banner from the browser,
without Swagger or code.
Contract and rules: [Data_Model.md](Data_Model.md).

Status: **completed**.

**Out of scope:** the store reading from the API (Sprint 5), deployment
(Sprint 6), password recovery inside the app, and orders or sales.

Until Sprint 5 the store keeps showing its local test products, so changes made
in the panel are not visible there. Until Sprint 6 the panel only works on the
developer computer.

## Design decisions

- The panel lives at `/admin`, inside `frontend/`, with a link in the footer.
- It is downloaded only when opened, so customers do not load its code.
- It has its own header, without the store menu, cart or footer.
- **Phone first:** large buttons and one column; it also works on a computer.
- Same colors and typography as the store. The prototype panel is a visual
  reference only.
- Texts shown to the owner are in Spanish.
- Prices are typed and shown in pesos; the panel converts them to cents.
- Destructive actions ask for confirmation.
- While saving, the button is disabled. Errors from the API are shown in Spanish.

## Configuration

Variables in `frontend/.env`. Both Supabase values are public.

| Variable | Value |
|---|---|
| `VITE_API_URL` | API address, for example `http://localhost:3001/api/v1` |
| `VITE_SUPABASE_URL` | Project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Publishable key (replaces `VITE_SUPABASE_ANON_KEY`) |

## Steps

Each step ends with lint, build and tests passing, is checked in the browser and
is one commit.

| # | Step | Done when | Commit |
|---|---|---|---|
| 1 | Login, logout, protected `/admin` and the API client that sends the token | Only the administrator gets in; an expired session returns to the login | `feat(front): add admin login` |
| 2 | Categories: create, rename, order, activate, deactivate, delete | Jeans and Short are created from the panel | `feat(front): manage categories` |
| 3 | Dashboard with counts by status; product list with search and filter | Any product is found, in any status | `feat(front): add admin product list` |
| 4 | Create and edit a product: name, description, price, category, color (suggesting those in use), sizes and stock | A complete draft is saved from a phone | `feat(front): create and edit products` |
| 5 | Publish, hide, archive and delete a draft | When publishing fails, the panel says what is missing | `feat(front): publish and hide products` |
| 6 | Photos: choose or take, resize, upload, order, set primary, describe, delete | A large phone photo is uploaded without any manual step | `feat(front): manage product photos` |
| 7 | Home banner: title, link text, destination and picture | The saved banner is returned by `GET /home-banner` | `feat(front): edit the home banner` |
| 8 | Full walkthrough on a phone-sized screen and update the documentation | A product goes from nothing to published using only the panel | `docs(front): document the admin panel` |

## Photos

- Resized in the browser to at most 1600 px on the long side (2400 px for the
  home banner) and saved as JPEG or WebP, well under the 5 MB limit.
- The orientation of phone photos is kept.
- A format the browser cannot read, such as HEIC outside Safari, shows a message
  explaining what to do.
- Order changes with arrow buttons, which work better than dragging on a phone.

## Security rules

- Only the publishable key is used in the frontend, never the secret key.
- Hiding screens is a convenience: the protection is in the API, which checks the
  token on every request.
- The password is only sent to Supabase and is never stored by the app.

## Testing

- Vitest is added to the frontend for the logic: price conversion, photo size
  calculation and API error handling.
- Screens are checked by hand in the browser at the end of each step.
