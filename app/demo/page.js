"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { demoHotels } from "@/lib/catalog.mjs";
import { reservationQuote, roomTypes } from "@/lib/demo.mjs";

const money = paise => new Intl.NumberFormat("en-IN",{ style:"currency",currency:"INR" }).format(paise/100);
export default function Demo() {
  const [session,setSession] = useState(null);
  const [stay,setStay] = useState({hotel:0, room:0, rooms:1, guests:1, checkIn:"", checkOut:""});
  const [busy,setBusy] = useState(false);
  const [message,setMessage] = useState("");
  const reference = useRef(null);
  useEffect(()=>{ fetch("/api/demo").then(r=>r.json()).then(setSession).catch(()=>setMessage("Unable to load session.")); },[]);
  async function act(input) {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/demo",{method:"POST", headers:{"Content-Type":"application/json"},body:JSON.stringify(input)});
      const result = await response.json();
      if (!response.ok) throw new Error(result.message);
      setSession(result);
      if (input.action==="reserve") { reference.current=null; setMessage("Reservation confirmed. Your confirmation is available below."); }
    } catch(error) {setMessage(error.message || "Please retry.");} finally {setBusy(false);}
  }
  function field(key,value) {reference.current=null; setStay({...stay,[key]:value});}
  const catalog=session?.catalog || demoHotels;
  let quote;
  try { quote=reservationQuote(stay,catalog); } catch { quote=null; }
  const bookings=session?.bookings || [];
  return <main className="mx-auto w-full max-w-5xl space-y-6 px-5 py-10">
    <Link href="/" className="text-teal-800 underline">StayRoute home</Link>
    <h1 className="text-5xl">Recruiter demo</h1>
    <p>Explore fictional stays with a private four-hour session. All payments and refunds here are simulated.</p>
    <p role="status">{message}</p>
    {!session?.role ? <div className="flex flex-wrap gap-4">{["customer","analyst"].map(role=><button className="demo-action" disabled={busy} key={role} onClick={()=>act({action:"start",role})}>Start {role==="customer"?"customer":"restricted admin"} demo</button>)}</div> : <>
      {session.role==="analyst" && <section className="rounded-xl bg-teal-950 p-6 text-white"><h2 className="text-2xl">Session analytics</h2><p>{bookings.length} bookings · {bookings.filter(b=>b.status==="confirmed").length} confirmed · {money(bookings.reduce((sum,b)=>sum+b.refundPaise,0))} simulated refunds</p></section>}
      <form className="demo-form" onSubmit={e=>{e.preventDefault();reference.current ||= crypto.randomUUID();act({action:"reserve",...stay,reference:reference.current});}}>
        <label>Property<select value={stay.hotel} onChange={e=>field("hotel",Number(e.target.value))}>{catalog.map((h,i)=><option key={h.name} value={i}>{h.name}</option>)}</select></label>
        <label>Room type<select value={stay.room} onChange={e=>field("room",Number(e.target.value))}>{roomTypes.map((r,i)=><option key={r.name} value={i}>{r.name} · sleeps {r.capacity}</option>)}</select></label>
        {["checkIn","checkOut","rooms","guests"].map((key,i)=><label key={key}>{["Check-in","Check-out","Rooms","Guests"][i]}<input type={i<2?"date":"number"} required min={i<2?undefined:1} value={stay[key]} onChange={e=>field(key,i<2?e.target.value:Number(e.target.value))}/></label>)}
        <button className="demo-action" disabled={busy}>Simulate booking{quote && " · "+money(quote.amountPaise)}</button>
        <button type="button" disabled={busy} onClick={()=>act({action:session.wishlist.includes(stay.hotel)?"remove":"save",hotel:stay.hotel})}>{session.wishlist.includes(stay.hotel)?"Remove saved stay":"Save stay"}</button>
      </form>
      <h2 className="text-2xl">Saved properties</h2><p>{session.wishlist.map(i=>catalog[i].name).join(", ") || "No saved properties yet."}</p>
      <h2 className="text-2xl">Your reservations</h2>
      {bookings.length===0 && <p>No reservations yet.</p>}
      {bookings.slice().reverse().map(b=><article className="space-y-2 rounded-xl border p-5" key={b.reference}><h3 className="text-xl">{b.property}</h3><p>{b.checkIn} – {b.checkOut} · {b.rooms} {b.category} · {b.status}</p><p>{money(b.amountPaise)} simulated payment · {money(b.refundPaise)} refunded</p><p>Reference {b.reference}</p><a download={"StayRoute-"+b.reference+".txt"} href={"data:text/plain;charset=utf-8,"+encodeURIComponent(["StayRoute demo confirmation",b.property,b.reference,b.checkIn+" – "+b.checkOut,b.status,money(b.amountPaise)+" simulated payment"].join("\n"))}>Download confirmation</a>
        {b.status==="confirmed" && <details><summary>Cancel reservation</summary><p>A full simulated refund applies through check-in.</p><button disabled={busy} onClick={()=>act({action:"cancel",reference:b.reference})}>Confirm cancellation</button></details>}</article>)}
    </>}
  </main>;
}
