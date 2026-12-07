import {point} from "./geo.mjs";
export function listingFields(data) {
  if(!data || typeof data!=="object") throw new Error("Invalid listing.");
  const result={};
  if(data.location!==undefined)result.location=point(data.location?.coordinates);
  for(const [key,max] of [["name",120],["city",80],["address",250],["description",1500]]){
    if(typeof data[key]!=="string" || !data[key].trim() || data[key].trim().length>max) throw new Error("Invalid "+key);
    result[key]=data[key].trim();
  }
  if(!Number.isInteger(data.price)||data.price<1||data.price>1000000)throw new Error("Invalid nightly price.");
  if(!Number.isInteger(data.inventory)||data.inventory<1||data.inventory>100)throw new Error("Inventory must be 1–100 rooms per category.");
  if(!Array.isArray(data.facilities)||data.facilities.length>20 || data.facilities.some(a=>typeof a!=="string"||a.length>60))throw new Error("Invalid amenities.");
  if(!Array.isArray(data.images)||data.images.length>12 || data.images.some(src=>typeof src!=="string"||src.length>1000||
    !(/^\/stays\/[\w-]+\.webp$/.test(src)||/^https:\/\/images\.unsplash\.com\/photo-[\w-]+(?:\?[^\s]*)?$/.test(src))))throw new Error("Choose local stay images or Unsplash photo URLs.");
  if(data.roomTypes!==undefined){
    if(!Array.isArray(data.roomTypes)||data.roomTypes.length!==2)throw new Error("Two room types are required.");
    const names=new Set();
    result.roomTypes=data.roomTypes.map(room=>{
      if(!room || !["Classic","Family"].includes(room.name) || names.has(room.name) ||
        !Number.isInteger(room.capacity)||room.capacity<1||room.capacity>12||
        !Number.isInteger(room.inventory)||room.inventory<1||room.inventory>100||
        !Number.isInteger(room.nightlyPaise)||room.nightlyPaise<100||room.nightlyPaise>100000000)throw new Error("Invalid room configuration.");
      names.add(room.name);return {name:room.name,capacity:room.capacity,inventory:room.inventory,nightlyPaise:room.nightlyPaise};
    });
  }
  return {...result,price:data.price,inventory:data.inventory,facilities:data.facilities,images:data.images,isAvailable:data.isAvailable===true};
}
