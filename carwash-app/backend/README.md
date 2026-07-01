# Car Wash Finder — Backend

A real Express + PostgreSQL API: signup/login, car washes (fixed locations + mobile
home/motorcycle services), bookings with live slot availability, offers, vehicles,
and payment methods.

## 1. Install PostgreSQL & create the database

```bash
# macOS (Homebrew)
brew install postgresql
brew services start postgresql

# then create the database
createdb carwash
```

## 2. Configure environment variables

There's no `dotenv` dependency here, so a `.env` file won't be read
automatically. See **CONFIG.md** for the full list of variables. Quickest
option — set them inline when starting the server:

```bash
cd backend
DB_PASSWORD=yourpassword JWT_SECRET=some-long-random-string npm start
```

(You can also just edit the fallback values directly in `db.js` and
`middleware/auth.js` for local development.)

**Important:** the old `db.js` had a real password hard-coded in it — that's
been removed in favor of environment variables.

## 3. Install dependencies

```bash
npm install
```

## 4. Create the tables

```bash
psql -U postgres -d carwash -f schema.sql
```

## 5. Seed sample data (car washes, offers, a demo login)

```bash
npm run seed
```

This creates a demo account you can log in with right away:

- **Email:** demo@carwash.app
- **Password:** demo1234

It also seeds 6 fixed car wash locations, 2 mobile "comes to your home" car wash
services, and 2 mobile motorcycle wash services, plus 5 offers.

## 6. Start the server

```bash
npm start
```

The API runs at `http://localhost:5000`. The frontend (`frontend/index.html` etc.)
is already wired to call it at that address — open the frontend files directly in
your browser, or serve them with any static file server.

## API overview

| Method | Route | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/signup` | – | Create an account |
| POST | `/api/auth/login` | – | Log in, returns a token |
| GET | `/api/auth/me` | ✓ | Current user + stats |
| GET | `/api/carwashes?type=location\|home-service\|motorcycle-service` | – | List car washes |
| GET | `/api/carwashes/:id` | – | Car wash detail + add-ons |
| GET | `/api/carwashes/:id/slots?date=YYYY-MM-DD` | – | Time slots with live availability |
| GET | `/api/offers` | – | Active offers |
| GET / POST / DELETE | `/api/vehicles` | ✓ | Manage saved vehicles |
| GET / POST / DELETE | `/api/payment-methods` | ✓ | Manage saved payment methods |
| POST | `/api/bookings` | ✓ | Create a booking (price computed server-side) |
| GET | `/api/bookings` | ✓ | Order history |
| GET | `/api/bookings/:id` | ✓ | One booking |
| PATCH | `/api/bookings/:id/cancel` | ✓ | Cancel a booking |

Auth routes return a `token` — send it back on every protected request as
`Authorization: Bearer <token>`. The frontend's `auth.js` already handles this.
