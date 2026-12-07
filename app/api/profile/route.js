import mongoose from "mongoose";
import { sessionUserId } from "@/lib/session";
import connectDB from "@/lib/mongodb";
import User from "@/lib/models/User";
import Hotel from "@/lib/models/Hotel";

async function account() {
  const id=await sessionUserId();
  if(id) await connectDB();
  return id;
}
export async function GET() {
  const id=await account();
  if(!id) return Response.json({message:"Sign in first."},{status:401});
  const user=await User.findById(id).select("name email wishlist").populate("wishlist","name city").lean();
  return Response.json(user,{headers:{"Cache-Control":"private, no-store"}});
}
export async function PATCH(request) {
  const id=await account();
  if(!id) return Response.json({message:"Sign in first."},{status:401});
  const data=await request.json().catch(()=>null);
  let update;
  if(typeof data?.name==="string" && data.name.trim() && data.name.trim().length<=100) update={$set:{name:data.name.trim()}};
  else if(mongoose.isObjectIdOrHexString(data?.hotel) && ["save","remove"].includes(data.action)) {
    if(data.action==="save" && !await Hotel.exists({_id:data.hotel,isAvailable:true})) return Response.json({message:"Hotel unavailable."},{status:404});
    update=data.action==="save"?{$addToSet:{wishlist:data.hotel}}:{$pull:{wishlist:data.hotel}};
  } else return Response.json({message:"Invalid profile update."},{status:400});
  await User.updateOne({_id:id},update);
  return Response.json({success:true});
}
