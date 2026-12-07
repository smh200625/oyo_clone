# Database design

| Collection | Purpose and constraints |
|---|---|
| hotels | Address, publication status, nightly price, images and facilities. The inventory value supplies capacity per room category. Admin edits record the most recent 100 changes in the same document. |
| users | Unique normalized email, password hash, role and saved hotel references. Registration assigns customer privileges. |
| bookings | Owner and hotel references, dates, price snapshot, room count and category, allocated room-night keys, hold deadline, gateway order/payment/refund references. |
| reviews | One review per completed booking through a unique booking index. Guest review summaries are aggregated from review documents. |
| portfolio_demo_sessions | Hashed opaque session identifier, four-hour TTL, isolated bookings, favourites and optimistic revision. Reads enforce expiration before the TTL monitor runs. |
| auth_rate_limits / portfolio_demo_limits | Atomic fixed-window counters with TTL cleanup. |

Missing legacy inventory defaults to four rooms per category. Existing bookings without slot keys consume Classic capacity on overlapping nights. Cancellation releases the slot array and retains the booking. Existing monetary totals remain readable. The Hotel model embeds room configuration and the Booking model embeds payment and inventory information to keep allocation atomic in a single document. Production operators should inspect legacy pending reservations and existing duplicate indexes in a staging copy before rollout.

The seed command only upserts missing hotel records. Run it against a dedicated portfolio database. A real database restore or reset is never part of installation.

Room-type overrides embed per-category capacity, nightly paise and inventory in hotels. The default four-room limit is per category. Disabled customer accounts are checked on each authenticated request. Booking cancellation records retain the actor and timestamp. Optional historical fixture payments are stored in portfolio_sample_payments with simulated=true.

### Geospatial schema

Hotel.location is an optional GeoJSON Point with coordinates [longitude, latitude]. A 2dsphere index includes geocoded hotels. Latitude and longitude are range checked at the API and model boundaries. Existing unlocated properties remain available in ordinary catalog search. Re-running the seed fills only missing coordinates for the 43 fictional hotels.

Nearby search starts with $geoNear, returns metres, and applies a bounded radius and existing property filters. A viewport also applies $geoWithin. Night-by-night availability is evaluated before count and pagination. Ties use the document ID. The single-nearest lookup uses $near and limit(1). Exact user coordinates are never written to collections. location_limits stores aggregate time buckets; location_geocodes stores reusable provider results; property_places caches landmarks by property pin.
