import {connection} from "next/server";
import Link from "next/link";
import Image from "next/image";
import Filters from "@/app/components/Filters";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import SearchBanner from "@/app/components/SearchBanner";
import { amenities } from "@/lib/catalog.mjs";
import { catalogQuery } from "@/lib/search.mjs";
import { searchHotels } from "@/lib/search-hotels";
import { hotelPhoto } from "@/lib/hotel-photo";
import { stayParams } from "@/lib/stay";
import { Suspense } from "react";

async function Results({ searchParams }) {
  await connection();
  const query = await searchParams;
  const params = new URLSearchParams();
  for (const [name, value] of Object.entries(query)) {
    for (const item of [].concat(value)) params.append(name, item);
  }
  let result;
  let error;
  try { result = await searchHotels(catalogQuery(params)); }
  catch { error = "Unable to load results. Check the filters and try again."; }
  function pageUrl(page) {
    const next = new URLSearchParams(params);
    next.set("page", page);
    return "/hotels?" + next;
  }
  return <>
    <SearchBanner destination={query.q} checkIn={query.checkIn} checkOut={query.checkOut} guests={query.guests} rooms={query.rooms} />
    <section className="mx-auto max-w-6xl px-5 py-10" id="hotels">
      <h2 className="stay-title text-3xl">{query.q ? "Results for " + query.q : "Explore hotels"}</h2>
      <Filters><form className="my-6 flex flex-wrap items-end gap-4 rounded-xl bg-stone-100 p-5">
        {["q","checkIn","checkOut","guests","rooms"].map(k => query[k] && <input key={k} type="hidden" name={k} value={query[k]} />)}
        {["min","max","rating"].map((k,i)=><label key={k}>{["Min ₹","Max ₹","Min rating"][i]}<input className="block w-24 rounded border bg-white p-2" type="number" min="0" max={k==="rating"?5:1000000} step="any" name={k} defaultValue={query[k]} /></label>)}
        <label>Amenity<select name="amenity" defaultValue={query.amenity} className="block rounded border bg-white p-2"><option value="">Any</option>{amenities.map(a=><option key={a}>{a}</option>)}</select></label>
        <label>Sort<select name="sort" defaultValue={query.sort} className="block rounded border bg-white p-2"><option value="">Relevance</option><option value="lowest">Lowest price</option><option value="highest">Highest price</option><option value="rating">Top rated</option></select></label>
        <button className="rounded bg-teal-800 px-5 py-2 text-white">Apply filters</button>
      </form></Filters>
      {error ? <p role="alert">{error}</p> : <>
        <p>{result.count} matching hotels</p>
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{result.hotels.map(hotel=><Link className="overflow-hidden rounded-xl border border-stone-200 bg-white" key={hotel.id || String(hotel._id)} href={'/hotel/'+hotel._id+'?'+stayParams(query)}>
          <Image width={640} height={400} unoptimized src={hotelPhoto(hotel.images?.[0])} alt={hotel.name} className="aspect-[3/2] w-full object-cover" />
          <div className="p-5"><h3 className="stay-title text-2xl">{hotel.name}</h3><p>{hotel.city}</p><p>₹{hotel.price} per night{hotel.rating > 0 && " · ★ "+hotel.rating}</p></div>
        </Link>)}</div>
        <nav className="mt-6 flex gap-5">{result.page>1 && <Link href={pageUrl(result.page-1)}>Previous page</Link>}{result.page<result.pages && <Link href={pageUrl(result.page+1)}>Next page</Link>}</nav>
      </>}
    </section>
  </>;
}
export default function Hotels(props) {
  return <><Header /><main><Suspense fallback={<p className="p-8">Loading results…</p>}><Results {...props} /></Suspense></main><Footer /></>;
}
