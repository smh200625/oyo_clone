import { Suspense } from "react";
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
      </main>
      <Footer />
    </>
  );
}
