
import mongoose from "mongoose";

const hotelSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
    },

    city: {
      type: String,
      required: true,
      trim: true,
    },

    address: {
      type: String,
      required: true,
    },

    price: {
      type: Number,
      required: true,
    },

    rating: {
      type: Number,
      default: 0,
    },

    images: {
      type: [String],
      default: [],
    },

    facilities: {
      type: [String],
      default: [],
    },

    audit: { type: [{ actor: mongoose.Schema.Types.ObjectId, at: Date, price: Number, isAvailable: Boolean }], select: false, default: undefined },
    roomTypes: {type:[{name:{type:String,enum:["Classic","Family"]},capacity:{type:Number,min:1,max:12},
      inventory:{type:Number,min:1,max:100},nightlyPaise:{type:Number,min:100,max:100000000}}],default:undefined},
    inventory: { type: Number, default: 4, min: 0, max: 100 },

    isAvailable: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

const Hotel =
  mongoose.models.Hotel ||
  mongoose.model("Hotel", hotelSchema);

export default Hotel;
