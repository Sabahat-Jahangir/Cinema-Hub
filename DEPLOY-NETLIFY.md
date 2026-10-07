# Deploy Sehrish Cinema Hub on Netlify

The website and the backend both run on Netlify:

- **Website** (`client/`) is built with Vite and served from `client/dist`.
- **Backend** (`server/`) runs as one Netlify Function (`server/functions/api.js`).
  Every `/api/...` request goes to it. This is set up in `netlify.toml`.

Time needed: about 20–30 minutes.

---

## 1. Allow Netlify to reach MongoDB (2 min)

Netlify's servers don't have a fixed IP address.

1. Go to **MongoDB Atlas → Security → Network Access**.
2. Click **Add IP Address → Allow access from anywhere** (`0.0.0.0/0`) → **Confirm**.
3. Wait until the status shows **Active**.

## 2. Put the code on GitHub (5 min)

1. Sign in at **github.com** and click **New repository**.
2. Name it `sehrish-cinema-hub`, choose **Private**, and click **Create repository**.
3. On the next page, click **uploading an existing file**.
4. Open this project folder in File Explorer, select **everything inside it**, and drag it onto the GitHub page.
5. Wait for the upload to finish, then click **Commit changes**.

Upload this clean folder, not your working folder: it must not include `node_modules` or any `.env` file.

## 3. Create the site on Netlify (5 min)

1. Sign up at **netlify.com** with your GitHub account.
2. Click **Add new project (or site) → Import an existing project → GitHub**, and choose `sehrish-cinema-hub`.
3. Netlify reads `netlify.toml`, so leave the build settings as they are.
4. Click **Add environment variables → Import from a .env file**, and paste the block below with your real values.
   Copy the values from your local `server/.env`.

```env
MONGODB_URI=mongodb+srv://USERNAME:PASSWORD@cluster0.xxxxx.mongodb.net
CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
TMDB_API_KEY=eyJ...
PAYMENT_MODE=demo
# Same pk_test_ value as CLERK_PUBLISHABLE_KEY:
VITE_CLERK_PUBLISHABLE_KEY=pk_test_...
VITE_TMDB_IMAGE_BASE_URL=https://image.tmdb.org/t/p/original
```

Do **not** add `VITE_BASE_URL` or `INNGEST_DEV`. Those are only for running on your PC.

5. Click **Deploy**. The first build takes about 2 minutes.

## 4. Check it works

1. Open `https://YOUR-SITE.netlify.app/api/health`.
   You should see `"database":"connected"`.
2. Open `https://YOUR-SITE.netlify.app`, log in, and open `/admin`.

Your Clerk login, admin role and shows are shared with your local setup, because both use the same Clerk app and the same database.

**Optional:** give the site a nicer address under
**Project configuration → Change project name**, e.g. `sehrish-cinema-hub` → `sehrish-cinema-hub.netlify.app`.

---

## Updating the site later

Upload the changed files to the GitHub repository (**Add file → Upload files**).
Netlify rebuilds and publishes automatically within a couple of minutes.

After changing an environment variable on Netlify, redeploy:
**Deploys → Trigger deploy → Deploy project (or site)**.

## Troubleshooting

| Problem | Fix |
|---|---|
| Blank page | `VITE_CLERK_PUBLISHABLE_KEY` was missing during the build. Add it, then **Trigger deploy** |
| `/api/health` shows `"database":"NOT connected"` | Check Atlas Network Access (step 1) and `MONGODB_URI` |
| Add Shows keeps loading | `TMDB_API_KEY` is missing or is the short key, not the long `eyJ…` token |
| "You are not authorized" on `/admin` | Check `CLERK_SECRET_KEY`, then look for `[clerk]` lines under **Logs → Functions → api** |
| Build failed with "secrets scanning" | Don't tick "Contains secret values" for the `VITE_…` variables |
| First request after a quiet period is slow | Normal: the backend wakes up and reconnects to the database (a few seconds) |

## Notes

- The login box shows a small "Development mode" badge because you are using Clerk's test keys.
  Removing it needs a Clerk production instance, which requires your own domain name.
- Confirmation emails and automatic seat release need Inngest Cloud. These are optional; the site works fully without them in demo payment mode.
- Running locally is unchanged: `npm run server` in `server/` and `npm run dev` in `client/`.
