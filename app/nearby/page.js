"use client";
import {useEffect,useRef,useState} from "react";
import Link from "next/link";
import Header from "@/app/components/Header";
import GeoMap from "@/app/components/GeoMap";
import {citiesGeo,radii} from "@/lib/geo.mjs";
import {locationRequest} from "@/lib/location-client";
import {stayParams} from "@/lib/stay";
import {amenities} from "@/lib/catalog.mjs";

export default function Nearby(){
 const [origin,setOrigin]=useState(null),[label,setLabel]=useState(""),[radius,setRadius]=useState(10),[bounds,setBounds]=useState(null);
 const [filters,setFilters]=useState(""),[page,setPage]=useState(1),[view,setView]=useState("List"),[selected,setSelected]=useState(null);
 const [data,setData]=useState(null),[status,setStatus]=useState(""),[gps,setGps]=useState(""),[city,setCity]=useState("");
 const generation=useRef(0),mounted=useRef(true);
 function choose(coords,name,box=null){generation.current++;setOrigin(coords);setLabel(name);setBounds(box);setPage(1);setSelected(null);setGps("");}
 function locate(){
   if(!navigator.geolocation){setGps("GPS unavailable. Select a city below.");return;}
   const token=++generation.current;setGps("Waiting for location permission…");
   navigator.geolocation.getCurrentPosition(async position=>{
     if(!mounted.current||token!==generation.current)return;
     const coords=[position.coords.longitude,position.coords.latitude];choose(coords,"Current location");setCity("");
     const ticket=generation.current;
     try{const result=await locationRequest({action:"reverse",origin:coords});if(mounted.current&&ticket===generation.current)setLabel([result.results[0]?.locality,result.results[0]?.city].filter(Boolean).join(", ")||"Current location");}
     catch{if(mounted.current&&ticket===generation.current)setGps("City lookup unavailable. Distance search still uses your location.");}
   },err=>{if(mounted.current&&token===generation.current)setGps(({1:"Location permission denied.",2:"GPS signal unavailable.",3:"Location request timed out."}[err.code]||"Location unavailable.")+" Select a city below.");},{timeout:12000,maximumAge:0});
 }
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;};},[]);
 useEffect(()=>{
   if(!origin)return;
   const controller=new AbortController(),params=new URLSearchParams(filters);params.set("page",page);
   const query=stayParams(Object.fromEntries(params)).toString();
   locationRequest({action:"search",origin,radius,bounds,filters:String(params)},controller.signal).then(result=>{
     if(controller.signal.aborted)return;
     setData({...result,hotels:result.hotels.map(h=>({...h,stayQuery:query}))});setStatus("");
   }).catch(error=>{if(!controller.signal.aborted){setData(null);setStatus(error.message);}});
   return ()=>controller.abort();
 },[origin,radius,bounds,filters,page]);
 return <><Header/><main className="mx-auto w-full max-w-6xl space-y-5 px-5 py-10"><h1 className="text-5xl">Hotels near me</h1>
 <p>Choose a city or share your location once. City lookup sends approximate coordinates to OpenStreetMap’s Nominatim service. Opening the map loads OpenStreetMap tiles for the area.</p>
 <button className="demo-action" onClick={locate}>Use My Current Location</button><p role="status">{gps}</p>
 <div className="demo-form"><label>Manual location<select value={city} onChange={e=>{setCity(e.target.value);choose(citiesGeo[e.target.value],e.target.value);}}><option disabled value="">Select city</option>{Object.keys(citiesGeo).map(c=><option key={c}>{c}</option>)}</select></label>
 <label>Search radius<select value={radius} onChange={e=>{setRadius(Number(e.target.value));setPage(1);}}>{radii.map(r=><option key={r} value={r}>{r} km</option>)}</select></label></div>
 <form className="demo-form" onSubmit={e=>{e.preventDefault();setFilters(String(new URLSearchParams(new FormData(e.currentTarget))));setPage(1);}}>
 {[["min","Minimum ₹","number"],["max","Maximum ₹","number"],["rating","Minimum rating","number"],["checkIn","Check-in","date"],["checkOut","Check-out","date"],["rooms","Rooms","number"]].map(([key,title,type])=><label key={key}>{title}<input name={key} type={type} min={key==="rooms"?1:0} max={key==="rating"?5:undefined}/></label>)}
 <label>Amenity<select name="amenity"><option value="">Any amenity</option>{amenities.map(a=><option key={a}>{a}</option>)}</select></label><button>Apply filters</button></form>
 {origin&&<><h2 className="text-2xl">Near {label}</h2><p>Distances are straight-line estimates from the selected point.</p>
 <div className="flex gap-4">{["List","Map"].map(v=><button key={v} aria-pressed={view===v} onClick={()=>setView(v)}>{v} view</button>)}</div>
 {view==="Map"&&<GeoMap origin={origin} hotels={data?.hotels} selected={selected} onSelect={setSelected} onArea={(center,box)=>{setCity("");choose(center,"map center",box);}}/>}
 <p role="status">{status||(data?data.count+" matching properties":"Searching…")}</p>
 {data?.hotels.map(h=><article key={h._id} className={"rounded-lg border p-4 "+(selected===h._id?"border-teal-700":"")}><Link href={"/hotel/"+h._id+"?"+h.stayQuery} className="font-bold">{h.name}</Link><p>{(h.distanceMeters/1000).toFixed(2)} km · ₹{h.price} per night</p>{view==="Map"&&<button className="underline" onClick={()=>setSelected(h._id)}>Show marker</button>}</article>)}
 <nav className="flex gap-4">{page>1&&<button onClick={()=>setPage(page-1)}>Previous</button>}{page<data?.pages&&<button onClick={()=>setPage(page+1)}>Next</button>}</nav></>}
 <p className="text-sm">Location data © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>.</p></main></>;
}
