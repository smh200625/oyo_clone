import test from "node:test";
import assert from "node:assert/strict";
import { freeRooms, reservationQuote } from "../../lib/demo.mjs";
const stay={hotel:0,room:1,rooms:2,guests:8,checkIn:"2090-01-01",checkOut:"2090-01-03"};
test("server quote uses integer paise, capacity and dates",()=>{
 assert.equal(reservationQuote(stay).amountPaise,900000);
 assert.throws(()=>reservationQuote({...stay,guests:9}));
});
test("per-night availability includes overlapping nights and releases cancelled inventory",()=>{
 const b={...stay,status:"confirmed"};
 assert.equal(freeRooms([b],stay),0);
 assert.equal(freeRooms([{...b,status:"cancelled"}],stay),2);
 assert.equal(freeRooms([b],{...stay,checkIn:stay.checkOut,checkOut:"2090-01-04"}),2);
});
