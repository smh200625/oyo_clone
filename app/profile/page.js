"use client";
import Link from "next/link";
import { useEffect,useState } from "react";
import Header from "@/app/components/Header";
export default function Profile() {
  const [account,setAccount]=useState(null);
  const [status,setStatus]=useState("");
  async function refresh() {
    const r=await fetch("/api/profile");
    if(r.ok) setAccount(await r.json()); else setStatus("Sign in to view your profile.");
  }
  useEffect(()=>{fetch("/api/profile").then(r=>{if(!r.ok)throw new Error();return r.json()}).then(setAccount).catch(()=>setStatus("Unable to load profile."));},[]);
  async function update(data) {
    try {
      const r=await fetch("/api/profile",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});
      if(!r.ok) throw new Error();
      await refresh();setStatus("Profile updated.");
    } catch {setStatus("Unable to update profile.");}
  }
  return <><Header/><main className="mx-auto w-full max-w-3xl space-y-5 p-8"><h1 className="text-4xl">Your profile</h1><p role="status">{status}</p>{account && <>
    <form className="demo-form" onSubmit={e=>{e.preventDefault();update({name:new FormData(e.currentTarget).get("name")});}}><label>Name<input name="name" maxLength={100} required defaultValue={account.name}/></label><button>Save name</button></form>
    <p>{account.email}</p><h2 className="text-2xl">Saved stays</h2>{!account.wishlist?.length && <p>No saved stays yet.</p>}
    {account.wishlist?.map(h=><div key={h._id} className="flex justify-between"><Link href={"/hotel/"+h._id}>{h.name}</Link><button onClick={()=>update({action:"remove",hotel:h._id})}>Remove</button></div>)}</>}</main></>;
}
