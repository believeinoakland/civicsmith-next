import json,re,os
R="/home/user/w8-question-starts/"
P=R+"packages/slice/"
def w(p,s):
    os.makedirs(os.path.dirname(p),exist_ok=True); open(p,"w").write(s)

# dependencies of each start, by their folders
rd=["found/civil-time","intake/capture","intake/review","intake/sources","kernel/authority","kernel/dimension","kernel/grammar","kernel/ops","kernel/record","kernel/scheduler","kernel/store","slice/content","slice/inquiry","slice/publication","substrate/analysis","substrate/entities","substrate/norms","substrate/obligations"]
ct=["intake/capture","intake/interpretation","intake/review","intake/text","kernel/authority","kernel/grammar","kernel/ops","kernel/scheduler","kernel/store","slice/bias","slice/content","slice/inquiry","slice/question-reading","substrate/entities"]
for name,deps in (("question-reading",rd),("citing",ct)):
    pj=json.load(open(P+name+"/package.json"))
    pj["dependencies"]={"@civicsmith/"+d.replace("/","-"):"workspace:*" for d in sorted(deps,key=lambda d:d.replace("/","-"))}
    w(P+name+"/package.json",json.dumps(pj,indent=2)+"\n")
    ts=json.load(open(P+name+"/tsconfig.json"))
    ts["include"]=["contract.ts","src"]
    ts["references"]=[{"path":("../"+d.split("/")[1]) if d.startswith("slice/") else "../../"+d} for d in deps]
    w(P+name+"/tsconfig.json",json.dumps(ts,indent=2)+"\n")
    U=name.upper().replace("-","_"); short=name.replace("-"," ")
    scoped=[d for d in deps if d!="found/civil-time"]
    order=lambda d:(["kernel","intake","substrate","slice"].index(d.split("/")[0]),d)
    names="\n".join(f'    named("@civicsmith/{d.replace("/","-")}"),' for d in sorted(scoped,key=order))
    w(P+name+"/src/declare.ts",f'''// What this package declares to the store and to ops: its name, the meaning scope and what it depends on.
import {{
  type MeaningScope,
  type PackageDeclaration,
  type PackageName,
  parsePackageName,
}} from "@civicsmith/kernel-store";

function named(name: string): PackageName {{
  const parsed = parsePackageName(name);
  if (!parsed.ok) throw new TypeError(`{short}: ${{name}} is not a package's name`);
  return parsed.value;
}}

export const {U}_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({{
  name: named("@civicsmith/slice-{name}"),
  scope: "meaning",
  tables: Object.freeze([]),
  idKinds: Object.freeze([]),
  dependsOn: Object.freeze([
{names}
  ]),
}});
''')
    w(P+name+"/src/readings.ts",f'''// What this package's exported rows name, for whoever sends an export and whoever receives one.
import type {{ OwnerReadings }} from "@civicsmith/kernel-store";
import {{ {U}_PACKAGE }} from "./declare.ts";

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const {U}_READINGS: OwnerReadings = Object.freeze({{
  owner: {U}_PACKAGE.name,
  tables: Object.freeze({{}}),
  accounts: () => ({{ items: [], texts: [] }}),
}});
''')
    T={"question-reading":"QuestionReading","citing":"Citing"}[name]
    w(P+name+"/src/start.ts",f'''// Starting this package. Its items are `slice/inquiry`'s, which reads its own state by the handle it is given: so the
// handle made here is that one, and no other would do.
import type {{ Outcome }} from "@civicsmith/kernel-grammar";
import type {{ {T}, {T}Start }} from "../contract.ts";

export const start{T} = ({{ inquiries }}: {T}Start): Outcome<{T}, never> => ({{ ok: true, value: inquiries }});
''')

