import mongoose from "mongoose";
import Razorpay from "razorpay";
import connectDB from "@/lib/mongodb";
import Booking from "@/lib/models/Booking";
import { confirmCapturedPayment, validSignature } from "@/lib/payment";
import { sessionUserId } from "@/lib/session";

export async function POST(request) {
  try {
    const user = await sessionUserId();
    if (!user) return Response.json({ message: "Please sign in first." }, { status: 401 });
    const keyId = process.env.RAZORPAY_KEY_ID;
    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!keyId || !secret) return Response.json({ message: "Online checkout is unavailable." }, { status: 503 });

    const {
      bookingId,
      razorpay_order_id: orderId,
      razorpay_payment_id: paymentId,
      razorpay_signature: signature,
    } = (await request.json().catch(() => null)) ?? {};
    if (!mongoose.isObjectIdOrHexString(bookingId) || typeof orderId !== "string" ||
        typeof paymentId !== "string" || !validSignature(`${orderId}|${paymentId}`, signature, secret)) {
      return Response.json({ message: "Invalid payment details." }, { status: 400 });
    }

    await connectDB();
    const booking = await Booking.findOne({ _id: bookingId, user, razorpayOrderId: orderId });
    if (!booking) return Response.json({ message: "Booking not found." }, { status: 404 });
    if (booking.paymentStatus === "paid" && booking.razorpayPaymentId === paymentId) {
      return Response.json({ success: true });
    }

    const razorpay = new Razorpay({ key_id: keyId, key_secret: secret });
    const payment = await razorpay.payments.fetch(paymentId);
    if (await confirmCapturedPayment(booking, payment)) return Response.json({ success: true });

    return Response.json({ message: "Confirmation is pending. Check My Bookings before paying again." }, { status: 409 });
  } catch (error) {
    console.error("Verify payment:", error);
    return Response.json({ message: "Unable to verify payment. Check My Bookings before paying again." }, { status: 500 });
  }
}
