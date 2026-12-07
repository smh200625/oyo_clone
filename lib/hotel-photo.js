const photos = [
  "1564501049412-61c2a3083791",
  "1566073771259-6a8506099945",
  "1571896349842-33c89424de2d",
];

export function hotelPhoto(url) {
  const bundled = photos.find(id => url?.startsWith("https://images.unsplash.com/photo-" + id));
  if (bundled) return "/stays/" + bundled + ".webp";
  return url || "/stays/" + photos[1] + ".webp";
}
