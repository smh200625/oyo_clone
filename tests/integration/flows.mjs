import assert from "node:assert/strict";
import { createHmac, randomUUID } from "node:crypto";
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
 // Exercise privileged paths only on accounts created inside this disposable test database.
 const accountData=await call("/api/profile","GET",undefined,guest);
 await db.collection("users").updateOne({_id:new mongoose.Types.ObjectId(accountData.data._id)},{$set:{role:"admin"}});
 assert.equal((await call("/api/admin","GET",undefined,guest)).status,200);
 assert.equal((await call("/api/admin","PATCH",{id:hotel,price:2310,isAvailable:true},guest)).status,200);
 assert.equal((await db.collection("hotels").findOne({_id:new mongoose.Types.ObjectId(hotel)})).audit.at(-1).price,2310);
 assert.equal((await call("/api/profile","PATCH",{action:"save",hotel},guest)).status,200);
 assert.equal((await call("/api/profile","GET",undefined,guest)).data.wishlist[0]._id,hotel);
 assert.equal((await call("/api/reviews","POST",{booking:bookingId,rating:5,text:"Great stay"},guest)).status,403);
 const prior=await db.collection("bookings").insertOne({user:new mongoose.Types.ObjectId(accountData.data._id),hotel:new mongoose.Types.ObjectId(hotel),status:"confirmed",checkOut:new Date("2020-01-02")});
 const review={booking:String(prior.insertedId),rating:4,text:"Verified integration stay"};
 assert.equal((await call("/api/reviews","POST",review,guest)).status,201);
 assert.equal((await call("/api/reviews","POST",review,guest)).status,409);
 assert.equal((await call("/api/reviews?hotel="+hotel)).data.rating,4);
 if(process.env.RAZORPAY_WEBHOOK_SECRET){
   const order="order_"+randomUUID();
   await db.collection("bookings").insertOne({razorpayOrderId:order,amountPaise:9900,totalPrice:99,status:"pending",paymentStatus:"pending"});
   async function send(amount,valid=true){
     const body=JSON.stringify({event:"payment.captured",payload:{payment:{entity:{id:"pay_fixture",status:"captured",order_id:order,currency:"INR",amount}}}});
     const sig=createHmac("sha256",process.env.RAZORPAY_WEBHOOK_SECRET).update(body).digest("hex");
     return (await fetch(origin+"/api/payments/webhook",{method:"POST",headers:{"x-razorpay-signature":valid?sig:"invalid"},body})).status;
   }
   assert.equal(await send(9900,false),401);assert.equal(await send(100),409);
   assert.equal(await send(9900),204);assert.equal(await send(9900),204);
 }
 console.log("PASS administrator audit, saved stays, verified reviews, duplicate reviews and configured webhook checks");
 console.log("PASS real final-room race, owner cancellation, inventory release, filters, CSRF, RBAC, demo isolation, idempotent checkout and simulated refund");
}finally{await mongoose.disconnect();}
