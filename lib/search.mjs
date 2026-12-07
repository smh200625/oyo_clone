import { hotelToday, stayNights } from "./stay.js";
import { amenities } from "./catalog.mjs";

export function catalogQuery(params) {
  const filter = { isAvailable: true };
  const q = (params.get("q") || "").trim().slice(0, 80);
  if (q) {
    const pattern = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.$or = ["city", "name", "address"].map(field => ({ [field]: { $regex: pattern, $options: "i" } }));
  }
  for (const [param, field, op, max] of [["min", "price", "$gte", 1000000], ["max", "price", "$lte", 1000000], ["rating", "rating", "$gte", 5]]) {
    const raw = params.get(param);
    if (!raw) continue;
    const value = Number(raw);
    if (!Number.isFinite(value) || value < 0 || value > max) throw new Error("Invalid " + param);
    filter[field] = { ...filter[field], [op]: value };
  }
  const selected = params.getAll("amenity").filter(Boolean);
  if (selected.some(value => !amenities.includes(value))) throw new Error("Invalid amenity");
  if (selected.length) filter.facilities = { $all: selected };
  if (filter.price?.$gte > filter.price?.$lte) throw new Error("Invalid price range");
  const orders = new Map([["lowest", { price: 1 }], ["highest", { price: -1 }], ["rating", { rating: -1 }]]);
  const page = Number(params.get("page") || 1);
  if (!Number.isInteger(page) || page < 1 || page > 1000) throw new Error("Invalid page");
  const checkIn=params.get("checkIn"), checkOut=params.get("checkOut"), rooms=Number(params.get("rooms")||1);
  if(!Number.isInteger(rooms)||rooms<1||rooms>6) throw new Error("Invalid room count");
  const nights=stayNights(checkIn,checkOut);
  if((checkIn||checkOut) && (!nights || nights>30 || checkIn<hotelToday()))throw new Error("Invalid search dates");
  return { relevance: !orders.has(params.get("sort")) && q ? q.toLowerCase() : null,checkIn,checkOut,nights,rooms,filter, sort: { ...orders.get(params.get("sort")), _id: 1 }, page };
}
