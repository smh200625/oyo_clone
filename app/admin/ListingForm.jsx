"use client";
import {roomOptions} from "@/lib/rooms.mjs";
import {useState} from "react";
import LocationPicker from "./LocationPicker";
export default function ListingForm({hotel,update}){
 const h=hotel||{};
 const [coords,setCoords]=useState(h.location?.coordinates||null);
 return <form className="demo-form" onSubmit={e=>{
   e.preventDefault();const values=Object.fromEntries(new FormData(e.currentTarget));
   update({...values,...(coords?{location:{type:"Point",coordinates:coords}}:{}),id:h._id,price:Number(values.price),inventory:Number(values.inventory),isAvailable:values.active==="on",
   roomTypes:["Classic","Family"].map((name,index)=>({name,inventory:Number(values[name+"Inventory"]),capacity:Number(values[name+"Capacity"]),nightlyPaise:Math.round(Number(values[name+"Rate"]||Number(values.price)+(index?850:0))*100)})),
   facilities:values.facilities.split(",").map(v=>v.trim()).filter(Boolean),images:values.images.split("\n").map(v=>v.trim()).filter(Boolean)});
 }}>
 {["name","city","address","description"].map(key=><label key={key}>{key}<input name={key} required defaultValue={h[key]||""}/></label>)}
 <label>Nightly price<input type="number" min="1" required name="price" defaultValue={h.price}/></label>
 <label>Rooms per category<input type="number" min={h.inventory||1} max="100" required name="inventory" defaultValue={h.inventory||4}/></label>
 {roomOptions(h).map(room=><fieldset className="grid gap-2" key={room.name}><legend>{room.name} rooms</legend><label>Capacity<input name={room.name+"Capacity"} type="number" min="1" max="12" defaultValue={room.capacity} required/></label><label>Units<input name={room.name+"Inventory"} type="number" min={h._id?room.inventory:1} max="100" defaultValue={room.inventory} required/></label><label>Nightly INR<input name={room.name+"Rate"} type="number" step=".01" min="1" defaultValue={h._id?room.nightlyPaise/100:undefined} /></label></fieldset>)}
 <label>Amenities, comma separated<input name="facilities" defaultValue={h.facilities?.join(", ")}/></label>
 <label>Image paths, one per line<textarea name="images" defaultValue={h.images?.join("\n")}/></label>
 <LocationPicker coords={coords} change={setCoords}/>
 <label>Accept bookings<input type="checkbox" name="active" defaultChecked={h.isAvailable}/></label>
 <button>Confirm {hotel?"update":"new listing"}</button></form>;
}
