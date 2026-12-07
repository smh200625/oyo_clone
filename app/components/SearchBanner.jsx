
"use client";

import { useState } from "react";

export default function SearchBanner() {
  const [destination, setDestination] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");

  function handleSearch() {
    if (!destination || !checkIn || !checkOut) {
      alert("Please fill in all search details.");
      return;
    }

    if (checkOut <= checkIn) {
      alert("Check-out must be after check-in.");
      return;
    }

    alert(
      `Searching hotels in ${destination}\nCheck-in: ${checkIn}\nCheck-out: ${checkOut}`
    );
  }

  return (
    <section className="bg-red-600 px-6 py-20 text-center text-white">

      <h1 className="mb-4 text-4xl font-bold">
        Find Your Perfect Stay
      </h1>

      <p className="mb-10 text-lg">
        Discover comfortable and affordable hotels
        across India.
      </p>

      <div className="mx-auto flex max-w-5xl flex-wrap
        items-center justify-center gap-3 rounded-xl
        bg-white p-5 shadow-lg">

        <input
          type="text"
          placeholder="Enter City or Location"
          value={destination}
          onChange={(e) => setDestination(e.target.value)}
          className="min-w-0 flex-1 rounded-lg border
          p-4 text-gray-800 outline-none"
        />

        <input
          type="date"
          value={checkIn}
          onChange={(e) => setCheckIn(e.target.value)}
          className="rounded-lg border p-4 text-gray-700"
        />

        <input
          type="date"
          value={checkOut}
          onChange={(e) => setCheckOut(e.target.value)}
          className="rounded-lg border p-4 text-gray-700"
        />

        <button
          onClick={handleSearch}
          className="rounded-lg bg-red-600 px-8 py-4
          font-semibold text-white hover:bg-red-700"
        >
          Search
        </button>

      </div>
    </section>
  );
}
