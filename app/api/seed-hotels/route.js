
import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Hotel from "@/lib/models/Hotel";

export async function POST() {
  try {
    await connectDB();

    const existingHotels = await Hotel.countDocuments();

    if (existingHotels > 0) {
      return NextResponse.json({
        success: true,
        message: "Hotels already exist in the database.",
        count: existingHotels,
      });
    }

    const sampleHotels = [
      {
        name: "OYO Townhouse",
        description: "Comfortable rooms with modern amenities.",
        city: "Pune",
        address: "Hinjawadi, Pune",
        price: 1499,
        rating: 4.2,
        images: [
  "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800"
],
        facilities: ["Wi-Fi", "AC", "TV", "Parking"],
      },
      {
        name: "OYO Premium Stay",
        description: "A relaxing stay with excellent facilities.",
        city: "Mumbai",
        address: "Andheri, Mumbai",
        price: 1999,
        rating: 4.5,
        images: [
  "https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=800"
],
        facilities: ["Wi-Fi", "AC", "Breakfast"],
      },
      {
        name: "OYO Comfort Inn",
        description: "Affordable rooms for comfortable travel.",
        city: "Nashik",
        address: "College Road, Nashik",
        price: 1199,
        rating: 4.0,
        images: [
  "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800"
],
        facilities: ["Wi-Fi", "AC", "TV"],
      },
    ];

    const hotels = await Hotel.insertMany(sampleHotels);

    return NextResponse.json({
      success: true,
      message: "Sample hotels added successfully!",
      count: hotels.length,
    });
  } catch (error) {
    console.error("Seed hotels error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to add sample hotels.",
      },
      { status: 500 }
    );
  }
}
