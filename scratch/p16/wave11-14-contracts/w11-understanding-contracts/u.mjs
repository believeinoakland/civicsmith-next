// slice/understanding: head, sections, edits
export const file="slice-understanding", pkg="slice-understanding";
export const head=`// The contract of \`slice/understanding\`: what a member supposes, and what the system noticed that nobody asked for. A
// hunch is held here as a hypothesis, beside what bears for and against it; the system's own are kept apart until a
// member takes one up. What was noticed arrives as a proposal too, which a member adopts, makes a question, defers or
// sets aside. A member's private notes are here as well.
//
// Nothing here is evidence, and nothing here moves a grade, a strength, a leg or a conclusion. A leg marked as a hunch,
// and its clearing, are \`slice/citing\`'s, a conflict and its two sides \`slice/contradiction\`'s, what moved under a
// finding \`slice/reevaluation\`'s, and what the team is trying to achieve \`slice/aspirations\`'. An objective and its
// gaps are \`slice/projects\`', as is a note shared with a project. It lives in the meaning scope.
//
// What is held on a question is seen by whoever sees the question. What was made in a hidden project, or for one, is
// seen only by whoever sees that project's thinking, for as long as it is hidden. Whatever names something the call may
// not see is left out whole. In every item that takes a context, what the call may not see answers exactly as what does
// not exist, and is in no list and no count. A private note is its author's alone. Whether a project is hidden, whether
// the caller has joined it, whether they may read its thinking and whether they may learn of it are four questions, each
// asked anew at every reading, and none answered by another.
//
// Rule: what a thing names. Whoever sees a hypothesis sees everything that any form of it named, and whoever sees a
// proposal everything it names or was worked out from. Each thing named is kept with how it was limited then. What was
// removed since counts as seen by whoever could see it as it went, so that a hypothesis on it can still be revised or
// withdrawn: of a bundle, a document among them, \`wholeRestriction\` of \`kernel/record\` says who that is, in a copy put
// back too; of a row, which its owner then answers to nobody, what was kept beside it does. What was purged is withheld
// from every member. \`purgedBundle\` says so, and since that answer doesn't leave with a copy, the word is written beside
// the thing named within a day; until it is, a bundle named here of which the record has no history at all was purged.
//
// Rule: two acts that meet. An act judges all it rests on, and judges it again in the transaction that writes, which
// waits for nothing. So the second of two acts that meet is refused by what the first left, or stands under it: a
// question divided, a proposal decided on or a project left meanwhile refuses it, a document limited meanwhile limits
// what names it, and words expunged meanwhile are written back by nobody.
//
// Rule: what a refusal tells. What has an id is in the refusal's items; anything else is told as a fact (\`RefusalFact\`
// of \`kernel/ops\`): an act, a proposal, a leg, or one of several things given by its place, from 0. What a package
// beneath told of its refusal is passed on whole. Nothing in either tells of a thing hidden from the caller.`;

export const comments={
 "the system's own hypotheses":`// What becomes of a proposal. It has a list of decisions, each with the side it was made on, and is open to a call that
// sees none of them. Which project is hidden is read at each reading: made discoverable, P's proposals are the team's
// and the decisions made for P everybody's, and hidden again both turn back. Nothing leads out of "set aside".
//
//   proposal              act                                                  decision seen by           then open to
//   the team's            taken up, for no project or one not hidden           everybody                  nobody
//   the team's            taken up for hidden P                                who sees P's thinking      everybody else
//   the team's            set aside, by whoever finds it open                  everybody                  nobody
//   kept to hidden P      taken up for P, or set aside                         who sees P's thinking      nobody
//   kept to hidden P      taken up for another project or none                 refused, \`proposal_kept\`
//   kept to hidden P      \`takeUpHypothesisForTeam\`                            who sees the question      nobody
//   any                   its words expunged, or a document it names           everybody                  nobody`,
 "what the system noticed and nobody asked for":`// How a noticed finding stands, for one project or outside any: by that side's last decision, and whether it is noticed
// now. No other side's decision is part of either, or told.
//
//   from             what happens                                                  to
//   open             \`decideNoticed\`, \`askOfNoticed\`                               adopted, asked, deferred or set aside; its item ends
//   any of these     another decision                                              that one, the earlier kept
//   any of these     an instance that the member who decided was not shown         open too, the decision beside it; the item is back
//   any              its check finds nothing, is switched off or was replaced      \`no_longer\`: no item, and the decisions stay
//   any              its source doesn't answer                                     \`unread\`: nothing is concluded
//
// Of a finding of no project, a project's decision ends the item for its own members, and one made outside any project
// for everybody else. \`surfaceNoticed\` decides nothing.`,
};

