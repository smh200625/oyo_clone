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
  const event = JSON.parse(body);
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
