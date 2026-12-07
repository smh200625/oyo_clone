
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    accountChange: {actor:mongoose.Schema.Types.ObjectId,at:Date,disabled:Boolean},
    disabled: {type:Boolean,default:false},
    role: { type: String, enum: ["customer","admin"], default: "customer" },
    wishlist: [{ type: mongoose.Schema.Types.ObjectId, ref: "Hotel" }],
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const User =
  mongoose.models.User || mongoose.model("User", userSchema);

export default User;
