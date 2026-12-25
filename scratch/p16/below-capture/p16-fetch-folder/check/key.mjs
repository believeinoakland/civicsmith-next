import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
const b="/home/user/p16-fetch-folder/packages/intake/fetch/";
const {keyOf}=await import(pathToFileURL(b+"src/attempts.ts"));
for (const a of ["https://x.gov/minutes/*","https://x.gov/minutes/","https://web.archive.org/web/2020/https://x.gov/a","https://x.gov/a?utm_source=1#f","https://www.x.gov/a/"]) console.log(a,"->",keyOf(a));
