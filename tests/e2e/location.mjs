import assert from "node:assert/strict";
import {chromium} from "playwright-core";
const origin=process.env.TEST_ORIGIN;
if(!origin||new URL(origin).hostname!=="127.0.0.1")throw new Error("Local test server required.");
async function query(input){
 const r=await fetch(origin+"/api/location",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(input)});
 return {status:r.status,data:await r.json()};
}
const base={action:"search",origin:[73.8567,18.5204],radius:10};
const result=await query(base);
assert.equal(result.status,200,JSON.stringify(result.data));
assert.ok(result.data.count>=4);
const rows=result.data.hotels;
assert.ok(rows.every((h,i)=>h.distanceMeters<=10000 && (!i||h.distanceMeters>=rows[i-1].distanceMeters)));
const narrow=await query({...base,radius:1,filters:"min=1400&amenity=AC&checkIn=2088-01-01&checkOut=2088-01-03"});
assert.equal(narrow.status,200);assert.ok(narrow.data.hotels.every(h=>h.price>=1400&&h.distanceMeters<=1000&&h.availableRooms>0));
const boxed=await query({...base,bounds:[73.855,18.519,73.858,18.522]});
assert.equal(boxed.status,200);assert.ok(boxed.data.count<result.data.count);
assert.equal((await query({...base,action:"nearest"})).data.hotels.length,1);
assert.equal((await query({...base,origin:[0,95]})).status,400);
assert.equal((await query({action:"address",address:"Pune"})).status,401);
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:["--no-sandbox"]});
try{
 const page=await browser.newPage({viewport:{width:390,height:844}});
 await page.route("https://tile.openstreetmap.org/**",r=>r.abort());
 await page.addInitScript(()=>{window.gpsCalls=0;Object.defineProperty(navigator,"geolocation",{value:{
   getCurrentPosition(ok,fail){window.gpsCalls++;if(window.gpsCalls<=3)fail({code:window.gpsCalls});else ok({coords:{longitude:73.8567,latitude:18.5204}});}
 }});});
 await page.route("**/api/location",route=>{
   if(route.request().postDataJSON().action==="reverse")return route.fulfill({json:{results:[{city:"Pune",locality:"City centre"}]}});
   return route.continue();
 });
 await page.goto(origin+"/nearby");
 assert.equal(await page.evaluate(()=>window.gpsCalls),0);
 await page.getByRole("button",{name:"Use My Current Location"}).click();
 await page.getByText(/Location permission denied/).waitFor();
 await page.getByRole("button",{name:"Use My Current Location"}).click();
 await page.getByText(/GPS signal unavailable/).waitFor();
 await page.getByRole("button",{name:"Use My Current Location"}).click();
 await page.getByText(/Location request timed out/).waitFor();
 await page.getByLabel("Manual location").selectOption("Pune");
 await page.getByText(/matching properties/).waitFor();
 await page.getByRole("button",{name:"Map view"}).click();
 await page.locator(".leaflet-container").waitFor();
 await page.getByRole("button",{name:"Show marker"}).first().click();
 await page.locator(".leaflet-popup").waitFor();
 await page.getByRole("button",{name:"Search this area"}).click();
 await page.getByRole("heading",{name:"Near map center"}).waitFor();
 await page.getByRole("button",{name:"Use My Current Location"}).click();
 await page.getByRole("heading",{name:"Near City centre, Pune"}).waitFor();
 console.log("PASS geospatial ordering, radius, bounding box, filter composition, permissions, manual fallback and mobile map selection.");
}finally{await browser.close();}
