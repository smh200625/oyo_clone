# Architecture

```mermaid
flowchart TD
  Browser --> Pages[Next.js pages]
  Pages --> Catalog[Catalog queries]
  Browser --> API[Next.js route handlers]
  API --> Auth[Session and role checks]
  Auth --> Inventory[Booking allocator]
  API --> Demo[Private demo session]
  Inventory --> DB[(MongoDB)]
  Demo --> DB
  Catalog --> DB
  API --> Gateway[Razorpay test API]
  Gateway --> Webhook[Signed webhook]
  Webhook --> DB
```

Search results use a server component. The browser handles filters, date selection, payment checkout and account forms. The same server-side query builder backs search and the catalog API. Date-filtered requests join overlapping reservations before sorting and pagination. The contact-free recruiter workflow persists reservations in a separate collection and uses an opaque cookie independent of customer authentication.

Booking creation treats the hotel's current rate as authoritative and records the calculated amount in paise. A booking document owns its room-night allocations. A unique multikey index makes the insertion of all nights on one booking atomic on standalone MongoDB as well as Atlas. Online checkout creates a short-lived hold, then obtains an external order. Verification checks the order, captured amount and currency before confirming the existing booking. A signed webhook can perform the same transition after a browser disconnect.
