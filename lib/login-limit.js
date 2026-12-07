import { createHash } from "node:crypto";
import connectDB from "@/lib/mongodb";

export async function authLimited(action, email) {
  const db=(await connectDB()).connection.db;
  const limits=db.collection("auth_rate_limits");
  await limits.createIndex({ expiresAt:1 },{expireAfterSeconds:0});
  const bucket=Math.floor(Date.now()/600000);
  const digest=createHash("sha256").update(email.trim().toLowerCase()).digest("hex");
  for(const [key,maximum] of [["total",300],[digest,12]]) {
    const result=await limits.findOneAndUpdate({_id:[action,bucket,key].join("/")},{
      $inc:{count:1},$setOnInsert:{expiresAt:new Date((bucket+2)*600000)}
    },{upsert:true,returnDocument:"after"});
    if(result.count>maximum) return true;
  }
  return false;
}
