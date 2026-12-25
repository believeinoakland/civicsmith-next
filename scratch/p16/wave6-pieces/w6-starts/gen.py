import json,re,os
R="/home/user/w6-starts/"
def rd(p): return open(R+p).read()
def wr(p,s):
    os.makedirs(os.path.dirname(R+p),exist_ok=True); open(R+p,"w").write(s)
def rep(p,a,b,n=1):
    s=rd(p); assert s.count(a)==n,(p,a,s.count(a)); wr(p,s.replace(a,b))

# ---- intake/text
s=rd("packages/intake/text/contract.ts")
a=s.index("// What the text means"); b=s.index("// ---- where a document's text stands")
s=s[:a]+'''// What the text means, and the work of reading, are `intake/interpretation`'s and `intake/acquisition`'s. For now this
// contract has its own declaration, start and handle, and passes the rest on from `intake/acquisition`: each of those
// items is declared, explained, bound and provided in that package, and this one keeps nothing. Whoever needs one of
// them takes it from here, and gives it this package's handle.

import type { Acquiring } from "@civicsmith/intake-acquisition";
import type { Capturing } from "@civicsmith/intake-capture";
import type { FileSafety } from "@civicsmith/intake-file-safety";
import type { WithholdingActs } from "@civicsmith/intake-withholding";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { PackageOps } from "@civicsmith/kernel-ops";
import type { RecordHold } from "@civicsmith/kernel-record";
import type {
  Clock,
  CorpusScope,
  OwnerReadings,
  PackageDeclaration,
  PackageStore,
  Randomness,
} from "@civicsmith/kernel-store";
import { TEXT_PACKAGE as TEXT_PACKAGEImpl } from "./src/declare.ts";
import { TEXT_READINGS as TEXT_READINGSImpl } from "./src/readings.ts";
import { startText as startTextImpl } from "./src/start.ts";

// ---- binding ----

/** What this package declares to the store and to ops: its name, the corpus and its dependencies. It has no table and
 *  no id kind yet: what the items below read is in `intake/acquisition`'s. */
export const TEXT_PACKAGE: PackageDeclaration<CorpusScope> = TEXT_PACKAGEImpl;

/** What this package's exported rows say to whoever checks an export: nothing yet, since it has no table. The
 *  composition root registers it with the package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const TEXT_READINGS: OwnerReadings = TEXT_READINGSImpl;

/** This package's handle, given by the composition root to the packages that read documents' text or follow it. For now
 *  it is acquisition's own. */
export type TextKeeping = Acquiring;

/** What this package is given at startup: its store handle; the handles of capture, of what is withheld, of file safety
 *  and of acquisition, by which the items below are served for now; whether the team's copy has an OCR worker; its holds
 *  on ops and the record; the clock and the randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type TextStart = {
  readonly store: PackageStore;
  readonly capturing: Capturing;
  readonly withholding: WithholdingActs;
  readonly safety: FileSafety;
  readonly acquiring: Acquiring;
  readonly ocr: boolean;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** Takes what this package is given, and returns its handle, which is acquisition's own, since every item passed on here
 *  reads what acquisition keeps. It registers nothing, provides no op and refuses nothing. Called once by the
 *  composition root, at startup, after `startAcquisition` of `intake/acquisition` and before `startInterpretation` of
 *  `intake/interpretation`. */
export const startText: (start: TextStart) => Outcome<TextKeeping, never> = startTextImpl;

export type { AcquisitionPage, RegistrationRefused, TextLookBound } from "@civicsmith/intake-acquisition";
export { ACQUISITION_PAGE_MAX } from "@civicsmith/intake-acquisition";

'''+s[b:]
wr("packages/intake/text/contract.ts",s)

