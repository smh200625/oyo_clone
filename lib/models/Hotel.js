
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

    location:{type:new mongoose.Schema({type:{type:String,enum:["Point"],required:true},
      coordinates:{type:[Number],required:true,validate:v=>v.length===2 && v.every(Number.isFinite) && Math.abs(v[0])<=180 && Math.abs(v[1])<=90}
    },{_id:false}),default:undefined},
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

hotelSchema.index({location:"2dsphere"});

const Hotel =
  mongoose.models.Hotel ||
  mongoose.model("Hotel", hotelSchema);

export default Hotel;
