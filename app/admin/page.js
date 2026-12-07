import {connection} from "next/server";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { adminAccess } from "@/lib/admin";
import Dashboard from "./Dashboard";
async function Protected() {
  await connection();
  const {status}=await adminAccess();
  if(status===401) redirect("/login");
  if(status!==200) return <p className="p-8">Administrator access required.</p>;
  return <Dashboard/>;
}
export default function Admin() {return <Suspense fallback={<p>Loading administration…</p>}><Protected/></Suspense>;}
