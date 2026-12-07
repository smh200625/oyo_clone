"use client";
import {useState} from "react";
import GeoMap from "@/app/components/GeoMap";
import {locationRequest} from "@/lib/location-client";
export default function LocationPicker({coords,change}){
 const [open,setOpen]=useState(false),[results,setResults]=useState([]),[status,setStatus]=useState("");
 return <fieldset><legend>Property coordinates</legend><button type="button" onClick={()=>setOpen(!open)}>{open?"Close":"Open"} location editor</button>
 {open&&<><button type="button" className="block underline" onClick={async e=>{const address=new FormData(e.currentTarget.form).get("address");try{const r=await locationRequest({action:"address",address});setResults(r.results);setStatus(r.results.length?"Choose an address.":"No matches. Pick a point on the map.");}catch(err){setStatus(err.message);}}}>Search entered address</button><p role="status">{status}</p>
 {results.map(r=><button type="button" key={r.label} onClick={()=>change(r.coordinates)}>{r.label}</button>)}<GeoMap origin={coords} editable onPick={change}/>
 <p>Click the map or drag the property pin. © OpenStreetMap contributors.</p></>}{coords&&<p>{coords[1].toFixed(5)}, {coords[0].toFixed(5)}</p>}</fieldset>;
}
