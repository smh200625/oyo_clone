import test from "node:test";
import assert from "node:assert/strict";
import { catalogQuery } from "../../lib/search.mjs";
import { demoHotels } from "../../lib/catalog.mjs";
import { stayNights } from "../../lib/stay.js";
test("literal destination search and bounded pagination", () => {
  const query = catalogQuery(new URLSearchParams("q=.*&min=2&max=3&amenity=AC&sort=lowest"));
  assert.equal(query.filter.$or[0].city.$regex, "\\.\\*");
  assert.deepEqual(query.filter.price, { $gte: 2, $lte: 3 });
  assert.equal(query.sort.price, 1);
  for (const invalid of ["page=-1","page=1.5","min=50&max=3","rating=6","amenity=unknown"])
    assert.throws(() => catalogQuery(new URLSearchParams(invalid)));
});
test("catalog spans ten destinations with distinct names", () => {
  assert.equal(new Set(demoHotels.map(h=>h.name)).size,40);
  assert.equal(new Set(demoHotels.map(h=>h.city)).size,10);
});
test("calendar rejects invalid dates and counts leap days", () => {
  assert.equal(stayNights("2028-02-28","2028-03-01"),2);
  assert.equal(stayNights("2027-02-29","2027-03-01"),0);
});

import { listingFields } from "../../lib/listing.mjs";
test("admin listing inputs accept catalog media and bound inventory",()=>{
 const hotel={...demoHotels[0],inventory:5};
 assert.equal(listingFields(hotel).inventory,5);
 assert.throws(()=>listingFields({...hotel,inventory:-1}));
 assert.throws(()=>listingFields({...hotel,images:["http://invalid.test/image"]}));
});
import { roomOptions } from "../../lib/rooms.mjs";
test("legacy nightly prices and category overrides preserve integer paise",()=>{
 assert.equal(roomOptions({price:1399.50})[0].nightlyPaise,139950);
 assert.equal(roomOptions({price:1399.50,roomTypes:[{name:"Family",nightlyPaise:400000,capacity:3,inventory:1}]})[1].inventory,1);
});
