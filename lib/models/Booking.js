
import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    hotel: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Hotel",
      required: true,
    },

    checkIn: {
      type: Date,
      required: true,
    },

    checkOut: {
      type: Date,
      required: true,
    },

    guests: {
      type: Number,
      required: true,
      min: 1,
    },

    rooms: { type: Number, default: 1 },
    roomCategory: { type: String, default: "Classic" },
    propertyName: String,
    amountPaise: Number,
    holdUntil: Date,
    slots: { type: [String], default: undefined, select: true },
    cancelledAt: Date,
    cancelledBy: mongoose.Schema.Types.ObjectId,
    gatewayTest: Boolean,
    lastPaymentFailure: Date,
    paymentPhase: {type:String, enum:["awaiting_order","awaiting_payment","processing","failed","captured"]},
    simulated: {type:Boolean,default:false},
    refundStatus: {type:String,enum:["pending","processed","failed"]},
    refundPaise: Number,
    refundId: String,
    totalPrice: {
      type: Number,
      required: true,
    },

    status: {
      type: String,
      enum: ["pending", "confirmed", "cancelled", "expired"],
      default: "pending",
    },

    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed", "refunded"],
      default: "pending",
    },

    paymentMethod: {
      type: String,
      enum: ["property", "razorpay"],
    },

    razorpayOrderId: {
      type: String,
      default: null,
    },

    razorpayPaymentId: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
);

bookingSchema.index({ slots: 1 }, { unique: true, partialFilterExpression: { "slots.0": { $exists: true } } });
bookingSchema.index({ hotel: 1, status: 1, checkIn: 1, checkOut: 1 });
bookingSchema.index(
  { user: 1, hotel: 1, checkIn: 1, checkOut: 1, guests: 1, totalPrice: 1 },
  { unique: true, partialFilterExpression: { status: "confirmed", paymentMethod: "property" } }
);

const Booking =
  mongoose.models.Booking ||
  mongoose.model("Booking", bookingSchema);

export default Booking;
