import { connection } from "next/server";
import { catalogQuery } from "@/lib/search.mjs";
import { searchHotels } from "@/lib/search-hotels";

export async function GET(request) {
  await connection();
  let query;
  try {
    query = catalogQuery(request.nextUrl.searchParams);
  } catch (error) {
    return Response.json({ success: false, message: error.message }, { status: 400 });
  }
  try {
    return Response.json({ success: true, ...await searchHotels(query) });
  } catch {
    return Response.json({ success: false, message: "Catalog temporarily unavailable." }, { status: 503 });
  }
}
