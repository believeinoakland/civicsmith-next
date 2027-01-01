import {browser,end,PP,D,C,seek,takeIn} from "./lib.ts";
// Somebody without an account.
const o=await browser.somebody(); const H="INFO-2027-yoyguvfsvq0evr55"; const base:string=await (async()=>{await o.go("/"); return (await o.words());})();
for (const u of [`/app/document/${D.letter}`,`/app/document/${H}`,`/app/file/${C.nell}`,`/app/inbox`,`/app/find`,`/app/source/SRC-2027-8fmpz34ale5ug6ms`,`/app/watched`]) { await o.go(u); const t=await o.words(); console.log(u, t===base?"the team's page":t.slice(0,300).replace(/\n+/g," | ")); }
for (const [r,a] of [["original",{document:D.letter,file:null,confirmed:["own_device","macros_off"]}],["original",{document:C.ivo,file:null,confirmed:["own_device","macros_off"]}],["safe_view",{document:D.letter,file:null}]] as const) { await takeIn(o,`/api/files/${r}?asked=`+encodeURIComponent(JSON.stringify(a)),"../own/out"); const {readFileSync}=await import("node:fs"); console.log(readFileSync("../own/out").subarray(0,160).toString()); }
// Which document does Find's word "desk" come from, for Ann?
const a=await browser.as("ann"); await seek(a,"desk"); console.log(await a.page.evaluate<string>(`[...document.querySelectorAll('main a[href*=INFO]')].map(x=>x.getAttribute("href")).join(" ; ")`));
// The safe view of Gil by address of a limited one's file.
const g=await browser.as("gil"); for (const x of [H,"INFO-2027-9vug7flllep8tesk"]) for (const r of ["original","safe_view"]) { await takeIn(g,`/api/files/${r}?asked=`+encodeURIComponent(JSON.stringify(r==="original"?{document:x,file:null,confirmed:["own_device","macros_off"]}:{document:x,file:null})),"../own/out"); const {readFileSync}=await import("node:fs"); console.log("gil",r,readFileSync("../own/out").subarray(0,160).toString()); } await end();
