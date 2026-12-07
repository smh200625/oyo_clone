import {citiesGeo,point} from "../lib/geo.mjs";
import { seedFixtures } from "./portfolio-fixtures.mjs";
import { demoHotels } from "../lib/catalog.mjs";
import mongoose from "mongoose";
import Hotel from "../lib/models/Hotel.js";

const sampleHotels = [
      {
        name: "Hinjawadi Townhouse",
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
        name: "Andheri Premium Stay",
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
        name: "College Road Comfort Inn",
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

if (!process.env.MONGODB_URI) throw new Error("Set MONGODB_URI in .env.local.");

try {
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
  for (const [index,hotel] of [...sampleHotels, ...demoHotels].entries()) {
    await Hotel.updateOne({ name: hotel.name, city: hotel.city }, { $setOnInsert: hotel }, { upsert: true });
    const [lng,lat]=citiesGeo[hotel.city];
    const offset=(index%5-2)*0.008;
    await Hotel.updateOne({name:hotel.name,city:hotel.city,location:{$exists:false}},{$set:{location:point([lng+offset,lat+offset*0.7])}});
  }
  await Hotel.init();
  if(process.env.SEED_PORTFOLIO_FIXTURES==="true")await seedFixtures(Hotel);
  console.log("Sample catalog is ready.");
} finally {
  await mongoose.disconnect();
}
