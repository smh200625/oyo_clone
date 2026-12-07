# StayRoute

StayRoute is a Next.js and MongoDB hotel booking app. Visitors can search by city, area or hotel name, carry stay dates and guest count into checkout, and manage reservations after signing in.

## Run locally

Use Node.js 22 or later and a running MongoDB instance. From the repository root:

```sh
npm ci
cp .env.example .env.local
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Paste the generated value into `JWT_SECRET` in `.env.local` and set `MONGODB_URI` for your local or Atlas database. Then run:

```sh
npm run seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The seed command adds three fictional listings. The supplied configuration enables pay at property for local testing.

## Test the booking flow

1. Search for Pune, choose two future dates and select the guest count.
2. Open the listing and check that the dates, guests and total are carried through.
3. Start a reservation, create an account and sign in. The app returns you to the selected hotel and dates.
4. Reserve the room and check the confirmation and payment method in **My Bookings**.
5. Cancel the reservation through the check-in date and verify its updated status.

Run `npm run lint` and `npm run build` before opening a pull request.

## Razorpay checkout

Set test-mode `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` to switch checkout to Razorpay. Turn on automatic capture and configure a `payment.captured` webhook at `/api/payments/webhook` on your HTTPS deployment. Set `RAZORPAY_WEBHOOK_SECRET` to the webhook's signing secret. Set these variables through your deployment environment and keep them out of Git.

A reservation becomes paid and confirmed after a matching INR payment is captured for its order and total. Checkout verification and webhook deliveries can safely confirm the same payment. Cancellation changes the reservation status. Process any applicable Razorpay refund separately.

This catalog uses a listing-level availability flag. Date and guest fields carry into a reservation, and live room inventory is outside the current catalog model.

## Production startup

Set the production environment variables on the host, install dependencies with `npm ci`, run `npm run build`, then launch with `npm start`. Terminate HTTPS at the hosting platform or reverse proxy. Configure the Atlas project to accept connections from the application host. Use a dedicated database and signing secret.

Use `GET /api/ready` for the readiness probe. It returns 200 when the database responds and the required booking configuration is present, or 503 otherwise. For online checkout, validate a test-mode payment and webhook on the deployed HTTPS origin before switching to live keys.

The three bundled hotel photographs come from the sample catalog's Unsplash URLs and illustrate the demo listings. Replace demo listing details and imagery with verified property information before accepting real reservations.
