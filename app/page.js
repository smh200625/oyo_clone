import Link from "next/link";
import { cities } from "@/lib/catalog.mjs";
import { Suspense } from "react";
import Collections from "./components/Collections";
import Header from "./components/Header";
import SearchBanner from "./components/SearchBanner";
import HotelSection from "./components/HotelSection";
import Footer from "./components/Footer";

async function HotelSearch({ searchParams }) {
  const query = await searchParams;
  const search = {
    destination: typeof query.q === "string" ? query.q : "",
    checkIn: typeof query.checkIn === "string" ? query.checkIn : "",
    checkOut: typeof query.checkOut === "string" ? query.checkOut : "",
    guests: /^[1-6]$/.test(query.guests) ? String(query.guests) : "1",
  };
  return (
    <>
      <SearchBanner key={JSON.stringify(search)} {...search} />
      <section className="mx-auto max-w-6xl px-5 pt-8"><h2 className="stay-title text-3xl">Popular destinations</h2>
        <nav className="mt-4 flex flex-wrap gap-3">{cities.map(city=><Link key={city} className="rounded-full border bg-white px-4 py-2 text-teal-900" href={"/hotels?q="+encodeURIComponent(city)}>{city}</Link>)}</nav>
      </section>
      <HotelSection key={search.destination} destination={search.destination} stay={search} />
    </>
  );
}

export default function Home({ searchParams }) {
  return (
    <>
      <Header />
      <main className="flex-1 bg-stone-50">
        <Suspense fallback={<p className="p-8">Loading hotels…</p>}>
          <HotelSearch searchParams={searchParams} />
        </Suspense>
        <Collections />
      </main>
      <Footer />
    </>
  );
}