export const N={}; export const E={};
// ---- binding
E.UNDERSTANDING_PACKAGE={why:"what is declared to aspirations goes with them; the word `purged` (C5)",doc:[
 ["dependencies. Everything here is rows and no bundle, only ever added to, but for private notes.","dependencies. Everything here is rows and no bundle, only ever added to, but for private notes and the word that something named was purged (rule: what a thing names)."],
 ["and a purge of a project what was decided or declared in it;","and a purge of a project what was decided in it;"]],canonDel:["7wj7d7"]};
E.UNDERSTANDING_READINGS={why:"item 556: which tables travel, by its own readings; what the other two export is theirs",docAll:"What this package's rows name, for an export. Hypotheses, bearings, how each thing named was limited, proposals taken up, and decisions on something noticed, with the name by which a question was made of it, go with a copy of either kind, a project's marked with it. Private notes, every other proposal, the run one came from, the feeds and how far the consumer has read never leave. None is a source's."};
E.UnderstandingStart={why:"handles: those of the packages it still reads, each by the piece that now has the item; `hidden` (C1), `reading`, `withholding`, `checks`, `patterns`; what `slice/reevaluation` alone needs is gone",docAll:"What this package is given at startup: its store handle; its holds on ops, the record, the scheduler, work, bound with `HYPOTHESIS_WORK`, items, bound with `UNDERSTANDING_ITEMS`, and the registry of dimensions; its hold on the questions it opens; the handles of the packages it reads, the four that notice something among them; authority's readers, of which `hidden` alone says whether a project is hidden now; the kinds of lawful demand; the clock and the randomness. What the substrate noticed is read through its ops, and one check's results by the handles.",
codeAll:`export type UnderstandingStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly work: WorkHold;
  readonly items: ItemHold;
  readonly dimension: DimensionHold;
  readonly opener: QuestionOpener;
  readonly inquiries: Inquiries;
  readonly reading: QuestionReading;
  readonly steps: Steps;
  readonly contents: Contents;
  readonly withholding: WithholdingActs;
  readonly money: Money;
  readonly checks: InterestChecks;
  readonly patterns: Patterns;
  readonly obligations: Obligations;
  readonly contribute: ContributeReader;
  readonly position: PositionReader;
  readonly hidden: HiddenReader;
  readonly fence: ProjectFence;
  readonly activeMember: ActiveMemberReader;
  readonly demandKinds: DemandKindReader;
  readonly clock: Clock;
  readonly randomness: Randomness;
};`};
E.startUnderstanding={why:"one consumer in place of two, the other being `slice/reevaluation`'s; what an expunged document leaves, by its new home; C4",docAll:`Takes what this package is given; registers with the record the resolver of its kind of row; registers its dimension, its producer of items and its consumer; provides every op below; and returns the handle, or refuses. Called once by the composition root, at startup, which then registers \`isHypothesis\` with each package that keeps facts, and gives \`restingReader\` to \`intake/withholding\`.

Every op that looks admits a member's session and the assistant, but for \`notes\`, which a session alone may call. Every authored op admits a session of a member who holds contribute, but for those on a member's own notes, which any member's session may call. The two that propose are said below. None admits a caller with no credential.

**Dimension.** Its record type is a hypothesis, answered to a search by \`HYPOTHESIS_FIND_FIELDS\`. Its one relationship kind is a hunch: a hypothesis that stands and joins two things joins them for a walk made in its question, by a call that may see it, with no grade; a passage stands for its document. In any other walk it answers none, and a path through one is a lead.

**\`understanding-orphans\`,** its consumer, removes what was held in a project since purged and what a document expunged left here, and once a day looks for what was purged among what is named here (rule: what a thing names). It takes a bounded batch a firing, keeps its own position, does its work before it moves that position, and wants no wake with nothing to do. What has waited longer than a whole cadence goes first, then by what work on the question serves (\`servesNow\` of \`slice/inquiry\`). It asks no outside host and no AI, so it costs a team no more than the reading of its own rows.

**A document expunged** (\`documentsGone\` of \`intake/withholding\`; this package lives in another scope, and is no forgetter of a document): \`understanding-orphans\` removes, on its ground and in the name of the member who expunged it, the words of every hypothesis, bearing and proposal that names the document or a passage of it, and of every decision on something noticed that rests on it, with what the finding said, since any may repeat it; leaving a tombstone for each, written last. A proposal still open closes, as \`expungeFromHypotheses\` has it. From the moment the document is gone nobody is answered any of those words, since every read asks the record. Where it was confidential and a litigation hold stands by then, the removal waits for the hold's release.`,
 canonDel:["zj8j2j"],codeRep:[["  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,","  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,"]]};
