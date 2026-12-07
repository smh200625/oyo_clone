
"use client";

import Image from "next/image";
import Link from "next/link";
import { stayParams } from "@/lib/stay";
import { useEffect, useState } from "react";

export default function HotelSection({ destination, stay }) {
  const [hotels, setHotels] = useState([]);
  const [loadedQuery, setLoadedQuery] = useState(null);
  const loading = loadedQuery !== destination;
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    async function fetchHotels() {
      try {
        const response = await fetch("/api/hotels?" + new URLSearchParams({ q: destination }), { signal: controller.signal });
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Failed to fetch hotels.");
        }

        setHotels(data.hotels);
        setError("");
      } catch {
        if (controller.signal.aborted) return;
        setError("Unable to load hotels. Please try again.");
      } finally {
        if (!controller.signal.aborted) setLoadedQuery(destination);
      }
    }

    fetchHotels();
    return () => controller.abort();
  }, [destination]);

  return (
    <section id="hotels" className="mx-auto max-w-6xl scroll-mt-6 px-5 py-12">

      {/* Section Heading */}
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-800">
          {destination ? `Results for ${destination}` : "Explore hotels"}
        </h2>

        <p className="mt-2 text-gray-500">
          {destination && <Link className="text-teal-800 underline" href={"/?" + stayParams(stay) + "#hotels"}>Clear destination</Link>}
        </p>
      </div>

      {/* Loading Message */}
      {loading && (
        <p className="py-8 text-center text-gray-500">
          Loading hotels...
        </p>
      )}

      {/* Error Message */}
      {!loading && error && (
        <p className="py-8 text-center text-red-500">
          {error}
        </p>
      )}

      {/* No Hotels Message */}
      {!loading && !error && hotels.length === 0 && (
        <p className="py-8 text-center text-gray-500">
          No matching hotels. Try another city or hotel name.
        </p>
      )}

      {/* Hotel Cards */}
      {!loading && !error && hotels.length > 0 && (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">

          {hotels.map((hotel) => (
            <Link
  key={hotel._id}
  href={`/hotel/${hotel._id}?${stayParams(stay)}`}
  className="cursor-pointer overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
>

              {/* Hotel Image */}
              <Image unoptimized width={800} height={480}
                src={
                  hotel.images?.[0] ||
                  "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800"
                }
                alt={hotel.name}
                loading="lazy"
                className="h-48 w-full object-cover"
              />

              {/* Hotel Information */}
              <div className="p-4">

                <h3 className="text-lg font-bold text-gray-800">
                  {hotel.name}
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                  {hotel.address}, {hotel.city}
                </p>

                <p className="mt-3 text-sm text-gray-600">
                  {hotel.description}
                </p>

                <div className="mt-4 flex items-center justify-between">

                  <span className="rounded-md bg-green-600 px-2 py-1 text-sm font-semibold text-white">
                    ★ {hotel.rating}
                  </span>

                  <div className="text-right">
                    <p className="text-lg font-bold text-gray-800">
                      ₹{hotel.price}
                    </p>

                    <p className="text-xs text-gray-500">
                      per night
                    </p>
                  </div>

                </div>

              </div>
            </Link>
          ))}

        </div>
      )}
    </section>
  );
}
