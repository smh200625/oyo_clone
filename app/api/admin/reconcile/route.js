import Razorpay from "razorpay";
import {adminAccess} from "@/lib/admin";
import {confirmCapturedPayment} from "@/lib/payment";
import {requestTestRefund} from "@/lib/refund";
import Booking from "@/lib/models/Booking";

export async function POST(){
 const {status}=await adminAccess();
 if(status!==200)return Response.json({message:"Administrator access required."},{status});
 if(!process.env.RAZORPAY_KEY_ID?.startsWith("rzp_test_") || !process.env.RAZORPAY_KEY_SECRET)
   return Response.json({message:"Configure a Razorpay test account."},{status:409});
 const gateway=new Razorpay({key_id:process.env.RAZORPAY_KEY_ID,key_secret:process.env.RAZORPAY_KEY_SECRET});
 const bookings=await Booking.find({gatewayTest:true,$or:[{refundStatus:"pending"},
   {status:{$in:["pending","expired"]},paymentStatus:"pending",razorpayOrderId:{$type:"string"}}]}).sort({updatedAt:1}).limit(10);
 let checked=0, errors=0;
 for(const booking of bookings){
   try{
     if(booking.refundStatus==="pending")await requestTestRefund(booking);
     else {
       const payments=await gateway.orders.fetchPayments(booking.razorpayOrderId);
       const captured=payments.items?.find(p=>p.status==="captured");
       if(captured)await confirmCapturedPayment(booking,captured);
     }
     checked++;
     await Booking.updateOne({_id:booking._id},{$set:{updatedAt:new Date()}});
   }catch{errors++;}
 }
 return Response.json({checked,errors});
}
