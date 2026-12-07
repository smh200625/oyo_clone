"use client";
import ListingForm from "./ListingForm";
import Link from "next/link";
import {useEffect,useState} from "react";
export default function Dashboard(){
 const [data,setData]=useState(null);
 const [message,setMessage]=useState("");
 async function load(){const r=await fetch("/api/admin");if(!r.ok)throw new Error();setData(await r.json());}
 useEffect(()=>{fetch("/api/admin").then(r=>{if(!r.ok)throw new Error();return r.json()}).then(setData).catch(()=>setMessage("Unable to load administration."));},[]);
 async function edit(fields){
   try{const r=await fetch("/api/admin",{method:fields.id?"PATCH":"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(fields)});
   if(!r.ok)throw new Error((await r.json()).message);await load();setMessage("Listing saved.");}catch(error){setMessage(error.message);}
 }
 return <main className="mx-auto w-full max-w-5xl space-y-5 p-8"><Link href="/">StayRoute home</Link><h1 className="text-4xl">Administration</h1><p role="status">{message}</p>{data && <>
 <p>{data.customers} accounts · {data.counts.reduce((n,g)=>n+g.count,0)} reservations · ₹{data.counts.reduce((n,g)=>n+g.paid,0)} recorded paid</p>
 <p>Occupied rooms today: {data.occupied} · Listed rooms: {data.rooms}</p>
 <details><summary>Last 30 days of booking activity</summary>{data.trends.map(d=><p key={d._id}>{d._id} · {d.bookings} bookings</p>)}</details>
 <details><summary>Refund totals</summary>{data.refunds.map(r=><p key={r._id}>{r._id} · ₹{r.paise/100}</p>)}</details>
 <details><summary>Add a hotel</summary><ListingForm update={edit}/></details>
 <form className="demo-form" onSubmit={async e=>{e.preventDefault();const query=new URLSearchParams(new FormData(e.currentTarget));try{const r=await fetch("/api/admin?"+query);if(!r.ok)throw new Error();setData(await r.json());}catch{setMessage("Search failed.");}}}>
 <label>Customer name<input name="q" maxLength={80}/></label><label>Booking status<select name="status"><option value="">All</option>{["pending","confirmed","expired","cancelled"].map(v=><option key={v}>{v}</option>)}</select></label><button>Search records</button></form>
 <details><summary>Customer accounts</summary>{data.accounts.map(a=><p key={a._id}>{a.name} · {a.email} · {a.role||"customer"} {a.role!=="admin" && <button className="underline" onClick={()=>edit({id:a._id,action:"account",disabled:!a.disabled})}>{a.disabled?"Enable account":"Suspend account"}</button>}</p>)}</details>
 <h2 className="text-2xl">Hotel management</h2>{data.hotels.map(h=><details key={h._id}><summary>{h.name} · {h.city}</summary><ListingForm hotel={h} update={edit}/></details>)}
 <button className="demo-action" onClick={async()=>{try{const r=await fetch("/api/admin/reconcile",{method:"POST"});const result=await r.json();setMessage(r.ok?"Checked "+result.checked+" orders, "+result.errors+" errors.":result.message);}catch{setMessage("Reconciliation unavailable.");}}}>Reconcile test payments</button>
 <h2 className="text-2xl">Recent reservations</h2>{data.recent.map(b=><p key={b._id}>{b.propertyName || b._id} · {b.status} · {b.paymentStatus} · ₹{b.totalPrice} · {b.user?.name} {b.status==="confirmed" && <button className="underline" onClick={()=>edit({id:b._id,action:"cancel"})}>Confirm cancellation</button>}</p>)}</>}</main>;
}
