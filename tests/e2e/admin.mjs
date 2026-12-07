import { chromium } from "playwright-core";
import mongoose from "mongoose";
import {randomUUID} from "node:crypto";
const origin=process.env.TEST_ORIGIN, uri=process.env.MONGODB_URI;
if(!origin||new URL(origin).hostname!=="127.0.0.1"||!/^mongodb:\/\/127\.0\.0\.1:\d+\/stayroute_test_[a-z\d_]+$/.test(uri||""))throw new Error("Use isolated test environment.");
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:["--no-sandbox"]});
try{
 const page=await browser.newPage({viewport:{width:1280,height:900}});
 const email=randomUUID()+"@example.test",password=randomUUID();
 const signed=await page.request.post(origin+"/api/signup",{data:{name:"Fixture Administrator",email,password}});
 if(signed.status()!==201)throw new Error("Fixture account setup failed");
 await mongoose.connect(uri);
 await mongoose.connection.collection("users").updateOne({email},{$set:{role:"admin"}});
 await page.request.post(origin+"/api/login",{data:{email,password}});
 await page.goto(origin+"/admin");
 await page.getByRole("heading",{name:"Hotel management"}).waitFor();
 if(process.env.CAPTURE_SCREENS)await page.screenshot({path:"docs/screenshots/admin-dashboard.jpg",type:"jpeg",quality:65});
 await page.getByText("Add a hotel",{exact:true}).click();
 const form=page.locator("details[open] form").first();
 for(const [key,value] of Object.entries({name:"Portfolio Guest House",city:"Pune",address:"Pune, India",description:"Fictional test listing",price:"1990"}))await form.locator('[name="'+key+'"]').fill(value);
 await form.getByRole("button",{name:"Confirm new listing"}).click();
 await page.getByText("Listing saved.",{exact:true}).waitFor();
 console.log("PASS authenticated admin dashboard and hotel creation");
}finally{await browser.close();await mongoose.disconnect();}