N.understandingRebuild={why:"what is done once a team's copy is put back (`w6-acquisition-contracts.md`, the drawing)",text:`/** Takes the handle, and returns what this package does over its own tables once a team's copy is put back: both feeds
 *  below go on past the last position given, and the consumer reads again from the start what it hears of. Private notes
 *  and proposals nobody took up never leave, and are not made again. The composition root registers it with the package
 *  that puts a copy back. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export declare const understandingRebuild: (understanding: Understanding) => OwnerRebuild;`};
E.UNDERSTANDING_PAGE_MAX={why:"the two packages beside it take the page from here",doc:[["The most items one page of a read holds.","The most items one page of a read holds, here and in `slice/reevaluation` and `slice/aspirations`."]]};
// ---- shared by the acts
E.TextMalformed={why:"what a refusal tells",doc:[["It is never cut.","It is never cut. A fact names the `field`, and of one too long its `size` and the `bound`."]]};
E.TEXT_MAX={why:"the bounds hold in all three packages",doc:[["The longest texts, in characters: what a hypothesis, an aspiration or a goal says;","The longest texts, in characters, here and in `slice/reevaluation` and `slice/aspirations`: what is stated, as by a hypothesis;"]]};
E.ActId={why:"the id is each of the three packages'",doc:[["Every text a member wrote here, but for a private note,","Every text a member wrote here, but for a private note, or in `slice/reevaluation` or `slice/aspirations`,"]]};
E.MatterUnknown={why:"told by the form of an id, so that this package knows no aspiration; what a refusal tells",doc:[["or it is itself a hypothesis, a conflict, an aspiration or a goal, none of which another is about. The items name each.","or it is itself a hypothesis, a conflict or what the team is after, which the form of its id says and none of which another is about. A fact gives the `place` of each among those given, the two joined before the rest."]]};
// ---- hypotheses
E.HypothesisState={why:"the states and what leads between them",doc:[["or it was withdrawn, and stays readable as that.","or it was withdrawn, and stays readable as that, which nothing leads back from. That its words were expunged is no state of it: it is held as before, and says something again once it is revised."]]};
E.Hypothesis={why:"what is said of its likelihood is unchanged; the opener's package is named",doc:[]};
E.AboutOver={why:"what a refusal tells",doc:[["More things are named than `ABOUT_MAX`.","More things are named than `ABOUT_MAX`; facts give the `size` and the `bound`."]]};
E.HypothesisUnknown={why:"C5, `ntz2fwgdq`",doc:[["No hypothesis has the id, or the call may not see it; the two answer alike.","No hypothesis has the id, or the call may not see it (rule: what a thing names); the two answer alike, and are answered before anything else about it is."]],canonAdd:["arfayn"]};
E.holdHypothesis={why:"C5; a source that can't be read refuses as that (`rmtb4v`), never as nothing noticed",doc:[["Only those who see everything it names, or named in any earlier form, see it.","Only those who see everything it names, or named in any earlier form, see it (rule: what a thing names)."]],codeRep:[["  | NoticedUnknown\n","  | NoticedUnknown\n  | NoticedUnread\n"]]};
E.LegUnknown={why:"a leg's key is no id",doc:[["the items name it.","a fact names the `leg`."]]};
E.Weighed={why:"one spelling (the design, section 3)",doc:[["or something the record holds that is no leg.","or something the record holds that is no leg. A passage that is a leg of the question is always the leg."]]};
E.SideBySideMiscounted={why:"what a refusal tells",doc:[["or fewer than one.","or fewer than one; facts give the `size` and the `bound`."]]};
E.weighSideBySide={why:"the trap the design names: a leg the call may not see has no row",doc:[["Every leg of the question's live basis has a row, judged or not, so that what nobody weighed is seen.","Every leg of the question's live basis that the call may see has a row, judged or not, so that what nobody weighed is seen."]]};
// ---- the system's own
E.HypothesisProposal={why:"",doc:[]};
E.openHypothesisProposals={why:"said once, in the table of the section",docAll:"Takes a question, or `null` for any, and what is asked of open proposals, and answers those open to the call, as the table of this section has it. One that names anything the call may not see is left out. That one the team sees was decided on for a hidden project is not said, since it would tell of the project."};
E.takeUpHypothesisForTeam={why:"items 462 and 463",doc:[["Rung: reasoned; it can never be undone.","Rung: reasoned; it can never be undone, and asks for no password, since it destroys nothing."]]};
E.deleteNote={why:"`0ww3af`: what removes for ever asks for the password; a terminal act must say whether it does",doc:[["What was made from it stays. Rung: terminal.","What was made from it stays. It asks for the password. Rung: terminal; it can never be undone."]],canonAdd:["0ww3af"]};
// ---- noticed
E.SourceTaken={why:"no source may have a built-in one's name (the design, section 3)",doc:[["A source of that name is already registered.","A source of that name is already registered, or the name is one the package keeps for its own."]]};
E.NoticedKey={why:"C11: money tells its version now; the same key in a copy put back",doc:[["A noticed finding's key, opaque: what one check, at one version, found for one project or for none. It stays the same as instances join or leave.","A noticed finding's key, opaque: what one check of one source, at one version, found for one project or for none. It is a digest of these four, so it stays the same as instances join or leave, and in a copy put back; a decision on one version's finding is none on another's."]]};
E.NoticedInstance={why:"all four sources tell when now",doc:[["and when it was found, `null` where its owner does not say.","and when it was found as it stands, which the four sources of the substrate say, `null` where a registered source does not."]]};
E.NoticedDecision={why:"C7: what \"found since\" is measured by",doc:[["and whether more was found since, which puts it before members again with this beside it.","and whether more was found since, which puts it before members again with this beside it: whether the check has now, for this call, an instance that the member who decided was not shown. For that every instance they were shown is kept by its key, however many."]]};
E.noticedFindings={why:"F6: a rate not measured, and one not read, are two things",doc:[["Only what may be shown at its measured false-alarm rate is here.","Only what may be shown at its measured false-alarm rate is here, and what is a plain derivation; one not measured is left out, and one whose rate could not be read makes its source unread."]]};
E.NoticedUnread={why:"the acts refuse by it too",doc:[["so that whether anything noticed has the key is not known.","so that whether anything noticed has the key is not known, and nothing is decided on it."]]};
E.NoticedDecided={why:"C7, `nsht4gy8k`",doc:[["and while its check may not be shown at its measured false-alarm rate;","while its check may not be shown at its measured false-alarm rate, and where the call may not see everything that rested under it, since what is kept is what the member who decided saw;"]],canonAdd:["m3nb22"]};
E.decideNoticed={why:"a source that can't be read refuses as that",codeRep:[["  ActRefused | PositionCode | NoticedUnknown | ProjectMissing | ForAnotherProject | ReasonMissing | TextMalformed,","  | ActRefused\n  | PositionCode\n  | NoticedUnknown\n  | NoticedUnread\n  | ProjectMissing\n  | ForAnotherProject\n  | ReasonMissing\n  | TextMalformed,"]]};
E.askOfNoticed={why:"C6, `nzqzsrf99`; F8: the name the question is opened by is drawn, not worked out",doc:[
 ["The question is the team's, and its origin gives an opaque name, by which `readNoticed` finds the instances for whoever may see them, and which tells of no project: neither the check's nor the one that asked.","The question is the team's, and its origin gives an opaque name, drawn once at random for the finding and that project and kept here, by which `readNoticed` finds the instances for whoever may see them, and which tells of no project: neither the check's nor the one that asked."],
 ["that one is answered with `already`, and nothing given is written; the member who wants their own words asks by `openQuestion`.","that one is answered with `already`, and nothing given is written but the project's decision `asked`, naming that question, where its last decision isn't that already; the member who wants their own words asks by `openQuestion`. One that the assistant surfaced and no member has asked stays so, until `takeUpQuestion` of `slice/inquiry` asks it."]],
 codeRep:[["  | NoticedUnknown\n","  | NoticedUnknown\n  | NoticedUnread\n"]]};
