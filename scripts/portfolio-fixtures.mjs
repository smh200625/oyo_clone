import { createHash,randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import User from "../lib/models/User.js";
import Booking from "../lib/models/Booking.js";
import Review from "../lib/models/Review.js";

function fixtureId(name) {
 return new mongoose.Types.ObjectId(createHash("sha256").update("stayroute-portfolio-v1/"+name).digest("hex").slice(0,24));
}

export async function seedFixtures(Hotel) {
 if(!/^stayroute_(portfolio|test_[a-z\d_]+)$/.test(mongoose.connection.name))
   throw new Error("Optional portfolio fixtures require a dedicated stayroute_portfolio or stayroute_test_* database.");
 const id=fixtureId("customer");
 await User.updateOne({_id:id},{$setOnInsert:{name:"Fictional Portfolio Guest",email:"sample-guest@stayroute.invalid",password:await bcrypt.hash(randomBytes(32).toString("hex"),12),role:"customer"}},{upsert:true});
 for(const [index,name] of ["Pune Courtyard","Delhi Garden House","Jaipur Terrace Inn"].entries()){
   const hotel=await Hotel.findOne({name});
   const bookingId=fixtureId(name);
   const amountPaise=hotel.price*100;
   await Booking.updateOne({_id:bookingId},{$setOnInsert:{user:id,hotel:hotel._id,propertyName:name,
     rooms:1,guests:2,checkIn:new Date("2025-01-10"),checkOut:new Date("2025-01-11"),totalPrice:hotel.price,amountPaise,
     simulated:true,status:"confirmed",paymentStatus:"paid"}},{upsert:true});
   await Review.updateOne({booking:bookingId},{$setOnInsert:{booking:bookingId,hotel:hotel._id,user:id,rating:4+index%2,
     text:"Fictional portfolio review. The room was comfortable and check-in was straightforward."}},{upsert:true});
   await mongoose.connection.collection("portfolio_sample_payments").updateOne({_id:fixtureId("payment/"+name)},{$setOnInsert:{
     booking:bookingId,amountPaise,currency:"INR",provider:"simulation",simulated:true}},{upsert:true});
 }
}
