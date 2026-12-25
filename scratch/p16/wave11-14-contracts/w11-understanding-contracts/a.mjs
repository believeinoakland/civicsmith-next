export const file="slice-aspirations", pkg="slice-aspirations";
export const head=`// The contract of \`slice/aspirations\`: what the team is trying to achieve. Aspirations and goals are declared here by
// members, with which project's objective serves which goal; what pursuing an aspiration left is kept; and what work
// serves one now is answered, for the order of work alone.
//
// Nothing here is evidence, and nothing here moves a grade, a strength, a leg or a conclusion. An aspiration sets which
// work goes first, and never what is recorded, kept or shown: no read, here or elsewhere, is narrowed or reordered for
// one, but a member's own list by their own, and no answer says that something cuts against a goal. An objective, its
// condition, its progress and its gaps are \`slice/projects\`', and what the system noticed, with every decision on it,
// \`slice/understanding\`'s. It lives in the meaning scope.
//
// The team's aspirations, each member's own and every goal are seen by every member. What is a project's thinking, an
// aspiration of its own, a departure from the team's, a dead end it met, what it adopted, is seen only by a call that
// may read that project's thinking, whether the project is hidden or not. That its objective serves a goal is seen by
// whoever may learn of the project. To any other call each answers exactly as what does not exist, and is in no list
// and no count. Whether the caller has joined a project, may read its thinking or may learn of it are three questions,
// each asked anew at every reading, and none answered by another.
//
// Rule: two acts that meet. An act judges all it rests on, and in the transaction that writes, which waits for
// nothing, judges again what is held here and the caller's place in a project. So the second of two acts that meet is refused by what the first left: words revised, an
// aspiration retired, a goal closed, a link made or a project left meanwhile.
//
// Rule: what a refusal tells. What has an id is in the refusal's items, and anything else, such as an act or a
// progression, is told as a fact (\`RefusalFact\` of \`kernel/ops\`). What a package beneath told of its refusal is passed
// on whole. Nothing in either tells of a thing hidden from the caller.
//
// The bounds of a page and of a text are \`UNDERSTANDING_PAGE_MAX\` and \`TEXT_MAX\` of \`slice/understanding\`.`;
export const comments={};
export const N={}; export const E={};
const H=["  understanding: Understanding,","  aspiring: Aspiring,"];
N.ASPIRATIONS_PACKAGE={from:"UNDERSTANDING_PACKAGE",why:"each piece declares its own",text:`/** What this package declares to the store and to ops: its name, the meaning scope, its tables, its two id kinds and its
 *  dependencies. Everything here is rows and no bundle, only ever added to. A purge of a project clears what was
 *  declared in it. */
// canon:7wj7d7 — An aspiration keeps a pursuit record, dead ends included, that survives its retirement
export declare const ASPIRATIONS_PACKAGE: PackageDeclaration<MeaningScope>;`};
N.ASPIRATIONS_READINGS={from:"UNDERSTANDING_READINGS",why:"item 556: which tables travel",text:`/** What this package's rows name, for an export. Aspirations, departures, judgments of contacts, goals, what serves them
 *  and dead ends go with a copy of either kind, a project's marked with it. The feeds and how far the consumer has read
 *  never leave. None is a source's. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export declare const ASPIRATIONS_READINGS: OwnerReadings;`};
