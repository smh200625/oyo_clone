import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import Hotel from "@/lib/models/Hotel";
import {demoHotels} from "@/lib/catalog.mjs";
import connectDB from "@/lib/mongodb";
import { freeRooms, reservationQuote } from "@/lib/demo.mjs";

const hash = value => createHash("sha256").update(value).digest("hex");
const lifetime = 60 * 60 * 4;
const respond = (body, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "private, no-store" } });
async function collection() {
  const db = (await connectDB()).connection.db;
  const sessions = db.collection("portfolio_demo_sessions");
  await sessions.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
  return sessions;
}
async function context() {
  const token = (await cookies()).get("stayroute_demo")?.value;
  if (!token || !/^[0-9a-f]{64}$/.test(token)) return {};
  const sessions = await collection();
  const match = { _id: hash(token), expiresAt: { $gt: new Date() } };
  return { sessions, match, session: await sessions.findOne(match) };
}
function view(session) {
  return { role: session.role, catalog:session.catalog || demoHotels, bookings: session.bookings, wishlist: session.wishlist };
}
export async function GET() {
  const { session } = await context();
  return session ? respond(view(session)) : respond({ role: null });
}
export async function POST(request) {
  if (request.headers.get("origin") !== (process.env.APP_ORIGIN || new URL(request.url).protocol + "//" + request.headers.get("host"))) return respond({ message: "Origin rejected." }, 403);
  const input = await request.json().catch(() => null);
  if (!input || typeof input !== "object") return respond({ message: "Invalid request." }, 400);
  if (input.action === "start") {
    const sessions = await collection();
    const db = (await connectDB()).connection.db;
    const limits = db.collection("portfolio_demo_limits");
    await limits.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
    // Global cap also bounds creation when the caller clears cookies or changes networks.
    const bucket = Math.floor(Date.now() / 60000);
    const limit = await limits.findOneAndUpdate({ _id: "starts-" + bucket }, {
      $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date((bucket + 2) * 60000) },
    }, { upsert: true, returnDocument: "after" });
    if (limit.count > 60) return respond({ message: "Demo is busy. Try again in a minute." }, 429);
    const catalog=await Hotel.find({isAvailable:true,name:{$in:demoHotels.map(h=>h.name)}}).sort({name:1}).limit(40).select("name city price").lean();
    if(!catalog.length)return respond({message:"The demo catalog is unavailable. Seed the portfolio database."},503);
    const token = randomBytes(32).toString("hex");
    const session = { _id: hash(token), role: input.role === "analyst" ? "analyst" : "customer",
      catalog, bookings: [], wishlist: [], revision: 0, expiresAt: new Date(Date.now()+lifetime*1000) };
    await sessions.insertOne(session);
    (await cookies()).set("stayroute_demo", token, { httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production", path: "/", maxAge: lifetime });
    return respond(view(session), 201);
  }
  const { sessions, match, session } = await context();
  if (!session) return respond({ message: "Start a fresh demo session." }, 401);
  let update;
  if (input.action === "reserve") {
    if (typeof input.reference !== "string" || !/^[a-f\d-]{36}$/i.test(input.reference)) return respond({message:"Invalid reference."},400);
    if (session.bookings.some(b=>b.reference === input.reference)) return respond(view(session));
    let stay;
    try { stay = reservationQuote(input,session.catalog||demoHotels); } catch (error) { return respond({ message: error.message },400); }
    if (session.bookings.length >= 50) return respond({message:"Session booking limit reached."},429);
    if (freeRooms(session.bookings, stay) < stay.rooms) return respond({message:"Insufficient rooms for those dates."},409);
    update = { $push: { bookings: { ...stay, reference: input.reference, status: "confirmed", payment: "simulated", refundPaise: 0 } } };
  } else if (input.action === "cancel") {
    const index = session.bookings.findIndex(b=>b.reference === input.reference);
    if (index < 0) return respond({message:"Reservation not found."},404);
    const booking = session.bookings[index];
    if (booking.status === "cancelled") return respond(view(session));
    if (booking.checkIn < new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata"}).format(new Date())) return respond({message:"Stay has started."},409);
    update = { $set: { ["bookings."+index+".status"]: "cancelled", ["bookings."+index+".refundPaise"]: booking.amountPaise } };
  } else if (input.action === "save" || input.action === "remove") {
    if (!Number.isInteger(input.hotel) || input.hotel<0 || input.hotel>=(session.catalog||demoHotels).length) return respond({message:"Invalid property."},400);
    update = input.action === "save" ? { $addToSet: {wishlist:input.hotel} } : { $pull: {wishlist:input.hotel} };
  } else return respond({message:"Unknown action."},400);
  const changed = await sessions.findOneAndUpdate({ ...match, revision: session.revision }, { ...update, $inc: { revision: 1 } }, { returnDocument:"after" });
  return changed ? respond(view(changed)) : respond({message:"Your session changed. Refresh and retry."},409);
}
