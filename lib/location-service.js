import connectDB from "@/lib/mongodb";
import {createHash} from "node:crypto";
export async function locationDb(){return (await connectDB()).connection.db;}
export async function limitLocation(){
 const db=await locationDb(),bucket=Math.floor(Date.now()/60000);
 const limits=db.collection("location_limits");
 await limits.createIndex({expiresAt:1},{expireAfterSeconds:0});
 const value=await limits.findOneAndUpdate({_id:"requests/"+bucket},{$inc:{count:1},$setOnInsert:{expiresAt:new Date((bucket+2)*60000)}},{upsert:true,returnDocument:"after"});
 return value.count<=240;
}
export async function geocode(params){
 const db=await locationDb();
 const cache=db.collection("location_geocodes");
 await cache.createIndex({expiresAt:1},{expireAfterSeconds:0});
 const url=new URL(params.path,process.env.GEOCODER_BASE_URL||"https://nominatim.openstreetmap.org");
 url.search=new URLSearchParams({...params.query,format:"jsonv2",addressdetails:"1"});
 const key=createHash("sha256").update(String(url)).digest("hex");
 const previous=await cache.findOne({_id:key,expiresAt:{$gt:new Date()}});
 if(previous)return previous.value;
 const lock=db.collection("location_provider_limit");
 try{await lock.updateOne({_id:"nominatim",next:{$not:{$gt:new Date()}}},{$set:{next:new Date(Date.now()+1200)}},{upsert:true});}
 catch(error){if(error.code===11000)throw Object.assign(new Error("Geocoder busy. Retry in a moment."),{status:429});throw error;}
 const response=await fetch(url,{headers:{"User-Agent":"StayRoutePortfolio/1.0 (+https://github.com/smh200625/oyo_clone)","Accept-Language":"en"},signal:AbortSignal.timeout(6000),cache:"no-store"});
 if(!response.ok)throw new Error("Geocoding unavailable.");
 const data=await response.json();
 const value=(Array.isArray(data)?data:[data]).filter(r=>r.display_name).map(r=>({label:r.display_name,city:r.address?.city||r.address?.town||r.address?.village||"",locality:r.address?.suburb||r.address?.neighbourhood||"",coordinates:[Number(r.lon),Number(r.lat)]}));
 await cache.updateOne({_id:key},{$set:{value,expiresAt:new Date(Date.now()+86400000)}},{upsert:true});
 return value;
}