N.Aspiring={from:"Understanding",why:"each piece has a handle",text:`/** The handle, given by the composition root to the packages that depend on this one. */
export type Aspiring = Branded<object, "Aspiring">;`};
N.AspirationsStart={from:"UnderstandingStart",why:"what this piece reads",text:`/** What this package is given at startup: its store handle; its holds on ops, the record and the scheduler; the handles
 *  of the packages it reads; authority's readers, by which it is told who may declare for the team; the kinds of lawful
 *  demand; the clock and the randomness; and the scheduler's own context, admitted by the composition root once the
 *  whole Durable Object is started, under which \`workServes\` reads what a question is about, and nothing is shown. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type AspirationsStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly understanding: Understanding;
  readonly inquiries: Inquiries;
  readonly entities: Entities;
  readonly calendar: Calendar;
  readonly contribute: ContributeReader;
  readonly position: PositionReader;
  readonly fence: ProjectFence;
  readonly custody: CustodyReader;
  readonly demandKinds: DemandKindReader;
  readonly clock: Clock;
  readonly randomness: Randomness;
  readonly whole: () => CallContext;
};`};
E.RegistrationRefused={shared:true};
N.startAspirations={from:"startUnderstanding",why:"divided",text:`/** Takes what this package is given; registers with the record the resolvers of its two kinds of row; registers its
 *  consumer; provides every op below; and returns the handle, or refuses. Called once by the composition root, at
 *  startup, which then gives \`workServes\` to each package that orders work. Every op that looks admits a member's session
 *  and the assistant. Every authored op admits a session of a member who holds contribute, but for those on a member's
 *  own aspirations, which any member's session may call. None admits a caller with no credential.
 *
 *  **\`aspirations-orphans\`,** its consumer, removes what members said of a contact with an aspiration of a project since
 *  purged, of which nobody is answered anything from the purge on, and takes that aspiration off the goals under it. It
 *  looks once a day, takes a bounded batch a firing, the oldest first, does its work before it marks it done, and asks
 *  no outside host and no AI. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
// canon:aqe6nw — What a consumer costs a team
export declare const startAspirations: (
  start: AspirationsStart,
) => Outcome<
  Aspiring,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
>;`};
N.aspirationsRebuild={why:"what is done once a team's copy is put back",text:`/** Takes the handle, and returns what this package does over its own tables once a team's copy is put back: both feeds
 *  below go on past the last position given. The composition root registers it with the package that puts a copy back. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export declare const aspirationsRebuild: (aspiring: Aspiring) => OwnerRebuild;`};
