# Interview guide

**30 seconds.** I built StayRoute, a Next.js and MongoDB hotel booking application. It supports searchable hotel inventory, authenticated reservations and an isolated recruiter demo. I tested the race for the final available room and verified that cancelling a reservation restores availability.

**Two minutes.** Walk through one dated search and two simultaneous checkout requests. Search joins overlapping reservations to estimate inventory. Booking creation recalculates the price and claims room-night keys through a unique multikey index. Only one booking can own a key. For online checkout, the server holds inventory while the provider processes payment. Signature verification, provider capture, currency, amount and order must agree before confirmation. The private demo follows a separate session model, so a visitor can simulate payment and refunds without privileged access. Finally show the integration tests, screenshots and deployment guide.

| Question | Answer |
|---|---|
| Why Next.js? | Pages and API handlers share one deployment and one set of domain rules. |
| Why MongoDB? | A reservation can store its snapshot and allocations in one atomic document. |
| What prevents overbooking? | The unique index on room-night keys rejects conflicting inserts. |
| Why recheck after a duplicate key? | Another reservation may have won one slot while others remain free. |
| When is checkout day occupied? | The interval excludes checkout day, allowing same-day turnover. |
| Which date defines today? | The booking flow uses the Asia/Kolkata calendar. |
| How are impossible dates rejected? | Parse and round-trip the ISO date before calculating nights. |
| Where is price authoritative? | The server reads the current hotel rate and recalculates the booking. |
| Why paise? | Integer minor units simplify exact provider amount comparisons. |
| What survives a rate change? | The reservation retains its booked total and hotel name snapshot. |
| How are sessions protected? | Signed JWTs have an expiry and are carried in HTTP-only cookies. |
| How is admin access checked? | Protected handlers look up the current database role. |
| What prevents cross-account reads? | Booking queries include the signed-in user identifier. |
| What prevents cross-site browser writes? | Mutation handling checks origin and browser fetch metadata. |
| How is login throttled? | MongoDB counts requests in time buckets globally and per normalized email. |
| How is search input handled? | Free text is escaped and sortable fields are selected from an allowlist. |
| How are search results bounded? | The API validates page numbers and returns twelve records per page. |
| Why is a client callback insufficient? | Confirmation also requires a verified order and captured matching payment. |
| How are duplicate callbacks handled? | Conditional updates and payment ID checks make repeated confirmation safe. |
| What if the browser closes? | A signed capture webhook can confirm the reservation. |
| How do holds expire? | A deadline excludes stale holds during allocation and booking refresh. |
| Why retain expired bookings? | Their order history can be reconciled with delayed provider events. |
| What makes refund retries safe? | The provider receives a stable idempotency key and the same amount. |
| Why isolate recruiter data? | Public visitors can explore checkout independently of real accounts and bookings. |
| How does the demo handle concurrency? | Each mutation checks the session revision before committing. |
| What happens when a demo expires? | Reads reject it immediately and MongoDB TTL cleanup removes it later. |
| Which reviews are verified? | The server checks booking ownership, confirmed state and completed dates. |
| How are repeat reviews prevented? | A unique index allows one review per booking. |
| How is readiness measured? | The readiness route checks configured checkout and database connectivity. |
| How did you verify the main journey? | Chromium exercised search, registration, login, booking, cancellation and logout. |
| What would you monitor after deployment? | Database selection failures, checkout conflicts, outstanding refunds and webhook failures. |
| What requires external verification? | The deployed Atlas network path and end-to-end merchant sandbox transactions. |

**Resume bullet.** Built an end-to-end Next.js hotel booking app with MongoDB-backed search, atomic room-night allocation, role-checked administration and automated browser regression tests.

### Location discovery questions

- **Why longitude first?** GeoJSON uses longitude followed by latitude. The Leaflet adapter reverses that pair only when constructing a map position.
- **Why use $geoNear?** It uses a spherical index to find candidates within metres of the chosen origin and returns distances for display. Date-specific inventory and pagination follow that stage.
- **How is position privacy handled?** Browser geolocation runs on explicit request. There is no watch, location history, location cookie or location-bearing page URL. Reverse geocoding receives a rounded coordinate.
- **How do map and list stay synchronized?** Both render the same server result page. Selecting a list marker expands its cluster and opens the corresponding property preview.
- **What does distance mean?** It is geographic straight-line distance. Driving directions and travel times are delegated to the map navigation provider.
