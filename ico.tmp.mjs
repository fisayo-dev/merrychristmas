import { chromium } from "@playwright/test"; import { readFileSync, writeFileSync } from "node:fs";
const svg = readFileSync("app/icon.svg","utf8"); const b = await chromium.launch({channel:"chrome"}); const p = await b.newPage();
const sizes=[16,32,48], pngs=[];
for (const s of sizes){ await p.setViewportSize({width:s,height:s}); await p.setContent(`<style>*{margin:0}svg{display:block;width:${s}px;height:${s}px}</style>${svg}`); pngs.push(await p.screenshot({omitBackground:true})); }
await b.close();
const head=Buffer.alloc(6+16*3); head.writeUInt16LE(1,2); head.writeUInt16LE(3,4); let off=head.length;
pngs.forEach((d,i)=>{const o=6+16*i; head[o]=head[o+1]=sizes[i]; head.writeUInt16LE(1,o+4); head.writeUInt16LE(32,o+6); head.writeUInt32LE(d.length,o+8); head.writeUInt32LE(off,o+12); off+=d.length;});
writeFileSync("app/favicon.ico",Buffer.concat([head,...pngs]));
