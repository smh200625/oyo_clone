import connectDB from "@/lib/mongodb";
import Hotel from "@/lib/models/Hotel";

export async function searchHotels({ filter, sort, page }) {
  await connectDB();
  const size = 12;
  const [count, hotels] = await Promise.all([
    Hotel.countDocuments(filter),
    Hotel.find(filter).sort(sort).skip((page - 1) * size).limit(size).lean(),
  ]);
  return { count, hotels, page, pages: Math.ceil(count / size) };
}
