import {roomOptions} from "@/lib/rooms.mjs";
import mongoose from "mongoose";
import connectDB from "@/lib/mongodb";
import Hotel from "@/lib/models/Hotel";
import User from "@/lib/models/User";
import { hotelToday, parseStayDate, stayNights } from "@/lib/stay";

export function paymentMode() {
  if (process.env.RAZORPAY_KEY_ID?.startsWith("rzp_test_") && process.env.RAZORPAY_KEY_SECRET) return "razorpay";
  if (process.env.ALLOW_PAY_AT_PROPERTY === "true") return "property";
  return "unavailable";
}

export async function readBooking(request, userId) {
  const { hotelId, checkIn, checkOut, guests, rooms = 1, roomCategory = "Classic" } = (await request.json().catch(() => null)) ?? {};
  const nights = stayNights(checkIn, checkOut);
  if (!mongoose.isObjectIdOrHexString(hotelId)) return { error: "Invalid hotel ID.", status: 400 };
  if (!nights || nights > 30 || checkIn < hotelToday()) return { error: "Choose valid booking dates.", status: 400 };
  if (!["Classic","Family"].includes(roomCategory) || !Number.isInteger(rooms) || rooms < 1 || rooms > 6 ||
      !Number.isInteger(guests) || guests < 1 || guests > rooms * 12) {
    return { error: "Invalid room selection or guest capacity.", status: 400 };
  }

  await connectDB();
  const [hotel, user] = await Promise.all([
    Hotel.findOne({ _id: hotelId, isAvailable: true }),
    User.exists({ _id: userId }),
  ]);
  if (!user) return { error: "Please sign in again.", status: 401 };
  if (!hotel) return { error: "This hotel is unavailable.", status: 404 };

  const category = roomOptions(hotel).find(room=>room.name===roomCategory);
  if (guests>rooms*category.capacity) return {error:"Guest count exceeds room capacity.",status:400};
  const amountPaise = category.nightlyPaise * nights * rooms;
  return {
    hotel,
    fields: {
      user: userId,
      hotel: hotel._id,
      checkIn: parseStayDate(checkIn),
      checkOut: parseStayDate(checkOut),
      guests,
      rooms, roomCategory, amountPaise, propertyName: hotel.name,
      totalPrice: amountPaise / 100,
    },
  };
}
