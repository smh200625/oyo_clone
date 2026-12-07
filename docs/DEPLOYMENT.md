# Vercel and Atlas deployment

1. Create or select an Atlas project and free cluster. Choose a nearby region. Use a dedicated database such as stayroute_portfolio. An administrator must authorize account and network changes.
2. In Database Access create a database user scoped to this database. In Network Access allow the developer's public IP for seeding and the hosting environment's approved egress range. Confirm the network arrangement available on your chosen hosting tier.
3. Copy the Atlas driver URI into a local ignored .env.local. URL-encode special password characters. Set JWT_SECRET to a random value and ALLOW_PAY_AT_PROPERTY=true for the portfolio deployment. Run npm ci and npm run seed. The sample catalog should report success.
4. In Vercel choose Add New Project, import smh200625/oyo_clone, choose Next.js and use the repository root. Select Node 24. In Production environment settings set branch tracking to production-ready-upgrade. Verify the commit before promotion.
5. Add MONGODB_URI, JWT_SECRET and ALLOW_PAY_AT_PROPERTY to the deployment environment. Keep Preview isolated from Production. APP_ORIGIN optionally specifies the exact HTTPS origin without a trailing slash. Never attach a production-only origin to unrelated preview domains.
6. Build with npm run build. The MongoDB connection is opened at request time. Set up a separate database for tests. Open /api/ready and verify HTTP 200. Test /hotels, /demo, a customer reservation and a restricted demo session.
7. For online gateway testing configure RAZORPAY_KEY_ID starting with rzp_test_, RAZORPAY_KEY_SECRET and RAZORPAY_WEBHOOK_SECRET. Register the deployed /api/payments/webhook HTTPS endpoint for payment.captured, refund.processed and refund.failed. Exercise capture, cancellation, reconciliation and refund status in the merchant sandbox.
8. After verifying the actual HTTPS URL in a signed-out browser, add it to the README and GitHub About website field. Keep the previous Vercel deployment available for rollback. Do not roll back unique indexes or data by deleting the database.

Deployment requires access to your Vercel and Atlas projects. No verified public URL has been recorded.

For fictional historical examples in stayroute_portfolio, set SEED_PORTFOLIO_FIXTURES=true only for the operator's seed command. This adds a fictional account with a random unknown password, completed demonstration bookings, reviews and explicitly marked sample payments. Simulated sample payments are excluded from verified-payment totals. To observe checkout attempts as well as captures, subscribe to payment.authorized and payment.failed.

### Map services

Deploy on HTTPS, run the seed once, verify the hotels collection has its location 2dsphere index, then test both a denied permission and a granted permission on /nearby. No map keys or paid services are required. GEOCODER_BASE_URL optionally selects another Nominatim-compatible endpoint. The built-in public geocoder is limited globally to one outbound lookup per 1.2 seconds; address searches require explicit submission. Maintain OpenStreetMap attribution, normal browser tile caching and origin referrers. Do not use tile downloads or offline prefetch. Public tile, geocoding and Overpass services have no availability guarantee. Review provider capacity before increasing traffic.

Provider policies: https://operations.osmfoundation.org/policies/tiles/ and https://operations.osmfoundation.org/policies/nominatim/
