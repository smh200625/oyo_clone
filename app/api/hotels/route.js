
import { connection, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Hotel from "@/lib/models/Hotel";

export async function GET(request) {
  await connection();
  try {
    await connectDB();

    const query = request.nextUrl.searchParams.get("q")?.trim().slice(0, 80);
    const filter = { isAvailable: true };
    if (query) {
      const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = ["name", "city", "address"].map((field) => ({
        [field]: { $regex: escaped, $options: "i" },
      }));
    }
    const hotels = await Hotel.find(filter).sort({ createdAt: -1 }).lean();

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