# ---- contracts ----
s=open(P+"question-reading/contract.ts").read()
a=s.index("// The question itself, as it is kept"); b=s.index("// ---- a page of an answer ----")
head='''// The question itself, as it is kept and written, is `slice/inquiry`'s, and the acts on its evidence are
// `slice/citing`'s. For now this contract has its own declaration, start and handle, and passes the rest on from
// `slice/inquiry`: each of those items is declared, explained, bound and provided in that package, and this one keeps
// nothing. Whoever needs one of them takes it from here, and gives it this package's handle.

import type { Jurisdiction } from "@civicsmith/found-civil-time";
import type { Capturing } from "@civicsmith/intake-capture";
import type { Reviewing } from "@civicsmith/intake-review";
import type { Sources } from "@civicsmith/intake-sources";
import type { ContributeReader, PositionReader, ProjectFence } from "@civicsmith/kernel-authority";
import type { DimensionHold, DimensionsReader } from "@civicsmith/kernel-dimension";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, PackageOps } from "@civicsmith/kernel-ops";
import type { RecordHold } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Clock,
  MeaningScope,
  OwnerReadings,
  PackageDeclaration,
  PackageStore,
  Randomness,
} from "@civicsmith/kernel-store";
import type { Contents } from "@civicsmith/slice-content";
import type { Inquiries } from "@civicsmith/slice-inquiry";
import type { Publication } from "@civicsmith/slice-publication";
import type { Analysis } from "@civicsmith/substrate-analysis";
import type { Entities } from "@civicsmith/substrate-entities";
import type { Norms } from "@civicsmith/substrate-norms";
import type { Obligations } from "@civicsmith/substrate-obligations";
import { QUESTION_READING_PACKAGE as QUESTION_READING_PACKAGEImpl } from "./src/declare.ts";
import { QUESTION_READING_READINGS as QUESTION_READING_READINGSImpl } from "./src/readings.ts";
import { startQuestionReading as startQuestionReadingImpl } from "./src/start.ts";

// ---- binding ----

/** What this package declares to the store and to ops: its name, the meaning scope and its dependencies. It has no
 *  table yet: what the items below read and keep is in `slice/inquiry`'s. */
export const QUESTION_READING_PACKAGE: PackageDeclaration<MeaningScope> = QUESTION_READING_PACKAGEImpl;

/** What this package's exported rows say to whoever checks an export: nothing yet, since it has no table. The
 *  composition root registers it with the package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const QUESTION_READING_READINGS: OwnerReadings = QUESTION_READING_READINGSImpl;

/** This package's handle, given by the composition root to the packages that read a question or ask what one is worth.
 *  For now it is inquiry's own. */
export type QuestionReading = Inquiries;

/** What this package is given at startup: its store handle; its holds on ops, on the scheduler and, for reading, on the
 *  record; its hold on the registry of dimensions, with that registry's reader; inquiry's handle, by which the items
 *  below are served for now; the handles of the packages whose records a leg rests on or is judged by; authority's
 *  readers of what may be told of a project and of who may contribute; the team's jurisdiction, in whose zone a day is
 *  read; the clock and the randomness; and the scheduler's own context, admitted by the composition root once the whole
 *  Durable Object is started. It registers no dimension with its hold yet: the question's is inquiry's. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type QuestionReadingStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly dimension: DimensionHold;
  readonly dimensions: DimensionsReader;
  readonly inquiries: Inquiries;
  readonly contents: Contents;
  readonly capturing: Capturing;
  readonly reviewing: Reviewing;
  readonly sources: Sources;
  readonly publication: Publication;
  readonly entities: Entities;
  readonly norms: Norms;
  readonly obligations: Obligations;
  readonly analysis: Analysis;
  readonly fence: ProjectFence;
  readonly position: PositionReader;
  readonly contribute: ContributeReader;
  readonly jurisdiction: () => Jurisdiction;
  readonly clock: Clock;
  readonly randomness: Randomness;
  readonly whole: () => CallContext;
};

/** Takes what this package is given, and returns its handle, which is inquiry's own, since every item passed on here
 *  reads what inquiry keeps. It registers nothing, provides no op and refuses nothing. Called once by the composition
 *  root, at startup, after `slice/inquiry` and before `slice/citing`; the root then gives the readers at the end of
 *  this contract to the packages that ask for them. */
export const startQuestionReading: (start: QuestionReadingStart) => Outcome<QuestionReading, never> =
  startQuestionReadingImpl;

'''
w(P+"question-reading/contract.ts",s[:a]+head+s[b:])

