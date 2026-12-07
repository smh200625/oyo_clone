
import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Hotel from "@/lib/models/Hotel";

export async function GET() {
  try {
    await connectDB();

    const hotels = await Hotel.find({ isAvailable: true }).sort({
      createdAt: -1,
    });

    return NextResponse.json(
      {
        success: true,
        count: hotels.length,
        hotels,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Get hotels API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to fetch hotels.",
      },
      { status: 500 }
    );
  }
}
