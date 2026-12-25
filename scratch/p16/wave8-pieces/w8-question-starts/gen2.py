import json,os
R="/home/user/w8-question-starts/"
def ed(p,*prs):
    s=open(R+p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,a,s.count(a)); s=s.replace(a,b)
    open(R+p,"w").write(s)
ed("packages/app/plane/src/own.ts",
 ('import { CASE_DRAFTS_PACKAGE, CASE_DRAFTS_READINGS } from "@civicsmith/slice-case-drafts";\n','import { CASE_DRAFTS_PACKAGE, CASE_DRAFTS_READINGS } from "@civicsmith/slice-case-drafts";\nimport { CITING_PACKAGE, CITING_READINGS } from "@civicsmith/slice-citing";\n'),
 ('} from "@civicsmith/slice-publication";\n','} from "@civicsmith/slice-publication";\nimport { QUESTION_READING_PACKAGE, QUESTION_READING_READINGS } from "@civicsmith/slice-question-reading";\n'),
 ("  PUBLIC_READ_PACKAGE,\n  INQUIRY_PACKAGE,\n","  PUBLIC_READ_PACKAGE,\n  INQUIRY_PACKAGE,\n  QUESTION_READING_PACKAGE,\n  CITING_PACKAGE,\n"),
 ("  INQUIRY_READINGS,\n  CONTRADICTION_READINGS,\n","  INQUIRY_READINGS,\n  QUESTION_READING_READINGS,\n  CITING_READINGS,\n  CONTRADICTION_READINGS,\n"))
ed("packages/app/plane/src/compose.ts",
 ('import { bindQuestionOpener, VERSION_WORK } from "@civicsmith/slice-citing";','import { bindQuestionOpener, CITING_PACKAGE, startCiting, VERSION_WORK } from "@civicsmith/slice-citing";'),
 ('''  citedReader,
  restingReader as inquiryResting,
  purposeWordsReader,
  questionCheck,
} from''','''  citedReader,
  restingReader as inquiryResting,
  purposeWordsReader,
  QUESTION_READING_PACKAGE,
  questionCheck,
  startQuestionReading,
} from'''),
 ('''  const contradictions = kept(
    startContradiction({''','''  const reading = kept(
    startQuestionReading({
      ...holds(QUESTION_READING_PACKAGE),
      ...common,
      record: recordOf(QUESTION_READING_PACKAGE),
      dimension: dimensionOf(QUESTION_READING_PACKAGE),
      dimensions,
      inquiries,
      contents,
      capturing,
      reviewing,
      sources,
      publication,
      entities,
      norms,
      obligations,
      analysis,
    }),
  );
  const citing = kept(
    startCiting({
      ...holds(CITING_PACKAGE),
      ...common,
      inquiries,
      reading,
      contents,
      capturing,
      reviewing,
      text,
      interpreting,
      entities,
      bias,
    }),
  );
  const contradictions = kept(
    startContradiction({'''),
 ("bindQuestionOpener(inquiries,","bindQuestionOpener(citing,"),
 ("questions: questionCheck(inquiries)","questions: questionCheck(reading)"),
 ("registerQuestionCheck(credentials.root, questionCheck(inquiries))","registerQuestionCheck(credentials.root, questionCheck(reading))"),
 ("inquiryResting(inquiries)","inquiryResting(reading)"),
 ("purposeWordsReader(inquiries)","purposeWordsReader(reading)"),
 ("citedReader(inquiries)","citedReader(reading)"))