# ---- intake/interpretation
s=rd("packages/intake/interpretation/contract.ts")
a=s.index("// The text itself is"); b=s.index("// ---- the choice: what")
s=s[:a]+'''// The text itself is `intake/text`'s, and the work of reading is `intake/acquisition`'s. For now this contract has its
// own declaration, start and handle, and passes the rest on from `intake/acquisition`: each of those items is declared,
// explained, bound and provided in that package, and this one keeps nothing. Whoever needs one of them takes it from
// here, and gives it this package's handle.

import type { Acquiring, ViewReader } from "@civicsmith/intake-acquisition";
import type { Capturing } from "@civicsmith/intake-capture";
import type { FileSafety } from "@civicsmith/intake-file-safety";
import type { Reviewing } from "@civicsmith/intake-review";
import type { TextKeeping } from "@civicsmith/intake-text";
import type { WithholdingActs } from "@civicsmith/intake-withholding";
import type { ContributeReader } from "@civicsmith/kernel-authority";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { PackageOps } from "@civicsmith/kernel-ops";
import type { RecordHold } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Clock,
  CorpusScope,
  OwnerReadings,
  PackageDeclaration,
  PackageStore,
  Randomness,
} from "@civicsmith/kernel-store";
import type { Looks } from "@civicsmith/slice-looks";
import { INTERPRETATION_PACKAGE as INTERPRETATION_PACKAGEImpl } from "./src/declare.ts";
import { INTERPRETATION_READINGS as INTERPRETATION_READINGSImpl } from "./src/readings.ts";
import { startInterpretation as startInterpretationImpl } from "./src/start.ts";

// ---- binding ----

/** What this package declares to the store and to ops: its name, the corpus and its dependencies. It has no table and
 *  no id kind yet: what the items below read and keep is in `intake/acquisition`'s. */
export const INTERPRETATION_PACKAGE: PackageDeclaration<CorpusScope> = INTERPRETATION_PACKAGEImpl;

/** What this package's exported rows say to whoever checks an export: nothing yet, since it has no table. The
 *  composition root registers it with the package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const INTERPRETATION_READINGS: OwnerReadings = INTERPRETATION_READINGSImpl;

/** This package's handle, given by the composition root to the packages that ask what a document says or have it
 *  interpreted. For now it is acquisition's own. */
export type Interpreting = Acquiring;

export type { ViewReader } from "@civicsmith/intake-acquisition";

/** What this package is given at startup: its store handle; the handles of capture, of what is held and withheld of a
 *  document, of file safety, of text, of the log of looks and of acquisition, by which the items below are served for
 *  now; its holds on ops, the record and the scheduler; the readers of the active profiles and of the contribute
 *  capability; the clock and the randomness. The hold on the work kernel bound with `READING_WORK` is given to
 *  `intake/acquisition` alone, which receives that work until its code is here. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type InterpretationStart = {
  readonly store: PackageStore;
  readonly capturing: Capturing;
  readonly reviewing: Reviewing;
  readonly withholding: WithholdingActs;
  readonly safety: FileSafety;
  readonly text: TextKeeping;
  readonly looks: Looks;
  readonly acquiring: Acquiring;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly view: ViewReader;
  readonly contribute: ContributeReader;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** Takes what this package is given, and returns its handle, which is acquisition's own, since every item passed on here
 *  reads what acquisition keeps. It registers nothing, provides no op and refuses nothing. Called once by the
 *  composition root, at startup, after `startText` of `intake/text`. */
export const startInterpretation: (start: InterpretationStart) => Outcome<Interpreting, never> =
  startInterpretationImpl;

'''+s[b:]
wr("packages/intake/interpretation/contract.ts",s)

deps={
"text":["kernel-grammar","kernel-ops","kernel-record","kernel-store","intake-capture","intake-withholding","intake-file-safety","intake-acquisition"],
"interpretation":["kernel-authority","kernel-grammar","kernel-ops","kernel-record","kernel-scheduler","kernel-store","intake-capture","intake-review","intake-withholding","intake-file-safety","intake-text","intake-acquisition","slice-looks"]}
for p,ds in deps.items():
    U=p.upper()
    d="packages/intake/%s/"%p
    wr(d+"src/declare.ts",'''// What this package declares to the store and to ops: its name, the corpus and what it depends on.
import {
  type CorpusScope,
  type PackageDeclaration,
  type PackageName,
  parsePackageName,
} from "@civicsmith/kernel-store";

function named(name: string): PackageName {
  const parsed = parsePackageName(name);
  if (!parsed.ok) throw new TypeError(`%s: ${name} is not a package's name`);
  return parsed.value;
}

export const %s_PACKAGE: PackageDeclaration<CorpusScope> = Object.freeze({
  name: named("@civicsmith/intake-%s"),
  scope: "corpus",
  tables: Object.freeze([]),
  idKinds: Object.freeze([]),
  dependsOn: Object.freeze([
%s
  ]),
});
'''%(p,U,p,"\n".join('    named("@civicsmith/%s"),'%x for x in ds)))
    wr(d+"src/readings.ts",'''// What this package's exported rows name, for whoever sends an export and whoever receives one.
import type { OwnerReadings } from "@civicsmith/kernel-store";
import { %s_PACKAGE } from "./declare.ts";

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const %s_READINGS: OwnerReadings = Object.freeze({
  owner: %s_PACKAGE.name,
  tables: Object.freeze({}),
  accounts: () => ({ items: [], texts: [] }),
});
'''%(U,U,U))
    H,S,f={"text":("TextKeeping","TextStart","startText"),"interpretation":("Interpreting","InterpretationStart","startInterpretation")}[p]
    wr(d+"src/start.ts",'''// Starting this package. Its items are `intake/acquisition`'s, which reads its own state by the handle it is given: so
// the handle made here is that one, and no other would do.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { %s, %s } from "../contract.ts";

export const %s = ({ acquiring }: %s): Outcome<%s, never> => ({
  ok: true,
  value: acquiring,
});
'''%(*sorted([H,S]),f,S,H))
    j=json.loads(rd(d+"package.json")); j["dependencies"]={"@civicsmith/"+x:"workspace:*" for x in sorted(ds)}
    wr(d+"package.json",json.dumps(j,indent=2)+"\n")
    t=json.loads(rd(d+"tsconfig.json")); t["include"]=["contract.ts","src"]
    def path(x):
        tier,n=x.split("-",1); return ("../"+n) if tier=="intake" else "../../%s/%s"%(tier,n)
    order=sorted([x for x in ds if x.startswith("intake-")])+sorted([x for x in ds if not x.startswith("intake-")])
    t["references"]=[{"path":path(x)} for x in order]
    wr(d+"tsconfig.json",json.dumps(t,indent=2)+"\n")