s=open(P+"citing/contract.ts").read()
a=s.index("// The question itself, as it is kept"); b=s.index("// ---- citing, and changing a leg ----")
head='''// The question itself, as it is kept and written, is `slice/inquiry`'s, and what a leg earns and a member reads is
// `slice/question-reading`'s. For now this contract has its own declaration, start and handle, and passes the rest on
// from `slice/inquiry`: each of those items is declared, explained, bound and provided in that package, and this one
// keeps nothing. Whoever needs one of them takes it from here, and gives it this package's handle.

import type { Capturing } from "@civicsmith/intake-capture";
import type { Interpreting } from "@civicsmith/intake-interpretation";
import type { Reviewing } from "@civicsmith/intake-review";
import type { TextKeeping } from "@civicsmith/intake-text";
import type {
  ActiveMemberReader,
  ContributeReader,
  HiddenReader,
  PositionReader,
  ProjectFence,
} from "@civicsmith/kernel-authority";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, PackageOps } from "@civicsmith/kernel-ops";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Clock,
  MeaningScope,
  OwnerReadings,
  PackageDeclaration,
  PackageStore,
  Randomness,
} from "@civicsmith/kernel-store";
import type { Bias } from "@civicsmith/slice-bias";
import type { Contents } from "@civicsmith/slice-content";
import type { DemandKindReader, Inquiries } from "@civicsmith/slice-inquiry";
import type { QuestionReading } from "@civicsmith/slice-question-reading";
import type { Entities } from "@civicsmith/substrate-entities";
import { CITING_PACKAGE as CITING_PACKAGEImpl } from "./src/declare.ts";
import { CITING_READINGS as CITING_READINGSImpl } from "./src/readings.ts";
import { startCiting as startCitingImpl } from "./src/start.ts";

// ---- binding ----

/** What this package declares to the store and to ops: its name, the meaning scope and its dependencies. It has no
 *  table yet: what the items below read and keep is in `slice/inquiry`'s. */
export const CITING_PACKAGE: PackageDeclaration<MeaningScope> = CITING_PACKAGEImpl;

/** What this package's exported rows say to whoever checks an export: nothing yet, since it has no table. The
 *  composition root registers it with the package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const CITING_READINGS: OwnerReadings = CITING_READINGSImpl;

/** This package's handle, given by the composition root to the packages that act on a question's evidence. For now it is
 *  inquiry's own. */
export type Citing = Inquiries;

/** What this package is given at startup: its store handle; its holds on ops and the scheduler; the handles of
 *  `slice/inquiry`, by which the items below are served for now, and of `slice/question-reading`; the handles by which a
 *  passage, a newer copy, a reading and a lens are read, and by which what is cited is interpreted; authority's readers,
 *  with whether a project is hidden; the kinds of lawful demand; the clock and the randomness; and the scheduler's own
 *  context, admitted by the composition root once the whole Durable Object is started. The hold on the work kernel bound
 *  with `VERSION_WORK`, and that on the items a moved passage makes, are given to `slice/inquiry` alone, which receives
 *  that work and makes those items until this package's code is here. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type CitingStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly scheduler: SchedulerHold;
  readonly inquiries: Inquiries;
  readonly reading: QuestionReading;
  readonly contents: Contents;
  readonly capturing: Capturing;
  readonly reviewing: Reviewing;
  readonly text: TextKeeping;
  readonly interpreting: Interpreting;
  readonly entities: Entities;
  readonly bias: Bias;
  readonly contribute: ContributeReader;
  readonly position: PositionReader;
  readonly fence: ProjectFence;
  readonly hidden: HiddenReader;
  readonly activeMember: ActiveMemberReader;
  readonly demandKinds: DemandKindReader;
  readonly clock: Clock;
  readonly randomness: Randomness;
  readonly whole: () => CallContext;
};

/** Takes what this package is given, and returns its handle, which is inquiry's own, since every item passed on here
 *  reads and changes what inquiry keeps. It registers nothing, provides no op and refuses nothing. Called once by the
 *  composition root, at startup, after `slice/inquiry` and `slice/question-reading`. */
export const startCiting: (start: CitingStart) => Outcome<Citing, never> = startCitingImpl;

'''
w(P+"citing/contract.ts",s[:a]+head+s[b:])

