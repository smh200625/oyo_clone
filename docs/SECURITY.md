# Security and operating boundaries

Customer sessions use signed, time-limited JWTs in HTTP-only cookies. Every admin request loads the user's current role from MongoDB. Demo sessions have separate random tokens and collections. Admin APIs ignore demo cookies. Booking access is owner-scoped. Browser mutation requests check origin and cross-site fetch metadata. Provider webhooks use HMAC over the raw body, independent of a cookie or origin header.

Use a separate database user and strong JWT secret per deployment. Only test-mode Razorpay keys should be configured. Captured payment IDs, amount, order and currency must agree. Refund requests use a stable key per booking and the original paise amount. A provider failure leaves a pending record for reconciliation.

Create your first administrator by signing up normally, verifying the account identifier, and setting role to admin on that one user through a trusted database administrator. Never publish administrator credentials. The restricted recruiter role only reports its own simulated session.
