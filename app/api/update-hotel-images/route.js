
import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Hotel from "@/lib/models/Hotel";

export async function POST() {
  try {
    await connectDB();

    const updates = [
      {
        name: "OYO Townhouse",
        image:
          "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800",
      },
      {
        name: "OYO Premium Stay",
        image:
          "https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=800",
      },
      {
        name: "OYO Comfort Inn",
        image:
          "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800",
      },
    ];

    for (const hotel of updates) {
      await Hotel.findOneAndUpdate(
        { name: hotel.name },
        { $set: { images: [hotel.image] } }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Hotel images updated successfully!",
    });
  } catch (error) {
    console.error("Image update error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to update hotel images.",
      },
      { status: 500 }
    );
  }
}
