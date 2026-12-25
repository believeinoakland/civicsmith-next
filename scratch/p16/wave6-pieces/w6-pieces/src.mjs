import fs from "node:fs";
const later=`// Stands in for an item whose code isn't there. It goes with the last item that uses it.

/** Takes an item's name, and gives back, as the type asked for, a function that throws once it is called. */
export const later = <T>(item: string): T =>
  ((): never => {
    throw new Error(\`\${item} isn't written yet\`);
  }) as unknown as T;
`;
const tables=(what)=>`// The tables. ${what}
import type { TableDeclaration } from "@civicsmith/kernel-store";

export const TABLES: readonly TableDeclaration[] = Object.freeze([]);
`;
const readings=(C)=>`// What the exported rows name: nothing that a check follows.
import { type OwnerReadings, SAYS_NOTHING } from "@civicsmith/kernel-store";
import { PACKAGE_NAME } from "./declare.ts";
import { TABLES } from "./tables.ts";

export const ${C}_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze(
    Object.fromEntries(
      TABLES.filter((table) => table.exportClass !== "never" && table.derivedFrom.length === 0).map((table) => [
        table.name,
        SAYS_NOTHING,
      ]),
    ),
  ),
  accounts: () => ({ items: [], texts: [] }),
});
`;
const values=(name)=>`// Readers of what a foundation or the kernel makes. Pure.

/** An outcome's value; a refusal where none can arise is a defect and throws. */
export function must<T>(
  outcome: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string },
  what: string,
): T {
  if (!outcome.ok) throw new TypeError(\`${name}: \${what} was refused (\${outcome.code})\`);
  return outcome.value;
}
`;
const declare=(p,C,deps,id,rest)=>`// What the package declares: itself, and the fixed values of its contract.
${id?`import { declareIdKind, type IdKind } from "@civicsmith/kernel-grammar";\n`:""}import { type CorpusScope, type PackageDeclaration, parsePackageName } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { TABLES } from "./tables.ts";
import { must } from "./values.ts";

const nameOf = (words: string) => must(parsePackageName(\`@civicsmith/\${words}\`), words);
export const PACKAGE_NAME = nameOf("intake-${p}");
${id}
export const ${C}_PACKAGE: PackageDeclaration<CorpusScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "corpus",
  tables: TABLES,
  idKinds: Object.freeze([${id?/const (\w+)/.exec(id)[1]:""}]),
  // Every package of \`dependencies\` whose handle, ops or rows it reaches; a call to any other's op is refused.
  dependsOn: Object.freeze(${JSON.stringify(deps)}.map(nameOf)),
}) as PackageDeclaration<CorpusScope>;

${rest}`;
const k=["kernel-store","kernel-ops","kernel-record"];
const w=(p,C,deps,id,rest,tw)=>{const d=`packages/intake/${p}/src/`;fs.mkdirSync(d,{recursive:true});
 fs.writeFileSync(d+"later.ts",later);fs.writeFileSync(d+"tables.ts",tables(tw));fs.writeFileSync(d+"readings.ts",readings(C));fs.writeFileSync(d+"values.ts",values(p));fs.writeFileSync(d+"declare.ts",declare(p,C,deps,id,rest));};
