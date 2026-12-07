export const cities = ["Pune", "Mumbai", "Nashik", "Bengaluru", "Delhi", "Goa", "Jaipur", "Hyderabad", "Chennai", "Kolkata"];
export const amenities = ["Wi-Fi", "AC", "Breakfast", "Parking"];
const styles = ["Courtyard", "Garden House", "City Rooms", "Terrace Inn"];
const photos = ["1566073771259-6a8506099945", "1564501049412-61c2a3083791", "1571896349842-33c89424de2d"];
export const demoHotels = cities.flatMap((city, cityIndex) => styles.map((style, index) => ({
  name: city + " " + style,
  city,
  address: city + ", India",
  description: "A fictional " + city + " property in the StayRoute portfolio catalog.",
  price: 1400 + cityIndex * 110 + index * 350,
  rating: 0,
  facilities: amenities.slice(0, 2 + index % 3),
  images: photos.map((_, offset) => "/stays/" + photos[(offset + index) % photos.length] + ".webp"),
})));
