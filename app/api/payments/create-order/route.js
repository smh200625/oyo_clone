import Razorpay from "razorpay";
import Booking from "@/lib/models/Booking";
import { paymentMode, readBooking } from "@/lib/booking";
import { sessionUserId } from "@/lib/session";

export async function POST(request) {
  let booking;
  try {
    const user = await sessionUserId();
    if (!user) return Response.json({ message: "Please sign in first." }, { status: 401 });
    if (paymentMode() !== "razorpay") {
      return Response.json({ message: "Online checkout is unavailable." }, { status: 503 });
    }
    const { fields, hotel, error, status } = await readBooking(request, user);
    if (error) return Response.json({ message: error }, { status });

    const keyId = process.env.RAZORPAY_KEY_ID;
    const razorpay = new Razorpay({ key_id: keyId, key_secret: process.env.RAZORPAY_KEY_SECRET });
    booking = await Booking.create({ ...fields, paymentMethod: "razorpay" });
    const order = await razorpay.orders.create({
      amount: Math.round(fields.totalPrice * 100),
      currency: "INR",
      receipt: `booking_${booking._id}`,
      notes: { bookingId: booking.id },
    });

    booking.razorpayOrderId = order.id;
    await booking.save();
    return Response.json({
      success: true,
      bookingId: booking.id,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId,
      hotelName: hotel.name,
    }, { status: 201 });
  } catch (error) {
    console.error("Create payment order:", error);
    if (booking) {
      await Booking.deleteOne({ _id: booking._id, razorpayOrderId: null }).catch(console.error);
    }
    return Response.json({ message: "Unable to create payment order." }, { status: 500 });
  }
}