E.surfaceNoticed={why:"a source that can't be read refuses as that",codeRep:[["  ArgumentsMalformed | OutsideARun | NoticedUnknown | SubjectUnknown | TextMalformed,","  ArgumentsMalformed | OutsideARun | NoticedUnknown | NoticedUnread | SubjectUnknown | TextMalformed,"]]};
// ---- told
E.UNDERSTANDING_ITEMS={why:"divided: the two kinds of a finding to be looked at again are `REEVALUATION_ITEMS`",docAll:`The kinds of item this package puts before members, for the composition root to bind to the catalog. Each names only what whoever reads it may see.

*Something noticed*, a Noticed item, the machine's, one for each check and project with all it found as instances: to those who have joined the project, and where it is of none, to every member who may see it. Its doors are \`decideNoticed\`, \`askOfNoticed\` and \`holdHypothesis\`. It comes, ends and comes back as the table of the section on what was noticed says. What one project decides of something of none leaves it with the rest, who are not told.

*A hypothesis of the system's*, a Noticed item, the machine's: to whoever is told of finds on the question (\`toldOfFinds\` of \`slice/steps\`), while it is open to them. Its doors are \`takeUpHypothesis\`, \`takeUpHypothesisForTeam\` and \`setHypothesisAside\`.`,
 canonDel:["1z5vwa","evhzgm","39qx6c","4k6wt1","pvj60k","a7tmjt","92rbqw","ar00xf"],
 codeAll:"export declare const UNDERSTANDING_ITEMS: readonly [\n  noticed: ItemKind<NoticedCode>,\n  hypothesisOffered: ItemKind<HypothesisOfferedCode>,\n];"};
