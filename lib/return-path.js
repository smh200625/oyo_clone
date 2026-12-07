export function returnPath(value) {
  if (typeof value !== "string") return "/";
  if (value === "/my-bookings") return value;
  return /^\/hotel\/[a-f\d]{24}(?:\?[^#]*)?$/i.test(value) ? value : "/";
}
