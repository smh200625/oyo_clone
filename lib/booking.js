import mongoose from "mongoose";
import connectDB from "@/lib/mongodb";
import Hotel from "@/lib/models/Hotel";
import User from "@/lib/models/User";
import { hotelToday, parseStayDate, stayNights } from "@/lib/stay";

export function paymentMode() {
  if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) return "razorpay";
  if (process.env.ALLOW_PAY_AT_PROPERTY === "true") return "property";
  return "unavailable";
}

export async function readBooking(request, userId) {
  const { hotelId, checkIn, checkOut, guests } = (await request.json().catch(() => null)) ?? {};
  const nights = stayNights(checkIn, checkOut);
  if (!mongoose.isObjectIdOrHexString(hotelId)) return { error: "Invalid hotel ID.", status: 400 };
  if (!nights || checkIn < hotelToday()) return { error: "Choose valid booking dates.", status: 400 };
  if (!Number.isInteger(guests) || guests < 1 || guests > 6) {
    return { error: "Choose between 1 and 6 guests.", status: 400 };
  }

  await connectDB();
  const [hotel, user] = await Promise.all([
    Hotel.findOne({ _id: hotelId, isAvailable: true }),
    User.exists({ _id: userId }),
  ]);
  if (!user) return { error: "Please sign in again.", status: 401 };
  if (!hotel) return { error: "This hotel is unavailable.", status: 404 };

  return {
    hotel,
    fields: {
      user: userId,
      hotel: hotel._id,
      checkIn: parseStayDate(checkIn),
      checkOut: parseStayDate(checkOut),
      guests,
      totalPrice: Math.round(nights * hotel.price * 100) / 100,
    },
  };
}