# CLAUDE.md
c="packages/intake/text/CLAUDE.md"
rep(c,"For now it is a name alone: it passes on 70 items of `intake/acquisition`, and that package's handle as `TextKeeping`. It has no code, keeps nothing and starts nothing.","For now it has its declaration, its readings, its start and its handle, and passes on 70 items of `intake/acquisition`, which keeps and provides them. It keeps nothing.")
rep(c,"**Binding:** `ACQUISITION_PAGE_MAX`.","**Binding:** `TEXT_PACKAGE`, `TEXT_READINGS`, `TextStart`, `startText`, `TextKeeping`, which is `Acquiring` itself, `ACQUISITION_PAGE_MAX`.")
c2="packages/intake/interpretation/CLAUDE.md"
rep(c2,"For now it is a name alone: it passes on 67 items of `intake/acquisition`, and that package's handle as `Interpreting`. It has no code, keeps nothing and starts nothing.","For now it has its declaration, its readings, its start and its handle, and passes on 67 items of `intake/acquisition`, which keeps and provides them. It keeps nothing.")
rep(c2,"**Binding:** `ViewReader` (types).","**Binding:** `INTERPRETATION_PACKAGE`, `INTERPRETATION_READINGS`, `InterpretationStart`, `startInterpretation`, `Interpreting`, which is `Acquiring` itself, `ViewReader` (types).")
for x in (c,c2):
    rep(x,"Two rules a change must keep, while it is a name:","Two rules a change must keep, while it passes items on:")
    rep(x,"2. The contract holds nothing but items passed on. By that the tests of `app/plane` know that there is nothing here to start.","2. Whoever calls one of them gives it this package's handle, and never acquisition's, so that nothing changes for it as the code moves here."+(" `READING_WORK` is bound for `intake/acquisition`, which receives that work, and so `InterpretationStart` has no hold on the work kernel." if x==c2 else ""))
rep(c,"`intake/acquisition`, for every item. No","`intake/acquisition`, for every item passed on; `kernel/store`, for the declaration and the readings; and for the types of what the start is given, `intake/capture`, `intake/withholding`, `intake/file-safety`, `kernel/grammar`, `kernel/ops` and `kernel/record`. No")
rep(c2,"`intake/acquisition`, for every item. No","`intake/acquisition`, for every item passed on; `kernel/store`, for the declaration and the readings; and for the types of what the start is given, `intake/capture`, `intake/review`, `intake/withholding`, `intake/file-safety`, `intake/text`, `slice/looks`, `kernel/authority`, `kernel/grammar`, `kernel/ops`, `kernel/record` and `kernel/scheduler`. No")