deps=["found/civil-time","intake/capture","intake/interpretation","intake/review","intake/sources","intake/text","intake/withholding","kernel/authority","kernel/credentials","kernel/dimension","kernel/grammar","kernel/notice","kernel/ops","kernel/record","kernel/scheduler","kernel/store","kernel/work","slice/bias","slice/citing","slice/content","slice/inquiry","slice/publication","slice/question-reading","substrate/analysis","substrate/entities","substrate/norms","substrate/obligations"]
D=R+"tools/world-questions/"; os.makedirs(D+"src",exist_ok=True)
pj=json.load(open(R+"tools/world-acquisition/package.json"))
pj["name"]="@civicsmith/world-questions"
pj["dependencies"]={"@civicsmith/"+d.replace("/","-"):"workspace:*" for d in deps}
open(D+"package.json","w").write(json.dumps(pj,indent=2)+"\n")
ts=json.load(open(R+"tools/world-acquisition/tsconfig.json"))
refs=",\n".join('    { "path": "../../packages/%s" }'%d for d in deps)
open(D+"tsconfig.json","w").write('''{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "outDir": "dist",
    "rootDir": "."
  },
  "include": ["src"],
  "references": [
'''+refs+'''
  ]
}
''')
open(D+"src/start.ts","w").write('''// The one starter of `slice/inquiry`, `slice/question-reading` and `slice/citing`, for every test's world: each over the
// holds the world gives it. A world says what is true in it, and takes the three handles and what the family makes for
// others; which of the three needs what, and which starts first, stands here alone. It stands apart from `tools/world`,
// which rests on packages whose own tests start inquiry.
import type { Jurisdiction } from "@civicsmith/found-civil-time";
import type { Capturing } from "@civicsmith/intake-capture";
import type { Interpreting, PurposeWordsReader } from "@civicsmith/intake-interpretation";
import type { Reviewing } from "@civicsmith/intake-review";
import type { Sources } from "@civicsmith/intake-sources";
import type { TextKeeping } from "@civicsmith/intake-text";
import type { RestingReader } from "@civicsmith/intake-withholding";
import type {
  ActiveMemberReader,
  ContributeReader,
  HiddenReader,
  PositionReader,
  ProjectFence,
} from "@civicsmith/kernel-authority";
import type { QuestionCheck } from "@civicsmith/kernel-credentials";
import type { DimensionHold, DimensionsReader } from "@civicsmith/kernel-dimension";
import type { ItemHold, ItemKind } from "@civicsmith/kernel-notice";
import type { CallContext, PackageOps } from "@civicsmith/kernel-ops";
import type { BundleType, ProjectReader, RecordHold } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Clock,
  MeaningScope,
  OwnerReadings,
  PackageDeclaration,
  PackageName,
  PackageStore,
  Randomness,
} from "@civicsmith/kernel-store";
import type { WorkHold } from "@civicsmith/kernel-work";
import type { Bias } from "@civicsmith/slice-bias";
import {
  bindQuestionOpener,
  CITING_PACKAGE,
  CITING_READINGS,
  type Citing,
  type QuestionOpener,
  startCiting,
  VERSION_WORK,
} from "@civicsmith/slice-citing";
import type { CitedReader, Contents } from "@civicsmith/slice-content";
import {
  type DemandKindReader,
  INQUIRY_ITEMS,
  INQUIRY_PACKAGE,
  INQUIRY_READINGS,
  INQUIRY_TYPES,
  type Inquiries,
  type OwnMatterReader,
  startInquiry,
} from "@civicsmith/slice-inquiry";
import type { Publication } from "@civicsmith/slice-publication";
import {
  citedReader,
  purposeWordsReader,
  QUESTION_READING_PACKAGE,
  QUESTION_READING_READINGS,
  type QuestionReading,
  questionCheck,
  restingReader,
  startQuestionReading,
} from "@civicsmith/slice-question-reading";
import type { Analysis } from "@civicsmith/substrate-analysis";
import type { Entities } from "@civicsmith/substrate-entities";
import type { Norms } from "@civicsmith/substrate-norms";
import type { Obligations } from "@civicsmith/substrate-obligations";

/** One package of the family, as a world is asked for its holds. */
export type OfTheFamily = PackageDeclaration<MeaningScope>;

type Bundles = readonly BundleType[];
type Kinds = readonly (typeof VERSION_WORK)[];
type ItemKinds = readonly ItemKind<string>[];

/** What a world gives. The first five make a package's own holds by its declaration, and each is asked at most once for
 *  each package. */
export type QuestionFamilyGiven = {
  readonly holds: (of: OfTheFamily) => {
    readonly store: PackageStore;
    readonly ops: PackageOps;
    readonly scheduler: SchedulerHold;
  };
  readonly recordOf: (of: OfTheFamily, bundles: Bundles) => RecordHold;
  readonly dimensionOf: (of: OfTheFamily) => DimensionHold;
  readonly workOf: (of: OfTheFamily, kinds: Kinds) => WorkHold;
  readonly itemsOf: (of: OfTheFamily, kinds: ItemKinds) => ItemHold;
  readonly dimensions: DimensionsReader;
  readonly contents: Contents;
  readonly capturing: Capturing;
  readonly reviewing: Reviewing;
  readonly text: TextKeeping;
  readonly interpreting: Interpreting;
  readonly sources: Sources;
  readonly bias: Bias;
  readonly publication: Publication;
  readonly entities: Entities;
  readonly norms: Norms;
  readonly obligations: Obligations;
  readonly analysis: Analysis;
  readonly contribute: ContributeReader;
  readonly position: PositionReader;
  readonly fence: ProjectFence;
  readonly hidden: HiddenReader;
  readonly owners: ProjectReader;
  readonly activeMember: ActiveMemberReader;
  readonly ownMatter: OwnMatterReader;
  readonly demandKinds: DemandKindReader;
  readonly jurisdiction: () => Jurisdiction;
  readonly clock: Clock;
  readonly randomness: Randomness;
  readonly whole: () => CallContext;
};

/** The three handles, one thrice for now, and what the family makes for the packages beneath and above it. A world
 *  registers the readers it needs itself, since some leave one out on purpose. */
export type QuestionFamily = {
  readonly inquiries: Inquiries;
  readonly reading: QuestionReading;
  readonly citing: Citing;
  /** For `registerCited` of `slice/content`. */
  readonly cited: CitedReader;
  /** For `registerRestingReader` of `intake/withholding`, under each name of `QUESTION_FAMILY_RESTING`. */
  readonly resting: RestingReader;
  /** For `registerPurposeWords` of `intake/interpretation`. */
  readonly purposeWords: PurposeWordsReader;
  /** For `registerQuestionCheck` of `kernel/credentials`. */
  readonly questionCheck: QuestionCheck;
  /** Makes a package's hold on the questions it opens. Asked once for each package. */
  readonly openerOf: (owner: PackageName) => QuestionOpener;
};

const INQUIRY = { of: INQUIRY_PACKAGE, bundles: INQUIRY_TYPES, kinds: [VERSION_WORK], items: INQUIRY_ITEMS };
const QUESTION_READING = { of: QUESTION_READING_PACKAGE, bundles: [], kinds: [], items: [] };
const CITING = { of: CITING_PACKAGE, bundles: [], kinds: [], items: [] };

/** What a start made; a refusal ends the test and shows itself whole. */
function made<T>(started: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string }): T {
  if (!started.ok) throw new Error(`the question family was refused: ${JSON.stringify(started)}`);
  return started.value;
}

/** Starts the family over what a world gives, in the order the composition root starts it. */
export function startQuestionFamily(given: QuestionFamilyGiven): QuestionFamily {
  const { holds, recordOf, dimensionOf, workOf, itemsOf, ...rest } = given;
  const inquiries = made(
    startInquiry({
      ...rest,
      ...holds(INQUIRY.of),
      record: recordOf(INQUIRY.of, INQUIRY.bundles),
      dimension: dimensionOf(INQUIRY.of),
      work: workOf(INQUIRY.of, INQUIRY.kinds),
      items: itemsOf(INQUIRY.of, INQUIRY.items),
    }),
  );
  const reading = made(
    startQuestionReading({
      ...rest,
      ...holds(QUESTION_READING.of),
      record: recordOf(QUESTION_READING.of, QUESTION_READING.bundles),
      dimension: dimensionOf(QUESTION_READING.of),
      inquiries,
    }),
  );
  const citing = made(startCiting({ ...rest, ...holds(CITING.of), inquiries, reading }));
  return {
    inquiries,
    reading,
    citing,
    cited: citedReader(reading),
    resting: restingReader(reading),
    purposeWords: purposeWordsReader(reading),
    questionCheck: questionCheck(reading),
    openerOf: (owner) => made(bindQuestionOpener(citing, owner)),
  };
}

/** The declarations of the family, for the lists a world keeps: what it binds, and what a package above depends on. */
export const QUESTION_FAMILY: readonly OfTheFamily[] = [INQUIRY.of, QUESTION_READING.of, CITING.of];

/** Each with the bundles, the kinds of work and the kinds of items that its holds are made with, for a world that makes
 *  its holds from lists of its own. */
export const QUESTION_FAMILY_HOLDS: readonly {
  readonly of: OfTheFamily;
  readonly bundles: Bundles;
  readonly kinds: Kinds;
  readonly items: ItemKinds;
}[] = [INQUIRY, QUESTION_READING, CITING];

/** The packages of the family whose own things may rest on a document, for the `resting` a world gives
 *  `startCaptureFamily`: one named there whose reader is never registered would let no document be limited. */
export const QUESTION_FAMILY_RESTING: readonly PackageName[] = [INQUIRY.of.name];

/** What the family's exported rows name, in the order of the declarations, for a world that makes an export or puts one
 *  back. */
export const QUESTION_FAMILY_READINGS: readonly OwnerReadings[] = [
  INQUIRY_READINGS,
  QUESTION_READING_READINGS,
  CITING_READINGS,
];
''')

