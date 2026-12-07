import Booking from "@/lib/models/Booking";

// Only orders created explicitly with the test gateway are eligible for automated refunds.
export async function requestTestRefund(booking) {
  if (!booking.gatewayTest || !booking.razorpayPaymentId || !process.env.RAZORPAY_KEY_ID?.startsWith("rzp_test_") ||
      !process.env.RAZORPAY_KEY_SECRET || booking.refundStatus === "processed") return booking;
  const amount = booking.amountPaise ?? Math.round(booking.totalPrice * 100);
  const match = { _id: booking._id, gatewayTest: true, status: { $in: ["expired","cancelled"] }, refundStatus: { $ne:"processed" } };
  if (!(await Booking.updateOne(match, { $set: { refundStatus:"pending", refundPaise:amount } })).matchedCount) return booking;
  try {
    const response = await fetch("https://api.razorpay.com/v1/payments/"+encodeURIComponent(booking.razorpayPaymentId)+"/refund",{
      method:"POST", signal:AbortSignal.timeout(8000), headers:{
        Authorization:"Basic "+Buffer.from(process.env.RAZORPAY_KEY_ID+":"+process.env.RAZORPAY_KEY_SECRET).toString("base64"),
        "Content-Type":"application/json","X-Refund-Idempotency":"stayroute-"+booking.id
      },body:JSON.stringify({amount,speed:"normal"})
    });
    if (!response.ok) return await Booking.findById(booking._id);
    const refund=await response.json();
    if(refund.payment_id===booking.razorpayPaymentId && refund.amount===amount && typeof refund.id==="string") {
      const processed=refund.status==="processed";
      await Booking.updateOne(match,{$set:{refundId:refund.id,refundStatus:processed?"processed":"pending",...(processed?{paymentStatus:"refunded"}:{})}});
    }
  } catch { /* The persisted pending state permits retry with the same idempotency key. */ }
  return Booking.findById(booking._id);
}