// ---- words
N.HypothesisWordsKept={from:"WordsKept",why:"divided: the texts of this package; no name may stand twice (`slice/projects`, `slice/looks`)",text:`/** One text a member wrote on a hypothesis or on what bears on one: on which; which of its texts; the words, with the
 *  act that wrote them; by whom and when; and whether it still stands, or was replaced or taken back since. */
export type HypothesisWordsKept = {
  readonly on: "hypothesis" | "bearing";
  readonly text: "statement" | "why";
  readonly written: Written;
  readonly by: Actor;
  readonly at: Instant;
  readonly stands: boolean;
};`};
N.hypothesisWords={from:"wordsKept",why:"divided, by the design's name",text:`/** Takes a hypothesis, a position (or \`null\`) and a limit, and answers every text members wrote on it and on what bears on
 *  it, the replaced and the taken back among them, newest first. By it whoever finds words that may not be held names
 *  the act to expunge. The texts of decisions on something noticed are in \`noticedDecisions\`, those of a proposal in
 *  \`readHypothesisProposal\`. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export declare const hypothesisWords: Op<
  { readonly hypothesis: string; readonly after: string | null; readonly limit: number },
  UnderstandingPage<HypothesisWordsKept>,
  ArgumentsMalformed | HypothesisUnknown | PositionMalformed,
  "look"
>;`};
E.NothingThere={why:"an act's id and a proposal's are told as facts; shared by the three",doc:[["the items name each.","a fact names each, as an `act` or a `proposal`."]]};
N.expungeFromHypotheses={from:"expungeWords",why:"divided, by the design's name; what the hold is asked of, and the password",text:`/** Takes the acts whose words are to go, on a hypothesis, on what bears on one or on something noticed, and proposals,
 *  open or decided on, the ground and why; and removes those words for good wherever they show, leaving that the act was
 *  done, by whom and when, and a tombstone. A proposal loses with its words the reason it was set aside with, and one
 *  still open closes: nobody takes it up or sets it aside. A hypothesis whose present words went has none until it is
 *  revised. Words written in \`slice/reevaluation\` or \`slice/aspirations\` go by an act there. A private note is no part of
 *  this: its author deletes it.
 *
 *  While a litigation hold stands the confidential ground waits, and the other three go on: a hold on the project, where
 *  all that is named was made for one project, and otherwise any in the team. It asks for the password. Rung: terminal;
 *  it can never be undone. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
export declare const expungeFromHypotheses: Op<
  {
    readonly acts: readonly string[];
    readonly proposals: readonly string[];
    readonly ground: AsData<ExpungeGround>;
    readonly reason: string;
  },
  { readonly expunged: true },
  ActRefused | NothingThere | GroundIncomplete | DemandKindUnlisted | HoldInPlace | HoldUnknown | TextMalformed,
  "authored"
>;`};
N.restingReader={why:"C4, `nx6xfn98f`",text:`/** Takes the handle, and returns the reader \`intake/withholding\` asks what rests on documents about to be limited to some
 *  projects (\`registerRestingReader\`), for which this package is named in \`WithholdingStart.resting\`: each hypothesis that
 *  stands and is seen by somebody outside those projects, where any form of it, or a judgment that stands of how
 *  something bears on it, names one of the documents or a passage of it. What only the machine proposed rests on
 *  nothing, and neither does what was decided of something noticed: once the document is limited, that isn't shown to
 *  whoever may not see it (\`NoticedDecided\`). */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export declare const restingReader: (understanding: Understanding) => RestingReader;`};
