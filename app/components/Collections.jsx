import Link from "next/link";
import Image from "next/image";
const collections=[
  ["Breakfast stays","Breakfast","1564501049412-61c2a3083791"],
  ["Road-trip stays","Parking","1571896349842-33c89424de2d"],
  ["Work-friendly stays","Wi-Fi","1566073771259-6a8506099945"],
];
export default function Collections(){return <section className="mx-auto max-w-6xl px-5 pb-12"><h2 className="stay-title mb-5 text-3xl">Find a stay by amenity</h2><div className="grid gap-4 sm:grid-cols-3">{collections.map(([label,amenity,photo])=><Link key={label} href={"/hotels?amenity="+encodeURIComponent(amenity)} className="overflow-hidden rounded-xl border bg-white"><Image src={"/stays/"+photo+".webp"} width={560} height={320} alt="" className="aspect-video w-full object-cover"/><h3 className="p-4 text-xl">{label}</h3></Link>)}</div><Link className="mt-5 inline-block text-teal-800 underline" href="/hotels?sort=rating">Browse top-rated stays</Link></section>;}
