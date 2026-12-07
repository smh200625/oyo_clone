import { connection } from "next/server";
import connectDB from "@/lib/mongodb";
import { paymentMode } from "@/lib/booking";

export async function GET() {
  await connection();
  let ready = false;
  try {
    const mode = paymentMode();
    if (process.env.JWT_SECRET && mode !== "unavailable" &&
        (mode !== "razorpay" || process.env.RAZORPAY_WEBHOOK_SECRET)) {
      const mongo = await connectDB();
      await mongo.connection.db.command({ ping: 1 });
      ready = true;
    }
  } catch {
    // Return only readiness to public health checks.
  }
  return Response.json({ ready }, {
    status: ready ? 200 : 503,
    headers: { "Cache-Control": "no-store" },
  });
}
