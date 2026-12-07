export function roomOptions(hotel) {
  return ["Classic", "Family"].map((name,index)=>{
    const configured=hotel.roomTypes?.find(room=>room.name===name);
    return {name,capacity:configured?.capacity ?? (index?8:6),inventory:configured?.inventory ?? hotel.inventory ?? 4,
      nightlyPaise:configured?.nightlyPaise ?? Math.round(hotel.price*100)+(index?85000:0)};
  });
}
