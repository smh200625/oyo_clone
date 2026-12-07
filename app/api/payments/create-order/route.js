
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import Razorpay from "razorpay";

import connectDB from "@/lib/mongodb";
import User from "@/lib/models/User";
import Hotel from "@/lib/models/Hotel";
import Booking from "@/lib/models/Booking";

export async function POST(request) {
  let booking = null;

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

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    // Check Razorpay credentials
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret) {
      throw new Error("Razorpay credentials are missing.");
    }

    await connectDB();

    // Find user
    const user = await User.findById(decoded.userId);

    if (!user) {
      return NextResponse.json(
        { success: false, message: "User not found." },
        { status: 404 }
      );
    }

    // Get booking details
    const { hotelId, checkIn, checkOut, guests } =
      await request.json();

    if (!hotelId || !checkIn || !checkOut || !guests) {
      return NextResponse.json(
        {
          success: false,
          message: "All booking fields are required.",
        },
        { status: 400 }
      );
    }

    if (!mongoose.Types.ObjectId.isValid(hotelId)) {
      return NextResponse.json(
        { success: false, message: "Invalid hotel ID." },
        { status: 400 }
      );
    }

    const guestCount = Number(guests);

    if (!Number.isInteger(guestCount) || guestCount < 1 || guestCount > 6) {
      return NextResponse.json(
        { success: false, message: "Please select between 1 and 6 guests." },
        { status: 400 }
      );
    }

    // Validate dates
    const startDate = new Date(checkIn);
    const endDate = new Date(checkOut);

    if (
      Number.isNaN(startDate.getTime()) ||
      Number.isNaN(endDate.getTime())
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid booking dates." },
        { status: 400 }
      );
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (startDate < today || endDate <= startDate) {
      return NextResponse.json(
        { success: false, message: "Please select valid booking dates." },
        { status: 400 }
      );
    }

    // Find hotel
    const hotel = await Hotel.findOne({
      _id: hotelId,
      isAvailable: true,
    });

    if (!hotel) {
      return NextResponse.json(
        { success: false, message: "Hotel not available." },
        { status: 404 }
      );
    }

    // Calculate amount
    const nights = Math.ceil(
      (endDate - startDate) / (1000 * 60 * 60 * 24)
    );

    const totalPrice = nights * hotel.price;
    const amountInPaise = Math.round(totalPrice * 100);

    // Create pending booking
    booking = await Booking.create({
      user: user._id,
      hotel: hotel._id,
      checkIn: startDate,
      checkOut: endDate,
      guests: guestCount,
      totalPrice,
      status: "pending",
      paymentStatus: "pending",
    });

    // Initialize Razorpay
    const razorpay = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });

    // Create Razorpay order
    const order = await razorpay.orders.create({
      amount: amountInPaise,
      currency: "INR",
      receipt: `booking_${booking._id}`,
      notes: {
        bookingId: booking._id.toString(),
        hotelName: hotel.name,
        userId: user._id.toString(),
      },
    });

    // Save Razorpay order ID
    booking.razorpayOrderId = order.id;
    await booking.save();

    return NextResponse.json(
      {
        success: true,
        message: "Payment order created successfully!",
        bookingId: booking._id,
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        keyId,
        hotelName: hotel.name,
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("Create payment order error:", error);

    // Remove pending booking if order creation failed
    if (booking?._id) {
      await Booking.findByIdAndDelete(booking._id).catch(
        (deleteError) => {
          console.error("Booking cleanup error:", deleteError);
        }
      );
    }

    return NextResponse.json(
      {
        success: false,
        message: "Unable to create payment order.",
      },
      { status: 500 }
    );
  }
}
