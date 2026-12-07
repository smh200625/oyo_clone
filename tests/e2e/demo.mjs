import assert from "node:assert/strict";
import { chromium } from "playwright-core";
const origin=process.env.TEST_ORIGIN;
if(!origin||new URL(origin).hostname!=="127.0.0.1") throw new Error("Local test origin required.");
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:["--no-sandbox"]});
try{
 const page=await browser.newPage({viewport:{width:1200,height:860}});
 await page.goto(origin+"/demo");
 await page.getByRole("button",{name:"Start restricted admin demo"}).click();
 const input=(name)=>page.getByLabel(name,{exact:true});
 await input("Check-in").fill("2089-06-01");await input("Check-out").fill("2089-06-03");
 await page.getByRole("button",{name:/Simulate booking/}).click();
 await page.getByText("Reservation confirmed.",{exact:false}).waitFor();
 const download=page.waitForEvent("download");
 await page.getByText("Download confirmation").click();
 assert.match((await download).suggestedFilename(),/^StayRoute-/);
 await page.getByText("Cancel reservation",{exact:true}).click();
 await page.getByRole("button",{name:"Confirm cancellation"}).click();
 await page.getByText(/0 confirmed/).waitFor();
 if(process.env.CAPTURE_SCREENS) await page.screenshot({path:"docs/screenshots/recruiter-demo.jpg",type:"jpeg",quality:65});
 console.log("PASS restricted recruiter session, simulated checkout, confirmation download, cancellation and analytics");
}finally{await browser.close();}
