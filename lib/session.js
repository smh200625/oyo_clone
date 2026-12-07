import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import User from "@/lib/models/User";
import connectDB from "@/lib/mongodb";
import mongoose from "mongoose";

export async function sessionUserId() {
  const token = (await cookies()).get("token")?.value;
  if (!token) return null;

  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is required");
  try {
    const { userId } = jwt.verify(token, secret, { algorithms: ["HS256"] });
    if (!mongoose.isObjectIdOrHexString(userId)) return null;
    await connectDB();
    return await User.exists({_id:userId,disabled:{$ne:true}}) ? userId : null;
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) return null;
    throw error;
  }
}
