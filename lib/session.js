import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

export async function sessionUserId() {
  const token = (await cookies()).get("token")?.value;
  if (!token) return null;

  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is required");
  try {
    const { userId } = jwt.verify(token, secret, { algorithms: ["HS256"] });
    return mongoose.isObjectIdOrHexString(userId) ? userId : null;
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) return null;
    throw error;
  }
}