E.hypothesisOf={why:"",doc:[]};
N.DecisionOf={why:"what `decisionsBy` answers",text:`/** What one project decided of something noticed, as the record of a pursuit tells it: the finding, by its key; the
 *  project; that it was adopted, deferred or set aside; by whom and when. */
// canon:z0917b — Pursuit record
export type DecisionOf = {
  readonly finding: NoticedKey;
  readonly project: Id<string>;
  readonly did: Exclude<NoticedDecision["did"], "asked">;
  readonly by: Actor;
  readonly at: Instant;
};`};
N.decisionsBy={why:"the one read that crosses to `slice/aspirations` (the drawing; ORDER.md, \"Contract first\")",text:`/** Takes the handle, the call's context, projects, an instant to read before (\`null\` for the newest) and a limit, and
 *  returns what those projects decided of what the system noticed, newest first: every decision to adopt, defer or set
 *  aside, one that a later decision replaced among them. Decisions of one instant are never parted: the last of them
 *  come too, though they pass the limit, so that whoever reads on before the last instant given misses none.
 *
 *  It applies the call's own sight. A project whose thinking the call may not read, hidden or not, is passed over, and
 *  nothing says that it was. It never gives a reason or what a finding said, which \`noticedDecisions\` gives to those who
 *  joined the project, and it leaves out what a project made a question, which the record of a pursuit doesn't hold. It
 *  is for \`slice/aspirations\` (\`pursuit\`). */
// canon:z0917b — Pursuit record
// canon:bwp4zd — Setting a finding aside is recorded with its reason
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
// canon:cfwc8v — One project's deferral or dismissal of a question never affects another project
export declare const decisionsBy: (
  understanding: Understanding,
  ctx: CallContext,
  projects: readonly Id<string>[],
  before: Instant | null,
  limit: number,
) => readonly DecisionOf[];`};
E.UnderstandingChanged={why:"divided: each package has a feed of its own",docAll:"Something that a member did here on a hypothesis or on something noticed: what; by whom, `null` for the system; when; the project it was done in, hidden or not, or `null`; the question it concerns, or `null`; and which hypothesis, or `null`. Nothing of a private note is ever in it.",codeRep:[[`    | "finding_moved"
    | "reevaluated"
    | "hypothesis_changed"
    | "bearing_said"
    | "aspiration_changed"
    | "contact_judged"
    | "goal_changed"
    | "noticed_decided";`,` "hypothesis_changed" | "bearing_said" | "noticed_decided";`.trimEnd()],["  readonly did:\n","  readonly did:"],["HypothesisId | AspirationId | GoalId | null","HypothesisId | null"]]};
