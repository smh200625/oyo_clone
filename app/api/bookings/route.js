import mongoose from "mongoose";
import connectDB from "@/lib/mongodb";
import Booking from "@/lib/models/Booking";
import "@/lib/models/Hotel";
import { paymentMode, readBooking } from "@/lib/booking";
import { sessionUserId } from "@/lib/session";
import { hotelToday, parseStayDate } from "@/lib/stay";

function failure(message, status) {
  return Response.json({ success: false, message }, { status });
}

export async function POST(request) {
  try {
    const user = await sessionUserId();
    if (!user) return failure("Please sign in first.", 401);
    if (paymentMode() !== "property") return failure("Pay at property is unavailable.", 409);

    const { fields, error, status } = await readBooking(request, user);
    if (error) return failure(error, status);

    await Booking.init();
    const match = { ...fields, status: "confirmed", paymentMethod: "property" };
    const now = new Date();
    const booking = await Booking.findOneAndUpdate(match, { $setOnInsert: { ...match, createdAt: now, updatedAt: now } }, {
      upsert: true,
      returnDocument: "after",
      timestamps: false,
      setDefaultsOnInsert: true,
    }).catch(async (error) => {
      if (error.code !== 11000) throw error;
      const existing = await Booking.findOne(match);
      if (!existing) throw error;
      return existing;
    });

    return Response.json({ success: true, booking }, { status: 201 });
  } catch (error) {
    console.error("Create booking:", error);
    return failure("Unable to create booking.", 500);
  }
}

export async function GET() {
  try {
    const user = await sessionUserId();
    if (!user) return failure("Please sign in first.", 401);

    await connectDB();
    const bookings = await Booking.find({ user }).populate("hotel").sort({ _id: -1 });
    return Response.json({ success: true, count: bookings.length, bookings });
  } catch (error) {
    console.error("List bookings:", error);
    return failure("Unable to load bookings.", 500);
  }
}

export async function PATCH(request) {
  try {
    const user = await sessionUserId();
    if (!user) return failure("Please sign in first.", 401);

    const { bookingId } = (await request.json().catch(() => null)) ?? {};
    if (!mongoose.isObjectIdOrHexString(bookingId)) return failure("Invalid booking ID.", 400);

    await connectDB();
    const match = { _id: bookingId, user };
    const booking = await Booking.findOneAndUpdate({
      ...match,
      status: "confirmed",
      checkIn: { $gte: parseStayDate(hotelToday()) },
    }, { status: "cancelled" }, { returnDocument: "after" });

    if (booking) return Response.json({ success: true, booking });
    const current = await Booking.findOne(match);
    if (!current) return failure("Booking not found.", 404);
    if (current.status === "cancelled") return Response.json({ success: true, booking: current });
    return failure("Only confirmed bookings can be cancelled through the check-in date.", 409);
  } catch (error) {
    console.error("Cancel booking:", error);
    return failure("Unable to cancel booking.", 500);
  }
}
