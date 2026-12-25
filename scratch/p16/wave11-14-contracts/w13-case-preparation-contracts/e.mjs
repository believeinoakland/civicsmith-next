import {WITHHELD,DOOR,REFUSAL} from "./shared.mjs";
export const file="slice-case-evidence";
export const head=`// The contract of \`slice/case-evidence\`: what the case of a draft rests on, and how each thing in it may be told. It says which findings, documents and members' contributions the case would reach; of each document which file travels, by which fingerprint it is stated, what may be told of its source, what is covered in it and what confirms its capture; at which level each member is credited; and when something was, by the day alone where the hour would tell of a source. Here members choose how they are credited, look through a document for a person's home address, and owners say what is left out and how a source knows.
//
// It composes no case and judges no check of one: \`slice/case-checks\` does both, by what is answered here, and \`slice/case-preparation\` keeps the case that was prepared. The words of a draft are \`slice/case-drafts\`'. It lives in a project's scope, so every act and read names the project, and the handle holds none.
//
// One person outside a project may be told that some project is making a case, and never which: a member whose own account, or whose word for a document, it would carry. How a member is credited, and whether they know a source, is asked of that member and told to no other but as \`CreditShown\` and \`CreditHeld\` say.
//
${DOOR} One more is let in: a member asked how they would be named (\`CreditAskId\`), to that one contribution and nothing else.
//
${WITHHELD}
//
// Rule: a thing is named in one way. A document and an observation by their ids, never by a digest, of which two documents may have the same; a contribution by its observation, or, for a word for a document, by the id of that attestation; a finding by its question, its version and that version's digest; an address or a number found by the key \`slice/renditions\` gives it.
//
${REFUSAL} That something was withheld from the caller is told by no fact.
//
// Rule: whose words. A reason, a cover or handle kept with a level, and how a source knows stand in this package's own rows and nowhere else: neither an item, a feed nor a pin repeats them. Where they were expunged that is said, and never that none was given.`;
export const comments={
"what a draft's case reaches":`// A case reaches its findings and what they rest on, and nothing else: other material crosses only as evidence that a finding rests on. The findings' chain (\`chainOf\` of \`slice/question-reading\`) names every finding beneath, every piece of a document and every observation. Four kinds of leg name a thing that is no document and still bring documents in, so these are read beside it: a calculation, the documents its inputs were read from (\`calculationForCase\` of \`substrate/analysis\`); a standard and an occurrence, those that hold their text, their rule or their starting date (\`substrate/standards\`, \`substrate/obligations\`); a derived connection, those that hold it (\`substrate/ties\`). A register's row brings in no document but the kept file its leg names. What a determination, an outcome or an event of the timeline is shown by brings in none: what the case doesn't carry is said there not to be carried.`,
"a document as a case may tell it":`// What a case says of a document is worked out here in one place and asked for whole. The package above states what it is given, and works out no part of it again.`,
"how a member is credited":`// How one contribution stands for one edition of one case. The first row that fits is the answer.
//
//   | Reads | When | Ends by |
//   |---|---|---|
//   | chosen | its member chose for this edition (\`chooseCredit\`) | a later choice; an expunging, then none; the edition published, then it is permanent |
//   | kept, asked | the last published edition of the same case showed the very same one, and its member was asked again | their choice; as above |
//   | kept, not asked | the same, and nobody has asked | \`askForCredits\` |
//   | none | otherwise; or what was chosen or kept was expunged, and nothing is kept then until they choose again | their choice |
//
// Kept is worked out from what that edition showed (\`creditsPublished\`) and never written into the new one. An edition since deleted showed nothing, so nothing is kept of it, nor of one before it in its place. The publisher's own is never kept. A draft moved to another case begins again. A request ends for its member once the case is published, and for one who has joined the project also once the case carries the thing no more.`,
"making the evidence ready":`// What confirms a document, for one draft: \`not asked\`; \`asked\`, with what came; \`waits\`, for a day to end; or \`shown\`, the case having all it can ask for. One that comes to travel as a copy, or whose timestamp is left out, goes back to \`not asked\` for its timestamp alone. An owner may acknowledge what is lacking of one asked or one that waits. One asked for in vain is \`asked\`, never \`shown\`.`,
"what of a person a document tells":`// A look through one document, for one draft: nobody looked; looked, by whom, when, over which reading and with what was said of each thing found; or looked, but the document reads otherwise now, which counts as nobody. What was left visible outlasts a new look, and ends by an act that covers it again or by an expunging. What the lists of an agenda, minutes or a staff report name (\`intake/interpretation\`) is no ground here: a street stands there unjudged, and one printed in a document a case carries is found, and covered until a member says that it is no person's home.`};
export const sections=[
{name:"starting",items:["RegistrationRefused","CASE_EVIDENCE_PACKAGE","CASE_EVIDENCE_READINGS","Evidencing","CaseEvidenceStart","startCaseEvidence","caseEvidenceRebuild","CASE_PREPARATION_TEXT_MAX","TextMalformed","CASE_PREPARATION_PAGE_MAX","PreparationPage","PositionMalformed","DraftNamed","OwnerRefused","ProjectUnknown"]},
{name:"what a draft's case reaches",items:["DraftHere","ReachAsked","ContributionIn","FindingReached","MaterialReached","CaseReach","reachOf"]},
{name:"a document as a case may tell it",items:["Lacking","LeavesOut","DetailStands","SourceHere","ConfirmedHere","CoversHere","FileBehind","MaterialHere","DaysKept","EvidencePins","materialOf","momentOf","bytesOf"]},
{name:"how a member is credited",items:["*how a member is credited","CreditHeld","creditOf"]},
{name:"making the evidence ready",items:["MadeReady","READY_AT_ONCE","readyEvidence","TellsNoHour","leaveOutOfCase","SourceNotWithheld","sayHowTheyKnow"]},
{name:"what of a person a document tells",items:["AsShown","ShownMoved","HomeDetailsShown","homeDetails","DetailUnknown","NumberStaysCovered","DetailUnplaced","checkHomeDetails","leaveVisible"]},
{name:"whether it still stands",items:["EvidenceLapsed","evidenceStill","EvidencePosition","EvidenceMoved","evidenceMovedAfter","creditsPublished"]},
{name:"removing what may not be held",items:["ExpungedPlace","NothingThere","DemandKindUnlisted","expungeFromEvidence","expungeMyCredit","evidenceExpungedUnderHold"]},
{name:"what others are told",items:["CreditAskedCode","CASE_EVIDENCE_ITEMS"]},
];
export const priv=[];
export const E={
PreparationPage:{why:"it says that a page may be short, so that nothing withheld is counted",docRepl:0,doc:[["follows.","follows. A page may hold fewer than asked though more follows, and never says that something was passed over."]]},
OwnerRefused:{why:"exported, since three packages refuse by it, and it says where a project is told (rule)",codeRep:[["type OwnerRefused","export type OwnerRefused"]]},
NotInTheCase:{why:"the drawing: never the answer for everything else, which can depend on a determination that only composing meets",doc:[["The case would carry no such thing, or the caller may not see it.","The case would carry no such thing (`reachOf`), or the caller may not see it. It is never the answer for `everything_else`: a level chosen for nothing the case shows does no harm."]]},
CreditShown:{why:"an edition since deleted keeps nothing (C12 (d))",doc:[["It is never kept from an edition before that one,","It is never kept from an edition before that one, from one since deleted,"]]},
chooseCredit:{why:"what it notes of whether the member may see the source (C9 (a)); a level never refused for everything else",doc:[["is refused only once it is published.","is refused only once it is published. For a word for a document whose source is withheld, it notes whether its member may see that source, which only their own call can tell: whoever may not is stated as one who doesn't know them (`SourceHere`)."]]},
askForCredits:{why:"it asks the member too whether they know the source (C9 (a))",doc:[["and in `withheld` whether","and in `withheld` whether"],["One already asked for is not asked again.","One already asked for is not asked again. A member whose word for a document of a withheld source it would carry, and who hasn't said whether they know that source, is asked for that word too, though their level is chosen."]]},
creditAsked:{why:"it tells its member whether they are still to say if they know the source, and nobody else (C9 (a))",
 doc:[["their choice in force, and whether it can still be made, which ends only when the case is published.","their choice in force, and whether it can still be made, which ends only when the case is published; and in `sayKnows` whether they are still to say if they know who gave the document (`sayKnowsSource` of `intake/sources`), `true` only where they may see its source, so that it tells nobody that there is one."]],
 codeRep:[['readonly open: boolean }','readonly open: boolean; readonly sayKnows: boolean }']]},
Lacking:{why:"none"},
readyEvidence:{why:"where the token is kept, and which package asks: its writer could not tell",doc:[["by `intake/attestations`' `timestampMade`.","by `intake/attestations`' `timestampMade`, which keeps nothing, so the token is kept here, by the document, and serves every later edition of the project's cases."]]},
sayHowTheyKnow:{why:"the check is `slice/case-preparation`'s op still, over this package's words",doc:[["`checkCase` lists them","`checkCase` of `slice/case-preparation` lists them"]]},
AsShown:{why:"what it is made of, so that something withheld that moves refuses the act and says no more (the design, §3); which package shows it",doc:[["acknowledges other than they were shown.","acknowledges other than they were shown. It is a digest under a secret kept here, over everything told and everything it was worked out from, what was withheld from the caller included."]]},
ShownMoved:{why:"the op is another package's",doc:[["`checkCase` is read again.","it is read again."]]},
HomeDetailsShown:{why:"which package's item",doc:[["and the copy that would travel,","and the copy that would travel (`slice/renditions`),"]]},
homeDetails:{why:"`vkn739` as reworded by item 596: the lists of what an agenda names are no ground here",doc:[["how it stands. A photo's","how it stands. It goes by the document's own file (`printedDetails` of `slice/renditions`). A photo's"],["(`slice/content`'s `photoMarks`)","(`photoMarks` of `slice/renditions`)"]]},
ExpungedPlace:{why:"divided: the acknowledgment's words go with `slice/case-checks`, why a hold was ended with `slice/case-preparation`",
 docAll:"Words held here that no other act takes away: the reasons for how a contribution is credited, and the cover or handle kept with it, by the contribution and never by its member, `everything_else` being every member's in that draft; what was said of how a source knows; or why something of a person was left visible in a document, which is then covered again until a member says why.",
 codeRep:[['\n  | { readonly at: "acknowledgment"; readonly draft: string; readonly document: string }',''],['\n  | { readonly at: "hold_ended"; readonly preparation: string }','']]},
expungeMyCredit:{why:"the act of the same package by its name; it asks for the password (items 462, 463); one kept is spent",doc:[["as `expungeFromPreparation` does","as `expungeFromEvidence` does"],["Rung: terminal; it can never be undone.","Rung: terminal; it asks for the password, and can never be undone."]],canonAdd:["0ww3af"]},
};
delete E.Lacking;
E.askForCredits.doc.shift();delete E.PreparationPage.docRepl;
const N0={
CASE_EVIDENCE_PACKAGE:{why:"each piece declares its own",text:`/** What this package declares to the store and to ops: its name, a project's scope, its tables and its dependencies. The levels members chose and what each published edition showed of them, what members decided to cover in a document or to leave visible, what is left out, how a source knows, that something was asked for again with the token it brought, and that something was expunged are exported. The requests put to members and the secrets by which \`AsShown\` and \`EvidencePins\` are made never are. None of its tables is a source's: what an owner says of how one knows is written to be published, and names nobody. */
// canon:vkf4bz — x
// canon:j69h1r — x
export declare const CASE_EVIDENCE_PACKAGE: PackageDeclaration<ProjectScope>;`},
CASE_EVIDENCE_READINGS:{why:"each piece has its own",text:`/** What the rows of this package name, for an export: no file. */
// canon:j69h1r — x
export declare const CASE_EVIDENCE_READINGS: OwnerReadings;`},
Evidencing:{why:"its handle; `Preparing` stays with `slice/case-preparation`",text:`/** The handle of this package, given by the composition root to \`slice/case-checks\` and \`slice/case-preparation\` alone. */
export type Evidencing = Branded<object, "Evidencing">;`},
CaseEvidenceStart:{why:"its start: of today's list what this piece calls, with the handles of the packages divided since",text:`/** What this package is given at startup: its store handle, which names no project yet; its holds on ops, the scheduler and items, bound with \`CASE_EVIDENCE_ITEMS\`; the handles of the packages that hold what a case rests on; authority's readers; the reader of a member's cover; the team's jurisdiction, by whose calendar a street or a number is found; the kinds of lawful demand; the clock and the randomness. The day an unnamed source's material came in is by UTC, never in the team's zone. */
// canon:kr2j97 — x
// canon:tk2hrm — x
export type CaseEvidenceStart = {
  readonly store: ProjectScopes;
  readonly ops: PackageOps;
  readonly scheduler: SchedulerHold;
  readonly items: ItemHold;
  readonly copies: ReviewCopies;
  readonly publication: Publication;
  readonly stances: ProjectStances;
  readonly reading: QuestionReading;
  readonly contents: Contents;
  readonly renditions: Renditions;
  readonly registers: Registers;
  readonly capturing: Capturing;
  readonly gathering: Gathering;
  readonly withholding: WithholdingActs;
  readonly attesting: Attesting;
  readonly safety: FileSafety;
  readonly text: TextKeeping;
  readonly sources: Sources;
  readonly provenance: Provenance;
  readonly analysis: Analysis;
  readonly standards: Standards;
  readonly obligations: Obligations;
  readonly ties: Ties;
  readonly contribute: ContributeReader;
  readonly position: PositionReader;
  readonly activeMember: ActiveMemberReader;
  readonly everyProject: EveryProjectReader;
  readonly cover: CoverReader;
  readonly jurisdiction: () => Jurisdiction;
  readonly demandKinds: DemandKindReader;
  readonly clock: Clock;
  readonly randomness: Randomness;
};`},
startCaseEvidence:{why:"its start and its one consumer",text:`/** Takes what this package is given; registers its producer of items and its one consumer; provides every op below; and returns the handle, or refuses. Called once by the composition root, at startup.
 *
 *  The consumer, \`case-evidence\`, removes what was decided here of a document or an observation once that was expunged (\`documentsGone\` of \`intake/withholding\`, \`observationsChangedAfter\` of \`slice/content\`), but for what a published edition showed of a level. It keeps a position in each feed, moves it only after the rows are dealt with, takes a bounded batch a firing, and wants no wake while nothing has moved. No read waits for it: of a thing removed nothing is answered from the instant it went. */
// canon:2tmbhk — x
// canon:p5p0rd — x
// canon:18rb1g — x
// canon:aqe6nw — x
export declare const startCaseEvidence: (
  start: CaseEvidenceStart,
) => Outcome<
  Evidencing,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
>;`},
caseEvidenceRebuild:{why:"C7: feeds promise that positions only increase, and secrets never leave with a copy",text:`/** Takes the handle, and returns what is done over these tables once a team's copy is put back: the feed goes on past the last position given, and new secrets are drawn, so nothing shown or pinned before is taken for how things stand. No request came with the copy, so a member is asked again. The composition root registers it with the package that puts a copy back. */
export declare const caseEvidenceRebuild: (evidencing: Evidencing) => OwnerRebuild;`},
DraftHere:{why:"names one draft and the edition it would be, once, for the reads below",text:`/** A draft whose case is asked about: its project, which it is, and which edition it would be. */
export type DraftHere = Pick<DraftWhole, "project" | "draft" | "stands">;`},
ReachAsked:{why:"`reachOf` of a draft and of a case kept alike: a draft's words may change while its case is held, so a case checked again is read by the findings it pins",text:`/** What a case is reached from: the draft, and its findings, each with its entry in the draft, its role and its version: \`null\` for the one the project stands on, as a draft's own are asked, or the one a prepared case pins, whatever the draft says by now. */
// canon:cva6z9 — x
export type ReachAsked = DraftHere & {
  readonly findings: readonly {
    readonly question: QuestionId;
    readonly entry: EntryKey | null;
    readonly role: FindingRole;
    readonly version: string | null;
  }[];
};`},
ContributionIn:{why:"a contribution as the packages above name it: the publisher's and everything else by the member, whom `CreditedFor` leaves to the call",text:`/** One thing a member is credited for, as the packages above name it: as \`CreditedFor\`, with whose it is where that alone tells it from another's. */
export type ContributionIn =
  | { readonly observation: ObservationId }
  | { readonly attested: Id<string> }
  | { readonly publishing: Actor }
  | { readonly everythingElse: Actor };`},
FindingReached:{why:"`reachOf`",text:`/** One finding a case reaches: its question; the version the project stands on, or the one a leg names, \`null\` for none, when it can't be published; the draft's entry for it, \`null\` for one beneath; whether it is relied on, or is beneath one that is; and whether the call may see all that it is. */
export type FindingReached = {
  readonly question: QuestionId;
  readonly version: string | null;
  readonly entry: EntryKey | null;
  readonly reliedOn: boolean;
  readonly seen: boolean;
};`},
MaterialReached:{why:"`reachOf`; what stands behind a document, of which orders, deletions and withdrawals are asked (F2)",text:`/** One document or observation a case reaches: by what; whether a relied-on finding rests on it; whether the call may see it; and what stands behind it, however far: the archive it was cut from, the original of a redacted copy, the file a register's rows were taken from (\`Arrived.from\` of \`intake/capture\`). What stands behind is never stated and told to nobody: a court order, a deletion as unlawful to hold, a withdrawal and an expunging are asked of it as of the document. */
// canon:t5w5rx — x
// canon:jp8djv — x
export type MaterialReached = {
  readonly material: Id<string>;
  readonly by: readonly ("leg" | "calculation" | "standard" | "occurrence" | "connection")[];
  readonly reliedOn: boolean;
  readonly seen: boolean;
  readonly behind: readonly Id<string>[];
};`},
CaseReach:{why:"`reachOf`",text:`/** What the case of a draft reaches: its findings and those beneath them; the chain of each the draft names, by its question's id, read as the project stands and at the levels of credit in force; its material, its calculations and what members contributed; \`withheld\`, whether the call may not see some of it; and \`unread\`, the parts of a case that something here belongs to and that could not be read, so that what is missing is never taken for none. Everything reached is in it, each part saying whether the call may see it: whoever answers a caller by it leaves out what is not \`seen\`, but for \`withheld\`. */
// canon:vby91z — x
// canon:8ghvb1 — x
export type CaseReach = {
  readonly draft: DraftHere;
  readonly findings: readonly FindingReached[];
  readonly chains: ReadonlyMap<string, Chain>;
  readonly materials: readonly MaterialReached[];
  readonly calculations: readonly { readonly calculation: Id<"CALC">; readonly seen: boolean }[];
  readonly contributions: readonly { readonly of: ContributionIn; readonly by: Actor; readonly seen: boolean }[];
  readonly withheld: boolean;
  readonly unread: readonly EvidencePart[];
};`},
reachOf:{why:"ORDER.md, \"Contract first\"; the drawing: what a draft's case reaches, with no composed case",text:`/** Takes the handle, the call's context, a draft and its findings, and returns what its case would reach, from these alone and with no case composed. It is the one answer to that: \`not_in_the_case\`, what may be credited, what is to be looked through and what is composed all go by it. It is judged in the sight of the call, and of what the call may not see it says only that; of one removed since, nothing. It waits for the project's stances, each chain and each calculation, and for no outside service; a feed read before it is called tells whether anything moved meanwhile. A finding that the project concludes no longer is in it, without a version. */
// canon:vby91z — x
// canon:yw3b6b — x
// canon:enk06k — x
export declare const reachOf: (evidencing: Evidencing, ctx: CallContext, asked: ReachAsked) => Promise<CaseReach>;`},
SourceHere:{why:"`materialOf`: who gave it (F4), judged before anything else is stated",text:`/** What a case may tell of who gave a document, or of the source an observation relays: whether they are withheld; each source, with what may be shown of them, why they are withheld, their receipts by fingerprint and day, and which members said whether they know them; which timestamps may be shown; what shows the document genuine, with the member who said so; what an owner said of how they know, \`null\` for not yet; and \`unsaid\`, the words for the document whose members may see the source and haven't said whether they know them.
 *
 *  Who said that it is genuine is for the owner who prepares and never in a case. Where the words of what shows it genuine stayed behind in another copy (\`GenuineKept\`), a member states them again first. A member who hasn't said is never taken to know, and one who may not see the source is stated as not knowing them, which tells nobody that it was so. A source's id is not here. */
// canon:c9t9tb — x
// canon:wf89sa — x
// canon:877fx6 — x
export type SourceHere = Omit<Attribution, "sources"> & {
  readonly withheld: boolean;
  readonly sources: readonly Omit<SourceTold, "source">[];
  readonly howTheyKnow: HowTheyKnow | null;
  readonly unsaid: readonly Id<string>[];
};`},
ConfirmedHere:{why:"`materialOf`: what confirms its capture (F8), once",text:`/** What confirms the capture of a document in this case: what the case may show, in its own form, by the fingerprint it states; each signed account of the capture, whose, and whether the case shows it; what is lacking; whether a timestamp waits for a day to end, and when it is due, \`null\` for none owed; and when it was last asked for again for this draft, \`null\` for never. */
// canon:mxjzg3 — x
// canon:trshaz — x
export type ConfirmedHere = {
  readonly shown: readonly (Attestation | AttestationByDay)[];
  readonly accounts: readonly {
    readonly account: Id<string>;
    readonly by: Actor;
    readonly words: string;
    readonly at: Instant;
    readonly inTheCase: boolean;
  }[];
  readonly lacking: readonly Lacking[];
  readonly waits: boolean;
  readonly due: Instant | null;
  readonly askedAgain: Instant | null;
};`},
CoversHere:{why:"`materialOf`: what is covered (F7), once",text:`/** What is covered in a document for this case: who last looked through it as it stands, \`null\` for nobody; what was left visible, with why, by whom and when; whether its own address, or an archive's copy of it, still shows the whole to anyone; and whether an edition already published states its own fingerprint unsealed. The copy itself is in how it travels. */
// canon:vdyj3p — x
export type CoversHere = {
  readonly looked: { readonly by: Actor; readonly at: Instant } | null;
  readonly visible: readonly (LeftVisible & { readonly by: Actor; readonly at: Instant })[];
  readonly publicElsewhere: boolean;
  readonly fingerprintPublic: boolean;
};`},
FileBehind:{why:"`bytesOf`: what a file a case is owed is made from, so that no package above chooses between an original and a copy",text:`/** One file a case would carry: its digest as the text states it, and what gives it: the document or observation as it was captured, its text, the copy that travels in its place or that copy's text, a timestamp's token or an archive's receipt, the archive it came in; or, of a calculation, an input, its readings of identifiers or its workbook's cleaned copy. */
export type FileBehind = { readonly sha256: Sha256Hex } & (
  | {
      readonly material: Id<string>;
      readonly is: "original" | "text" | "copy" | "copy_text" | "attestation" | "container";
    }
  | { readonly calculation: Id<"CALC">; readonly is: "input" | "readings" | "workbook" }
);`},
MaterialHere:{why:"ORDER.md, \"Contract first\": one answer for a document (F3, F4, F7, F8)",text:`/** One document or observation as a case may tell it.
 *  - \`unseen\`: the call may not see it, or it can't be told whether it could. Nothing else is said, and the package above says no more than that something is out of the caller's sight.
 *  - \`gone\`: it was expunged, and the removal says that the call could have seen it (\`documentsGone\` of \`intake/withholding\`); where that isn't told it reads \`unseen\`.
 *  - \`unread\`: something of it could not be read, so none of it is stated.
 *  - otherwise what it is; the record's own digest, for judging by and never to be stated where \`sealed\`; the fingerprint the case states, which is the sealed one (\`originalSeal\` of \`slice/renditions\`) wherever a copy that leaves something out travels, or would, if the document is stated by its fingerprint alone; how it travels (\`carry\` there), a copy not made or not to be had included; the digest of the text that travels with it, \`null\` where none does; the letter of its capture, \`null\` for an observation or where it can't be told; its source; what confirms it; what is covered; what an owner left out; how its file was released from a hold; and the files a case would carry of it.
 *
 *  A document a member supplied has one cleaned copy, the same in a case and on the case's docket. A row's kept file reads \`register_extract\`: its rows are stated by \`extractOf\` of \`slice/registers\`. Neither the digest nor the size of an original is told where \`sealed\`, nor of a register's answer that lost a cell: not in what is wanted, refused or listed. */
// canon:k8jkfx — x
// canon:8rmqvz — x
// canon:rjqgja — x
export type MaterialHere = { readonly material: Id<string> } & (
  | { readonly is: "unseen" | "gone" | "unread" }
  | {
      readonly is: Material["is"];
      readonly own: Sha256Hex;
      readonly stated: Sha256Hex;
      readonly sealed: boolean;
      readonly travels: Carried;
      readonly text: Sha256Hex | null;
      readonly grade: ReceivedLetter | null;
      readonly source: SourceHere;
      readonly confirmed: ConfirmedHere;
      readonly covers: CoversHere;
      readonly leftOut: readonly LeavesOut[];
      readonly releases: readonly HoldRelease[];
      readonly files: readonly FileBehind[];
    }
);`},
DaysKept:{why:"`momentOf`: which days would tell the hour (F5), worked out once a case",text:`/** The days, by UTC, on which material from an unnamed source of a case came in. Made by \`materialOf\` alone. */
// canon:tk2hrm — x
export type DaysKept = Branded<readonly CaseDay[], "DaysKept">;`},
EvidencePins:{why:"what a prepared case rests on of this package, made by reading it and written by nobody by hand (the design, §6)",text:`/** What a case rests on of its evidence, as \`materialOf\` and \`creditOf\` found it: of each document its id, the act that last decided what is covered, left out or said of it, its copy and its archive, and, under a secret kept here, a digest of what is told of its source; of each contribution its act. The act and not only what it says, so that a change undone is seen. It holds no words, no name, no source and no instant, and the package above keeps it with the prepared case and reads nothing in it. */
// canon:4v8k5m — x
export type EvidencePins = Branded<JsonValue, "EvidencePins">;`},
materialOf:{why:"ORDER.md, \"Contract first\": which file travels, by which fingerprint, what of its source is shown, what is covered, what confirms it, what is lacking",text:`/** Takes the handle, the call's context, what a case reaches and which of its documents and observations are asked for, \`null\` for all, and returns each as this case may tell it, in the order asked; the days whose hours it may not tell; and what it rests on. The days are judged over all the case reaches, whatever is asked for and whatever the call may see, since the hour of any instant turns on them.
 *
 *  It is judged in the sight of a member's own session, the only call in which anything is told of a source or of what an archive holds; in any other each reads \`unseen\`. It waits for the copies to be made, and one still being made reads so (\`Carried\`); it asks no outside service. What each source may be shown for is read again after the last thing it waits for, in the turn that answers (rule: withheld first, consent last). */
// canon:k8jkfx — x
// canon:tk2hrm — x
// canon:877fx6 — x
export declare const materialOf: (
  evidencing: Evidencing,
  ctx: CallContext,
  reach: CaseReach,
  of: readonly Id<string>[] | null,
) => Promise<{
  readonly materials: readonly MaterialHere[];
  readonly days: DaysKept;
  readonly pins: EvidencePins;
}>;`},
momentOf:{why:"the one way an instant enters a case (F5)",text:`/** Takes the days a case may not tell the hours of and an instant, and returns it as the case states it: its day alone, by UTC, where it falls on one of them. Every instant a case states goes through it. */
// canon:tk2hrm — x
export declare const momentOf: (days: DaysKept, at: Instant) => CaseMoment;`},
bytesOf:{why:"an owed file's bytes, for `readOwedFile`: the one place that knows what gives them",text:`/** Takes the handle, a member's context, one file as \`FileBehind\` names it and a range, and returns those bytes with the file's whole size, a range past the end cut there; or refuses. Bytes that are no longer those of the digest given answer \`file_absent\`: another copy is never given in its place. It judges neither whether the case still stands nor whether the file is owed, which its caller has judged in the same turn. Internal to this family: it is never offered to a member. */
// canon:rjqgja — x
// canon:k8jkfx — x
export declare const bytesOf: (
  evidencing: Evidencing,
  ctx: CallContext,
  file: FileBehind,
  range: { readonly offset: number; readonly length: number },
) => Promise<
  Outcome<{ readonly bytes: Uint8Array; readonly size: number }, RangeMalformed | FileAbsent | FilesUnavailable>
>;`},
CreditHeld:{why:"`creditOf`: how a contribution is credited and whose it is (F6)",text:`/** How one contribution is credited in one edition, for the packages that compose and judge it: whose it is; the credit as the case states it, \`null\` for none in force; whether its member chose it for this edition, or \`kept\` from which, or neither, as for everything else of one who chose nothing, credited to the team; and when they were asked. Whose it is, that two are one member's, and that one has left the team are told to nobody by it. */
// canon:g7jv8z — x
// canon:2s39kf — x
export type CreditHeld = {
  readonly of: ContributionIn;
  readonly by: Actor;
  readonly credit: Credit | null;
  readonly chosen: boolean;
  readonly kept: number | null;
  readonly asked: Instant | null;
};`},
creditOf:{why:"the drawing: how a contribution is credited, asked of one place by everything that names a member",text:`/** Takes the handle, a draft and contributions to its case, and returns how each is credited in the edition it would be, in the order asked, with what that rests on. It answers at once. A name is the cover as the roster has it, or the handle, read as the member chose, and as the edition it is kept from showed it; one expunged is none in force. Internal: it applies no sight. */
// canon:g7jv8z — x
// canon:9xr2xx — x
export declare const creditOf: (
  evidencing: Evidencing,
  draft: DraftHere,
  of: readonly ContributionIn[],
) => { readonly credits: readonly CreditHeld[]; readonly pins: EvidencePins };`},
EvidenceLapsed:{why:"`evidenceStill`",text:`/** Why the evidence of a case stands no longer as it was told: what it shows of a source has no consent and is not public; a withdrawal waits; what is told of a source, or of how they know, is another; a copy, a photo's marks or an archive is; what is covered, left visible or left out was decided anew; a level of credit was; or a document or an observation was removed or is out of use. */
export type EvidenceLapsed =
  | "consent_lacking"
  | "withdrawal_waits"
  | "source_changed"
  | "copy_changed"
  | "cover_changed"
  | "credit_changed"
  | "material_removed";`},
evidenceStill:{why:"the drawing: whether consent, a withdrawal, a copy or a credit moved, without waiting; the last link of the chain of calls that ends a signing",text:`/** Takes the handle, the context of the member who prepared a case, or \`null\` where nobody asks, the draft, what the case rests on and the instant it was prepared, and returns at once, waiting for nothing, everything of it that stands no longer, with the document it concerns; \`untold\` says that something could not be read or, with no context, that who gave a document may be told otherwise now, which only that member's own session can judge. A withdrawal names no document, and neither does a consent that lacks where the call may not see the document.
 *
 *  It is the end of one chain of calls in one turn: \`slice/case-preparation\` asks \`slice/case-checks\`, which asks here. It is answered from the record at that instant and never from what was kept, and nothing between the answer and the act it is for waits (rule: withheld first, consent last). */
// canon:jp8djv — x
// canon:877fx6 — x
// canon:v61dms — x
// canon:4v8k5m — x
export declare const evidenceStill: (
  evidencing: Evidencing,
  ctx: CallContext | null,
  draft: DraftHere,
  pins: EvidencePins,
  since: Instant,
) => {
  readonly lapsed: readonly { readonly why: EvidenceLapsed; readonly material: Id<string> | null }[];
  readonly untold: boolean;
};`},
EvidencePosition:{why:"its own feeds",text:`/** A position in one of this package's feeds, of one project. Positions only increase. */
export type EvidencePosition = Branded<number, "EvidencePosition">;`},
EvidenceMoved:{why:"`evidenceMovedAfter`",text:`/** One act here that bears on a draft's case, one that another undid included: a level chosen; what is covered or left visible in a document decided anew; something left out, or put back; how a source knows; words expunged; or, which bears on no case and tells only that somebody worked on one, members asked, or what confirms a document asked for again. It says neither who acted nor what they said. */
export type EvidenceMoved = {
  readonly position: EvidencePosition;
  readonly draft: CaseDraftId;
  readonly did: "credit" | "cover" | "left_out" | "how_they_know" | "expunged" | "asked";
  readonly material: Id<string> | null;
  readonly at: Instant;
};`},
evidenceMovedAfter:{why:"the drawing: a feed of every change here, one undone included; the weeks members worked in are counted by it too (C11)",text:`/** Takes the handle, a project, a position to read after (\`null\` for the start) and a limit, and returns what members did here since, in order, each written in the commit it tells of. By it a case prepared is found void though the change was undone, and whoever counts the weeks a project's members worked in counts them. Internal: it applies no sight. */
// canon:4v8k5m — x
export declare const evidenceMovedAfter: (
  evidencing: Evidencing,
  project: Id<string>,
  after: EvidencePosition | null,
  limit: number,
) => { readonly moved: readonly EvidenceMoved[]; readonly next: EvidencePosition | null };`},
creditsPublished:{why:"the drawing: on publishing this package is told, and keeps what each edition showed, so nothing asks the closed case",text:`/** Takes the handle, the open transaction in which \`slice/case-preparation\` closes a published case, in that project's scope, the draft, the edition and what the case rested on, and keeps what that edition showed of every credit: from then on each is permanent, the next edition keeps it as \`CreditShown\` says, and every request put for this draft has ended. It writes in the one commit that closes the case, or not at all. A second call for the same edition changes nothing. */
// canon:g7jv8z — x
// canon:9xr2xx — x
export declare const creditsPublished: (
  evidencing: Evidencing,
  tx: Transaction,
  draft: DraftHere,
  as: EditionRef,
  pins: EvidencePins,
) => void;`},
expungeFromEvidence:{from:"expungeFromPreparation",why:"the drawing: one act for each piece's own words; it asks for the password (items 462, 463, 539); past editions by `7jqj2r` as reworded (item 606)",text:`/** Takes a project, what is to go, the ground and why, and removes it for good, leaving that it was done, on what ground, by whom and when; and answers how many places it dealt with. A prepared case that showed a name or words removed is void, and its text is given to nobody from that instant. A published edition does not change by it: what must be destroyed there, a document alone or a whole edition, is the published record's (\`slice/public-docket\`). Under a litigation hold the confidential ground waits, and the other three go on. An acknowledgment's reason is removed by \`expungeFromChecks\` of \`slice/case-checks\`, and why a hold was ended by \`expungeFromPreparation\` of \`slice/case-preparation\`. Admitted to a session of an owner. Rung: terminal; it asks for the password, and can never be undone. */
// canon:9vk4q9 — x
// canon:2tmbhk — x
// canon:d5kpaf — x
// canon:5qbxm3 — x
// canon:7jqj2r — x
// canon:0ww3af — x
export declare const expungeFromEvidence: Op<
  {
    readonly project: string;
    readonly places: readonly ExpungedPlace[];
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
evidenceExpungedUnderHold:{why:"the drawing: each piece that expunges has its feed; with whose hold it was (`over`)",text:`/** Takes the handle, a project, a position to read after (\`null\` for the start) and a limit, and returns the expungings there that went on while a litigation hold covered the project, or could not be asked, in order, for the package that keeps the holds, which alone can tell the hold's placer and the administrators: on what ground, by whom and when, and what the hold was asked of (\`over\`: the project, whose hold covers every case of it), by which its placers are found; and never what went. `by` is `null` where a member removed what was their own (`expungeMyCredit`), since it would tell whose a contribution is. Internal: it applies no sight. */
// canon:5qbxm3 — x
export declare const evidenceExpungedUnderHold: (
  evidencing: Evidencing,
  project: Id<string>,
  after: EvidencePosition | null,
  limit: number,
) => {
  readonly expunged: readonly {
    readonly position: EvidencePosition;
    readonly over: Id<string>;
    readonly ground: ExpungeGround["ground"];
    readonly by: Actor | null;
    readonly at: Instant;
    readonly hold: "in_place" | "unknown";
  }[];
  readonly next: EvidencePosition | null;
};`},
CASE_EVIDENCE_ITEMS:{from:"CASE_PREPARATION_ITEMS",why:"divided: the kind that asks a member how they would be named is here, where asking is",text:`/** The kind of item this package puts before members, for the composition root to bind to the catalog: a To-do for a member an owner asked how they would be named (\`askForCredits\`), seen by them alone. It leaves by \`chooseCredit\`, once they have also said whether they know the source where that is asked, and by itself once the case is published; for a member who has joined the project, also once the case no longer carries what they wrote, which one who has not is never told. It says no more than \`creditAsked\`. */
// canon:9xr2xx — x
// canon:0rc6yv — x
// canon:7e02jj — x
export declare const CASE_EVIDENCE_ITEMS: readonly [ItemKind<CreditAskedCode>];`},
};
export const N=N0;