# ---- app/plane
o="packages/app/plane/src/own.ts"
rep(o,'import { MEMBER_SIGN_INS_PACKAGE }','import { INTERPRETATION_PACKAGE, INTERPRETATION_READINGS } from "@civicsmith/intake-interpretation";\nimport { MEMBER_SIGN_INS_PACKAGE }')
rep(o,'import { WITHHOLDING_PACKAGE }','import { TEXT_PACKAGE, TEXT_READINGS } from "@civicsmith/intake-text";\nimport { WITHHOLDING_PACKAGE }')
rep(o,"  FILE_SAFETY_PACKAGE,\n  ACQUISITION_PACKAGE,","  FILE_SAFETY_PACKAGE,\n  TEXT_PACKAGE,\n  INTERPRETATION_PACKAGE,\n  ACQUISITION_PACKAGE,")
rep(o,"  FILE_SAFETY_READINGS,\n  ACQUISITION_READINGS,","  FILE_SAFETY_READINGS,\n  TEXT_READINGS,\n  INTERPRETATION_READINGS,\n  ACQUISITION_READINGS,")
k="packages/app/plane/src/compose.ts"
rep(k,'import { READING_WORK, registerPurposeWords } from "@civicsmith/intake-interpretation";','''import {
  INTERPRETATION_PACKAGE,
  READING_WORK,
  registerPurposeWords,
  startInterpretation,
} from "@civicsmith/intake-interpretation";''')
rep(k,'import { registerRegisterFiles, textReader }','import { registerRegisterFiles, startText, TEXT_PACKAGE, textReader }')
rep(k,"  kept(registerTextReader(ties, textReader(acquiring)));",'''  const text = kept(
    startText({
      ...holds(TEXT_PACKAGE),
      ...common,
      capturing,
      withholding,
      safety,
      acquiring,
      ocr: fleet.ocr !== null,
      record: recordOf(TEXT_PACKAGE),
    }),
  );
  const interpreting = kept(
    startInterpretation({
      ...holds(INTERPRETATION_PACKAGE),
      ...common,
      capturing,
      reviewing,
      withholding,
      safety,
      text,
      looks,
      acquiring,
      record: recordOf(INTERPRETATION_PACKAGE),
    }),
  );
  kept(registerTextReader(ties, textReader(text)));''')
rep(k,"registerPurposeWords(acquiring,","registerPurposeWords(interpreting,")
rep(k,"registerRegisterFiles(acquiring,","registerRegisterFiles(text,")

# ---- tools/world-acquisition
wr("tools/world-acquisition/src/start.ts",open("/tmp/claude-0/s/952222146101/scratchpad/wave6-pieces/w6-starts/start.ts").read())
D=["fleet-ocr-worker","fleet-pdf-worker","intake-acquisition","intake-file-safety","intake-interpretation","intake-text","kernel-authority","kernel-notice","kernel-ops","kernel-record","kernel-scheduler","kernel-store","kernel-work","slice-looks"]
wr("tools/world-acquisition/package.json",json.dumps({"name":"@civicsmith/world-acquisition","private":True,"type":"module","exports":{".":"./src/start.ts"},"scripts":{"typecheck":"tsc -b"},"dependencies":{**{"@civicsmith/"+x:"workspace:*" for x in D},"@civicsmith/world-capture":"workspace:*"},"devDependencies":{"typescript":"7.1.2"}},indent=2)+"\n")
wr("tools/world-acquisition/tsconfig.json",'''{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "outDir": "dist",
    "rootDir": "."
  },
  "include": ["src"],
  "references": [
%s
    { "path": "../world-capture" }
  ]
}
'''%"\n".join('    { "path": "../../packages/%s" },'%x.replace("-","/",1) for x in D))
rep("pnpm-workspace.yaml",'  - "tools/world-analysis"\n','  - "tools/world-acquisition"\n  - "tools/world-analysis"\n')
rep("biome.json",'      "tools/world-analysis/**",\n','      "tools/world-acquisition/**",\n      "tools/world-analysis/**",\n')
rep(".github/workflows/ci.yml","|world|world-analysis|","|world|world-acquisition|world-analysis|")
rep("docs/engineering/substrate/workflows/move-imports.mjs",'"tools/world-analysis"','"tools/world-acquisition", "tools/world-analysis"')
rep("tools/world/package.json",'    "@civicsmith/world-analysis"','    "@civicsmith/world-acquisition": "workspace:*",\n    "@civicsmith/world-analysis"')
for p in ("packages/ui/feed","tools/template"):
    rep(p+"/turbo.json",'        "$TURBO_ROOT$/tools/world-analysis/src/**",','        "$TURBO_ROOT$/tools/world-acquisition/src/**",\n        "$TURBO_ROOT$/tools/world-analysis/src/**",')
    s=rd(p+"/test/workers/tsconfig.json"); m=re.search(r'    \{\n      "path": "([./]*(?:tools/)?)world-capture"\n    \},\n',s)
    wr(p+"/test/workers/tsconfig.json",s.replace(m.group(0),m.group(0)+m.group(0).replace("world-capture","world-acquisition")))
