# StayRoute
## 🌐 Live Demo

[![Live Demo](https://img.shields.io/badge/Live_Demo-Visit_StayRoute-00897B?style=for-the-badge&logo=vercel)](https://stayroute-lake.vercel.app)

**Website:** https://stayroute-lake.vercel.app

Explore hotels, discover nearby stays using GPS,
view interactive maps, and experience the hotel
booking workflow through demo mode.

[Demo access](#demo-access) · [Screenshots](docs/screenshots/) · [Features](#features) · [Architecture](docs/ARCHITECTURE.md) · [API documentation](docs/API.md) · [Installation](#installation)

![StayRoute desktop homepage](docs/screenshots/desktop-home.jpg)

![Next.js](https://img.shields.io/badge/Next.js-16-black) ![React](https://img.shields.io/badge/React-19-087ea4) ![MongoDB](https://img.shields.io/badge/Database-MongoDB-116149) ![Node.js](https://img.shields.io/badge/Node.js-24-355d37)

StayRoute is an independent hotel-booking portfolio application built with Next.js, React, Tailwind CSS, MongoDB, Mongoose, bcrypt, JWTs and Razorpay test checkout. It demonstrates how to connect discovery, date-specific inventory, payment verification and cancellation while giving interviewers a private way to try the application.

## Demo access

On a running deployment choose **Try demo** and select customer or restricted admin. Choose a hotel, enter dates, simulate a payment, download a confirmation and cancel for a simulated refund. Demo records expire after four hours. No personal data or payment credentials are required. A verified public deployment link is pending.

## Features

- Search by city, address, amenity, rating or price. Carry dates, room count and guests through to checkout.
- Check room capacity and availability by night. Concurrent bookings are arbitrated by a unique room-night index.
- Manage a profile, save properties, review completed stays, download confirmations and cancel eligible reservations.
- Manage hotel listings and room configuration, inspect customer and booking activity, and reconcile test payments through protected administration.
- Browse 43 fictional listings with the seed dataset. Re-running the seed preserves existing records.

## Installation

Use Node.js 24, Git and local MongoDB or Atlas. Check out production-ready-upgrade.

```sh
npm ci
cp .env.example .env.local
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Set JWT_SECRET to the generated value and MONGODB_URI to your database URI. Set ALLOW_PAY_AT_PROPERTY=true for local property reservations. For optional simulated historical fixtures, choose a dedicated database named stayroute_portfolio and set SEED_PORTFOLIO_FIXTURES=true.

```sh
npm run seed
npm run dev
```

Open http://localhost:3000. Run npm test, npm run lint and npm run build to verify changes. For a local production build run npm start after building. Configure online checkout and HTTPS webhooks using the [deployment instructions](docs/DEPLOYMENT.md).

## Architecture

```mermaid
flowchart TD
  Guest --> Pages[Next.js application]
  Pages --> API[API handlers]
  API --> Catalog[Catalog and inventory]
  API --> Private[Private demo sessions]
  Catalog --> DB[(MongoDB)]
  Private --> DB
  API --> Gateway[Razorpay test mode]
  Gateway --> API
```

| Directory | Responsibility |
|---|---|
| app/ | Pages, API routes, customer and administrator UI |
| lib/ | MongoDB models, booking and refund services, filtering, session and authorization |
| scripts/ | Non-destructive catalog and optional fixture seeds |
| tests/ | Unit, integration and Chromium journeys |
| docs/ | Architecture, API, database, deployment, test evidence and interview material |
| .github/workflows/ | CI checks with disposable MongoDB |

See the [implementation report](docs/IMPLEMENTATION_STATUS.md), [schema](docs/DATABASE.md), [security boundaries](docs/SECURITY.md), [case study](docs/CASE_STUDY.md), [test instructions](docs/TESTING.md), [demo script](docs/DEMO_SCRIPT.md) and [interview guide](docs/INTERVIEW_GUIDE.md).

Suggested GitHub description: Full-stack hotel booking portfolio with date-based inventory, isolated recruiter demos and test-mode payment reconciliation. Suggested topics: nextjs, mongodb, hotel-booking, razorpay, playwright.

### GPS and nearby discovery

Choose **Hotels near me** from the navigation. Share your location once or select one of ten cities manually. Choose a 1–50 km radius, filter by dates, rooms, price, rating or amenities, and switch between the list and clustered price map. The same page of properties appears in both views. **Search this area** uses the visible viewport and selected radius around its center.

Run `npm run seed` after updating. It backfills missing map pins only for the known fictional catalog entries. Their positions are illustrative. Administrators can set a verified location for other listings using the address search or draggable pin. GPS requires HTTPS or localhost and browser permission.