# ---- CLAUDE.md ----
for name,T,U,n,handle in (("question-reading","QuestionReading","QUESTION_READING",71,"QuestionReading"),("citing","Citing","CITING",81,"Citing")):
    f=P+name+"/CLAUDE.md"; s=open(f).read()
    def r(a,b):
        global s
        assert s.count(a)==1,(name,a,s.count(a)); s=s.replace(a,b)
    r(f"For now it is a name alone: it passes on {n} items of `slice/inquiry`, and that package's handle as `{T}`. It has no code, keeps nothing and starts nothing.",
      f"For now it has its declaration, its readings, its start and its handle, and passes on {n} items of `slice/inquiry`, which keeps and provides them. It keeps nothing.")
    first="**A page of an answer:**" if name=="question-reading" else "**Citing, and changing a leg:**"
    r(first,f"**Binding:** `{U}_PACKAGE`, `{U}_READINGS`, `{T}Start`, `start{T}`, `{T}`, which is `Inquiries` itself. "+first)
    r("while it is a name:","while it passes items on:")
    r("2. The contract holds nothing but items passed on. By that the tests of `app/plane` know that there is nothing here to start.",
      "2. Whoever calls one of them gives it this package's handle, and never inquiry's, so that nothing changes for it as the code moves here.")
    if name=="question-reading":
        r("So are the items that will be divided, from `slice/inquiry`: `INQUIRY_PACKAGE`, `INQUIRY_READINGS`, `InquiryStart`, `startInquiry` and `RegistrationRefused`.","`INQUIRY_TYPES` stays there too.") if False else r(" So are the items that will be divided, from `slice/inquiry`: `INQUIRY_PACKAGE`, `INQUIRY_READINGS`, `InquiryStart`, `startInquiry` and `RegistrationRefused`.","")
        kinds="`found/civil-time`, `intake/capture`, `intake/review`, `intake/sources`, `kernel/authority`, `kernel/dimension`, `kernel/grammar`, `kernel/ops`, `kernel/record`, `kernel/scheduler`, `slice/content`, `slice/publication`, `substrate/analysis`, `substrate/entities`, `substrate/norms` and `substrate/obligations`"
    else:
        r(" So are the items that will be divided, from `slice/inquiry`: `INQUIRY_PACKAGE`, `INQUIRY_READINGS`, `InquiryStart`, `startInquiry`, `RegistrationRefused` and `INQUIRY_ITEMS` (which tells of a cited passage that moved)."," `INQUIRY_ITEMS`, one of which tells of a cited passage that moved, is `slice/inquiry`'s until the code is here.")
        kinds="`intake/capture`, `intake/interpretation`, `intake/review`, `intake/text`, `kernel/authority`, `kernel/grammar`, `kernel/ops`, `kernel/scheduler`, `slice/bias`, `slice/content`, `slice/question-reading` and `substrate/entities`"
    r("`slice/inquiry`, for every item. No third-party",f"`slice/inquiry`, for every item passed on; `kernel/store`, for the declaration and the readings; and for the types of what the start is given, {kinds}. No third-party")
    open(f,"w").write(s)