const every="No statement applies a call's sight, so every read does. Each table names the document its rows\n// go with in a purge.";
w("text","TEXT",[...k,"intake-capture","intake-file-safety","intake-withholding"],"",`export const ACQUISITION_PAGE_MAX: typeof C.ACQUISITION_PAGE_MAX = 200;
export const ASSISTANT_READS: typeof C.ASSISTANT_READS = Object.freeze({
  pages: 5,
  units: 200,
  cells: 2_000,
  items: 50,
  characters: 30_000,
});
`,every);
w("interpretation","INTERPRETATION",[...k,"kernel-scheduler","kernel-work","intake-capture","intake-file-safety","intake-review","intake-text","intake-withholding","slice-looks","substrate-entities","substrate-ties","substrate-time"],
`/** Opaque, with no slug: an id tells nothing, not even how many there are. */
export const PART_ASK_ID: IdKind<"PART"> = must(
  declareIdKind("PART", "opaque", null, false),
  "the id kind of a request to interpret",
);
`,`export const WHAT_IS_READ: typeof C.WHAT_IS_READ = Object.freeze({
  always: Object.freeze(["profile", "text", "content"] as const),
  whenAsked: Object.freeze(["cells", "names", "dates", "agenda_files"] as const),
});
export const NAMES_MAX: typeof C.NAMES_MAX = 200;
export const TABLE_CELLS_MAX: typeof C.TABLE_CELLS_MAX = 2_000;
export const CLEANED_MAX: typeof C.CLEANED_MAX = 20_000;
export const PARTS_MAX: typeof C.PARTS_MAX = 50;
`,every.replace("Each table","Each table with rows about a document"));
w("acquisition","ACQUISITION",[...k,"kernel-notice","kernel-scheduler","intake-capture","intake-file-safety","intake-interpretation","intake-review","intake-text","intake-withholding","slice-looks"],
`/** Opaque, with no slug: an id tells nothing, not even how many there are. */
export const CALIBRATION_ID: IdKind<"CAL"> = must(
  declareIdKind("CAL", "opaque", null, false),
  "the id kind of a calibration",
);
`,`export const STEP_TRIES: typeof C.STEP_TRIES = 3;
export const REREAD_DOCUMENTS_MAX: typeof C.REREAD_DOCUMENTS_MAX = 200;
export const PROBE_CADENCE_DAYS: typeof C.PROBE_CADENCE_DAYS = 30;
`,every.replace("Each table","Each table with rows about a document"));
// package.json and tsconfig.json
const D={
 text:"found-formats found-passages found-reading found-recognisers found-text-chain intake-capture intake-file-safety intake-withholding kernel-authority kernel-grammar kernel-ops kernel-record kernel-store slice-looks substrate-ties",
 interpretation:"found-formats found-jurisdictions found-passages found-readers-civic found-reading found-recognisers found-runtime-limits found-text-chain intake-capture intake-file-safety intake-review intake-text intake-withholding kernel-authority kernel-grammar kernel-ops kernel-record kernel-scheduler kernel-store kernel-work slice-looks substrate-entities substrate-ties substrate-time",
 acquisition:"fleet-ocr-worker fleet-pdf-worker found-formats found-formats-container found-formats-pdf found-images found-passages found-reading found-runtime-limits found-text-chain intake-capture intake-file-safety intake-interpretation intake-review intake-text intake-withholding kernel-authority kernel-grammar kernel-notice kernel-ops kernel-record kernel-scheduler kernel-store slice-ai-catalog slice-looks",
};
for(const [p,l] of Object.entries(D)){
 const deps=l.split(" ");const j={name:`@civicsmith/intake-${p}`,private:true,type:"module",exports:{".":"./contract.ts"},scripts:{typecheck:"tsc -b",test:"node ../../../tools/build-cache/src/suite.ts"},
  dependencies:Object.fromEntries(deps.map(d=>[`@civicsmith/${d}`,"workspace:*"])),
  devDependencies:{"@civicsmith/clock":"workspace:*","@civicsmith/workers-test":"workspace:*","@civicsmith/world-capture":"workspace:*","@cloudflare/workers-types":"5.20261216.1","@types/node":"^22",typescript:"7.1.2"}};
 fs.writeFileSync(`packages/intake/${p}/package.json`,JSON.stringify(j,null,2)+"\n");
 const refs=deps.map(d=>{const [t,...r]=d.split("-");return t==="intake"?`../${r.join("-")}`:`../../${t}/${r.join("-")}`}).sort((a,b)=>a.startsWith("../..")-b.startsWith("../..")||(a<b?-1:1));
 for(const r of refs)if(!fs.existsSync(`packages/intake/${p}/${r}/contract.ts`))throw r;
 fs.writeFileSync(`packages/intake/${p}/tsconfig.json`,JSON.stringify({extends:"../../../tsconfig.base.json",compilerOptions:{outDir:"dist",rootDir:"."},include:["contract.ts","src"],references:refs.map(path=>({path}))},null,2)+"\n");
}
