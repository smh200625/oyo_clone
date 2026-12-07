"use client";
import {useEffect,useState} from "react";
export default function Reviews({hotel}){
 const [data,setData]=useState(null);
 useEffect(()=>{let active=true;fetch("/api/reviews?hotel="+hotel).then(r=>r.json()).then(result=>{if(active)setData(result)}).catch(()=>{if(active)setData({message:"Unable to load reviews."})});return()=>{active=false};},[hotel]);
 return <section className="my-5 rounded-xl bg-white p-6"><h2 className="text-xl font-bold">Verified guest reviews</h2>
 {!data?<p>Loading reviews…</p>:data.message?<p>{data.message}</p>:data.count?<><p>{data.rating.toFixed(1)} / 5 from {data.count} verified stays</p>{data.reviews.map(r=><p className="mt-3" key={r._id}>{r.rating}/5 · {r.text}</p>)}</>:<p>No verified reviews yet.</p>}</section>;
}
