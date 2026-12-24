import { chromium } from "@playwright/test";
const S = process.argv[2]; const b = await chromium.launch({channel:"chrome"});
await Promise.all([["d",1440,900],["m",390,844]].map(async ([k,w,h])=>{
 const p = await b.newPage({viewport:{width:w,height:h}}); p.on("console",m=>m.type()==="error"&&console.log(k,m.text().slice(0,300))); p.on("pageerror",e=>console.log(k,"ERR",e.message.slice(0,300)));
 const s=async n=>{await p.waitForTimeout(900);await p.screenshot({path:`${S}/${k}-${n}.png`});};
 await p.goto("http://localhost:2450/",{waitUntil:"domcontentloaded"}); await p.getByRole("link",{name:"Write a letter"}).click();
 await p.getByLabel("Who’s writing?").fill("Tobi"); await p.waitForTimeout(500); await s("you");
 await p.getByRole("button",{name:"Pick up the pen"}).click();
 await p.getByLabel("Dear").fill("Ada"); await p.getByLabel("Your message").fill("Merry Christmas!\nSave me some chin chin."); await s("letter");
 await p.keyboard.press("Escape"); await p.waitForURL("http://localhost:2450/"); await p.waitForTimeout(300);
 console.log(k,"focus after close:",await p.evaluate(()=>document.activeElement.textContent), "overflow:",await p.evaluate(()=>document.documentElement.style.overflow));
 await p.getByRole("link",{name:"Write a letter"}).click(); console.log(k,"draft kept:",await p.getByLabel("Dear").inputValue());
 await p.getByRole("button",{name:"Fold it up"}).click(); await p.getByRole("button",{name:"Suggest one"}).click(); await s("seal");
}));
await b.close();
