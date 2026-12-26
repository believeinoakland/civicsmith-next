import * as J from "@civicsmith/found-jurisdictions";
import { findPlaces, redactFile } from "@civicsmith/found-redaction";
import fs from "node:fs";
const src = fs.readFileSync(new URL("../src/covering.ts", import.meta.url),"utf8");
const start = src.indexOf("const AS:"), end = src.indexOf("const finderOf");
const figs = await import("../src/figures.ts").catch(e=>{console.log("fig",e.message)});
import {stripTypeScriptTypes} from "node:module";
const body = src.slice(start,end);
const st = src.indexOf("const AS:");
fs.writeFileSync(new URL("./look.ts", import.meta.url), `import { type ContactFinder, headingLabel } from "@civicsmith/found-jurisdictions";
import type { Extent } from "@civicsmith/found-passages"; import type { CellBeside, LookedAt, Stretch } from "@civicsmith/found-redaction";
import { Unheaded } from "../src/figures.ts"; import { bare } from "../src/letters.ts";
type HomeDetail=any; type Found = Stretch & { readonly what: HomeDetail }; const WHOLE: Extent = { kind: "document", ref: "document" };
${body}
export { lookingBy };`);
