import {WITHHELD,DOOR,REFUSAL} from "./shared.mjs";
import {byName} from "./lib.mjs";
export const file="slice-case-checks";
export const head=`// The contract of \`slice/case-checks\`: a case composed from a draft and from the record, and every check a publication makes, judged before anyone signs. It holds what owners acknowledged and nothing else of a case: what it composes is given to whoever asked and kept by nobody here.
//
// Every check before a signature has its one home here, in one table (\`CHECKED\`), and one function runs it (\`judgeCase\`), so what an owner is told beforehand, what refuses a preparation and what signing asks again are the same. Of a document, a source, a credit or an hour it works out nothing: it states what \`slice/case-evidence\` answers. A case prepared and held is kept by \`slice/case-preparation\`, which asks this package whether it still stands. What the published record would refuse is \`slice/publication\`'s to say, and is asked here before the first step of signing.
//
// The form of a case is \`slice/case-document\`'s, and the checks anybody can run on it \`slice/case-judging\`'s; the words of a draft are \`slice/case-drafts\`', and the copy its readers are given \`slice/review-copies\`', whose slot this package fills. It lives in a project's scope, so every act and read names the project, and the handle holds none.
//
// Rule: whose sight. A case is composed under the sight of the owner who prepares it. What they may not see is never put in it, and never passed over in silence: it is wanted (\`in_your_sight\`), by the draft's own entry and no more. What can't be read is a fault or a want, never a pass and never an empty part.
//
${DOOR}
//
${WITHHELD}
//
${REFUSAL} A fault, a want or a notice that would tell of a person, a source, a tie or a court order is told to owners alone, and none says who a source or an unnamed member is, why a timestamp may not be shown, or that a member has left.`;
const vc=byName.get("VoidCause").text;
const arms=vc.slice(vc.indexOf("export type VoidCause ="))
 .replace("export type VoidCause =","export type MovedCause =")
 .replace(/  \/\*\* A later preparation[\s\S]*?  \| "ended"\n/,"");
