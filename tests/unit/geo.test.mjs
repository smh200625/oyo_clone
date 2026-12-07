import assert from "node:assert/strict";
import test from "node:test";
import {point,geoFilter,distanceKm} from "../../lib/geo.mjs";
test("geographic values preserve longitude first and reject invalid ranges",()=>{
 assert.deepEqual(point([179,89]).coordinates,[179,89]);
 for(const invalid of [[1,91],[-181,2],[0,NaN],[1,"2"],[1]])assert.throws(()=>point(invalid));
 assert.throws(()=>geoFilter({origin:[0,0],radius:2}));
 assert.throws(()=>geoFilter({origin:[0,0],radius:10,bounds:[3,0,2,1]}));
 assert.equal(geoFilter({origin:[0,0],radius:50}).maxDistance,50000);
});
test("great-circle distance is symmetric and handles the date line",()=>{
 assert.equal(distanceKm([0,0],[0,0]),0);
 assert.ok(Math.abs(distanceKm([179,0],[-179,0])-222.39)<.1);
 assert.equal(distanceKm([1,2],[3,4]),distanceKm([3,4],[1,2]));
});
