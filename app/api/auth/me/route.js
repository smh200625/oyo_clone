
import { connection, NextResponse } from "next/server";
import { sessionUserId } from "@/lib/session";
import connectDB from "@/lib/mongodb";
import User from "@/lib/models/User";

export async function GET() {
  await connection();
  try {
    const userId = await sessionUserId();
    if (!userId) return NextResponse.json({ success: false, message: "Please sign in." }, { status: 401 });

    await connectDB();

    const user = await User.findById(userId).select(
      "-password"
    );

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Please sign in again." },
        { status: 401 }
      );
    }

    return NextResponse.json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Load account:", error);
    return NextResponse.json(
      { success: false, message: "Unable to load account." },
      { status: 500 }
    );
  }
}
