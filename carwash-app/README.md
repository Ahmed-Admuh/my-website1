# Car Wash Finder

A car wash discovery & booking app — fixed-location car washes, mobile "comes
to your home" car washes, and mobile motorcycle washes — with real user
accounts and a PostgreSQL-backed database.

```
carwash-app/
├── frontend/     Plain HTML/CSS/JS — open directly in a browser, or serve statically
└── backend/      Express + PostgreSQL API
```

## Quick start

1. **Backend first** — see `backend/README.md` for full setup (install
   Postgres, create the DB, run `schema.sql`, seed sample data, start the
   server on `localhost:5000`). There's a demo login pre-seeded:
   `demo@carwash.app` / `demo1234`.
2. **Then the frontend** — open `frontend/index.html` in your browser (or
   serve the `frontend/` folder with any static file server — e.g.
   `npx serve frontend`). It's already pointed at `http://localhost:5000/api`.

If the backend isn't running, most pages will still render using built-in
sample data so you can see the design — but signup, login, real bookings,
and order history all require the backend + database to be up.

## What changed in this pass

- **Real accounts**: signup/login pages, JWT-based sessions, passwords hashed
  with bcrypt, all stored in Postgres.
- **Real persistence**: bookings, vehicles, and payment methods are written
  to the database and read back on every page load — nothing is hard-coded
  anymore.
- **New service types**: alongside fixed car wash locations, you can now book
  a **mobile car wash** (a van comes to your home) or a **mobile motorcycle
  wash**, each with their own pricing and add-ons, and an address field for
  where the technician should go.
- **Reworked booking flow**: vehicle type is chosen first, and the two big
  wash options — *Exterior Only* and *Exterior + Interior* — show prices that
  already reflect the selected vehicle, instead of adding a surcharge at the
  bottom. Extras (tire shine, undercarriage wash, wax, etc.) are separate,
  smaller add-ons.
- **15-minute slots, 2 at a time**: fixed-location car washes offer
  appointments every 15 minutes with 2 concurrent bookings per slot; mobile
  services use longer intervals since one technician can only be in one
  place.
- **Apple Pay** added alongside Visa/Mastercard as a payment method.
- **Working order history**: your Profile page now pulls real bookings from
  the database, including the ability to cancel a confirmed booking.
- **Offers with detail**: tapping an offer pops up its description, expiry
  date (if any), and whether it's an app-exclusive or nationwide promotion.
- **New hero imagery**: five carousel slides — a mix of real photography and
  on-brand promotional slides — instead of the original three generic photos.
- **Packages are clickable**: each package card routes into the booking flow
  pre-filtered to the right service type.

## Notes & things worth knowing

- Passwords are hashed with bcrypt; nothing sensitive is stored in plain
  text. `JWT_SECRET` should be changed from its default before you show this
  to anyone else — see `backend/CONFIG.md`.
- This backend doesn't use `dotenv` (it wasn't available in this sandbox to
  install) — environment variables are read directly from `process.env` with
  sensible local-dev fallbacks. `backend/CONFIG.md` explains how to set them.
- The admin dashboard (`frontend/admin-dashboard.html`) is still using mock
  data from the earlier design pass — it wasn't part of this round of
  changes, so it's untouched. Happy to wire it to the real API next if
  useful.
