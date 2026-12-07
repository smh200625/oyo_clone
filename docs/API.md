# API

| Method and route | Access | Behavior |
|---|---|---|
| GET /api/hotels | Public | q, min, max, rating, amenity, sort, page and stay dates. Returns count, hotels, page and pages. |
| GET /api/hotels/:id | Public | Published property details and available checkout mode. |
| POST /api/signup and /api/login | Public | Validated account creation and session issuance, with database-backed limits. |
| POST /api/logout | Session | Clears session cookie. |
| GET /api/auth/me | Customer | Current account summary. |
| GET, PATCH /api/profile | Customer | View account, edit name, save or remove a property. |
| POST /api/bookings | Customer | Reserve at property with hotelId, checkIn, checkOut, guests, rooms and roomCategory. |
| GET, PATCH /api/bookings | Customer | List owned reservations or cancel by bookingId. |
| POST /api/payments/create-order | Customer | Allocate a hold and create or reuse a test gateway order. |
| POST /api/payments/verify-payment | Customer | Verify signature, payment capture and amount. |
| POST /api/payments/webhook | Signed provider | Capture and refund events. |
| GET, POST /api/reviews | Public read, customer write | Read by hotel, submit against a completed owned booking. |
| GET, POST /api/demo | Isolated visitor | Start session, save, remove, reserve or cancel. Requires same-origin mutations. |
| GET, POST, PATCH /api/admin | Administrator | Search accounts and bookings, inspect metrics, create and edit hotel listings. |
| POST /api/admin/reconcile | Administrator | Process up to ten outstanding test gateway records. |
| GET /api/ready | Public | 200 if configured and connected, otherwise 503. |

Use JSON for mutations. Dates are YYYY-MM-DD and the checkout day is excluded. Input errors return 400. Authentication and role errors return 401 and 403. Inventory, state and duplicate conflicts return 409. Rate limits return 429.

GET /api/availability?hotel=ID&checkIn=YYYY-MM-DD&checkOut=YYYY-MM-DD returns both room categories, date-specific available rooms, capacities and nightly paise rates. Admin PATCH also accepts an authorized cancellation by booking ID or a customer account status change. The administrator's identity is retained with the change.

### POST /api/location

| Action | Input | Output |
|---|---|---|
| search | origin [lng,lat], radius 1/5/10/25/50 km, optional bounds [west,south,east,north], catalog filters as URL-encoded text | Page, total, hotels with distanceMeters and optional availability |
| nearest | origin and radius | Single closest published property within range |
| reverse | origin | Approximate locality and city from Nominatim |
| address | Property address, authenticated administrator | Up to five geocoded candidates |
| places | Published hotel ID | Named attractions, transit, restaurants and services with straight-line distances |

Invalid coordinates or query limits return 400. Throttled requests return 429. Provider outages return 503. Responses use private, no-store. A wide or dateline-crossing viewport requires zooming in.
