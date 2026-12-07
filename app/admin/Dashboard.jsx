"use client";
import Link from "next/link";
import {useEffect,useState} from "react";
export default function Dashboard(){
 const [data,setData]=useState(null);
 const [message,setMessage]=useState("");
 async function load(){const r=await fetch("/api/admin");if(!r.ok)throw new Error();setData(await r.json());}
 useEffect(()=>{fetch("/api/admin").then(r=>{if(!r.ok)throw new Error();return r.json()}).then(setData).catch(()=>setMessage("Unable to load administration."));},[]);
 async function edit(e,id){
   e.preventDefault();const form=new FormData(e.currentTarget);
   try{const r=await fetch("/api/admin",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({id,price:Number(form.get("price")),isAvailable:form.has("active")})});
   if(!r.ok)throw new Error();await load();setMessage("Listing updated.");}catch{setMessage("Update failed.");}
 }
 return <main className="mx-auto w-full max-w-5xl space-y-5 p-8"><Link href="/">StayRoute home</Link><h1 className="text-4xl">Administration</h1><p role="status">{message}</p>{data && <>
 <p>{data.customers} accounts · {data.counts.reduce((n,g)=>n+g.count,0)} reservations · ₹{data.counts.reduce((n,g)=>n+g.paid,0)} recorded paid</p>
 <h2 className="text-2xl">Hotel management</h2>{data.hotels.map(h=><details key={h._id}><summary>{h.name} · {h.city}</summary><form className="demo-form" onSubmit={e=>edit(e,h._id)}><label>Nightly price<input type="number" name="price" min="1" required defaultValue={h.price}/></label><label>Accept bookings<input name="active" type="checkbox" defaultChecked={h.isAvailable}/></label><button>Confirm listing update</button></form></details>)}
 <h2 className="text-2xl">Recent reservations</h2>{data.recent.map(b=><p key={b._id}>{b.propertyName || b._id} · {b.status} · {b.paymentStatus} · ₹{b.totalPrice}</p>)}</>}</main>;
}
