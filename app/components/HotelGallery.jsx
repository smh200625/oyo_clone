"use client";
import Image from "next/image";
import {useState} from "react";
import {hotelPhoto} from "@/lib/hotel-photo";
export default function HotelGallery({hotel}){
 const [index,setIndex]=useState(0);
 const [failed,setFailed]=useState(false);
 const photos=hotel.images?.length?hotel.images:[null];
 return <div><Image unoptimized width={1200} height={650} className="h-72 w-full object-cover md:h-[450px]" src={hotelPhoto(failed?null:photos[index])} onError={()=>setFailed(true)} alt={hotel.name+" property photograph "+(index+1)}/>
 {photos.length>1 && <nav aria-label="Property images" className="flex gap-3 p-3">{photos.map((src,i)=><button key={src+i} aria-pressed={index===i} onClick={()=>{setIndex(i);setFailed(false);}}>Photo {i+1}</button>)}</nav>}</div>;
}
