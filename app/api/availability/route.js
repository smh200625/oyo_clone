import {roomOptions} from "@/lib/rooms.mjs";
import mongoose from "mongoose";
import connectDB from "@/lib/mongodb";
import Hotel from "@/lib/models/Hotel";
import Booking from "@/lib/models/Booking";
import {stayNights,hotelToday} from "@/lib/stay";

export async function GET(request){
 const params=request.nextUrl.searchParams;
 const hotel=params.get("hotel"),start=params.get("checkIn"),end=params.get("checkOut"),nights=stayNights(start,end);
 if(!mongoose.isObjectIdOrHexString(hotel)||!nights||nights>30||start<hotelToday())return Response.json({message:"Invalid stay."},{status:400});
 await connectDB();
 const listing=await Hotel.findOne({_id:hotel,isAvailable:true});
 if(!listing)return Response.json({message:"Hotel unavailable."},{status:404});
 const overlapping=await Booking.find({hotel,checkIn:{$lt:new Date(end)},checkOut:{$gt:new Date(start)},$or:[
   {status:"confirmed"},{status:"pending",holdUntil:{$gt:new Date()}},{status:"pending",holdUntil:{$exists:false}}]}).select("checkIn checkOut roomCategory rooms").lean();
 const categories=roomOptions(listing).map(({name,capacity,inventory,nightlyPaise})=>{
   let available=inventory;
   for(let day=Date.parse(start);day<Date.parse(end);day+=86400000){
     const used=overlapping.filter(b=>(b.roomCategory||"Classic")===name && +b.checkIn<=day && day<+b.checkOut).reduce((n,b)=>n+(b.rooms||1),0);
     available=Math.min(available,inventory-used);
   }
   return {name,available:Math.max(0,available),capacity,nightlyPaise};
 });
 return Response.json({categories},{headers:{"Cache-Control":"no-store"}});
}
