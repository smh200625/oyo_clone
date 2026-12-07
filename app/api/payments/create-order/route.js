import { allocate, InventoryConflict } from "@/lib/inventory";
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
    const allocated = await allocate(fields, hotel, "razorpay");
    if (allocated.reused) {
      const prior = allocated.booking;
      if (!prior.razorpayOrderId) return Response.json({ message: "An order is being prepared. Retry shortly." }, { status: 409 });
      return Response.json({ success: true, bookingId: prior.id, orderId: prior.razorpayOrderId, amount: prior.amountPaise, currency: "INR", keyId, hotelName: hotel.name });
    }
    booking = allocated.booking;
    const order = await razorpay.orders.create({
      amount: Math.round(fields.totalPrice * 100),
      currency: "INR",
      receipt: `booking_${booking._id}`,
      notes: { bookingId: booking.id },
    });

    booking.paymentPhase = "awaiting_payment";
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
    if (error instanceof InventoryConflict) return Response.json({ message: error.message }, { status: 409 });
    console.error("Create payment order:", error);
    if (booking) {
      await Booking.deleteOne({ _id: booking._id, razorpayOrderId: null }).catch(console.error);
    }
    return Response.json({ message: "Unable to create payment order." }, { status: 500 });
  }
}
