# Sehrish Cinema Hub

Online cinema ticket booking for Pakistan. Browse what's showing, pick a date and time, choose your seats and book. Prices are in PKR and all showtimes are in Pakistan time (PKT). Admins manage shows and bookings from their own panel.

![Sehrish Cinema Hub home page](docs/screenshots/01-home.jpg)

**Built with:** React 19, Vite, Tailwind CSS 4, Node.js, Express 5, MongoDB (Mongoose), Clerk (login) and TMDB (movie data). Website and API both run on Netlify.

## Contents

- [Screenshots](#screenshots)
  - [For moviegoers](#for-moviegoers)
  - [For admins](#for-admins)
- [Features](#features)
- [Project structure](#project-structure)
- [Run it on your computer](#run-it-on-your-computer)
- [Deploy to Netlify](#deploy-to-netlify)
- [Customising](#customising)
- [Troubleshooting](#troubleshooting)

---

## Screenshots

> The screenshots use sample films and data. On the live site, movies, posters and cast come from TMDB.

### For moviegoers

#### Home page

The screenshot at the top of this README is the home page. It features the movie with the soonest show: its backdrop, title, genres, release year and running time, with **Book Tickets** and **Explore Movies** buttons. Visitors who aren't signed in see a **Login** button. Signing in uses Clerk, with email or Google.

#### Now showing

![Now showing section](docs/screenshots/02-now-showing.jpg)

Below the hero, the first four movies with upcoming shows. Each card shows the year, genres, running time and rating, plus a **Book Tickets** button. **View All** and **Show more** open the full movie list.

#### Trailers

![Trailers section](docs/screenshots/03-trailers.jpg)

A trailer player with four thumbnails underneath. Clicking a thumbnail loads that trailer into the player.

#### All movies

![All movies page](docs/screenshots/04-movies.jpg)

`/movies` lists every movie that has at least one upcoming show, in a grid that adapts to the screen size.

#### Movie details and date selection

![Movie details page](docs/screenshots/05-movie-details.jpg)

Each movie page shows:

- the poster and the film's language (e.g. Urdu, Punjabi, English)
- the rating, story summary, running time, genres and year
- the cast, scrollable sideways

From here, the heart button adds the movie to Favourites. In **Choose Date**, only dates with upcoming shows appear. Pick one and press **Book Now**.

#### Seat selection

![Seat selection page](docs/screenshots/06-seat-selection.jpg)

On the left are the show times for the chosen date, in Pakistan time. On the right is the seat map: 90 seats in rows A to J, facing the screen.

- Booked seats are greyed out and can't be picked.
- Your selected seats turn gold, up to 5 per booking.
- **Proceed to Checkout** books them. In demo payment mode the booking is confirmed straight away.

#### My Bookings

![My Bookings page](docs/screenshots/07-my-bookings.jpg)

Signed-in users open this from their profile menu. Each booking shows the movie, show date and time, the amount paid in PKR, the number of tickets and the seat numbers. When online payments are switched on, unpaid bookings get a **Pay Now** button.

#### Favourites

![Favourites page](docs/screenshots/08-favourites.jpg)

Movies saved with the heart button. A **Favourites** link appears in the menu once you have at least one.

#### On phones

![Mobile views](docs/screenshots/13-mobile.jpg)

Every page works on phones. Shown here: the home page, the slide-in menu, and the seat map with the chosen show time.

### For admins

Admin pages live at `/admin` and are only open to accounts marked as admin. To make someone an admin, set their **Private metadata** in Clerk to `{"role": "admin"}`.

#### Dashboard

![Admin dashboard](docs/screenshots/09-admin-dashboard.jpg)

Totals at a glance:

- paid bookings
- revenue in PKR
- active shows
- users

Below them is every upcoming show, with its ticket price, rating, and date and time.

#### Add shows

![Add shows page](docs/screenshots/10-admin-add-shows.jpg)

To add a show:

1. Pick a film from TMDB's *now playing* list.
2. Enter the ticket price in PKR.
3. Add as many dates and times as you need, entered in Pakistan time. Each added time appears in a list, and its red delete icon removes it.
4. Press **Add Show**.

The movie then appears on the website.

#### List shows

![List shows page](docs/screenshots/11-admin-list-shows.jpg)

Every upcoming show, with its time, how many seats are booked and what it has earned. **Delete** asks for confirmation, then removes the show together with its bookings.

#### List bookings

![List bookings page](docs/screenshots/12-admin-list-bookings.jpg)

All bookings across all shows: who booked, which movie and show time, which seats, and the amount.

---

## Features

**For moviegoers**

- Home page featuring the next movie showing, plus trailers
- Movie pages with language, cast, rating, running time and available dates
- Interactive seat map (up to 5 seats per booking) with booked seats greyed out
- My Bookings and Favourites
- Sign in with email or Google
- Works on phones, tablets and desktops

**For admins**

- Dashboard with bookings, revenue (PKR), active shows and users
- Add shows from TMDB's "now playing" list with a ticket price and multiple show times
- List and delete shows (deleting a show also removes its bookings)
- List all bookings

**Pakistan settings**

- Prices in PKR (e.g. PKR 1,500)
- All show times in Pakistan time, wherever the server runs

**Payments**

- Demo payment mode (default): bookings are confirmed instantly. Useful because Stripe does not support businesses in Pakistan.
- Stripe Checkout (optional): used automatically when `STRIPE_SECRET_KEY` is set and `PAYMENT_MODE` is not `demo`.

---

## Project structure

```
client/                 React website (Vite)
  src/config/site.js    Cinema name, contact details, currency, time zone
  src/components/       Navbar, hero, cards, footer, admin parts
  src/pages/            Pages (admin pages in pages/admin)
  src/lib/              Price and date helpers
server/                 Express API
  app.js                The API (shared by the local server and Netlify)
  server.js             Local development server (npm run server)
  functions/api.js      Netlify Function that runs the API online
  configs/              Database and email setup
  controllers/          API logic
  models/               MongoDB models
  routes/               API routes
  inngest/              Background jobs (emails, seat release, reminders)
  check-clerk.js        Diagnostic for Clerk login problems
docs/screenshots/       Images used in this README
netlify.toml            Netlify build and routing settings
```

---

## Run it on your computer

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

## Deploy to Netlify

Both the website and the API run on Netlify. The settings are in `netlify.toml`.
Follow [DEPLOY-NETLIFY.md](DEPLOY-NETLIFY.md) step by step.

---

## Customising

- **Name, phone, email, currency, time zone:** `client/src/config/site.js`
- **Colours and fonts:** `client/src/index.css` (`@theme` block)
- **Logo and favicon:** `client/src/components/Logo.jsx` and `client/public/favicon.svg`

## Troubleshooting

| Problem | Fix |
|---|---|
| Blank page | `VITE_CLERK_PUBLISHABLE_KEY` is missing or wrong in `client/.env`; restart `npm run dev` |
| "You are not authorized" on `/admin` | Run `node check-clerk.js` in the server folder and fix what shows ❌ |
| Add Shows keeps loading | `TMDB_API_KEY` must be the long Read Access Token |
| Server waits about 30 seconds, then errors | Wrong `MONGODB_URI`, or your IP is not allowed in Atlas Network Access |

---

## License and acknowledgement

Released under the MIT License (see `LICENSE`). Based on the open-source QuickShow project by Elysée NIYIBIZI.
