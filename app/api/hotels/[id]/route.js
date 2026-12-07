
import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Hotel from "@/lib/models/Hotel";
import { paymentMode } from "@/lib/booking";
import mongoose from "mongoose";

export async function GET(request, { params }) {
  try {
    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid hotel ID.",
        },
        { status: 400 }
      );
    }

    await connectDB();

    const hotel = await Hotel.findOne({
      _id: id,
      isAvailable: true,
    });

    if (!hotel) {
      return NextResponse.json(
        {
          success: false,
          message: "Hotel not found.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      hotel,
      paymentMode: paymentMode(),
      related: await Hotel.find({city:hotel.city,isAvailable:true,_id:{$ne:hotel._id}}).sort({price:1}).limit(3).select("name price").lean(),
    });
  } catch (error) {
    console.error("Get hotel details error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to fetch hotel details.",
      },
      { status: 500 }
    );
  }
}
