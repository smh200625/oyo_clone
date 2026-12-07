import {roomOptions} from "@/lib/rooms.mjs";
import Booking from "@/lib/models/Booking";

export async function allocate(fields, hotel, method) {
  await Booking.init();
  const now = new Date();
  await Booking.updateMany({
    hotel: hotel._id, status: "pending", holdUntil: { $lte: now },
  }, { $set: { status: "expired" }, $unset: { slots: 1 } });
  const confirmed = method === "property";
  const match = { user: fields.user, hotel: fields.hotel, checkIn: fields.checkIn, checkOut: fields.checkOut,
    guests: fields.guests, roomCategory: fields.roomCategory, rooms: fields.rooms, paymentMethod: method,
    status: confirmed ? "confirmed" : "pending" };
  const inventory=roomOptions(hotel).find(room=>room.name===fields.roomCategory).inventory;
  for (let attempt = 0; attempt <= inventory; attempt++) {
    const existing = await Booking.findOne(match);
    if (existing) return { booking: existing, reused: true };
    const overlapping = await Booking.find({hotel:hotel._id, status:{$in:["pending","confirmed"]},
      checkIn:{$lt:fields.checkOut},checkOut:{$gt:fields.checkIn}}).select("slots checkIn checkOut roomCategory rooms").lean();
    const occupied = new Set(overlapping.flatMap(b => b.slots || []));
    const slots = [];
    for (let time=fields.checkIn.getTime(); time<fields.checkOut.getTime(); time+=86400000) {
      const day = new Date(time).toISOString().slice(0,10);
      // A legacy reservation consumes one Classic room on each occupied night.
      const legacy = fields.roomCategory === "Classic" ? overlapping.filter(b=>!b.slots?.length && +b.checkIn<=time && time<+b.checkOut).length : 0;
      let allocated = 0;
      for (let i=legacy;i<inventory && allocated<fields.rooms;i++) {
        const slot = [hotel.id,fields.roomCategory,day,i].join("/");
        if (!occupied.has(slot)) {slots.push(slot);allocated++;}
      }
      if (allocated<fields.rooms) throw new InventoryConflict("No rooms left for these dates.");
    }
    try {
      const booking = await Booking.create({...fields,...match,slots,paymentPhase:confirmed?undefined:"awaiting_order",gatewayTest:method === "razorpay",holdUntil:confirmed?undefined:new Date(Date.now()+15*60000)});
      return {booking,reused:false};
    } catch(error) { if(error.code!==11000) throw error; }
  }
  throw new InventoryConflict("Availability changed. Please retry.");
}
export class InventoryConflict extends Error {}
