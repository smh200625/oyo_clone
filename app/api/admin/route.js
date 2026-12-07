import mongoose from "mongoose";
import { adminAccess } from "@/lib/admin";
import User from "@/lib/models/User";
import Hotel from "@/lib/models/Hotel";
import Booking from "@/lib/models/Booking";

export async function GET() {
  const {status}=await adminAccess();
  if(status!==200) return Response.json({message:"Administrator access required."},{status});
  const [customers,hotels,counts,recent]=await Promise.all([User.countDocuments(),Hotel.find().sort({name:1}).limit(100).select("name inventory price city isAvailable"),
    Booking.aggregate([{$group:{_id:"$status",count:{$sum:1},paid:{$sum:{$cond:[{$eq:["$paymentStatus","paid"]},"$totalPrice",0]}}}}]),
    Booking.find().sort({_id:-1}).limit(30).select("propertyName status totalPrice paymentStatus createdAt").lean()]);
  return Response.json({customers,hotels,counts,recent},{headers:{"Cache-Control":"private, no-store"}});
}
export async function PATCH(request) {
  const {id,status}=await adminAccess();
  if(status!==200) return Response.json({message:"Administrator access required."},{status});
  const data=await request.json().catch(()=>null);
  if(!mongoose.isObjectIdOrHexString(data?.id) || !Number.isInteger(data.price) || data.price<=0 || data.price>1000000 || typeof data.isAvailable!=="boolean")
    return Response.json({message:"Invalid listing update."},{status:400});
  const updated=await Hotel.updateOne({_id:data.id},{$set:{price:data.price,isAvailable:data.isAvailable},
    $push:{audit:{$each:[{actor:id,at:new Date(),price:data.price,isAvailable:data.isAvailable}],$slice:-100}}});
  return Response.json({success:!!updated.matchedCount},{status:updated.matchedCount?200:404});
}
