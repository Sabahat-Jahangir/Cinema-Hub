# Sehrish Cinema Hub

Online cinema ticket booking for Pakistan. Browse what's showing, pick a date and time, choose your seats and book. Prices are in PKR and all showtimes are in Pakistan time (PKT).

**Built with:** React 19, Vite, Tailwind CSS 4, Node.js, Express 5, MongoDB (Mongoose), Clerk (login), TMDB (movie data), Inngest (background jobs) and Nodemailer (emails).

---

## Features

**For moviegoers**
- Home page featuring the next movie showing, plus trailers
- Movie pages with cast, rating, runtime and available dates
- Interactive seat map (up to 5 seats per booking) with booked seats greyed out
- My Bookings and Favourites
- Sign in with email or Google

**For admins** (`/admin`)
- Dashboard: total bookings, revenue (PKR), active shows and users
- Add shows from TMDB's "now playing" list with a ticket price and multiple showtimes
- List and delete shows (deleting a show also removes its bookings)
- List all bookings

**Payments**
- Demo payment mode (default): bookings are confirmed instantly. Useful because Stripe does not support businesses in Pakistan.
- Stripe Checkout (optional): used automatically when `STRIPE_SECRET_KEY` is set and `PAYMENT_MODE` is not `demo`.

---

## Project structure

```
client/                 React website (Vite)
  src/config/site.js    Cinema name, contact details, currency, time zone
  src/components/       Navbar, Hero, cards, footer, admin parts
  src/pages/            Pages (admin pages in pages/admin)
  src/lib/              Price and date helpers
server/                 Express API
  app.js                The API (shared by local server and Netlify)
  server.js             Local development server (npm run server)
  functions/api.js      Netlify Function that runs the API online
  configs/              Database and email setup
  controllers/          API logic
  models/               MongoDB models
  routes/               API routes
  inngest/              Background jobs (emails, seat release, reminders)
  check-clerk.js        Diagnostic for Clerk login problems
```

---

## Setup

### Requirements
- Node.js 20 or newer
- Free accounts: MongoDB Atlas, Clerk, TMDB

### 1. Install
```bash
cd server
npm install
cd ../client
npm install
```

### 2. `server/.env`
```env
# MongoDB Atlas, without a database name and without "?..." at the end
MONGODB_URI=mongodb+srv://USERNAME:PASSWORD@cluster0.xxxxx.mongodb.net

# Clerk (Configure > API keys)
CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...

# TMDB "API Read Access Token" (the long one starting with eyJ)
TMDB_API_KEY=eyJ...

# Payments: demo mode confirms bookings instantly
PAYMENT_MODE=demo

# Inngest local development
INNGEST_DEV=1

# Optional: Stripe (only if you have an account in a supported country)
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=

# Optional: emails through Brevo SMTP
SENDER_EMAIL=
SMTP_USER=
SMTP_PASS=

# Optional: website address used in emails
CLIENT_URL=http://localhost:5173
```

### 3. `client/.env`
```env
VITE_CLERK_PUBLISHABLE_KEY=pk_test_...
VITE_BASE_URL=http://localhost:3000
VITE_TMDB_IMAGE_BASE_URL=https://image.tmdb.org/t/p/original
```

### 4. Run (two terminals)
```bash
# Terminal 1
cd server
npm run server        # http://localhost:3000

# Terminal 2
cd client
npm run dev           # http://localhost:5173
```

### 5. Make yourself admin
Sign up on the website, then in the Clerk dashboard open **Users > your user > Metadata > Private** and save:
```json
{"role": "admin"}
```
Open `http://localhost:5173/admin`.

### Optional: emails and background jobs
```bash
npx inngest-cli@latest dev -u http://localhost:3000/api/inngest
```

---

## Deploying to Netlify

Both the website and the API run on Netlify (settings in `netlify.toml`).
Follow **DEPLOY-NETLIFY.md** step by step.

---

## Customising

- **Name, phone, email, currency, time zone:** `client/src/config/site.js`
- **Colours and fonts:** `client/src/index.css` (`@theme` block)
- **Logo and favicon:** `client/src/components/Logo.jsx` and `client/public/favicon.svg`

## Troubleshooting

| Problem | Fix |
|---|---|
| Blank white/black page | `VITE_CLERK_PUBLISHABLE_KEY` missing or wrong in `client/.env`; restart `npm run dev` |
| "You are not authorized" on `/admin` | Run `node check-clerk.js` in the server folder and fix what shows ❌ |
| Add Shows keeps loading | `TMDB_API_KEY` must be the long Read Access Token |
| Server waits ~30 s then errors | Wrong `MONGODB_URI`, or your IP is not allowed in Atlas Network Access |

---

## License and acknowledgement

Released under the MIT License (see `LICENSE`). Based on the open-source QuickShow project by Elysée NIYIBIZI.
