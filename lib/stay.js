const DAY = 86_400_000;

export function hotelToday() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
}

export function parseStayDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value ? date : null;
}

export function stayNights(checkIn, checkOut) {
  const start = parseStayDate(checkIn);
  const end = parseStayDate(checkOut);
  return start && end && end > start ? (end - start) / DAY : 0;
}

export function stayParams({ checkIn, checkOut, guests, rooms }) {
  const params = new URLSearchParams();
  if (checkIn && checkOut) {
    params.set("checkIn", checkIn);
    params.set("checkOut", checkOut);
  }
  if (guests) params.set("guests", guests);
  if (rooms) params.set("rooms", rooms);
  return params;
}
