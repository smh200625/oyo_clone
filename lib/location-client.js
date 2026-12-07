export async function locationRequest(input,signal){
 const r=await fetch("/api/location",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(input),signal});
 const data=await r.json();
 if(!r.ok)throw new Error(data.message||"Location service unavailable.");
 return data;
}
