import Booking from "@/lib/models/Booking";
import { requestTestRefund } from "@/lib/refund";
import { hotelToday,parseStayDate } from "@/lib/stay";

export async function cancelBooking(match,actor) {
 const result=await Booking.findOneAndUpdate({...match,status:"confirmed",checkIn:{$gte:parseStayDate(hotelToday())}},
   {$set:{status:"cancelled",cancelledAt:new Date(),cancelledBy:actor},$unset:{slots:1}},{returnDocument:"after"});
 const booking=result||await Booking.findOne(match);
 if(!booking)return Response.json({message:"Booking not found."},{status:404});
 if(booking.status!=="cancelled")return Response.json({message:"Only confirmed reservations through check-in can be cancelled."},{status:409});
 return Response.json({success:true,booking:await requestTestRefund(booking)});
}
