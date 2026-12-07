"use client";
import {useState} from "react";
import GeoMap from "./GeoMap";
import {locationRequest} from "@/lib/location-client";
export default function PropertyMap({hotel}){
 const [open,setOpen]=useState(false),[places,setPlaces]=useState(null),[error,setError]=useState("");
 const coords=hotel.location?.coordinates;
 async function load(){setError("");try{setPlaces((await locationRequest({action:"places",hotel:hotel._id})).places);}catch(e){setError(e.message);}}
 return <section className="my-6 space-y-3 rounded-xl bg-white p-6"><h2 className="text-2xl">Location & nearby places</h2><p>{hotel.address}{hotel.address.includes(hotel.city)?"":", "+hotel.city}</p>
 {coords?<><button className="underline" onClick={()=>setOpen(!open)}>{open?"Hide":"Show"} property map</button>{open&&<GeoMap origin={coords}/>}
 <p><a target="_blank" rel="noopener noreferrer" className="text-teal-800 underline" href={"https://www.google.com/maps/dir/?api=1&destination="+coords[1]+","+coords[0]}>Get directions in Google Maps</a></p>
 <button onClick={load} className="underline">Find nearby attractions, transit, restaurants and services</button>
 {error&&<p role="alert">{error}</p>}{places&&<><p>Straight-line distances from the property. Open directions for a road route and travel time.</p>{places.length===0&&<p>No named places found nearby.</p>}{places.map(p=><p key={p.name+p.coordinates}>{p.name} · {p.kind} · {p.km.toFixed(2)} km</p>)}<a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a></>}</>:<p>The property’s map pin has yet to be confirmed.</p>}</section>;
}