ed("pnpm-workspace.yaml",('  - "tools/world-published"\n','  - "tools/world-published"\n  - "tools/world-questions"\n'))
ed("biome.json",('      "tools/world-published/**",\n','      "tools/world-published/**",\n      "tools/world-questions/**",\n'))
ed(".github/workflows/ci.yml",("|world-published|","|world-published|world-questions|"))
ed("docs/engineering/substrate/workflows/move-imports.mjs",('"tools/world-published", ','"tools/world-published", "tools/world-questions", '))
ed("tools/world/package.json",('    "@civicsmith/world-published": "workspace:*",\n','    "@civicsmith/world-published": "workspace:*",\n    "@civicsmith/world-questions": "workspace:*",\n'))
for p,pre in (("tools/template/","../../../"),("packages/ui/feed/","../../../../../tools/")):
    ed(p+"turbo.json",('/tools/world-published/src/**",\n','/tools/world-published/src/**",\n        "$TURBO_ROOT$/tools/world-questions/src/**",\n'))
    x='    {\n      "path": "%sworld-sources"\n    },\n'%pre
    ed(p+"test/workers/tsconfig.json",(x,x+x.replace("sources","questions")))
ed("tools/template/README.md",
 ("- `slice-inquiry`: `inquiriesOf`: `opened`","- `slice-inquiry`: `inquiriesOf`, `questionReadingOf`, `citingOf`, the handles of `slice/inquiry`, `slice/question-reading` and `slice/citing`; `openerOf`, a package's hold on the questions it opens: `opened`"),
 ("starts four more families","starts five more families"),
 ("`placeEntry`, and each step alone.\n","`placeEntry`, and each step alone.\n- `startQuestionFamily` of `tools/world-questions`: `slice/inquiry`, `slice/question-reading` and `slice/citing`; gives `inquiries`, `reading` and `citing`, the four readers to register, and `openerOf`.\n"))
