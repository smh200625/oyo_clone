"use client";

import { useState } from "react";
import { cities } from "@/lib/catalog.mjs";
import { useRouter } from "next/navigation";
import { hotelToday, stayNights, stayParams } from "@/lib/stay";

export default function SearchBanner({ destination = "", checkIn = "", checkOut = "", guests = "1", rooms = "1" }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const field = "w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-slate-900";

  function search(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const checkIn = form.get("checkIn");
    const checkOut = form.get("checkOut");
    if ((checkIn || checkOut) && (checkIn < hotelToday() || !stayNights(checkIn, checkOut))) {
      setError("Choose a check-in from today and a later check-out, or leave both dates blank.");
      return;
    }
    const params = stayParams({ checkIn, checkOut, guests: form.get("guests"), rooms: form.get("rooms") });
    const destination = form.get("destination").trim();
    if (destination) params.set("q", destination);
    setError("");
    router.push("/hotels?" + params + "#hotels");
  }

  return (
    <section className="stay-hero bg-teal-950 px-5 py-16 text-white md:py-24">
      <div className="mx-auto max-w-6xl">
        <h1 className="stay-title max-w-2xl text-5xl tracking-tight md:text-7xl">Find your next stay</h1>
        <p className="mt-4 text-white">Browse hotels across India and reserve your room.</p>
        <form onSubmit={search} className="mt-10 grid items-end gap-4 rounded-2xl bg-white p-5 text-slate-800 md:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_.7fr_.7fr_auto]">
          <label className="grid gap-1 text-sm font-medium">
            Destination
            <input className={field} list="destinations" name="destination" maxLength={80} defaultValue={destination} placeholder="City, area or hotel" />
            <datalist id="destinations">{cities.map(city => <option key={city} value={city} />)}</datalist>
          </label>
          <label className="grid gap-1 text-sm font-medium">
            Check-in
            <input className={field} type="date" name="checkIn" defaultValue={checkIn} />
          </label>
          <label className="grid gap-1 text-sm font-medium">
            Check-out
            <input className={field} type="date" name="checkOut" defaultValue={checkOut} />
          </label>
          <div className="grid gap-1 text-sm font-medium">
            <label htmlFor="search-guests">Guests</label>
            <select id="search-guests" className={field} name="guests" defaultValue={guests}>
              {[1, 2, 3, 4, 5, 6].map((count) => <option key={count}>{count}</option>)}
            </select>
          </div>
          <label className="grid gap-1 text-sm">Rooms<input name="rooms" className={field} type="number" min="1" max="6" defaultValue={rooms} required /></label>
          <button className="rounded-lg bg-teal-800 px-6 py-3 font-semibold text-white hover:bg-teal-900">Search hotels</button>
          {error && <p role="alert" className="text-sm text-red-700 md:col-span-full">{error}</p>}
        </form>
      </div>
    </section>
  );
}
