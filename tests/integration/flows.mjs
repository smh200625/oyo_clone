import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import mongoose from "mongoose";

const origin=process.env.TEST_ORIGIN;
const uri=process.env.MONGODB_URI;
if(!origin || new URL(origin).hostname!=="127.0.0.1" || !/^mongodb:\/\/127\.0\.0\.1:\d+\/stayroute_test_[a-z\d_]+$/.test(uri||""))
 throw new Error("Use an isolated localhost stayroute_test_ database and test server.");
await mongoose.connect(uri);
const db=mongoose.connection.db;
async function call(path,method="GET",body,cookie,site=origin){
 const res=await fetch(origin+path,{method,headers:{"Content-Type":"application/json",origin:site,...cookie&&{cookie}},body:body&&JSON.stringify(body)});
 return {status:res.status,data:await res.json(),cookie:res.headers.get("set-cookie")?.split(";")[0]};
}
async function account(){
 const email=randomUUID()+"@example.test",password="test-only-password";
 assert.equal((await call("/api/signup","POST",{email,password,name:"Test Guest"})).status,201);
 return (await call("/api/login","POST",{email,password})).cookie;
}
try{
 const guest=await account(), other=await account();
 assert.equal((await call("/api/admin")).status,401);
 assert.equal((await call("/api/admin","GET",undefined,guest)).status,403);
 assert.equal((await call("/api/profile","PATCH",{name:"Edited"},guest,"https://example.org")).status,403);
 const first=await call("/api/hotels?q=Terrace&min=1000&sort=lowest");
 assert.ok(first.data.hotels.length);
 assert.equal((await call("/api/hotels?page=-5")).status,400);
 const hotel=first.data.hotels[0]._id;
 await db.collection("hotels").updateOne({_id:new mongoose.Types.ObjectId(hotel)},{$set:{inventory:1}});
 const stay={hotelId:hotel,guests:1,checkIn:"2089-05-01",checkOut:"2089-05-03"};
 const results=await Promise.all([guest,other].map(cookie=>call("/api/bookings","POST",stay,cookie)));
 assert.deepEqual(results.map(r=>r.status).sort(),[201,409]);
 const winner=results.findIndex(r=>r.status===201), cookies=[guest,other];
 const bookingId=results[winner].data.booking._id;
 assert.equal((await call("/api/bookings","PATCH",{bookingId},cookies[1-winner])).status,404);
 assert.equal((await call("/api/bookings","PATCH",{bookingId},cookies[winner])).status,200);
 assert.equal((await call("/api/bookings","POST",stay,cookies[1-winner])).status,201);
 const demo=(await call("/api/demo","POST",{action:"start",role:"analyst"})).cookie;
 const separate=(await call("/api/demo","POST",{action:"start"})).cookie;
 const reference=randomUUID(),input={action:"reserve",reference,hotel:0,room:1,rooms:2,guests:4,checkIn:stay.checkIn,checkOut:stay.checkOut};
 assert.equal((await call("/api/demo","POST",input,demo)).status,200);
 assert.equal((await call("/api/demo","POST",input,demo)).data.bookings.length,1);
 assert.equal((await call("/api/demo","POST",{...input,reference:randomUUID()},demo)).status,409);
 assert.equal((await call("/api/demo","GET",undefined,separate)).data.bookings.length,0);
 assert.equal((await call("/api/admin","GET",undefined,demo)).status,401);
 const refund=await call("/api/demo","POST",{action:"cancel",reference},demo);
 assert.equal(refund.data.bookings[0].refundPaise,refund.data.bookings[0].amountPaise);
 console.log("PASS real final-room race, owner cancellation, inventory release, filters, CSRF, RBAC, demo isolation, idempotent checkout and simulated refund");
}finally{await mongoose.disconnect();}
