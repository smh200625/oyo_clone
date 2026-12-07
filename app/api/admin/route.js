import { listingFields } from "@/lib/listing.mjs";
import { cancelBooking } from "@/lib/cancel";
import {roomOptions} from "@/lib/rooms.mjs";
import mongoose from "mongoose";
import { adminAccess } from "@/lib/admin";
import User from "@/lib/models/User";
import Hotel from "@/lib/models/Hotel";
import Booking from "@/lib/models/Booking";

export async function GET(request) {
  const {status}=await adminAccess();
  if(status!==200) return Response.json({message:"Administrator access required."},{status});
  const q=request.nextUrl.searchParams.get("q")?.trim().slice(0,80);
  const escaped=q?.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
  const customerFilter=escaped?{name:{$regex:escaped,$options:"i"}}:{};
  const state=request.nextUrl.searchParams.get("status");
  const bookingFilter=["confirmed","pending","expired","cancelled"].includes(state)?{status:state}:{};
  const today=new Date(new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata"}).format(new Date()));
  const [customers,hotels,counts,recent,accounts,rooms,occupied,trends,refunds]=await Promise.all([User.countDocuments(),Hotel.find().sort({name:1}).limit(100).select("name inventory price city isAvailable address description facilities images roomTypes location"),
    Booking.aggregate([{$group:{_id:"$status",count:{$sum:1},paid:{$sum:{$cond:[{$and:[{$eq:["$paymentStatus","paid"]},{$ne:["$simulated",true]},{$eq:["$paymentMethod","razorpay"]}]},"$totalPrice",0]}}}}]),
    Booking.find(bookingFilter).sort({_id:-1}).limit(30).select("propertyName status totalPrice paymentStatus refundStatus createdAt user").populate("user","name email").lean(),
    User.find(customerFilter).select("name email role disabled").sort({_id:-1}).limit(30).lean(),
    Hotel.aggregate([{$match:{isAvailable:true}},{$group:{_id:null,rooms:{$sum:{$multiply:[2,{$ifNull:["$inventory",4]}]}}}}]),
    Booking.aggregate([{$match:{status:"confirmed",checkIn:{$lte:today},checkOut:{$gt:today}}},{$group:{_id:null,rooms:{$sum:{$ifNull:["$rooms",1]}}}}]),
    Booking.aggregate([{$match:{createdAt:{$gte:new Date(Date.now()-30*86400000)}}},{$group:{_id:{$dateToString:{format:"%Y-%m-%d",date:"$createdAt"}},bookings:{$sum:1}}},{$sort:{_id:1}}]),
    Booking.aggregate([{$match:{refundStatus:{$in:["processed","pending","failed"]}}},{$group:{_id:"$refundStatus",paise:{$sum:"$refundPaise"}}}])]);
  return Response.json({customers,hotels,counts,recent,accounts,rooms:rooms[0]?.rooms||0,occupied:occupied[0]?.rooms||0,trends,refunds},{headers:{"Cache-Control":"private, no-store"}});
}
export async function PATCH(request) {
  const {id,status}=await adminAccess();
  if(status!==200) return Response.json({message:"Administrator access required."},{status});
  const data=await request.json().catch(()=>null);
  if(data?.action==="cancel" && mongoose.isObjectIdOrHexString(data.id))return cancelBooking({_id:data.id},id);
  if(data?.action==="account" && mongoose.isObjectIdOrHexString(data.id) && typeof data.disabled==="boolean"){
    const changed=await User.updateOne({_id:data.id,role:{$ne:"admin"}},{$set:{disabled:data.disabled,accountChange:{actor:id,at:new Date(),disabled:data.disabled}}});
    return Response.json({success:!!changed.matchedCount},{status:changed.matchedCount?200:404});
  }
  if(!mongoose.isObjectIdOrHexString(data?.id) || !Number.isInteger(data.price) || data.price<=0 || data.price>1000000 || typeof data.isAvailable!=="boolean")
    return Response.json({message:"Invalid listing update."},{status:400});
  let fields={price:data.price,isAvailable:data.isAvailable};
  if(data.name) {
    try{fields=listingFields(data);}catch(error){return Response.json({message:error.message},{status:400});}
    const previous=await Hotel.findById(data.id).select("inventory roomTypes price");
    if(!previous)return Response.json({message:"Hotel unavailable."},{status:404});
    if(fields.inventory<previous.inventory || fields.roomTypes?.some(room=>room.inventory<roomOptions(previous).find(r=>r.name===room.name).inventory))return Response.json({message:"Decrease inventory after reconciling existing reservations offline."},{status:409});
  }
  const updated=await Hotel.updateOne({_id:data.id},{$set:fields,
    $push:{audit:{$each:[{actor:id,at:new Date(),price:data.price,isAvailable:data.isAvailable}],$slice:-100}}});
  return Response.json({success:!!updated.matchedCount},{status:updated.matchedCount?200:404});
}

export async function POST(request) {
  const {id,status}=await adminAccess();
  if(status!==200)return Response.json({message:"Administrator access required."},{status});
  let fields;
  try{fields=listingFields(await request.json());}catch(error){return Response.json({message:error.message},{status:400});}
  const hotel=await Hotel.create({...fields,audit:[{actor:id,at:new Date(),price:fields.price,isAvailable:fields.isAvailable}]});
  return Response.json({id:hotel.id},{status:201});
}