if(arms.includes('"ended"'))throw new Error("VoidCause");
const q=(s,a,b)=>{if(s.split(a).length!==2)throw new Error("VoidCause "+a);return s.replace(a,()=>b);};
let moved=arms;
moved=q(moved,"/** A finding it pins is at another version, or concluded by the project no longer. */","/** A finding it pins is at another version, or its strength reads otherwise, or the project concludes it no\n   *  longer. */");
moved=q(moved,"or what the case says of how one it\n   *  withholds knows.","or who knows one the\n   *  case withholds, how that one knows, or what shows their document genuine.");
moved=q(moved,'| "bar_changed"\n','/** The project declared another bar. */\n  | "bar_changed"\n');
moved=q(moved,"outcome was carried to the case, withdrawn, or came to hold or not to. */","outcome was carried to the case, withdrawn, or came to hold or not to. One that waits for a held case to be\n   *  published changes nothing of a case that leaves it out, until it waits no more. */");
const u=x=>x.length?x.map(y=>`"${y}"`).join(" | "):"never";
const row=(name,wants,voids,told,asOf,last)=>`  readonly ${name}: CheckedLine<${u(wants)}, ${u(voids)}, ${u(told)}, "${asOf}", ${last}>;`;
const R=[
["counsel_matter",[],["counsel_matter"],["now"],"now",true],
["finding_moved",[],["finding_moved","bar_changed"],["stances","questions"],"now",true],
["contradiction_undisclosed",["conflict_acknowledged"],["conflict_moved"],["conflicts","acknowledged"],"now",true],
["material_not_in_use",[],["material_removed"],["file_use","removals","questions"],"now",true],
["source_not_consented",[],["source_lapsed"],["sources","now"],"now",true],
["withheld_source_misstated",["knows_source","genuine_stated"],["source_lapsed"],["sources","evidence"],"now",true],
["self_attested_misstated",[],["check_fails"],["acknowledged"],"prepared",true],
["withdrawal_waiting",[],["source_lapsed"],["now"],"now",true],
["person_without_basis",["credit","credit_asked","own_matter_stated"],["credit_changed","check_fails"],["evidence","acknowledged","now"],"now",true],
["acceptance_lapsed",[],["acceptance_lapsed"],["imports"],"now",true],
["statement_repeated",[],["edition_overtaken"],["published"],"now",true],
["copy_outdated",[],["copy_lapsed"],["pinned"],"now",true],
["home_details_unchecked",["home_details_check","cover"],["copy_lapsed"],["evidence"],"now",true],
["home_detail_told",[],["check_fails"],["pinned"],"now",false],
["unpublished_reference",[],["check_fails"],["published"],"now",true],
["independence_misstated",[],["check_fails"],["questions","sources","pinned"],"now",false],
["edition_misstated",[],["edition_overtaken","order_moved"],["published"],"now",true],
["tie_undisclosed",[],["check_fails"],["pinned"],"now",true],
["standard_misstated",[],["standard_changed"],["norms"],"now",true],
["stake_misstated",[],["stake_changed"],["now"],"now",true],
["extract_misstated",[],["register_changed"],["rows"],"now",true],
["calculation_misstated",[],["calculation_changed"],["pinned"],"now",true],
["actions_misstated",[],["actions_changed"],["outward_acts"],"now",true],
["determination_misstated",[],["determination_changed"],["determinations"],"now",true],
["outcome_misstated",[],["determination_changed"],["determinations"],"now",true],
["lens_misstated",[],["lens_changed"],["lens"],"now",true],
["searched_misstated",[],[],[],"prepared",false],
["machine_drafts_misstated",[],[],[],"prepared",false],
["framing_carried",["factual_only"],[],[],"prepared",false],
["not_publishable",[],["order_moved","edition_overtaken","preparer_changed"],["published","now"],"now",true],
["material_not_presentable",["photo_check","copy","other_material"],["copy_lapsed"],["pinned"],"now",true],
["withheld_source_unexplained",["how_they_know"],["source_lapsed"],["evidence"],"now",true],
["self_attested_undisclosed",["self_attested_acknowledged"],["check_fails"],["acknowledged"],"prepared",true],
["chain_incomplete",["in_your_sight"],["preparer_changed"],["now"],"now",true],
["acceptance_incomplete",["acceptance_words"],["acceptance_lapsed"],["imports"],"now",true],
["metadata_missing",["team_address"],[],[],"prepared",false],
];
export const comments={
"the checks":`// Three lists, and one table over them. A fault is a check that fails, by its code; a want is what the case can't state yet, and names the check it would fail; a notice stops nothing. \`CHECKED\` has the checks that need the record, what the published record would refuse, and those of the document that a want stands for. Every other check of the document is judged over its text, which doesn't change.`,
"composing it":`// What a case is composed of is read once and stated from that. What moves is told by three kinds of thing, and what a case rests on (\`CasePins\`) keeps one for each cause: a feed's position, read before anything is composed, so that nothing slips between; the act by which a thing came to stand so, and not what it says, so that a change undone is seen; or how it stood, of what its owner keeps no feed of, which is seen only if it stands otherwise at a look.`,
"the slots higher packages fill":`// \`slice/action-dates\` fills the first of these and \`slice/determinations\` the second. Until each has, no case is prepared: the parts it would give can't be read, and are wanted as such.`};
export const sections=[
{name:"starting",items:["RegistrationRefused","CASE_CHECKS_PACKAGE","CASE_CHECKS_READINGS","Checking","CaseChecksStart","startCaseChecks","caseChecksRebuild"]},
{name:"what an owner acknowledges",items:["NotAskedAgain","Acknowledged","acknowledgeForCase"]},
{name:"the checks",items:["FaultPlace","CaseFault","ConflictStated","Wanted","CaseWant","MovedCause","MoveTold","CheckedLine","CheckTable","EachOnce","CHECKED","WANTED_AS","UNREAD_AS","CHECK_VOIDS","OnlyAReader","Waiting","CaseNotice","FindingWeighed","DocumentShown","ConcernsShown"]},
{name:"composing it",items:["CasePins","CaseAsked","CaseComposed","composeCase"]},
{name:"judging it",items:["CaseKept","CaseJudged","judgeCase","MovedMark","CaseMoved","whatMoved","judgeCaseNow","seenOfCase"]},
{name:"once it is published",items:["caseWasPublished","tellOutcomes"]},
{name:"removing what may not be held",items:["ChecksPosition","expungeFromChecks","checksExpungedUnderHold","acknowledgedAfter"]},
{name:"the slots higher packages fill",items:["OutwardActsReader","SlotMoved","OutwardActsForCases","OutwardActsRegistered","registerOutwardActs","RecordEvidence","StatedInCase","DeterminationsForCases","DeterminationsRegistered","registerDeterminations"]},
{name:"what others are told",items:["LateDisclosureCode"]},
];
export const priv=["FaultPlace","CheckTable","EachOnce"];
export const E={
acknowledgeForCase:{why:"what it does while a home of the fact is another package's; the reason goes by this package's own act",doc:[["ends when that moves.","ends when that moves. Something asked for again that came since ends no acknowledgment of a case already prepared, which states what it could show as it was prepared."]]},
CaseFault:{why:"C2 (`nrqwadcb6`): what the published record would refuse is told before the first step of signing",
 doc:[["though the owner may see it.","though the owner may see it.\n\n`not_publishable` is that the published record would refuse the case as it stands (`foreseeEdition` of `slice/publication`), by its own reason `why`, and, where a docket entry stands in the way, which (`order`): a document or words that a court order names, or a document that was deleted as unlawful to hold and that no owner let in again. Each is told whichever edition it is, since a next edition is judged by its documents and never by what an earlier one was allowed. Where the reason lies behind a document, in the archive it was cut from or the file its row came from, the document is named and not what is behind it. It is told to owners alone. The finding does without the document, or an owner acts on the entry in the docket."]],
 codeRep:[['    } & FaultPlace)\n);','    } & FaultPlace)\n  | ({\n      readonly check: "not_publishable";\n      readonly why: EditionRefusal;\n      readonly order: OrderRef | null;\n      readonly name: null;\n      readonly hour: null;\n    } & FaultPlace)\n);']],canonAdd:["7g44pt","xxcn1b","t5w5rx"]},
Wanted:{why:"C9 (a): a word for a withheld source's document whose member hasn't said whether they know the source; and what shows a document genuine without its words (`GenuineKept`)",
 codeRep:[["  /** The project is a member's own matter, and its owner","  /** A member whose word for a document the case would carry, and who may see its withheld source, hasn't said whether\n   *  they know who that is, which the case states. It is asked of them (`askForCredits`), and is met by `sayKnowsSource`\n   *  of `intake/sources`. Whose word it is is not said. */\n  // canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it\n  | { readonly want: \"knows_source\"; readonly for: { readonly attested: Id<string> } }\n  /** What shows this document genuine came without its words from another copy of the team's (`GenuineKept` of\n   *  `intake/sources`), so a member states it again before the case can. */\n  // canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it\n  | { readonly want: \"genuine_stated\"; readonly document: Id<string> }\n  /** The project is a member's own matter, and its owner"]]},
CaseWant:{why:"the two new wants are the owners' alone",doc:[["which tells that somebody unnamed gave it, a conflict,","who knows that source and what shows their document genuine, which tell that somebody unnamed gave it, a conflict,"]]},
WANTED_AS:{why:"read from the one table, so that no want can stand in one and lack in the other; `knows_source` and `genuine_stated` with it",doc:[["How a withheld source knows has a check of its own.","It is read from `CHECKED`."]],
 codeAll:`export declare const WANTED_AS: {
  readonly [W in Exclude<Wanted["want"], "readable">]: {
    readonly [C in keyof typeof CHECKED]: W extends (typeof CHECKED)[C]["wants"][number] ? C : never;
  }[keyof typeof CHECKED];
};`},
CHECK_VOIDS:{why:"read from the one table; C9 (b) (`nq3g8n7s6`): `finding_moved` has the cause `bar_changed`; a source's misstatement has the cause that tells of it",
 docAll:"For each check that needs the record, the causes a held case is void by once that check would fail, read from `CHECKED`. Every check a second judging could refuse has one, so no case that signing would refuse is told as held. The three with none are judged of the moment and the words the case was prepared with, which don't move: what was searched, which of its parts began as a machine's draft, and which of its sentences were framed. A want that comes to be is a cause by its check; a part that can't be read is `undetermined`.",
 codeAll:`export declare const CHECK_VOIDS: { readonly [C in RecordCheck]: (typeof CHECKED)[C]["voids"] };`},
CaseNotice:{why:"who said a document is genuine, for the owner alone (`OWED.md`); an edition from which something was taken (item 606); a side read in part (`w9-contradiction-contracts`); what was expunged of a publisher (`OWED.md`)",
 codeRep:[
 ["  /** A document was fetched signed in, so it may","  /** What shows a withheld source's document genuine, and the member who said so, whom the case never names: whether it\n   *  is independent of the source and of the team is the owner's to judge. */\n  // canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it\n  | {\n      readonly notice: \"shown_genuine_by\";\n      readonly document: Id<string>;\n      readonly shown: ShownGenuine;\n      readonly by: Actor;\n    }\n  /** Something was taken for cause from the last edition of this case, which stands: a document destroyed, or something\n   *  a court order withholds; by which entries. This edition is judged by its own documents (`not_publishable`). */\n  // canon:7jqj2r — An expunging reaches live state and what comes after, not past editions\n  | { readonly notice: \"taken_from_the_last\"; readonly at: EditionRef; readonly by: AsData<RemovedFrom[\"by\"]> }\n  /** A document was fetched signed in, so it may"],
 ["whether the other side is one the owner may not see; and who acknowledged it.","whether the other side is one the owner may not see; whether more stands, or may, in a side they\n   *  may see than was read; and who acknowledged it."],
 ["      readonly unseen: boolean;\n      readonly acknowledged: Acknowledged;","      readonly unseen: boolean;\n      readonly readInPart: boolean;\n      readonly acknowledged: Acknowledged;"],
 ["and how many issues flagged on it are\n   *  open, each of which the case states.","how many issues flagged on it are\n   *  open, and whether its publisher's identity or declared stake was expunged here, each of which the case states."],
 ["      readonly openIssues: number;","      readonly openIssues: number;\n      readonly publisherRemoved: boolean;"],
 ]},
DocumentShown:{why:"none"},
OutwardActsReader:{why:"which package fills it since the split of `slice/action`",doc:[["What the package that keeps the team's outward acts says of a project for its case:","What `slice/action-dates` says of a project's outward acts for its case:"]]},
registerOutwardActs:{why:"C5 (b) (`npg7vb2t8`): a reader that never tells that something moved can't serve a cause that is for good",
 docAll:"Takes the handle and what `slice/action-dates` gives, and registers it; there is one. Until it is, the record of actions cannot be read, so no case is prepared: one that said the team did nothing might not be true. A build without that package is given one that answers no acts and that nothing moved.",
 codeRep:[["reader: OutwardActsReader","given: OutwardActsForCases"]]},
StatedInCase:{why:"C5 (a) (`npg7vb2t8`): what another team's finding comes to is a promise beneath (`acceptedWork` of `slice/import`)",
 doc:[["`null` where no acceptance is in force;","`null` where no acceptance is in force, which alone is waited for;"]],codeRep:[["=> AcceptedWork | null;","=> Promise<AcceptedWork | null>;"]]},
DeterminationsForCases:{why:"C5 (a), C4 (`n1psj4xka`): `read` is a promise; one that waits isn't told as moved, and how a held case stands is never asked back",
 doc:[["\n- `published` takes a project,"," It is a promise, since what it states of another team's finding is one.\n- `published` takes a project,"],
 ["A second call changes nothing.","It is called once the closing of the case is committed, since `slice/determinations` lives in another scope, and again until it returned. A second call changes nothing."],
 ["and the position to ask from next.","and the position to ask from next; `null` where that can't be told, when no case is told as held. One that waits (`waiting`) isn't told, nor an outcome that does, since a case that states nothing of it is not changed by it; it is told once it waits no more. It goes by its own record alone and never asks how a prepared case stands: two held cases would else ask each other without end."]],
 codeRep:[["  ) => {\n    readonly determinations","  ) => Promise<{\n    readonly determinations"],["    readonly unseen: boolean;\n  } | null;","    readonly unseen: boolean;\n  } | null>;"],["  ) => { readonly moved: boolean; readonly next: string };","  ) => SlotMoved;"]]},
};
delete E.DocumentShown;
export const N={
CASE_CHECKS_PACKAGE:{why:"each piece declares its own",text:`/** What this package declares to the store and to ops: its name, a project's scope, its tables and its dependencies. What owners acknowledged, with their reasons, that something was expunged, and which outcomes are still to be told as published are exported. The secrets by which \`AsShown\` is made never are. None of its tables is a source's, and none holds a case or any part of one. */
// canon:vkf4bz — x
// canon:j69h1r — x
export declare const CASE_CHECKS_PACKAGE: PackageDeclaration<ProjectScope>;`},
CASE_CHECKS_READINGS:{why:"each piece has its own",text:`/** What the rows of this package name, for an export: no file. */
// canon:j69h1r — x
export declare const CASE_CHECKS_READINGS: OwnerReadings;`},
Checking:{why:"its handle; `Preparing` stays with `slice/case-preparation`",text:`/** The handle of this package, given by the composition root to \`slice/case-preparation\`, to the two packages that fill its slots, and to whoever reads a feed here. */
export type Checking = Branded<object, "Checking">;`},
CaseChecksStart:{why:"its start; C1: `docketSigning` for `registerLateDisclosures`, `docket` for `orderOver` and `unlawfulOver`, the stances' handle, `copies` for the composer's slot",text:`/** What this package is given at startup: its store handle, which names no project yet; its hold on ops; the handle of \`slice/case-evidence\`; those of the packages a case is composed from and judged by; authority's readers; the team's slug; the team's jurisdiction, by whose calendar and zone the days of the world are read (a period of a calculation, an event's day, a meeting's); the kinds of lawful demand; the clock and the randomness. An instant that would tell of an unnamed source is never read in that zone (\`momentOf\` of \`slice/case-evidence\`). */
// canon:kr2j97 — x
export type CaseChecksStart = {
  readonly store: ProjectScopes;
  readonly ops: PackageOps;
  readonly evidencing: Evidencing;
  readonly copies: ReviewCopies;
  readonly docketSigning: DocketSigning;
  readonly docket: PublicDocket;
  readonly publication: Publication;
  readonly publicRead: PublicRead;
  readonly stances: ProjectStances;
  readonly inquiries: Inquiries;
  readonly reading: QuestionReading;
  readonly contradictions: Contradictions;
  readonly importing: Importing;
  readonly registers: Registers;
  readonly network: Network;
  readonly bias: Bias;
  readonly looks: Looks;
  readonly contents: Contents;
  readonly renditions: Renditions;
  readonly withholding: WithholdingActs;
  readonly safety: FileSafety;
  readonly sources: Sources;
  readonly entities: Entities;
  readonly organisations: Organisations;
  readonly ties: Ties;
  readonly time: Time;
  readonly money: Money;
  readonly analysis: Analysis;
  readonly norms: Norms;
  readonly bindings: NormBindings;
  readonly standards: Standards;
  readonly obligations: Obligations;
  readonly contribute: ContributeReader;
  readonly position: PositionReader;
  readonly counselMatter: CounselMatterReader;
  readonly ownMatter: OwnMatterReader;
  readonly owners: ProjectReader;
  readonly stake: StakeReader;
  readonly team: TeamReader;
  readonly jurisdiction: () => Jurisdiction;
  readonly demandKinds: DemandKindReader;
  readonly clock: Clock;
  readonly randomness: Randomness;
};`},
startCaseChecks:{from:"startCasePreparation",why:"the two slots beneath are filled from here, with `sees`, `stands` and `mayShow` as `slice/review-copies` has them",text:`/** Takes what this package is given; gives \`slice/review-copies\` its composer (\`registerDraftComposer\`), by which a review copy shows the evidence of a draft and what is missing from it, and \`slice/docket-signing\` what a case signed today would have to disclose (\`registerLateDisclosures\`, in the codes of \`LateDisclosureCode\`); provides every op below; and returns the handle, or refuses. Called once by the composition root, at startup, after \`startCaseEvidence\`. It has no consumer.
 *
 *  The composer composes by \`composeCase\` and judges by \`judgeCase\`, all of it. It gives each thing wanted as the check it would fail (\`WANTED_AS\`, \`UNREAD_AS\`), and each fault and want with who may be told it (\`told\`). A member who has not said how they would be named is credited to the team in a copy, which names nobody, and the case is said to lack it. What a copy rested on it answers for by itself (\`stands\`, \`sees\`, \`mayShow\` of \`DraftComposer\`), waiting for nothing: what it can't tell may not be shown.
 *
 *  What a published case would have to disclose is told by a key that is the same each time, the code with the ids of the finding, the leg and the thing; and as \`null\`, never as nothing, where any part of it can't be told. */
// canon:g13t55 — x
// canon:ar00xf — x
export declare const startCaseChecks: (
  start: CaseChecksStart,
) => Outcome<
  Checking,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
>;`},
caseChecksRebuild:{why:"C7: positions only increase, and secrets never leave with a copy",text:`/** Takes the handle, and returns what is done over these tables once a team's copy is put back: the feed goes on past the last position given, and new secrets are drawn, so nothing shown before can be acknowledged by what it was then. An acknowledgment that came with the copy stands while its thing does. The composition root registers it with the package that puts a copy back. */
export declare const caseChecksRebuild: (checking: Checking) => OwnerRebuild;`},
MovedCause:{from:"VoidCause",why:"divided: what moved is told here, `replaced`, `ended` and `put_back` by `slice/case-preparation`, whose `VoidCause` is all of them; C9 (b), C4",text:`/** Why a check would no longer hold: what moved. \`edition_overtaken\` is that another edition of the case was published since, or another edition it states moved on; \`order_moved\`, that a court order on what it states or brings began or ended, or something it brings was deleted for cause, which says nothing of an edition. \`check_fails\` is a check with no cause of its own here, or one whose cause is told to owners alone: a person named without a basis, a tie, evidence that is not independent, or that this version of the program holds the text of a case to another form than the one it was prepared in. \`checkCase\` tells an owner which. */
// canon:4v8k5m — x
// canon:v61dms — x
// canon:19f91f — x
${moved}`},
MoveTold:{why:"one table of checks, each with the feed or position that tells it (BUILDERS.md, rule 13)",text:`/** What tells that something a check covers moved.
 *  - By a feed, one undone included: \`stances\` (\`projectChangedAfter\` of \`slice/project-stances\`), \`questions\` (\`questionsChangedAfter\` of \`slice/inquiry\`), \`conflicts\` (\`contradictionsChangedAfter\` of \`slice/contradiction\`), \`imports\` (\`importChangesAfter\` of \`slice/import\`), \`sources\` (\`attributionsChanged\` of \`intake/sources\`), \`file_use\` (\`useChangesAfter\` of \`intake/file-safety\`), \`removals\` (\`documentsGone\` of \`intake/withholding\` and \`observationsChangedAfter\` of \`slice/content\`), \`rows\` (\`rowsMovedAfter\` of \`slice/registers\`), \`norms\` (\`normsChangedAfter\` of \`substrate/norms\` and \`bindingsChangedAfter\` of \`substrate/norm-binding\`), \`lens\` (\`lensMovedAfter\` of \`slice/bias\`), \`published\` (\`movesAfter\` of \`slice/publication\`), \`evidence\` (\`evidenceMovedAfter\` of \`slice/case-evidence\`), \`outward_acts\` and \`determinations\` (the slots below), and \`acknowledged\` (what owners acknowledged here).
 *  - \`pinned\`: by the act, the copy or the mark its owner gives of how a thing stands, compared with the one the case was composed from, so that one undone is seen too: a photo's marks and a document's copy, a calculation with its checks, whether what it was given still reads the same, a tie disclosed to the project, and which legs share an origin.
 *  - \`now\`: by how the thing stands at each look, read at once and without a caller, since its owner tells of no change: a stake, the counsel mark, whether whoever prepared the case is an owner still, a withdrawal that waits. One made and undone between two looks goes unseen. */
// canon:4v8k5m — x
export type MoveTold =
  | "stances"
  | "questions"
  | "conflicts"
  | "imports"
  | "sources"
  | "file_use"
  | "removals"
  | "rows"
  | "norms"
  | "lens"
  | "published"
  | "evidence"
  | "outward_acts"
  | "determinations"
  | "acknowledged"
  | "pinned"
  | "now";`},
CheckedLine:{why:"the same",text:`/** One check's line in the table: \`wants\`, what is wanted where it would fail for want of something; \`voids\`, what a prepared case is void by once it fails; \`told\`, what tells of that; \`asOf\`, whether it is judged as things stand or as they stood when the case was prepared; and \`last\`, whether the last look asks it too, which waits for nothing. */
export type CheckedLine<W, V, T, A, L> = {
  readonly wants: readonly W[];
  readonly voids: readonly V[];
  readonly told: readonly T[];
  readonly asOf: A;
  readonly last: L;
};`},
CheckTable:{why:"the same: each check of the record has a row",text:`type CheckRow = CheckedLine<Wanted["want"], MovedCause, MoveTold, "now" | "prepared", boolean>;
type CheckTable = Readonly<Record<RecordCheck | "not_publishable", CheckRow>> &
  Readonly<Partial<Record<DocumentCheck, CheckRow>>>;`},
EachOnce:{why:"the same: a cause or a want without a check doesn't compile",text:`/** The table itself, where every cause and every want but an unreadable part stands in some row; else nothing. */
type EachOnce<T extends CheckTable> = {
  [C in keyof T]: T[C] extends CheckedLine<infer W, infer V, unknown, unknown, unknown> ? W | V : never;
}[keyof T] extends infer Met
  ? [Exclude<MovedCause | Exclude<Wanted["want"], "readable">, Met>] extends [never]
    ? T
    : never
  : never;`},
CHECKED:{why:"one table of checks: a check with no cause, or a cause with no check, doesn't compile",text:`/** The one table of the checks. Every function that judges a case goes by it, and a check, a cause or a want that lacks in it does not compile. A row with no cause is judged of the moment and the words the case was prepared with. What was lacking to confirm a document is judged as of then too: something that came since makes no case untrue. */
// canon:k69p2v — x
// canon:4v8k5m — x
export declare const CHECKED: EachOnce<{
${R.map(x=>row(...x)).join("\n")}
}>;`},
CasePins:{why:"ORDER.md, \"Contract first\": `composeCase` with its pins, which come of composing and are written by nobody by hand",text:`/** What a case rests on, as it was composed: of each cause in \`CHECKED\`, the feed's position, the act or how the thing stood; every id it reaches; each side its findings hold, by which a conflict is known to bear on it; and who prepared it. It is given with the case and kept by \`slice/case-preparation\`, which reads nothing in it; what the case rests on of its evidence stands beside it (\`EvidencePins\` of \`slice/case-evidence\`). It holds no words, no name and no source. */
// canon:4v8k5m — x
export type CasePins = Branded<JsonValue, "CasePins">;`},
CaseAsked:{why:"`composeCase`",text:`/** What a case is composed from: the draft whole; how far the rest of the project's thinking would be opened; the case and edition it is to be, \`null\` while a new case has no id; the work under which the owner attested their ties (\`attestTies\` of \`substrate/organisations\`), \`null\` for not yet; and the instant it is prepared. */
export type CaseAsked = {
  readonly draft: DraftWhole;
  readonly opens: OpenedTo;
  readonly as: EditionRef | null;
  readonly attested: Id<string> | null;
  readonly at: Instant;
};`},
CaseComposed:{why:"`composeCase`; the parts a review copy shows and those a prepared case is recorded with, from one composing",text:`/** A case composed: the document and its text, exactly as it would be signed, both \`null\` where something wanted leaves a part that can't be stated; the evidence in the form a review copy takes, what is not yet said left open; the draft's cites resolved; the entries of findings the caller can't see; everything wanted; the files it would carry; the calculations whose method notes it would publish, with who wrote each; and what it all rests on. */
export type CaseComposed = Pick<Composed, "evidence" | "cites" | "absent"> & {
  readonly asked: CaseAsked;
  readonly document: CaseDocument | null;
  readonly text: string | null;
  readonly wants: readonly CaseWant[];
  readonly files: readonly FileBehind[];
  readonly notes: readonly { readonly calculation: Id<"CALC">; readonly by: Actor }[];
  readonly pins: CasePins;
  readonly evidencePins: readonly EvidencePins[];
};`},
composeCase:{why:"ORDER.md, \"Contract first\": the document, its text, and what each part rested on",text:`/** Takes the handle, the context of a member's session and what a case is composed from, and composes it, or refuses. It reads every feed's position first, then what the case reaches (\`reachOf\` of \`slice/case-evidence\`), its material (\`materialOf\`) and its credits (\`creditOf\`), and the rest from its owners, and states each part from what it was answered. It writes nothing, draws no id and asks no outside service.
 *
 *  It is judged in that member's sight: of a finding they may not see in full it states nothing and wants \`in_your_sight\`. It waits for the project's stances, the chains, the copies, other teams' work, conflicts, a register's rows and what was determined; and asks last what each source may be shown for. While a new case has no id, or the owner has not attested, the text is composed as though it had one and they had, and says so to nobody but by \`asked\`.
 *
 *  A register's row is stated by \`extractOf\` of \`slice/registers\`. The address its file was served from is stated as \`null\` where the record no longer tells it, the document it was read from having been cut back or expunged, and never where the record still does; \`extract_misstated\` judges by the same. An instant is stated through \`momentOf\`. What is opened of the project's thinking comes from \`thinkingOf\` of \`slice/project-stances\`, which is given what the case withholds by the record's own digests, never the sealed ones. A bias statement's subject is stated by its name. */
// canon:1xppq4 — x
// canon:py1hj7 — x
// canon:8wzbyj — x
// canon:razm7v — x
// canon:tk2hrm — x
export declare const composeCase: (
  checking: Checking,
  ctx: CallContext,
  asked: CaseAsked,
) => Promise<Outcome<CaseComposed, NotASession | DraftUnknown | DraftPublished | DraftAside | CaseTooLarge>>;`},
CaseKept:{why:"`judgeCase` over a case prepared earlier: by its own text and pins, not by the draft",text:`/** A case as it was prepared, for judging again: the draft it came from; its text; the case and edition it is; how far the project would be opened; what it rests on; and when it was prepared. */
export type CaseKept = {
  readonly draft: DraftHere;
  readonly text: string;
  readonly as: EditionRef;
  readonly opens: OpenedTo;
  readonly pins: CasePins;
  readonly evidencePins: readonly EvidencePins[];
  readonly at: Instant;
};`},
CaseJudged:{why:"what one judging answers, for the op that shows it, the act that refuses by it and a copy",text:`/** A case judged: whether it may be published as it stands, but for the owner's word on their ties; every fault, those of the document in the order \`CHECKS\` lists them and then those of the record; everything wanted; everything the owner is shown; each document; the project's bar, \`null\` for none, and each finding against it; and whom it concerns. */
export type CaseJudged = {
  readonly ready: boolean;
  readonly faults: readonly CaseFault[];
  readonly wants: readonly CaseWant[];
  readonly notices: readonly CaseNotice[];
  readonly documents: readonly DocumentShown[];
  readonly bar: Bar | null;
  readonly findings: readonly FindingWeighed[];
  readonly concerns: readonly ConcernsShown[];
};`},
judgeCase:{why:"the drawing: `judge(composed, as of when)`; its name is free where `judge` is `kernel/record`'s",text:`/** Takes the handle, the context of the member who prepares or prepared a case, in their session, and the case, composed just now or kept, and runs every check of \`CHECKED\` and of the document over it, answering all of it and not the first fault. One composed is judged over what it was composed from; one kept is read anew, by the findings and versions it pins, whatever its draft says by now, and each check as of now or as of when it was prepared, as the table has it.
 *
 *  It asks the published record what it would refuse (\`foreseeEdition\` of \`slice/publication\`) and gives each as \`not_publishable\`; but for a new case that it has no id yet. What a case reaches and doesn't state, the archive or file behind a document, it asks of \`orderOver\` and \`unlawfulOver\` of \`slice/public-docket\`. A check that throws, or whose thing can't be read, is that check's fault or want, never passed over. Of a case composed that something wanted leaves without a document, it judges the parts that could be stated. It writes nothing and waits; \`slice/case-preparation\` therefore asks \`judgeCaseNow\` in the turn that writes. */
// canon:k69p2v — x
// canon:t404bk — x
// canon:8ghvb1 — x
// canon:7g44pt — x
export declare const judgeCase: (
  checking: Checking,
  ctx: CallContext,
  of: CaseComposed | CaseKept,
) => Promise<Outcome<CaseJudged, NotASession | DraftUnknown>>;`},
MovedMark:{why:"`whatMoved`: a read goes on from what was dealt with, so it stays short",text:`/** How far everything that moved has been dealt with for one prepared case, over all the feeds; opaque. */
export type MovedMark = Branded<JsonValue, "MovedMark">;`},
CaseMoved:{why:"`whatMoved`; C3 (`n6h98r47s`): a change whose bearing isn't worked out is told as such",text:`/** What moved for a prepared case: every cause found; the findings concerned; \`untold\`, whether something could not be read, or moved in a way whose bearing on the case only its preparer's own session can work out; and how far this look went. */
// canon:8ghvb1 — x
export type CaseMoved = {
  readonly causes: readonly MovedCause[];
  readonly findings: readonly QuestionId[];
  readonly untold: boolean;
  readonly mark: MovedMark;
};`},
whatMoved:{why:"the drawing: the causes, known here alone; C3, C4",text:`/** Takes the handle, a prepared case and how far it was dealt with before (\`null\` for as it was prepared), and returns at once, asking no caller and waiting for nothing, what moved since. It alone knows how a change bears on a case. Of the evidence it asks \`evidenceStill\` of \`slice/case-evidence\`, with no context, beside the feeds.
 *
 *  An entry of a feed that names something the case states is a cause, without comparing whether it reads the same again. Three don't say so much:
 *  - *Who gave a document may be told otherwise* (\`sources\`): a cause where the case shows or withholds its source; of any other document it is \`untold\`.
 *  - *A conflict changed:* a cause where the case states it, or where it is a duty not resolved or held irreconcilable and one of its sides is one that a finding of the case holds; \`untold\` where a side stands in a document that a leg cites, at another place, so that only \`conflictsToDisclose\` tells whether it bears. One that only a run over a hidden project has judged is in no feed, and signing refuses no case for it.
 *  - *A determination* that waits for a held case to be published is no change (\`DeterminationsForCases\`).
 *
 *  What is \`untold\` is settled by \`judgeCase\` in the preparer's own session: once that finds the case whole, the mark of an answer given before it began is taken as dealt with. Where the text was prepared for a form or a method this program no longer writes, that is \`check_fails\`. Internal: it applies no sight. */
// canon:4v8k5m — x
// canon:e2accy — x
// canon:8ghvb1 — x
export declare const whatMoved: (
  checking: Checking,
  of: CaseKept,
  after: MovedMark | null,
) => CaseMoved;`},
judgeCaseNow:{why:"the drawing: `judgeNow(composed)`, which waits for nothing; the middle of the chain of calls that ends a signing",text:`/** Takes the handle, the context of the member who prepares or prepared a case, in their session, the case and how far it was dealt with before, and answers at once, waiting for nothing: every fault of the checks that the last look asks (\`CheckedLine.last\`), and what moved. It is asked in the transaction that records a case, and last of all in the turn in which one becomes public.
 *
 *  It asks the published record (\`foreseeEdition\`), \`orderOver\` and \`unlawfulOver\` of what stands behind a document, \`whatMoved\`, what stands otherwise now of what no feed tells, and, last, \`evidenceStill\` of \`slice/case-evidence\`: one chain of calls in one turn, answered from the record and never from what was kept (rule: withheld first, consent last). A withdrawal is told by its check alone, and never at which document. */
// canon:jp8djv — x
// canon:877fx6 — x
// canon:4v8k5m — x
// canon:7g44pt — x
export declare const judgeCaseNow: (
  checking: Checking,
  ctx: CallContext,
  of: CaseComposed | CaseKept,
  after: MovedMark | null,
) => { readonly faults: readonly CaseFault[]; readonly moved: CaseMoved };`},
seenOfCase:{why:"who sees all that a prepared case rests on is asked of whoever knows what that is; its keeper reads no pin",text:`/** Takes the handle, the call's context and what a prepared case rests on, and returns which of its findings the call may see, and whether it rests on anything the call may not, and no more of that. It answers at once. */
// canon:yw3b6b — x
export declare const seenOfCase: (
  checking: Checking,
  ctx: CallContext,
  pins: CasePins,
) => { readonly findings: readonly QuestionId[]; readonly unseen: boolean };`},
caseWasPublished:{why:"the drawing: the publishing is one transaction that passes this and `creditsPublished`; `slice/determinations` lives in another scope, which can't join it (`joinTransaction`), so what it is owed is written in it and told after",text:`/** Takes the handle, the open transaction in which \`slice/case-preparation\` closes a published case, in that project's scope, the draft, the edition and what the case rested on, and in that one commit ends every acknowledgment given for the draft and writes which outcomes the edition states, to be told (\`tellOutcomes\`). A second call for the same edition changes nothing. */
// canon:c4q48b — x
// canon:rmtktn — x
export declare const caseWasPublished: (
  checking: Checking,
  tx: Transaction,
  draft: DraftHere,
  as: EditionRef,
  pins: CasePins,
) => void;`},
tellOutcomes:{why:"what is written in the closing transaction is told to `slice/determinations` after it: no transaction spans two scopes",text:`/** Takes the handle and a project, tells \`slice/determinations\` of every outcome of a published edition it hasn't been told of (\`published\` of \`DeterminationsForCases\`), and returns whether none is left. \`slice/case-preparation\` calls it right after the commit that closed the case, and its consumer again until none is left. */
// canon:p5p0rd — x
export declare const tellOutcomes: (checking: Checking, project: Id<string>) => boolean;`},
ChecksPosition:{why:"its own feeds",text:`/** A position in one of this package's feeds, of one project. Positions only increase. */
export type ChecksPosition = Branded<number, "ChecksPosition">;`},
expungeFromChecks:{from:"expungeFromPreparation",why:"the drawing: one act for each piece's own words; it asks for the password (items 462, 463, 539)",text:`/** Takes a project, the documents that an owner of it relied on though nothing confirmed them, each in its draft, the ground and why, and removes for good the reasons given (\`acknowledgeForCase\`), leaving that it was done, on what ground, by whom and when; and answers how many it dealt with. Without its reason an acknowledgment counts as none, and a prepared case that quoted it is void. A published edition does not change by it. Under a litigation hold the confidential ground waits, and the other three go on. Admitted to a session of an owner. Rung: terminal; it asks for the password, and can never be undone. */
// canon:9vk4q9 — x
// canon:2tmbhk — x
// canon:d5kpaf — x
// canon:5qbxm3 — x
// canon:7jqj2r — x
// canon:0ww3af — x
export declare const expungeFromChecks: Op<
  {
    readonly project: string;
    readonly places: readonly { readonly draft: string; readonly document: string }[];
    readonly ground: AsData<ExpungeGround>;
    readonly reason: string;
  },
  { readonly expunged: number },
  | ArgumentsMalformed
  | NotASession
  | ProjectUnknown
  | NotAnOwner
  | NothingThere
  | GroundIncomplete
  | DemandKindUnlisted
  | HoldInPlace
  | HoldUnknown
  | TextMalformed,
  "authored"
>;`},
checksExpungedUnderHold:{why:"the drawing: each piece that expunges has its feed; with whose hold it was (`over`)",text:`/** Takes the handle, a project, a position to read after (\`null\` for the start) and a limit, and returns the expungings there that went on while a litigation hold covered the project, or could not be asked, in order, for the package that keeps the holds: on what ground, by whom and when, and what the hold was asked of (\`over\`: the project, whose hold covers every case of it), by which its placers are found; and never what went. Internal: it applies no sight. */
// canon:5qbxm3 — x
export declare const checksExpungedUnderHold: (
  checking: Checking,
  project: Id<string>,
  after: ChecksPosition | null,
  limit: number,
) => {
  readonly expunged: readonly {
    readonly position: ChecksPosition;
    readonly over: Id<string>;
    readonly ground: ExpungeGround["ground"];
    readonly by: Actor;
    readonly at: Instant;
    readonly hold: "in_place" | "unknown";
  }[];
  readonly next: ChecksPosition | null;
};`},
acknowledgedAfter:{why:"C11: a week in which a member only acknowledged something is a week worked",text:`/** Takes the handle, a project, a position to read after (\`null\` for the start) and a limit, and returns for which drafts an owner acknowledged something since, in order, for whoever counts the weeks in which a project's members worked. It says nothing of who did or what. Internal: it applies no sight. */
export declare const acknowledgedAfter: (
  checking: Checking,
  project: Id<string>,
  after: ChecksPosition | null,
  limit: number,
) => {
  readonly worked: readonly { readonly position: ChecksPosition; readonly draft: CaseDraftId; readonly at: Instant }[];
  readonly next: ChecksPosition | null;
};`},
SlotMoved:{why:"C5 (b): what both slots answer of a change",text:`/** Whether what a slot gives of a case may have changed after a position of the package that fills it, though it was changed back, and the position to ask from next; \`null\` where that can't be told, when no case is told as held. */
// canon:4v8k5m — x
export type SlotMoved = { readonly moved: boolean; readonly next: string } | null;`},
OutwardActsForCases:{why:"C5 (b): `{ read, movedAfter }`, the shape `slice/action-dates` fills",text:`/** What \`slice/action-dates\` gives a case: \`read\`, the acts and the risk (\`OutwardActsReader\`); and \`movedAfter\`, whether anything \`read\` would give of the case has changed since a position of its own (\`null\` for the start, by which a case being composed takes its first), at once and asking no caller. */
// canon:mdzrps — x
// canon:4v8k5m — x
export type OutwardActsForCases = {
  readonly read: OutwardActsReader;
  readonly movedAfter: (
    project: Id<string>,
    of: { readonly draft: CaseDraftId; readonly case: Id<"CASE"> | null },
    after: string | null,
  ) => SlotMoved;
};`},
};
