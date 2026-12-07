import mongoose from "mongoose";
import Hotel from "@/lib/models/Hotel";
import {adminAccess} from "@/lib/admin";
import {point,geoFilter,distanceKm} from "@/lib/geo.mjs";
import {catalogQuery} from "@/lib/search.mjs";
import {searchHotels} from "@/lib/search-hotels";
import {geocode,limitLocation,locationDb} from "@/lib/location-service";
const reply=(data,status=200)=>Response.json(data,{status,headers:{"Cache-Control":"private, no-store"}});
export async function POST(request){
 const input=await request.json().catch(()=>null);
 if(!input)return reply({message:"Invalid request."},400);
 try{
   if(!await limitLocation())return reply({message:"Location search is busy. Try again shortly."},429);
   if(input.action==="address"){
     const {status}=await adminAccess();if(status!==200)return reply({message:"Administrator access required."},status);
     if(typeof input.address!=="string"||input.address.trim().length<3||input.address.length>200)return reply({message:"Enter a property address."},400);
     return reply({results:await geocode({path:"search",query:{q:input.address.trim(),limit:"5"}})});
   }
   if(input.action==="places"){
     if(!mongoose.isObjectIdOrHexString(input.hotel))return reply({message:"Invalid hotel."},400);
     const hotel=await Hotel.findOne({_id:input.hotel,isAvailable:true}).select("location");
     if(!hotel?.location)return reply({message:"Property location unavailable."},404);
     const [lng,lat]=hotel.location.coordinates;
     const db=await locationDb(),cache=db.collection("property_places"),key=[hotel.id,lng,lat].join("/");
     const cached=await cache.findOne({_id:key,expiresAt:{$gt:new Date()}});
     if(cached)return reply({places:cached.places});
     const query='[out:json][timeout:8];(nwr(around:2500,'+lat+','+lng+')["tourism"="attraction"]["name"];nwr(around:12000,'+lat+','+lng+')["railway"="station"]["name"];nwr(around:50000,'+lat+','+lng+')["aeroway"="aerodrome"]["name"];nwr(around:1500,'+lat+','+lng+')["amenity"~"^(restaurant|pharmacy|hospital)$"]["name"];);out center;';
     const r=await fetch("https://overpass-api.de/api/interpreter",{method:"POST",body:new URLSearchParams({data:query}),signal:AbortSignal.timeout(10000),headers:{"User-Agent":"StayRoutePortfolio/1.0 (+https://github.com/smh200625/oyo_clone)"}});
     if(!r.ok)throw new Error();
     const data=await r.json();if(data.remark)throw new Error();
     const all=data.elements.map(e=>({name:e.tags.name,kind:e.tags.amenity||e.tags.tourism||e.tags.railway||e.tags.aeroway,coordinates:[e.lon??e.center?.lon,e.lat??e.center?.lat]})).filter(e=>e.coordinates.every(Number.isFinite)).map(e=>({...e,km:distanceKm([lng,lat],e.coordinates)})).sort((a,b)=>a.km-b.km);
     const places=Array.from(new Set(all.map(e=>e.kind))).flatMap(kind=>all.filter(e=>e.kind===kind).slice(0,3));
     await cache.updateOne({_id:key},{$set:{places,expiresAt:new Date(Date.now()+86400000)}},{upsert:true});return reply({places});
   }
   let geo;
   try{geo=geoFilter({...input,radius:input.radius??10});}catch{return reply({message:"Invalid coordinates, radius or map bounds."},400);}
   if(input.action==="reverse"){
     const [lon,lat]=geo.near.coordinates.map(v=>v.toFixed(2));
     return reply({results:await geocode({path:"reverse",query:{lon,lat,zoom:"14"}})});
   }
   if(input.action==="nearest"){
     const hotels=await Hotel.find({isAvailable:true,location:{$near:{$geometry:point(input.origin),$maxDistance:geo.maxDistance}}}).select("name city location").limit(1).lean();
     return reply({hotels});
   }
   if(input.action!=="search")return reply({message:"Unknown location operation."},400);
   let filters;
   try{filters=catalogQuery(new URLSearchParams(input.filters||""));}catch{return reply({message:"Invalid hotel filters."},400);}
   return reply(await searchHotels({...filters,geo}));
 }catch(error){return reply({message:error.status===429?"Geocoder busy. Try again shortly.":"Location service temporarily unavailable."},error.status===429?429:503);}
}
