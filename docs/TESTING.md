# Verification

Run npm ci, npm test, npm run lint and npm run build. Unit tests cover calendar boundaries, safe search construction, catalog cardinality, room capacity, occupied nights, money calculations and listing validation.

For integration and browser tests start a separate local MongoDB database with a name matching stayroute_test_* and point the production-built local app to it. Set ALLOW_PAY_AT_PROPERTY=true, a disposable JWT_SECRET, a disposable RAZORPAY_WEBHOOK_SECRET, and TEST_ORIGIN=http://127.0.0.1:3018. Run npm run seed and npm start -- --hostname 127.0.0.1 --port 3018. The tests create fixture data in that database.

```sh
npx playwright-core install chromium
node tests/integration/flows.mjs
node tests/e2e/booking.mjs
node tests/e2e/demo.mjs
```

CHROMIUM_PATH may point to an existing Chromium binary. CAPTURE_SCREENS=1 writes actual browser screenshots. The GitHub workflow configures Node, MongoDB and Chromium. Local results are recorded in IMPLEMENTATION_STATUS.md. Gateway fixture checks verify application handling. A real external merchant test checkout remains necessary before publishing online payments.

Run node tests/e2e/admin.mjs for the authenticated administrator flow. The test provisions its own disposable account, promotes only that account in the guarded local test database, opens the admin dashboard and creates a fictional listing.

The location suite adds unit coverage for geographic bounds, supported radii and date-line distances. Run node tests/e2e/location.mjs against the seeded isolated server. It exercises actual MongoDB spherical queries and a mobile Leaflet map, including permission denial, manual fallback, nearest sorting, radius and viewport intersections, and search-area selection. GPS responses and the reverse-geocoder response are controlled fixtures. The mobile test suppresses external tile downloads. The admin suite exercises pin selection and verifies GeoJSON persistence.