ed("tools/world/src/slice-contradiction.ts",
 ('import { bindQuestionOpener } from "@civicsmith/slice-citing";\n',''),
 ("value(bindQuestionOpener(inquiriesOf(w), CONTRADICTION_PACKAGE.name))","openerOf(w, CONTRADICTION_PACKAGE.name)"),
 ('import { inquiriesOf } from','import { inquiriesOf, openerOf } from'))
s=open(R+"tools/world/src/slice-inquiry.ts").read()
a=s.index("export const inquiriesOf"); b=s.index("/** Has a member ask a question")
s=s[:a]+'''/** Inquiry and the packages that share its work, with what they make for the packages beneath registered. */
const started = starter("slice-inquiry", (w) => {
  const { authority } = w;
  const family = startQuestionFamily({
    holds: (of) => w.holds(of),
    recordOf: (of, types) => w.holds(of).record(types),
    dimensionOf: (of) => dimensionOf(w, of),
    workOf: (of, kinds) => w.holds(of).work(kinds),
    itemsOf: (of, kinds) => w.holds(of).items(kinds),
    dimensions: everyDimension(w),
    contents: contentsOf(w),
    capturing: capturingOf(w),
    reviewing: reviewingOf(w),
    text: textKeepingOf(w),
    interpreting: interpretingOf(w),
    sources: sourcesOf(w),
    bias: biasOf(w),
    publication: publicationOf(w),
    entities: entitiesOf(w),
    norms: normsOf(w),
    obligations: obligationsOf(w),
    analysis: analysisOf(w),
    contribute: authority.contribute,
    position: authority.position,
    fence: authority.fence,
    hidden: authority.hidden,
    owners: authority.owners,
    activeMember: authority.activeMember,
    ownMatter: authority.ownMatter,
    demandKinds: w.demandKinds,
    jurisdiction: w.jurisdiction,
    clock: w.clock,
    randomness: w.randomness,
    whole: w.whole,
  });
  for (const name of QUESTION_FAMILY_RESTING)
    if (w.resting.includes(name)) value(registerRestingReader(withholdingOf(w), name, family.resting));
  value(registerQuestionCheck(credentialsOf(w).root, family.questionCheck));
  value(registerPurposeWords(interpretingOf(w), family.purposeWords));
  value(registerCited(contentsOf(w), family.cited));
  return family;
});
/** Questions: asking one, and what the team does with it as a whole. */
export const inquiriesOf = (w: World) => started(w).inquiries;
/** What a question is worth, and what a member reads of it. */
export const questionReadingOf = (w: World) => started(w).reading;
/** What members do with a question's evidence. */
export const citingOf = (w: World) => started(w).citing;
/** Makes a package's hold on the questions it opens, by its declared name. Asked once for each package. */
export const openerOf = (w: World, owner: PackageDeclaration["name"]) => started(w).openerOf(owner);

'''+s[b:]
for x,y in ((''' import { registerPurposeWords'''[1:],'import { registerPurposeWords'),):
    pass
def one(a,b):
    global s
    assert s.count(a)==1,(a,s.count(a)); s=s.replace(a,b)
one("  VERSION_WORK,\n",""); one("  INQUIRY_ITEMS,\n  INQUIRY_PACKAGE,\n  INQUIRY_TYPES,\n",""); one("  startInquiry,\n","")
one('''import {
  citedReader,
  purposeWordsReader,
  questionCheck,
  readQuestion,
  restingReader,
} from "@civicsmith/slice-question-reading";
''','''import { readQuestion } from "@civicsmith/slice-question-reading";
import { QUESTION_FAMILY_RESTING, startQuestionFamily } from "@civicsmith/world-questions";
''')
one('import type { Id } from "@civicsmith/kernel-grammar";\n','import type { Id } from "@civicsmith/kernel-grammar";\nimport type { PackageDeclaration } from "@civicsmith/kernel-store";\n')
open(R+"tools/world/src/slice-inquiry.ts","w").write(s)
