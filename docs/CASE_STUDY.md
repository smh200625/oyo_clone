# Engineering case study

The prior branch supplied working discovery, authentication and both checkout modes. Its single availability flag could accept conflicting reservations. Its catalog lacked advanced filters, and an interviewer needed an account before booking.

The upgrade models the nights occupied by each reservation explicitly. A unique MongoDB index arbitrates concurrent inserts. The losing request rechecks inventory and returns a conflict when the final slot is gone. A two-client integration test exercises this through the public booking API and verifies capacity returns on cancellation.

The recruiter demo uses a smaller persistence model. A single session document owns its reservations and revision. Compare-and-set updates prevent simultaneous requests from overwriting each other. Its separate cookie and collection prevent simulated checkout from creating an ordinary paid reservation.

This design trades larger booking documents for single-document atomicity on standalone MongoDB. A 30-night limit bounds their size. A larger marketplace would need richer per-room pricing, archival, job scheduling, independent monitoring, and provider verification in a deployed sandbox.
