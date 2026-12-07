import mongoose from "mongoose";
import { sessionUserId } from "@/lib/session";
import connectDB from "@/lib/mongodb";
import Booking from "@/lib/models/Booking";
import Review from "@/lib/models/Review";
import { hotelToday } from "@/lib/stay";

export async function GET(request) {
 const hotel=request.nextUrl.searchParams.get("hotel");
 if(!mongoose.isObjectIdOrHexString(hotel)) return Response.json({message:"Invalid hotel."},{status:400});
 await connectDB();
 const [reviews,stats]=await Promise.all([Review.find({hotel}).sort({_id:-1}).limit(20).select("rating text createdAt"),
 Review.aggregate([{$match:{hotel:new mongoose.Types.ObjectId(hotel)}},{$group:{_id:null,rating:{$avg:"$rating"},count:{$sum:1}}}])]);
 return Response.json({reviews,rating:stats[0]?.rating??null,count:stats[0]?.count??0});
}
export async function POST(request){
 const user=await sessionUserId();
 if(!user)return Response.json({message:"Sign in first."},{status:401});
 const input=await request.json().catch(()=>null);
 if(!mongoose.isObjectIdOrHexString(input?.booking)||!Number.isInteger(input.rating)||input.rating<1||input.rating>5||
 typeof input.text!=="string"||!input.text.trim()||input.text.trim().length>1200)return Response.json({message:"Invalid review."},{status:400});
 await connectDB();
 const booking=await Booking.findOne({_id:input.booking,user,status:"confirmed",checkOut:{$lte:new Date(hotelToday())}});
 if(!booking)return Response.json({message:"Completed stay required."},{status:403});
 await Review.init();
 try{await Review.create({booking:booking._id,hotel:booking.hotel,user,rating:input.rating,text:input.text.trim()});}
 catch(error){if(error.code===11000)return Response.json({message:"This stay already has a review."},{status:409});throw error;}
 return Response.json({success:true},{status:201});
}
