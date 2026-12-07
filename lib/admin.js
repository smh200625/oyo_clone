import { sessionUserId } from "@/lib/session";
import connectDB from "@/lib/mongodb";
import User from "@/lib/models/User";
export async function adminAccess() {
  const id=await sessionUserId();
  if(!id) return {status:401};
  await connectDB();
  if(!await User.exists({_id:id,role:"admin"})) return {status:403};
  return {id,status:200};
}
