# Familia Cortes Bakery

Website and owner studio by Studio 1801 for Familia Cortes, a cottage home bakery in Dallas-Fort Worth.

## What's in it

**Customer site** (`/`)
- English and Spanish, switched with one tap
- Full published menu, ordered straight from the page
- Pickup calendar that only offers days with room (orders per day, days of notice, closed days)
- Fountain booking, one fountain per day
- Cake details and an inspiration photo upload
- Deposit and balance shown before sending; order number on confirmation
- Order tracking at `/track`
- Terms and privacy pages

**Owner studio** (`/studio`, preview PIN 1801)
- Today: new requests, what goes out today, deposits to collect, bake list, celebrations coming back
- Orders: filter, search, move through New, Confirmed, Deposit paid, Baking, Ready, Picked up
- Each order: record payments, change the total, move the date, ready-made texts in the customer's language
- Calendar with capacity per day, close any day
- Bake list for tomorrow, 3 or 7 days, with cake notes
- Customers, repeat buyers and yearly celebration reminders
- Money: monthly sales, collected, still owed, best sellers, Excel download
- Menu editor (prices, sold out, hide) that updates the site right away
- Settings: orders per day, fountains per day, notice, deposit %, closed days, payment instructions

## Preview vs launch

This preview saves orders in the browser, so the site and the studio share data on one device. Every read and write goes through `assets/store.js`; at launch only that file changes to use the bakery's live order sheet, and the studio gets real logins.

## Run

Node.js 18 or later, no installs.

```sh
npm run dev
```

Open http://localhost:3000. On Vercel, import the repo; no build step.
