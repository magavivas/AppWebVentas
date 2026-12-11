# Sprint 3 plan: security, images and store changes

Goal: only the administrator can change the catalog, and products can have photos.
It also adds the product color and the editable home banner that the store
prototype needs.
Contract and rules: [Data_Model.md](Data_Model.md).

Status: **completed**.

**Out of scope:** the login screen and image screens (Sprint 4), password recovery
inside the app (it is reset from the Supabase dashboard).

## Manual setup in Supabase

| When | Task |
|---|---|
| Before step 1 | Check that the project signs tokens with asymmetric keys (JWT signing keys) |
| Before step 1 | Turn off public sign-ups |
| Before step 1 | Create the administrator user by hand |
| Before step 3 | Create the `product-images` bucket: public read, 5 MB limit, JPEG/PNG/WebP only |

New variables in `backend/.env`:

| Variable | Value | Secret |
|---|---|---|
| `SUPABASE_URL` | Project URL | No |
| `SUPABASE_PUBLISHABLE_KEY` | Publishable key | No |
| `SUPABASE_SECRET_KEY` | Secret key, backend only | **Yes** |
| `ADMIN_USER_ID` | Id of the administrator user | No |

## Steps

Each step ends with its tests passing and is one commit.

| # | Step | Done when | Commit |
|---|---|---|---|
| 1 | Real guard: verify the token (signature, issuer, audience, expiry) and the user id; remove the temporary guard and `ALLOW_UNPROTECTED_ADMIN` | No token returns 401, another user returns 403 | `feat(back): protect admin routes with supabase auth` |
| 2 | Local command that asks for email and password and prints a token to use in Swagger | Admin endpoints work from `/api/docs` | `chore(back): add local login helper` |
| 3 | Signed upload URL, with the file path chosen by the backend | A file can be uploaded only through that URL | `feat(back): add signed image uploads` |
| 4 | Register an uploaded image; order, primary image and alt text; public URLs in responses | A file that does not exist or belongs to another product is rejected | `feat(back): manage product images` |
| 5 | Delete images, and their files when a draft is deleted | No file is left behind; another image becomes primary | `feat(back): delete product images` |
| 6 | Product color: migration, create, edit and responses | The color is saved and returned in the public catalog | `feat(back): add product color` |
| 7 | Home banner: migration, public read, admin edit and picture replacement | Only the administrator can change it; the old picture file is removed | `feat(back): add editable home banner` |
| 8 | Walkthrough with a real account and photo; update the documentation | The full flow works against Supabase | `docs(back): document auth and images` |

## Security rules

- Admin routes are closed if the configuration is incomplete.
- The secret key and the password never go in the frontend, in git or in a chat.
- The backend chooses file paths, so an upload cannot overwrite another file.
- The bucket enforces size and type, in addition to the API checks.

## Testing

- The guard is tested with locally generated keys: valid, expired, wrong issuer,
  tampered and other-user tokens.
- Storage is faked in automated tests. The real upload is checked by hand and the
  test files are removed.

## Known limits

- Phone photos are often larger than 5 MB, and iPhones may produce HEIC. The admin
  panel (Sprint 4) should resize and convert them before uploading.
- A file uploaded but never registered stays in the bucket. The API removes it
  when registration fails; abandoned uploads are cleaned by hand for now.
