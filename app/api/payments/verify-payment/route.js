
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import crypto from "crypto";

import connectDB from "@/lib/mongodb";
import Booking from "@/lib/models/Booking";

export async function POST(request) {
  try {
    // Verify login session
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;

    if (!token) {
      return NextResponse.json(
        { success: false, message: "Please login first." },
        { status: 401 }
      );
    }

    const secret = process.env.JWT_SECRET;

    if (!secret) {
      throw new Error("JWT_SECRET is not configured.");
    }

    const decoded = jwt.verify(token, secret);

    // Get Razorpay credentials
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keySecret) {
      throw new Error("Razorpay secret is missing.");
    }

    // Get payment details
    const {
      bookingId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = await request.json();

    if (
      !bookingId ||
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Payment details are incomplete.",
        },
        { status: 400 }
      );
    }

    await connectDB();

    // Find booking belonging to logged-in user
    const booking = await Booking.findOne({
      _id: bookingId,
      user: decoded.userId,
      razorpayOrderId: razorpay_order_id,
    });

    if (!booking) {
      return NextResponse.json(
        { success: false, message: "Booking not found." },
        { status: 404 }
      );
    }

    // Prevent duplicate payment verification
    if (booking.paymentStatus === "paid") {
      return NextResponse.json({
        success: true,
        message: "Payment already verified.",
      });
    }

    if (booking.status !== "pending") {
      return NextResponse.json(
        { success: false, message: "Booking is not pending." },
        { status: 400 }
      );
    }

    // Verify Razorpay signature
    const generatedSignature = crypto
      .createHmac("sha256", keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const receivedSignature = Buffer.from(
      razorpay_signature,
      "hex"
    );

    const expectedSignature = Buffer.from(
      generatedSignature,
      "hex"
    );

    const signatureValid =
      receivedSignature.length === expectedSignature.length &&
      crypto.timingSafeEqual(receivedSignature, expectedSignature);

    if (!signatureValid) {
      return NextResponse.json(
        {
          success: false,
          message: "Payment verification failed.",
        },
        { status: 400 }
      );
    }

    // Update booking after successful verification
    booking.paymentStatus = "paid";
    booking.status = "confirmed";
    booking.razorpayPaymentId = razorpay_payment_id;

    await booking.save();

    return NextResponse.json({
      success: true,
      message: "Payment verified successfully!",
      booking,
    });

  } catch (error) {
    console.error("Payment verification error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to verify payment.",
      },
      { status: 500 }
    );
  }
}
