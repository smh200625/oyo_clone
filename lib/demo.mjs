import { demoHotels } from "./catalog.mjs";
import { hotelToday, stayNights } from "./stay.js";

export const roomTypes = [
  { name: "Classic", capacity: 2, inventory: 4, supplement: 0 },
  { name: "Family", capacity: 4, inventory: 2, supplement: 850 },
];

export function reservationQuote(input,catalog=demoHotels) {
  const hotel = catalog[input.hotel];
  const room = roomTypes[input.room];
  if (!Number.isInteger(input.hotel) || !hotel || !Number.isInteger(input.room) || !room)
    throw new Error("Choose a property and room type.");
  const nights = stayNights(input.checkIn, input.checkOut);
  if (nights < 1 || nights > 30 || input.checkIn < hotelToday()) throw new Error("Choose a future stay of 1–30 nights.");
  if (!Number.isInteger(input.rooms) || input.rooms < 1 || input.rooms > room.inventory ||
      !Number.isInteger(input.guests) || input.guests < 1 || input.guests > room.capacity * input.rooms)
    throw new Error("Guest count exceeds the selected room capacity or inventory.");
  return { hotel: input.hotel, property: hotel.name, room: input.room, category: room.name,
    rooms: input.rooms, guests: input.guests, checkIn: input.checkIn, checkOut: input.checkOut,
    amountPaise: (hotel.price + room.supplement) * 100 * nights * input.rooms };
}

export function freeRooms(bookings, stay) {
  let minimum = roomTypes[stay.room].inventory;
  for (let day = Date.parse(stay.checkIn); day < Date.parse(stay.checkOut); day += 86400000) {
    const date = new Date(day).toISOString().slice(0,10);
    const used = bookings.filter(b => b.status === "confirmed" && b.hotel === stay.hotel &&
      b.room === stay.room && b.checkIn <= date && date < b.checkOut).reduce((sum,b) => sum + b.rooms, 0);
    minimum = Math.min(minimum, roomTypes[stay.room].inventory - used);
  }
  return minimum;
}