E.Aspiration={why:"C12 (item 521 (1) (b)): a project's aspiration is its thinking",doc:[["A project's is seen by whoever may learn of the project; the team's and each member's own by every member.","A project's is seen by whoever may read the project's thinking; the team's and each member's own by every member."]],canonAdd:["f0w48t"]};
E.AimUnknown={why:"a progression's key is no id",doc:[["the items name each.","the items name each entry, and a fact each `progression`."]]};
E.AimsOver={why:"what a refusal tells",doc:[["More are named than `AIMS_MAX`.","More are named than `AIMS_MAX`; facts give which of the two (`field`), the `size` and the `bound`."]]};
E.retireAspiration={why:"what may still be done after (the design's T6)",doc:[["It and its pursuit record stay readable, and its goals stay as they are.","It and its pursuit record stay readable, and its goals stay as they are; no goal is declared under it any more, and a dead end is still recorded on it."]]};
E.Departure={why:"C12",doc:[["It is a statement about the project's work, shown wherever its aspirations are.","It is a statement about the project's work, shown wherever its aspirations are, and to nobody else."]],canonAdd:["f0w48t"]};
E.departFromAspiration={why:"C12",doc:[["A departure is told only to whoever may learn of the project.","A departure is told only to whoever may read the project's thinking."]]};
E.aspirations={why:"C12: refused as the project's own thinking is",doc:[["Takes a project the call may learn of, or `null`,","Takes a project whose thinking the call may read, or `null`,"]],canonAdd:["f0w48t"],codeRep:[["  ArgumentsMalformed | ProjectAbsent | PositionMalformed,","  ArgumentsMalformed | ProjectAbsent | NotAParticipant | NotJoined | PositionMalformed,"]]};
E.judgeContact={why:"one spelling of a pair (the design, section 3)",doc:[["Takes two aspirations that meet,","Takes two aspirations that meet, in either order,"]]};
E.reviseGoal={why:"the read's name",doc:[["(`wordsKept`)","(`aspirationWords`)"]]};
E.readGoal={why:"the read's name",doc:[["`wordsKept`","`aspirationWords`"]]};
E.recordDeadEnd={why:"F14",doc:[["A dead end of a member's own aspiration is that member's to record.","A dead end of a member's own aspiration is that member's to record, whether or not they hold contribute."],["One of a hidden project is seen by those who see its thinking.","One met in a project is seen by those who may read its thinking."]]};
E.pursuit={why:"C13: the record survives an objective taken off a goal; where the decisions come from",doc:[["What was adopted, deferred, requested or measured is in it where the project's objective serves a goal under the aspiration.","What was adopted, deferred, set aside, requested or measured is in it where the project's objective serves a goal under the aspiration, or has served one: decisions as `decisionsBy` of `slice/understanding` gives them, requests and measurements as their packages do."]]};
E.PursuitSource={why:"C13; no page is parted within an instant, since it is read on by one",doc:[["by projects whose objectives serve its goals, under the call's own sight, newest first; or `null` where it cannot be read.","by projects whose objectives serve its goals, or have served one, under the call's own sight, newest first; or `null` where it cannot be read. Those of one instant are never parted: the last of them come too, though they pass the limit, so that whoever reads on before the last instant given misses none."]]};
E.registerPursuitSource={why:"the handle",codeRep:[H]};
E.registerOpenGaps={why:"the handle",codeRep:[H]};
E.workServes={why:"the handle; how it is answered without waiting (the design's \"to be settled\")",doc:[["Internal: it applies no sight, orders work alone, and is told to nobody.","It waits for nothing. Internal: it applies no sight, orders work alone, and is told to nobody."]],codeRep:[["(understanding: Understanding, over: Id<string>, project: Id<string> | null) => Serves","(aspiring: Aspiring, over: Id<string>, project: Id<string> | null) => Serves"]]};
E.servesMine={why:"the handle",codeRep:[H]};
E.goalOf={why:"the handle",codeRep:[H]};
N.AspirationWordsKept={from:"WordsKept",why:"divided: the texts of this package",text:`/** One text a member wrote here: on what kind of act; which of its texts; the words, with the act that wrote them; by
 *  whom and when; and whether it still stands, or was replaced or taken back since. */
export type AspirationWordsKept = {
  readonly on: "aspiration" | "departure" | "contact" | "dead_end" | "goal" | "objective_link";
  readonly text: "statement" | "bounds" | "why" | "taught" | "note";
  readonly written: Written;
  readonly by: Actor;
  readonly at: Instant;
  readonly stands: boolean;
};`};
E.ThingUnknown={why:"it comes here: the first and the second package name the one kind of thing their read takes",doc:[["No question, hypothesis, aspiration or goal has the id,","No aspiration or goal has the id,"]]};
N.aspirationWords={from:"wordsKept",why:"divided, by the design's name",text:`/** Takes the id of an aspiration or a goal, a position (or \`null\`) and a limit, and answers every text members wrote on
 *  it here, the replaced and the taken back among them, newest first: on an aspiration, its own, the departures from it,
 *  the judgments of its contacts and its dead ends; on a goal, its own and its links. By it whoever finds words that may
 *  not be held names the act to expunge. A text is given only where the call would see the act it belongs to, and is
 *  left out unsaid otherwise. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export declare const aspirationWords: Op<
  { readonly of: string; readonly after: string | null; readonly limit: number },
  UnderstandingPage<AspirationWordsKept>,
  ArgumentsMalformed | ThingUnknown | PositionMalformed,
  "look"
>;`};
N.expungeFromAspirations={from:"expungeWords",why:"divided, by the design's name; what the hold is asked of, and the password",text:`/** Takes the acts whose words are to go, the ground and why; and removes those words for good wherever they show, leaving
 *  that the act was done, by whom and when, and a tombstone. An aspiration or a goal whose present words went has none
 *  until it is revised. While a litigation hold stands the confidential ground waits, and the other three go on: a hold
 *  on the project, where all that is named was done for one project, and otherwise any in the team. It asks for the
 *  password. Rung: terminal; it can never be undone. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
export declare const expungeFromAspirations: Op<
  { readonly acts: readonly string[]; readonly ground: AsData<ExpungeGround>; readonly reason: string },
  { readonly expunged: true },
  ActRefused | NothingThere | GroundIncomplete | DemandKindUnlisted | HoldInPlace | HoldUnknown | TextMalformed,
  "authored"
>;`};
N.AspirationPosition={from:"UnderstandingPosition",why:"a feed of its own",text:`/** A position in the feeds below. Positions only increase. */
export type AspirationPosition = Branded<number, "AspirationPosition">;`};
N.AspirationChanged={from:"UnderstandingChanged",why:"divided",text:`/** Something that a member did here on an aspiration or a goal: what, a departure and a dead end among the changes of an
 *  aspiration and a link among those of a goal; by whom; when; the project it was done in, hidden or not, or \`null\`; and
 *  which aspiration or goal, the first of the two for a contact. */
export type AspirationChanged = {
  readonly position: AspirationPosition;
  readonly did: "aspiration_changed" | "contact_judged" | "goal_changed";
  readonly by: Actor;
  readonly at: Instant;
  readonly project: Id<string> | null;
  readonly of: AspirationId | GoalId;
};`};
N.aspirationsChangedAfter={from:"understandingChangedAfter",why:"divided",text:`/** Takes the handle, a position to read after (\`null\` for the start) and a limit, and returns what members did since, in
 *  order: for whoever counts the weeks in which a project's members worked. Internal: it applies no sight, and names
 *  hidden projects. */
// canon:mdtadz — The activity level is one of five worded steps, computed from members' real work in the last 13 weeks
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export declare const aspirationsChangedAfter: (
  aspiring: Aspiring,
  after: AspirationPosition | null,
  limit: number,
) => { readonly changes: readonly AspirationChanged[]; readonly next: AspirationPosition | null };`};
N.aspirationsExpungedUnderHold={from:"understandingExpungedUnderHold",why:"divided, with `over`",text:`/** Takes the handle, a position to read after (\`null\` for the start) and a limit, and returns the expungings here that
 *  went on while a litigation hold stood, or could not be asked, in order, for the package that keeps the holds, which
 *  tells the hold's placer and the administrators. \`over\` is what the hold was asked of, by which its placers are found:
 *  the project for which all that went was done, or \`null\` for any hold in the team. Internal: it applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export declare const aspirationsExpungedUnderHold: (
  aspiring: Aspiring,
  after: AspirationPosition | null,
  limit: number,
) => {
  readonly expunged: readonly {
    readonly position: AspirationPosition;
    readonly over: Id<string> | null;
    readonly ground: ExpungeGround["ground"];
    readonly by: Actor;
    readonly at: Instant;
    readonly hold: "in_place" | "unknown";
  }[];
  readonly next: AspirationPosition | null;
};`};
const sec=(name,...items)=>({name,items});
export const sections=[
 sec("binding","ASPIRATIONS_PACKAGE","ASPIRATIONS_READINGS","ASPIRATION_ID","AspirationId","GOAL_ID","GoalId","Aspiring","AspirationsStart","RegistrationRefused","startAspirations","aspirationsRebuild","ActRefused"),
 sec("aspirations","*aspirations"),
 sec("goals","*goals"),
 sec("what pursuing an aspiration left","*what pursuing an aspiration left"),
 sec("what work serves","OpenGapReader","OpenGapsRegistered","registerOpenGaps","workServes","servesMine"),
 sec("every text kept, and removing what may not be held","AspirationWordsKept","ThingUnknown","aspirationWords","expungeFromAspirations"),
 sec("for the packages above","goalOf","AspirationPosition","AspirationChanged","aspirationsChangedAfter","aspirationsExpungedUnderHold"),
];
