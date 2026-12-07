import connectDB from "@/lib/mongodb";
import Booking from "@/lib/models/Booking";
import { confirmCapturedPayment, validSignature } from "@/lib/payment";

export async function POST(request) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) return new Response(null, { status: 503 });

  const body = await request.text();
  if (!validSignature(body, request.headers.get("x-razorpay-signature"), secret)) {
    return new Response(null, { status: 401 });
  }
  let event;
  try { event = JSON.parse(body); } catch { return new Response(null,{status:400}); }
  if (["refund.processed","refund.failed"].includes(event.event)) {
    const refund=event.payload?.refund?.entity;
    if(typeof refund?.id!=="string" || typeof refund.payment_id!=="string" || !Number.isSafeInteger(refund.amount)) return new Response(null,{status:400});
    await connectDB();
    const processed=event.event==="refund.processed";
    await Booking.updateOne({gatewayTest:true,razorpayPaymentId:refund.payment_id,refundPaise:refund.amount,refundStatus:{$in:["pending","failed"]}},
      {$set:{refundId:refund.id,refundStatus:processed?"processed":"failed",...(processed?{paymentStatus:"refunded"}:{})}});
    return new Response(null,{status:204});
  }
  if(["payment.authorized","payment.failed"].includes(event.event)){
    const attempt=event.payload?.payment?.entity;
    if(typeof attempt?.order_id!=="string"||typeof attempt?.id!=="string")return new Response(null,{status:400});
    await connectDB();
    const failed=event.event==="payment.failed";
    await Booking.updateOne({razorpayOrderId:attempt.order_id,status:"pending",paymentStatus:"pending"},{$set:{
      paymentPhase:failed?"failed":"processing",...(failed?{lastPaymentFailure:new Date()}:{})}});
    return new Response(null,{status:204});
  }
  if (event.event !== "payment.captured") return new Response(null, { status: 204 });
  const payment = event.payload?.payment?.entity;
  if (typeof payment?.id !== "string" || typeof payment?.order_id !== "string") {
    return new Response(null, { status: 400 });
  }

  await connectDB();
  const booking = await Booking.findOne({ razorpayOrderId: payment.order_id });
  if (!booking) return new Response(null, { status: 204 });
  if (!await confirmCapturedPayment(booking, payment)) return new Response(null, { status: 409 });
  return new Response(null, { status: 204 });
}