E.understandingChangedAfter={why:"divided; its readers are now those who count work",docAll:"Takes the handle, a position to read after (`null` for the start) and a limit, and returns what happened since, in order: for whoever counts the weeks in which a project's members worked, who reads the feeds of `slice/reevaluation` and `slice/aspirations` beside it. Internal: it applies no sight, and names hidden projects.",canonDel:["z5zsfd"]};
E.understandingExpungedUnderHold={why:"`over`: whose hold it was (item 521 (1) (g), action C3)",docAll:"Takes the handle, a position to read after (`null` for the start) and a limit, and returns the expungings here that went on while a litigation hold stood, or could not be asked, in order, for the package that keeps the holds, which tells the hold's placer and the administrators: what an expunged document left among them. `over` is what the hold was asked of, by which its placers are found: the project for which all that went was made, or `null` for any hold in the team. Internal: it applies no sight.",codeRep:[["    readonly ground: ExpungeGround[\"ground\"];","    readonly over: Id<string> | null;\n    readonly ground: ExpungeGround[\"ground\"];"]]};

const sec=(name,...items)=>({name,items});
export const sections=[
 sec("binding","UNDERSTANDING_PACKAGE","UNDERSTANDING_READINGS","HYPOTHESIS_ID","HypothesisId","Understanding","DemandKindReader","UnderstandingStart","RegistrationRefused","startUnderstanding","understandingRebuild","UNDERSTANDING_PAGE_MAX","UnderstandingPage","PositionMalformed"),
 sec("shared by the acts","TextMalformed","TEXT_MAX","ActId","Written","Wording","Moved","ActRefused","Matter","MatterAsked","MatterUnknown"),
 sec("hypotheses","*hypotheses"),
 sec("what bears for and against","*what bears for and against"),
 sec("the system's own hypotheses","*the system's own hypotheses"),
 sec("a member's private notes","*a member's private notes"),
 sec("what the system noticed and nobody asked for","*what the system noticed and nobody asked for","SourceTaken<registerNoticedSource"),
 sec("what members are told","NoticedCode","HypothesisOfferedCode","UNDERSTANDING_ITEMS"),
 sec("every text kept, and removing what may not be held","HypothesisWordsKept","hypothesisWords","NothingThere","DemandKindUnlisted","expungeFromHypotheses"),
 sec("for the packages below","isHypothesis","restingReader"),
 sec("for the packages above","hypothesisOf","adoptedInto","DecisionOf","decisionsBy","UnderstandingPosition","UnderstandingChanged","understandingChangedAfter","understandingExpungedUnderHold"),
];
