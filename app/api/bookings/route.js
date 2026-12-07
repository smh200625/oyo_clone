import { allocate, InventoryConflict } from "@/lib/inventory";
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

    const { fields, hotel, error, status } = await readBooking(request, user);
    if (error) return failure(error, status);

    const { booking } = await allocate(fields, hotel, "property");
    return Response.json({ success: true, booking }, { status: 201 });
  } catch (error) {
    if (error instanceof InventoryConflict) return failure(error.message,409);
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
    }, { $set: { status: "cancelled", cancelledAt: new Date() }, $unset: { slots: 1 } }, { returnDocument: "after" });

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
