
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

import connectDB from "@/lib/mongodb";
import User from "@/lib/models/User";
import Hotel from "@/lib/models/Hotel";
import Booking from "@/lib/models/Booking";

// CREATE A NEW BOOKING
export async function POST(request) {
  try {
    // Check login session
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

    await connectDB();

    // Find logged-in user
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

    // Validate hotel ID
    if (!mongoose.Types.ObjectId.isValid(hotelId)) {
      return NextResponse.json(
        { success: false, message: "Invalid hotel ID." },
        { status: 400 }
      );
    }

    // Validate guests
    const guestCount = Number(guests);

    if (!Number.isInteger(guestCount) || guestCount < 1) {
      return NextResponse.json(
        { success: false, message: "Guests must be at least 1." },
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
        {
          success: false,
          message: "Please select valid booking dates.",
        },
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

    // Calculate total price
    const nights = Math.ceil(
      (endDate - startDate) / (1000 * 60 * 60 * 24)
    );

    const totalPrice = nights * hotel.price;

    // Create booking
    const booking = await Booking.create({
      user: user._id,
      hotel: hotel._id,
      checkIn: startDate,
      checkOut: endDate,
      guests: guestCount,
      totalPrice,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Hotel booked successfully!",
        booking,
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("Booking API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to create booking.",
      },
      { status: 500 }
    );
  }
}

// GET ALL BOOKINGS OF LOGGED-IN USER
export async function GET() {
  try {
    // Check login session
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

    await connectDB();

    // Find bookings belonging to this user
    const bookings = await Booking.find({
      user: decoded.userId,
    })
      .populate("hotel")
      .sort({ createdAt: -1 });

    return NextResponse.json({
      success: true,
      count: bookings.length,
      bookings,
    });

  } catch (error) {
    console.error("Get bookings API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to fetch bookings.",
      },
      { status: 500 }
    );
  }
}

// CANCEL A BOOKING
export async function PATCH(request) {
  try {
    // Check login session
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

    await connectDB();

    // Get booking ID
    const { bookingId } = await request.json();

    if (!bookingId || !mongoose.Types.ObjectId.isValid(bookingId)) {
      return NextResponse.json(
        { success: false, message: "Invalid booking ID." },
        { status: 400 }
      );
    }

    // Find booking belonging to the logged-in user
    const booking = await Booking.findOne({
      _id: bookingId,
      user: decoded.userId,
    });

    if (!booking) {
      return NextResponse.json(
        { success: false, message: "Booking not found." },
        { status: 404 }
      );
    }

    if (booking.status === "cancelled") {
      return NextResponse.json(
        { success: false, message: "Booking is already cancelled." },
        { status: 400 }
      );
    }

    // Cancel booking
    booking.status = "cancelled";
    await booking.save();

    return NextResponse.json({
      success: true,
      message: "Booking cancelled successfully!",
      booking,
    });

  } catch (error) {
    console.error("Cancel booking API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to cancel booking.",
      },
      { status: 500 }
    );
  }
}

