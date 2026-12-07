import { createHmac, timingSafeEqual } from "node:crypto";
import { requestTestRefund } from "@/lib/refund";
import Booking from "@/lib/models/Booking";

export function validSignature(payload, signature, secret) {
  if (typeof signature !== "string" || !/^[a-f0-9]{64}$/i.test(signature)) return false;
  const expected = createHmac("sha256", secret).update(payload).digest();
  return timingSafeEqual(Buffer.from(signature, "hex"), expected);
}

export async function confirmCapturedPayment(booking, payment) {
  if (payment.status !== "captured" || payment.order_id !== booking.razorpayOrderId ||
      payment.currency !== "INR" || payment.amount !== Math.round(booking.totalPrice * 100)) return false;
  if (booking.paymentStatus === "paid") return booking.razorpayPaymentId === payment.id;

  const updated = await Booking.updateOne({
    _id: booking._id,
    $or: [{ holdUntil: { $exists: false } }, { holdUntil: { $gt: new Date() } }],
    status: "pending",
    paymentStatus: "pending",
    razorpayOrderId: payment.order_id,
  }, {
    status: "confirmed",
    paymentStatus: "paid",
    paymentMethod: "razorpay",
    paymentPhase: "captured",
    razorpayPaymentId: payment.id,
  });
  if (updated.modifiedCount) return true;
  if (booking.gatewayTest) {
    const expired = await Booking.findOneAndUpdate({_id: booking._id, status: {$in:["pending","expired"]},
      holdUntil: {$lte:new Date()}, paymentStatus: "pending"}, {
      $set:{status:"expired",paymentStatus:"paid",razorpayPaymentId:payment.id,refundStatus:"pending"},
      $unset:{slots:1}
    },{returnDocument:"after"});
    if (expired) { await requestTestRefund(expired); return false; }
  }

  return Boolean(await Booking.exists({
    _id: booking._id,
    paymentStatus: "paid",
    razorpayPaymentId: payment.id,
  }));
}
