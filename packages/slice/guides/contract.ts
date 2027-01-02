// The contract of `slice/guides`: reading guides, what to look for in one kind of document, and procedure guides, the
// sourced routes of one kind of action. Civicsmith's own ship with the release, a profile's come from the active
// profiles, and a team keeps its own. A member uses one as a checklist, with or without AI; the assistant reads the
// same text. A guide's text never changes once written, so an id a run or another guide names always reads the same, or
// says that the text was expunged; a profile's guide, which a release may change, is named with the digest of its text,
// so a change shows.
//
// Rule: whose words an AI's are, and who is told them. All that an AI proposes a guide to say is its own words, which rest
// on all that its run had read by then (rule: on what a machine's words rest, of `kernel/work`). So to a call that may not
// see all of that there is no such proposal, in any list, act or refusal, whether its text stands or was expunged, but for
// one that a member took up as it was, with every word left as it was: that is theirs. Why one was set aside is told as
// the AI's words are, and always to whoever set it aside, wherever the proposal is told at all; but once its text is gone
// to nobody who may not see all that the run had read, whoever wrote it. Once something that the run had read is expunged,
// the text goes the way that it went, for good or into a locked copy, but for one that a member made theirs, and so
// does why it was set aside. The guide that a member wrote of one stays.

import type { Conflict, ProfileId, View } from "@civicsmith/found-jurisdictions";
import type { Branded, Id, IdKind, Instant, JsonValue, Outcome, Sha256Hex, TeamSlug } from "@civicsmith/kernel-grammar";
import type {
  CallContext,
  DryRunMismatch,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
  StandingCheckMismatch,
  TargetKind,
} from "@civicsmith/kernel-ops";
import type {
  Actor,
  Clock,
  ExpungeGround,
  GroundIncomplete,
  HoldInPlace,
  HoldUnknown,
  MeaningScope,
  OwnerReadings,
  OwnerRebuild,
  PackageDeclaration,
  PackageStore,
  Randomness,
} from "@civicsmith/kernel-store";
import type {
  Acceptance,
  DraftMark,
  DraftMarkMalformed,
  FreeWords,
  OpenProposal,
  OwnWordsRequired,
  ProposalSetAside,
  ProposalsAsked,
  Proposed,
  SettingAside,
  Uptake,
  WorkHold,
  WorkKind,
  WorkProposalId,
} from "@civicsmith/kernel-work";
import {
  acceptGuideProposal as acceptGuideProposalImpl,
  adoptGuide as adoptGuideImpl,
  checkGuide as checkGuideImpl,
  expungeGuideWords as expungeGuideWordsImpl,
  GUIDE_ID as GUIDE_IDImpl,
  GUIDE_TARGET as GUIDE_TARGETImpl,
  GUIDE_WORK_KINDS as GUIDE_WORK_KINDSImpl,
  GUIDES_PACKAGE as GUIDES_PACKAGEImpl,
  guideHistory as guideHistoryImpl,
  guideReviews as guideReviewsImpl,
  guidesInForce as guidesInForceImpl,
  listGuides as listGuidesImpl,
  openGuideProposals as openGuideProposalsImpl,
  procedureGuides as procedureGuidesImpl,
  proposeGuide as proposeGuideImpl,
  readGuide as readGuideImpl,
  retireGuide as retireGuideImpl,
  reviewGuide as reviewGuideImpl,
  setAsideGuideProposal as setAsideGuideProposalImpl,
  shareGuide as shareGuideImpl,
  takeInGuide as takeInGuideImpl,
  withdrawGuide as withdrawGuideImpl,
  writeGuide as writeGuideImpl,
} from "./src/declare.ts";
import { guideWordsExpungedUnderHold as guideWordsExpungedUnderHoldImpl } from "./src/expunge.ts";
import { GUIDE_FREE_WORDS as GUIDE_FREE_WORDSImpl } from "./src/free-words.ts";
import { DOCUMENT_KINDS as DOCUMENT_KINDSImpl } from "./src/judge.ts";
import { CIVICSMITH_GUIDES as CIVICSMITH_GUIDESImpl } from "./src/library.ts";
import { GUIDE_LIMITS as GUIDE_LIMITSImpl } from "./src/limits.ts";
import { GUIDES_READINGS as GUIDES_READINGSImpl } from "./src/readings.ts";
import { guidesRebuild as guidesRebuildImpl } from "./src/rebuild.ts";
import { startGuides as startGuidesImpl } from "./src/start.ts";
import { registerRulesCheck as registerRulesCheckImpl } from "./src/state.ts";

// ---- ids ----

/** A team's guide's id kind: prefix `GUD`, opaque, since the assistant's class is not told of every guide and a number
 *  would tell it that others exist. One given by an earlier release is a number, and is read still. */
// canon:dcw5xt — An id carries no count and is never issued again
export const GUIDE_ID: IdKind<"GUD"> = GUIDE_IDImpl;

/** The id of a guide the team holds. */
export type GuideId = Id<"GUD">;

/** The id of a guide in Civicsmith's library, never the form of a team's. */
export type LibraryGuideId = Branded<string, "LibraryGuideId">;

/** What names a profile's procedure guide, which has no id: a profile that gives it, the kind of action, and the digest
 *  of the canonical JSON of its text as a `GuideBody`. The same three name the same text in every release. */
// canon:vh1bas — Each profile carries a sourced procedure guide for each kind of action, listing replies and routes unranked
export type ProfileGuideRef = { readonly profile: ProfileId; readonly action: string; readonly digest: Sha256Hex };

/** What names any guide: a team's, Civicsmith's or a profile's. */
export type GuideRef = GuideId | LibraryGuideId | ProfileGuideRef;

// ---- what a guide says ----

/** The kind of document a reading guide is for. `recognized` names one of `DOCUMENT_KINDS`, so the guide is found
 *  whenever a document is recognized as that kind. `named` is a kind in a member's own words, such as contracts, which
 *  no recognizer knows: its guide is found by that name or by its id, never from a document. Two names are the same
 *  kind when they differ only in letter case or spacing; letter case is Unicode's, the same in every language, so
 *  `İstanbul`, whose dotted capital is a letter of its own, is not `istanbul`. */
// canon:ex610y — Reading guide
// canon:7c89s2 — Content type
export type DocumentKind =
  { readonly by: "recognized"; readonly key: string } | { readonly by: "named"; readonly name: string };

/** The keys of the kinds of document that are recognized: `found/recognisers`' built-in content types, in its order,
 *  its fallback among them. */
// canon:x0m0ts — The three axes
export const DOCUMENT_KINDS: readonly string[] = DOCUMENT_KINDSImpl;

/** One thing to look for: a short label, what to look for, and where in the document, or `null` when not said. */
// canon:ex610y — Reading guide
export type ReadingItem = { readonly label: string; readonly lookFor: string; readonly where: string | null };

/** One route of a procedure guide: the route; the reply to expect, or `null` when not said; the source that gives the
 *  route, as a member or the profile cites it; and the outcomes of a reply after which the route comes next, empty when
 *  it hangs on none, each named once. An outcome is a letter of `[a-z]` and then any of `[a-z0-9_]`, judged here by its
 *  form alone: the words belong to the package that records replies. */
// canon:vh1bas — Each profile carries a sourced procedure guide for each kind of action, listing replies and routes unranked
export type ProcedureItem = {
  readonly route: string;
  readonly expect: string | null;
  readonly citation: string;
  readonly after: readonly string[];
};

/** What a guide is for and what it says: a reading guide's kind of document and its items, or a procedure guide's kind
 *  of action and its routes. The items are in their writer's order, which ranks nothing. No field holds a grade, a
 *  conclusion, a preferred route or an instruction to the assistant. */
// canon:ex610y — Reading guide
// canon:0g18m6 — Procedure guide
export type GuideBody =
  | { readonly purpose: "reading"; readonly document: DocumentKind; readonly items: readonly ReadingItem[] }
  | { readonly purpose: "procedure"; readonly action: string; readonly items: readonly ProcedureItem[] };

/** What a guide is for. */
export type GuidePurpose = GuideBody["purpose"];

/** The most a team's guide holds: items; characters in each text of an item, on one line, and in the name of a kind of
 *  document; outcomes in one route's `after`, and characters in each; characters in a review, and in the reason for a
 *  withdrawal, a retirement or a sharing (that for setting a proposal aside is `kernel/work`'s to limit); and
 *  characters in a shared guide's file. Characters are UTF-16 code units throughout. The file's limit is above what the
 *  others allow, so every guide accepted can be shared and taken in. A profile's guide is not held to these. */
export const GUIDE_LIMITS: {
  readonly items: 50;
  readonly label: 80;
  readonly lookFor: 500;
  readonly where: 200;
  readonly route: 500;
  readonly expect: 500;
  readonly citation: 200;
  readonly outcomes: 20;
  readonly outcome: 40;
  readonly kindName: 80;
  readonly review: 2000;
  readonly reason: 500;
  readonly file: 200_000;
} = GUIDE_LIMITSImpl;

// ---- why a guide's text is refused ----

/** The guide holds no item or too many; or a text is too long, or not one line of plain text, which holds no control
 *  character and no lone surrogate; or a text other than a citation is blank; or a route's outcomes are too many, or
 *  one is too long, not in its form or named twice. */
export type GuideMalformed = "guide_malformed";
/** The recognized kind of document is not one of `DOCUMENT_KINDS`. */
export type DocumentKindUnknown = "document_kind_unknown";
/** The kind of action is not one a member of this team can start. */
// canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
export type ActionKindUnknown = "action_kind_unknown";
/** A route of a procedure guide cites no source: its citation is blank. */
// canon:0g18m6 — Procedure guide
export type RouteUnsourced = "route_unsourced";
/** The registered rules check finds words that would loosen a rule of the assistant's. */
// canon:cg7pwa — The assistant never approves a reading guide, and no guide can loosen its rules
export type GuideLoosensRules = "guide_loosens_rules";

/** Why a guide's text is refused, wherever one is written, proposed, taken up, taken in or adopted. */
export type GuideTextCode =
  GuideMalformed | DocumentKindUnknown | ActionKindUnknown | RouteUnsourced | GuideLoosensRules;

/** A place in a guide: an item, counted from 0, and its field, `null` for the whole item; or, where `item` is `null`,
 *  the kind the guide is for (`document` or `action`), `null` for the guide as a whole. */
export type GuidePlace =
  | { readonly item: number; readonly field: keyof ReadingItem | keyof ProcedureItem | null }
  | { readonly item: null; readonly field: "document" | "action" | null };

/** One fault in a guide's text: what it is and where. */
export type GuideFault = GuidePlace & { readonly code: GuideTextCode };

// ---- where a guide comes from ----

/** Where a guide came from, answered with every guide. `civicsmith`: the library, with who approved it and the measured
 *  use that showed it works. `member`: the member who wrote it. `another_team`: a copy, with the team its file names
 *  (`null` when it names none), which nothing proves, the file's digest, and the member who brought it. */
// canon:gaj5pq — Civicsmith ships a library of guides, teams keep their own, and the AI loads the guide for the kind it reads
// canon:bdshj6 — A package from another team proves integrity, not authorship
export type GuideOrigin =
  | { readonly from: "civicsmith"; readonly approvedBy: string; readonly measured: MeasuredUse }
  | { readonly from: "member"; readonly author: Actor }
  | {
      readonly from: "another_team";
      readonly team: TeamSlug | null;
      readonly digest: Sha256Hex;
      readonly broughtBy: Actor;
    };

/** The use that showed a library guide works: what was measured, in a line, and the day, as `YYYY-MM-DD`. */
// canon:gaj5pq — Civicsmith ships a library of guides, teams keep their own, and the AI loads the guide for the kind it reads
export type MeasuredUse = { readonly summary: string; readonly on: string };

/** Where a guide stands. `library`: Civicsmith's, `current` while the release offers it. `own`: its author's, usable by
 *  them. `copy`: another team's, not yet adopted. `team`: the team's, by whose act and when. `retired`: offered to no
 *  one, and still read by its id. */
// canon:t27grc — A member's reading guide is the team's when its author adopts it; another member's review is shown beside it, not an approval
export type GuideStanding =
  | { readonly state: "library"; readonly current: boolean }
  | { readonly state: "own" }
  | { readonly state: "copy" }
  | { readonly state: "team"; readonly adoptedBy: Actor; readonly adoptedAt: Instant }
  | { readonly state: "retired"; readonly at: Instant };

/** How a guide's text began, where a machine wrote it first: a held proposal, and how the member took it up; or a draft
 *  placed in the field, and whether it was edited. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:nzhmby — Machine work is labeled as the machine's until a member takes it up
export type MachineBeginning =
  { readonly proposal: WorkProposalId; readonly uptake: Uptake<JsonValue>["uptake"] } | { readonly draft: DraftMark };

/** A guide: its id; what it says, `null` once that is expunged; where it came from; where it stands; the guide it was
 *  written from, or `null`; how it began, `null` when no machine wrote it first; and when it was written or brought in,
 *  `null` for Civicsmith's. To the assistant's class `basedOn` is also `null` where it names a guide that class is not
 *  told of. */
export type Guide = {
  readonly id: GuideId | LibraryGuideId;
  readonly body: GuideBody | null;
  readonly origin: GuideOrigin;
  readonly standing: GuideStanding;
  readonly basedOn: GuideRef | null;
  readonly began: MachineBeginning | null;
  readonly at: Instant | null;
};

/** One member's recorded reading of a guide: its number among the guide's, from 1; who read it and when; and what they
 *  said, in their own words and as written, `null` once expunged. It is no verdict: it changes nothing about where the
 *  guide stands. */
// canon:t27grc — A member's reading guide is the team's when its author adopts it; another member's review is shown beside it, not an approval
// canon:28aawv — The append-only surfaces
export type GuideReview = {
  readonly n: number;
  readonly by: Actor;
  readonly words: string | null;
  readonly at: Instant;
};

/** The last time a guide was taken out of the team's: by whom, when, and the reason they gave, as written, `null` once
 *  expunged. Shown wherever the guide stands since, adopted again or retired included. */
// canon:xq44j7 — Any contributing member may take a reading guide out of the team's, with a reason, and its author may adopt it again
export type GuideWithdrawal = { readonly by: Actor; readonly at: Instant; readonly reason: string | null };

/** The guide is written in a language that the rules check can't read, so nobody can say whether its words would loosen
 *  a rule. It is no fault in the guide: it is written, taken in, adopted, shared and used by members as any other, and
 *  kept from the assistant alone. */
// canon:cg7pwa — The assistant never approves a reading guide, and no guide can loosen its rules
export type GuideLanguageUnlisted = "language_unlisted";

/** Why the assistant is not given a guide: the rules check finds words in it that would loosen a rule; or it finds none,
 *  and can't read the language the guide is in; or no rules check is registered, or the one registered failed, so it
 *  cannot be told. */
// canon:cg7pwa — The assistant never approves a reading guide, and no guide can loosen its rules
export type WithheldFromAssistant = "loosens_rules" | GuideLanguageUnlisted | "rules_unread";

/** A guide as it is shown: the guide; why the assistant would not be given it now, or `null` when it would; the last
 *  time it was taken out of the team's, or `null` when it never was; and its reviews, how many and the latest 20, in the
 *  order they were written. To the assistant's class `withdrawn` and `reviews` are `null`: they are members' words to
 *  each other, which no rules check has read. */
// canon:t27grc — A member's reading guide is the team's when its author adopts it; another member's review is shown beside it, not an approval
// canon:xq44j7 — Any contributing member may take a reading guide out of the team's, with a reason, and its author may adopt it again
// canon:28aawv — The append-only surfaces
export type GuideShown = {
  readonly guide: Guide;
  readonly withheldFromAssistant: WithheldFromAssistant | null;
  readonly withdrawn: GuideWithdrawal | null;
  readonly reviews: { readonly count: number; readonly latest: readonly GuideReview[] } | null;
};

/** What a read gives of a guide `T`: the guide; or, to the assistant's class alone, that it is withheld and why, with
 *  what names it and none of its text. The rules check is asked afresh at every read, so a guide written before a rule
 *  changed is judged by the rule as it is. Neither a guide in a language that the check can't read nor a check that
 *  throws fails a read: the guide is withheld from the assistant, as `language_unlisted` or as `rules_unread`, and a
 *  member is given it as ever. */
// canon:cg7pwa — The assistant never approves a reading guide, and no guide can loosen its rules
// canon:wfft93 — The reading-guide library is kept apart from the assistant, so a team without AI has it too
export type Given<T extends JsonValue> =
  | { readonly given: true; readonly value: T }
  | { readonly given: false; readonly guide: GuideRef; readonly why: WithheldFromAssistant };

/** A page of a read: its items, and the position to read the next page after, or `null` when there is no more. A page
 *  of long guides may hold fewer than the limit asked and still give a position. */
export type Page<T> = { readonly items: readonly T[]; readonly next: string | null };

// ---- Civicsmith's library ----

/** A guide Civicsmith ships: a reading guide, with who approved it, the measured use that showed it works, and whether
 *  the release still offers it. */
// canon:gaj5pq — Civicsmith ships a library of guides, teams keep their own, and the AI loads the guide for the kind it reads
export type LibraryGuide = {
  readonly id: LibraryGuideId;
  readonly body: Extract<GuideBody, { readonly purpose: "reading" }>;
  readonly approvedBy: string;
  readonly measured: MeasuredUse;
  readonly current: boolean;
};

/** Civicsmith's guides, data carried with the release, which no act of a team changes; empty until the first is
 *  approved. At most one is current for a kind of document. One replaced or dropped stays, no longer current, so an id
 *  already named still reads. An entry that names no approver or no measured use, or whose text is malformed, is a
 *  defect: the package does not load. */
// canon:gaj5pq — Civicsmith ships a library of guides, teams keep their own, and the AI loads the guide for the kind it reads
export const CIVICSMITH_GUIDES: readonly LibraryGuide[] = CIVICSMITH_GUIDESImpl;

// ---- binding ----

/** What guides declares to the store and to ops: its name, the meaning scope, its tables, its id kind and its
 *  dependencies. */
export const GUIDES_PACKAGE: PackageDeclaration<MeaningScope> = GUIDES_PACKAGEImpl;

/** What guides' exported rows name, which the composition root gives to whoever sends an export: no file, and no text a
 *  check follows. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const GUIDES_READINGS: OwnerReadings = GUIDES_READINGSImpl;

/** Guides' handle, through which the composition root fills the slot below. */
export type Guides = Branded<object, "Guides">;

/** Takes guides' handle, and returns what guides does over its own tables once a team's copy is put back: where each
 *  guide stands is worked out again from its text and the acts on it. The composition root registers it with the package
 *  that puts a copy back. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const guidesRebuild: (guides: Guides) => OwnerRebuild = guidesRebuildImpl;

/** Whether the call's caller holds the contribute capability: given by the composition root from `kernel/authority`. */
// canon:n87k5b — Four capabilities: contribute, publish, create projects, administer
export type ContributeReader = (ctx: CallContext) => boolean;

/** The active profiles read as one, with what they disagree on, as they stand at the moment asked. Never kept between
 *  calls. */
// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
export type JurisdictionReader = () => { readonly view: View; readonly conflicts: readonly Conflict[] };

/** The kinds of action a member of this team can start now: the product's own and the active profiles'. */
// canon:d8jx0s — The product's own kinds of action are only records request, request for comment and other
// canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
export type ActionKindReader = () => readonly string[];

/** The team's recorded slug, or `null` while none is recorded. */
export type TeamReader = () => TeamSlug | null;

/** What guides is given at startup: its store handle; its holds on ops and work; the readers above; the clock; and the
 *  randomness its positions are drawn from. */
export type GuidesStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly work: WorkHold;
  readonly contribute: ContributeReader;
  readonly jurisdiction: JurisdictionReader;
  readonly actionKinds: ActionKindReader;
  readonly team: TeamReader;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** Takes what guides is given, provides every op below, gives `kernel/work` what removes an AI's words for good
 *  (`WordsForgetter`), and returns the handle, or refuses as `provideOp` does. Called once, at startup. */
export const startGuides: (
  start: GuidesStart,
) => Outcome<Guides, OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch> = startGuidesImpl;

/** Finds, in a guide's text, the words that would loosen a rule the assistant is held to, or that address the assistant
 *  instead of saying what to look for: takes what the guide says and answers each place, none when it finds none; or,
 *  where it finds none and any of the text is in a language it can't read, or in one that can't be told, that it can't
 *  read it, which withholds the guide from the assistant and refuses nothing. It reads the text alone and writes
 *  nothing. The acts and parties public documents name (sign, approve, must, grant, an assistant city manager) are not
 *  such words by themselves. One that throws is a defect: an act or `checkGuide` that asked it throws and writes
 *  nothing, and a read goes on, as `Given` says. */
// canon:cg7pwa — The assistant never approves a reading guide, and no guide can loosen its rules
export type RulesCheck = (body: GuideBody) => readonly GuidePlace[] | GuideLanguageUnlisted;

/** A rules check is already registered. */
export type RulesCheckRegistered = "rules_check_registered";

/** Takes guides' handle and the rules check, and registers it; there is one, filled at startup by the package that owns
 *  the assistant's rules, which guides does not import. Until it is registered members write and use guides, and the
 *  assistant is given none. */
// canon:cg7pwa — The assistant never approves a reading guide, and no guide can loosen its rules
// canon:wfft93 — The reading-guide library is kept apart from the assistant, so a team without AI has it too
export const registerRulesCheck: (guides: Guides, check: RulesCheck) => Outcome<true, RulesCheckRegistered> =
  registerRulesCheckImpl;

// ---- what the acts publish before they run ----

/** The kind of object `adoptGuide`, `reviewGuide`, `withdrawGuide`, `retireGuide` and `shareGuide` act on: a guide the
 *  team holds. Each publishes, for a guide and a caller, every refusal that turns on the two alone: the capability,
 *  whose guide it is, where it stands and, for adoption, its text. Every authored op here has a dry run, which finds
 *  those first and then the refusals that turn on what the member enters; for one of Civicsmith's guides, or a
 *  proposal, the dry run is what foresees them. A rules check that fails is passed over in what is published. */
// canon:d4my3b — What an act needs is published as the refusals its own checks find on the object as it stands
// canon:26aehp — The system publishes what each act needs; where a refusal turns on unseen state, the act has a dry run
export const GUIDE_TARGET: TargetKind = GUIDE_TARGETImpl;

// ---- refusals the acts share ----

/** An argument is missing or not of its type. */
export type ArgumentsMalformed = "arguments_malformed";
/** The position named is not one this read made. */
export type PositionMalformed = "position_malformed";
/** The caller does not hold the contribute capability. */
// canon:4vtfh4 — A capability not held is absent from the interface and refused by the operation
export type CapabilityMissing = "capability_missing";
/** No guide of that id is held or shipped; or, to the assistant's class, it is one that class is not told of; or no
 *  active profile gives the guide a `ProfileGuideRef` names, with that text, now. */
export type GuideUnknown = "guide_unknown";
/** The guide is Civicsmith's, which no team changes; a member writes their own from it. */
// canon:gaj5pq — Civicsmith ships a library of guides, teams keep their own, and the AI loads the guide for the kind it reads
export type GuideIsCivicsmiths = "guide_is_civicsmiths";
/** The guide is another member's, and the act is its author's; for a copy, that of the member who brought it. */
// canon:t27grc — A member's reading guide is the team's when its author adopts it; another member's review is shown beside it, not an approval
export type NotItsAuthor = "not_its_author";
/** The guide is the team's already. */
export type GuideIsTeams = "guide_is_teams";
/** The guide is not the team's. */
export type GuideNotTeams = "guide_not_teams";
/** The guide is retired. */
export type GuideRetired = "guide_retired";
/** A review or a reason is blank, is past its limit or holds half of a surrogate pair. */
export type TextMalformed = "text_malformed";

// ---- writing a guide ----

/** Takes what a guide says, what names the guide it is written from (or `null`), and the mark of a machine's draft it
 *  began as (or `null`), and writes it as the caller's own, usable by them at once. Every member of the team may read
 *  it from then on, marked as its author's and not the team's. It is never edited: a change is a new guide written from
 *  it. A procedure guide that carries a mark is refused, edited or not, as `acceptGuideProposal` refuses one not in the
 *  member's own words. Admitted to a member's session. */
// canon:mwn2ab — Every member may read a member's guide before it is the team's, marked as its author's
// canon:eg4sh8 — Where accepting would make a member vouch for a legal or authored statement, the member writes it in their own words
// canon:t27grc — A member's reading guide is the team's when its author adopts it; another member's review is shown beside it, not an approval
export const writeGuide: Op<
  { readonly body: GuideBody; readonly basedOn: string | ProfileGuideRef | null; readonly draft: DraftMark | null },
  Guide,
  ArgumentsMalformed | DraftMarkMalformed | CapabilityMissing | OwnWordsRequired | GuideTextCode | GuideUnknown,
  "authored"
> = writeGuideImpl;

/** Takes what a guide would say, and answers every fault in its text `writeGuide` would refuse it for, each with its
 *  place, in the order of the items; none when it would be written. While no rules check is registered it says nothing
 *  of rules. Writes nothing. Admitted to a member's session and to the assistant's class. */
// canon:26aehp — The system publishes what each act needs; where a refusal turns on unseen state, the act has a dry run
export const checkGuide: Op<
  { readonly body: GuideBody },
  { readonly faults: readonly GuideFault[] },
  ArgumentsMalformed,
  "look"
> = checkGuideImpl;

/** A guide adopted, and the guide of the team's that was in force for its kind of document until then and no longer is,
 *  or `null`: always `null` for a procedure guide, since the team's stand side by side. Before adopting,
 *  `guidesInForce` without the caller's own shows the guide in force that adoption would displace. */
// canon:253k7z — Of the team's guides for one kind of document, the one adopted last is in force
export type GuideAdopted = { readonly guide: Guide; readonly displaces: GuideId | null };

/** Takes a guide, and makes it the team's: the caller's own, by its author alone; or another team's copy, by any member
 *  who contributes. No other member's review is asked for, waited on or counted. The one adopted last is in force for
 *  its kind of document; the team's earlier ones stay the team's. Its author keeps the use of it whatever is adopted
 *  after. Admitted to a member's session. */
// canon:t27grc — A member's reading guide is the team's when its author adopts it; another member's review is shown beside it, not an approval
// canon:cg7pwa — The assistant never approves a reading guide, and no guide can loosen its rules
export const adoptGuide: Op<
  { readonly guide: string },
  GuideAdopted,
  | ArgumentsMalformed
  | CapabilityMissing
  | GuideUnknown
  | GuideIsCivicsmiths
  | GuideIsTeams
  | GuideRetired
  | NotItsAuthor
  | GuideTextCode,
  "authored"
> = adoptGuideImpl;

/** The caller wrote the guide: a review is another member's reading of it. The member who brought a copy did not write
 *  it, so they may review it. */
// canon:t27grc — A member's reading guide is the team's when its author adopts it; another member's review is shown beside it, not an approval
export type OwnGuide = "own_guide";

/** Takes a guide and the caller's reading of it, in their own words, and records it beside the guide. A guide may be
 *  reviewed wherever it stands, Civicsmith's included, and by one member more than once; nothing follows from it.
 *  Admitted to a member's session. */
// canon:t27grc — A member's reading guide is the team's when its author adopts it; another member's review is shown beside it, not an approval
export const reviewGuide: Op<
  { readonly guide: string; readonly words: string },
  GuideReview,
  ArgumentsMalformed | CapabilityMissing | GuideUnknown | OwnGuide | TextMalformed,
  "authored"
> = reviewGuideImpl;

/** A guide taken out of the team's, and the team's guide in force again in its place: the one adopted last of those
 *  left for its kind of document. `null` when the guide withdrawn was not in force, when the team has no other, so that
 *  Civicsmith's, if any, is in force, and always for a procedure guide. */
// canon:253k7z — Of the team's guides for one kind of document, the one adopted last is in force
export type GuideWithdrawn = { readonly guide: Guide; readonly restores: GuideId | null };

/** Takes a guide of the team's and a reason, and takes it out of the team's: it is its author's own again, or a copy
 *  not adopted. It may be adopted again by whoever `adoptGuide` allows: an author's by its author alone, so where they
 *  have left the team by no one, and a member writes a new guide from it. Any member who contributes may withdraw one,
 *  the author included, and the reason is shown beside the guide with their name (`GuideShown`). It judges nothing of
 *  the author's work: they keep the guide and its use. Admitted to a member's session. */
// canon:xq44j7 — Any contributing member may take a reading guide out of the team's, with a reason, and its author may adopt it again
// canon:kd939c — Tools are advisory, transparent and optional
export const withdrawGuide: Op<
  { readonly guide: string; readonly reason: string },
  GuideWithdrawn,
  | ArgumentsMalformed
  | CapabilityMissing
  | GuideUnknown
  | GuideIsCivicsmiths
  | GuideNotTeams
  | GuideRetired
  | TextMalformed,
  "authored"
> = withdrawGuideImpl;

/** Takes a guide that is not the team's and a reason, and retires it: its author's act, or, for a copy, that of the
 *  member who brought it, and of no one once that member has left the team, whose guide then stays as it stands. It is
 *  offered and put in force no more, stays readable with its reviews and history, and a new guide may be written from
 *  it; nothing brings it back. Admitted to a member's session. */
// canon:t27grc — A member's reading guide is the team's when its author adopts it; another member's review is shown beside it, not an approval
export const retireGuide: Op<
  { readonly guide: string; readonly reason: string },
  Guide,
  | ArgumentsMalformed
  | CapabilityMissing
  | GuideUnknown
  | GuideIsCivicsmiths
  | GuideIsTeams
  | GuideRetired
  | NotItsAuthor
  | TextMalformed,
  "authored"
> = retireGuideImpl;

// ---- between teams ----

/** Whom a member shares a guide for: another team, or Civicsmith, proposing it for the library. */
// canon:gaj5pq — Civicsmith ships a library of guides, teams keep their own, and the AI loads the guide for the kind it reads
export type SharedFor = "another_team" | "civicsmith";

/** The guide is a procedure guide and is shared for Civicsmith's library, which holds reading guides alone:
 *  Civicsmith's procedure guides are the profiles'. */
// canon:gaj5pq — Civicsmith ships a library of guides, teams keep their own, and the AI loads the guide for the kind it reads
// canon:vh1bas — Each profile carries a sourced procedure guide for each kind of action, listing replies and routes unranked
export type LibraryHoldsReading = "library_holds_reading";

/** A guide as a file to give away: its text, canonical JSON, and the digest of that text. It holds what the guide says
 *  and the team's slug where one is recorded; it names no member and carries no review, reason, id or history. */
export type GuideFile = { readonly file: string; readonly digest: Sha256Hex };

/** Takes a guide of the team's, whom it is shared for and a reason, records the sharing with the reason, which stays
 *  with the team, and answers the file. Guides sends nothing: the member gives the file on, and its publication says
 *  the effect is outside the team. Admitted to a member's session. */
// canon:gaj5pq — Civicsmith ships a library of guides, teams keep their own, and the AI loads the guide for the kind it reads
// canon:n22xc8 — Anything that becomes visible outside the team says so at the moment it is taken
// canon:bw2r6f — An act whose rung is not yet assigned is treated as reasoned
export const shareGuide: Op<
  { readonly guide: string; readonly for: SharedFor; readonly reason: string },
  GuideFile,
  | ArgumentsMalformed
  | CapabilityMissing
  | GuideUnknown
  | GuideIsCivicsmiths
  | GuideNotTeams
  | GuideRetired
  | LibraryHoldsReading
  | TextMalformed,
  "authored"
> = shareGuideImpl;

/** The text is not a guide's file as `shareGuide` writes one, or is past its limit. */
export type GuideFileUnreadable = "guide_file_unreadable";

/** Takes another team's file, and holds the guide as a copy: read and reviewed by members, in force for no one until a
 *  member adopts it. A file already held, and not retired, answers the guide held, wherever it stands, and writes
 *  nothing (`already`). Admitted to a member's session. */
// canon:t27grc — A member's reading guide is the team's when its author adopts it; another member's review is shown beside it, not an approval
// canon:bdshj6 — A package from another team proves integrity, not authorship
export const takeInGuide: Op<
  { readonly file: string },
  { readonly guide: Guide; readonly already: boolean },
  ArgumentsMalformed | CapabilityMissing | GuideFileUnreadable | GuideTextCode,
  "authored"
> = takeInGuideImpl;

// ---- what the assistant proposes ----

/** What the assistant proposes: what a guide would say, and what names the guide it is written from, or `null`. */
// canon:cg7pwa — The assistant never approves a reading guide, and no guide can loosen its rules
export type GuideProposal = { readonly body: GuideBody; readonly basedOn: string | ProfileGuideRef | null };
/** Where a machine's own words stand in what it proposes (`FreeWords` of `kernel/work`): what the guide says is what is
 *  proposed, so all of it is. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export const GUIDE_FREE_WORDS: FreeWords = GUIDE_FREE_WORDSImpl;

/** Guides' two kinds of work, each received by `proposeGuide`: a draft of a reading guide (`reading_guide_draft`), and
 *  of a procedure guide (`procedure_guide_draft`), whose routes and sources are a legal statement, so the member who
 *  takes one up writes it in their own words. Guides itself asks for neither: a member starts the run. The composition
 *  root binds them with `kernel/work`'s `bindWorkPackage`, giving the hold `GuidesStart.work`. */
// canon:eg4sh8 — Where accepting would make a member vouch for a legal or authored statement, the member writes it in their own words
export const GUIDE_WORK_KINDS: readonly [WorkKind<JsonValue, GuideProposal>, WorkKind<JsonValue, GuideProposal>] =
  GUIDE_WORK_KINDSImpl;

/** Receives a proposed guide, and holds it apart under its own new id, labeled, until a member's act decides. It is no
 *  guide: nothing puts it in force or offers it as a checklist. One sent in a run over a project keeps that project.
 *  Admitted to a member's session and to the assistant's class. */
// canon:3c03sk — Proposal
// canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
export const proposeGuide: Op<
  Proposed<GuideProposal>,
  { readonly proposal: WorkProposalId },
  ArgumentsMalformed | GuideTextCode | GuideUnknown,
  "propose"
> = proposeGuideImpl;

/** Takes a request (or `null` for every one), the proposal to read after and a limit (at most 200), and answers a page
 *  of the proposals not yet decided, or with `aside` of those set aside, oldest first; by `about`, those alone sent in
 *  runs over projects or questions named. One whose text is expunged is in neither. One sent in a run over a project
 *  is neither listed nor counted unless that project is in the call's sight, nor is one that the call isn't told of
 *  (rule: whose words an AI's are); the assistant is answered only those sent in its own run. Admitted to a member's
 *  session and to the assistant's class. */
// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:vkf4bz — A project scope, one per project, holds the project's own thinking
export const openGuideProposals: Op<
  ProposalsAsked,
  Page<OpenProposal<GuideProposal>>,
  ArgumentsMalformed | PositionMalformed,
  "look"
> = openGuideProposalsImpl;

/** No proposal of that id is held; it is already taken up, or set aside where the act is to set it aside, or its text is
 *  expunged; or it came from a run over a project the caller does not see; or the caller isn't told of it (rule: whose
 *  words an AI's are). */
export type ProposalUnknown = "proposal_unknown";

/** Takes the acceptance of a proposal, set aside or not, and writes the guide as the caller's own, exactly as `writeGuide` would, with
 *  how it was taken up; its author then adopts it for the team, or not. Where what was proposed or what would be
 *  written is a procedure guide, `judgeUptake` is asked with `procedure_guide_draft`, so only the member's own words
 *  are written: an edit cannot turn a reading guide's draft into a procedure guide, nor the reverse; and a guide every
 *  text of whose items is one of the proposal's, whatever their order, their spacing and what is left out, is not in
 *  the member's own words. A profile's guide the proposal was written from, and still names, is kept though the profile
 *  has changed since. Every member of the team may read the guide from then on, whatever project the run was over.
 *  Admitted to a member's session. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:eg4sh8 — Where accepting would make a member vouch for a legal or authored statement, the member writes it in their own words
// canon:cg7pwa — The assistant never approves a reading guide, and no guide can loosen its rules
export const acceptGuideProposal: Op<
  Acceptance<GuideProposal>,
  Guide,
  ArgumentsMalformed | CapabilityMissing | ProposalUnknown | OwnWordsRequired | GuideTextCode | GuideUnknown,
  "authored"
> = acceptGuideProposalImpl;

/** Takes a proposal and a reason, or `null` for none, and sets the proposal aside: it is kept, is open no more, and
 *  stands apart with who set it aside, when and why, until a member takes it up. The reason is what `kernel/work`'s `parseSettingAside` takes, not held to `GUIDE_LIMITS.reason`.
 *  What is proposed again is a new proposal. Admitted to a member's session. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const setAsideGuideProposal: Op<
  SettingAside,
  ProposalSetAside,
  ArgumentsMalformed | CapabilityMissing | ProposalUnknown,
  "authored"
> = setAsideGuideProposalImpl;

// ---- expunging ----

/** What an expunging reaches: what a guide says; the words of one review of a guide, by its number; the reason one act
 *  on a guide was done for, by its number; or what a proposal would have a guide say, with the reason it was set aside
 *  for. */
export type GuideWordsItem =
  | { readonly guide: string }
  | { readonly guide: string; readonly review: number }
  | { readonly guide: string; readonly act: number }
  | { readonly proposal: string };

/** The guide has no review, or no act, of that number. */
export type WordsUnknown = "words_unknown";
/** The act was done for no reason a member gave, or the words are expunged already. */
export type NothingToExpunge = "nothing_to_expunge";
/** No active profile lists a lawful demand of the kind named. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type DemandKindUnlisted = "demand_kind_unlisted";

/** What an expunging answers: that the words are gone; and where the same words may still stand, as the item its own
 *  expunging would name, or `null` for nowhere: the proposal that a guide was taken up from, or the guide that a
 *  proposal became, while its text is held. It is named though the caller does not see the proposal's project, since
 *  the guide names that proposal to every member; one who sees the project may then expunge it. Of a proposal whose
 *  words are an AI's, and that the caller isn't told of for what its run had read, nothing is said. */
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export type WordsExpunged = {
  readonly expunged: true;
  readonly remains: { readonly guide: GuideId } | { readonly proposal: WorkProposalId } | null;
};

/** Takes what holds the words and a ground, and expunges the words through `kernel/store`, leaving a tombstone and
 *  never the words, as the act of a named member. The rows that say who wrote, reviewed, acted or proposed, and when,
 *  stay.
 *
 *  A guide whose text is expunged is retired by the same act, whoever's it is and wherever it stood: it is in force for
 *  no one, the team's guide adopted before it is in force again, and it is listed only where neither a purpose nor a
 *  kind is asked for. A proposal whose text is expunged is open no more and never taken up. Each text is expunged by
 *  its own call: a guide taken up from a proposal, one written from another and one brought in as a copy hold texts of
 *  their own, and a file already given away is beyond reach. The answer names the first of these. Civicsmith's guides
 *  hold no team's words and are refused; a review of one is a member's.
 *
 *  Any member who contributes may expunge what they may read, their own or another's: a guide, its reviews and its
 *  reasons, or a proposal, decided or not, in the call's sight and told it (rule: whose words an AI's are), for which
 *  `proposal_unknown` says that alone. What a litigation hold does to the confidential ground `slice/litigation-holds`
 *  says ("what is covered, and what is locked"). It is asked of the project for a proposal from a run over one that a
 *  member made or made theirs, and of any in the team for the rest, since they belong to no project, or rest on what an
 *  AI's run had read, as why an AI's was set aside may too. Where the caller isn't told why another set one aside and
 *  the holds can't be read, that alone stays until no hold stands, and neither
 *  whether it stands nor what keeps it is said. The other grounds proceed; a lawful demand only of a kind an active profile lists, though the profiles differ on what that kind
 *  covers. Admitted to a member's session. Rung: terminal; it can never be undone. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const expungeGuideWords: Op<
  { readonly item: GuideWordsItem; readonly ground: ExpungeGround },
  WordsExpunged,
  | ArgumentsMalformed
  | CapabilityMissing
  | GuideUnknown
  | GuideIsCivicsmiths
  | ProposalUnknown
  | WordsUnknown
  | NothingToExpunge
  | GroundIncomplete
  | DemandKindUnlisted
  | HoldInPlace
  | HoldUnknown,
  "authored"
> = expungeGuideWordsImpl;

/** A position in the feed of expungings that went on under a litigation hold. Positions only increase, and follow the
 *  clock, so that none tells how many there were. */
// canon:m3nb22 — A count is a disclosure
export type GuideWordsExpungedPosition = Branded<number, "GuideWordsExpungedPosition">;
/** Takes the handle, a position to read after (`null` for the start) and a limit, of which at most 200 count, and
 *  returns the acts that expunged words here while a litigation hold covered them, or could not be asked, in order, each
 *  once however many texts it took, for the package that keeps the holds, which alone can tell the hold's placer and the
 *  administrators: what the hold was asked of (`over`: the project of a proposal from a run over one, or `null` for the
 *  whole store, where any hold in the team covers it, as an AI's own words), by which its placers are found, and the same
 *  as `project`; and `null` for both where an AI's words went once something it had read was expunged;
 *  the ground, by whom and when; and never of which guide or proposal. `next` is the position to
 *  read after: the one given where nothing followed, so that the end is never read as the start. Internal: it applies
 *  no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const guideWordsExpungedUnderHold: (
  guides: Guides,
  after: GuideWordsExpungedPosition | null,
  limit: number,
) => {
  readonly expunged: readonly {
    readonly position: GuideWordsExpungedPosition;
    readonly project: Id<string> | null;
    readonly over: Id<string> | null;
    readonly ground: ExpungeGround["ground"];
    readonly by: Actor;
    readonly at: Instant;
    readonly hold: "in_place" | "unknown";
  }[];
  readonly next: GuideWordsExpungedPosition | null;
} = guideWordsExpungedUnderHoldImpl;

// ---- reading ----

/** The reading guide in force for one kind of document, or `null` when there is none. */
export type InForce = { readonly document: DocumentKind; readonly inForce: Given<GuideShown> | null };

/** Takes 1 to 20 kinds of document, since a document may be more than one, and whether the caller's own guides count;
 *  and answers, for each kind in the order asked, the one guide in force: the caller's own written last, where they
 *  count; else the team's adopted last; else Civicsmith's current one; else none. The caller's own is any guide they
 *  wrote that is not retired, the team's or not. A copy not adopted, another member's own guide and a proposal are
 *  never in force. For the assistant's class the caller's own are those of the member its run is for, and always count,
 *  whatever `own` says; a run for the team has none. Where the guide in force is withheld from it, it is told so and
 *  given no other in its place. So it reads by the guide its member's checklist shows with their own counted, or by
 *  none. A recognized kind not in `DOCUMENT_KINDS` has none. Admitted to a member's session and to the assistant's
 *  class. */
// canon:gaj5pq — Civicsmith ships a library of guides, teams keep their own, and the AI loads the guide for the kind it reads
// canon:253k7z — Of the team's guides for one kind of document, the one adopted last is in force
// canon:drc8qt — A document may be more than one kind at once, and a reader must be able to say so
// canon:t27grc — A member's reading guide is the team's when its author adopts it; another member's review is shown beside it, not an approval
// canon:cg7pwa — The assistant never approves a reading guide, and no guide can loosen its rules
export const guidesInForce: Op<
  { readonly documents: readonly DocumentKind[]; readonly own: boolean },
  readonly InForce[],
  ArgumentsMalformed,
  "look"
> = guidesInForceImpl;

/** Takes a guide's id, and answers it wherever it stands. The assistant's class is told only of Civicsmith's, the
 *  team's and those of the member its run is for. Admitted to a member's session and to the assistant's class. */
export const readGuide: Op<
  { readonly guide: string },
  Given<GuideShown>,
  ArgumentsMalformed | GuideUnknown,
  "look"
> = readGuideImpl;

/** Takes a purpose, a kind of document or of action (or `null` for every one), a state (or `null` for every one), a
 *  position and a limit (at most 200), and answers a page of guides, Civicsmith's first and then the team's holdings in
 *  the order written or brought in, every member's own among them. Admitted to a member's session. */
export const listGuides: Op<
  {
    readonly purpose: GuidePurpose | null;
    readonly document: DocumentKind | null;
    readonly action: string | null;
    readonly state: GuideStanding["state"] | null;
    readonly after: string | null;
    readonly limit: number;
  },
  Page<GuideShown>,
  ArgumentsMalformed | PositionMalformed,
  "look"
> = listGuidesImpl;

/** Takes a guide, a position and a limit (at most 200), and answers a page of its reviews in the order they were
 *  written. Admitted to a member's session. */
// canon:t27grc — A member's reading guide is the team's when its author adopts it; another member's review is shown beside it, not an approval
// canon:28aawv — The append-only surfaces
export const guideReviews: Op<
  { readonly guide: string; readonly after: string | null; readonly limit: number },
  Page<GuideReview>,
  ArgumentsMalformed | PositionMalformed | GuideUnknown,
  "look"
> = guideReviewsImpl;

/** One act on a guide: its number among the guide's, from 1; what was done, by whom and when; the reason, for a
 *  withdrawal, a retirement or a sharing, `null` once expunged; and whom it was shared for. `text_expunged` is the
 *  expunging of what the guide says; the ground stays with the tombstone. */
export type GuideAct = { readonly n: number; readonly by: Actor; readonly at: Instant } & (
  | { readonly did: "written" | "taken_in" | "adopted" | "text_expunged" }
  | { readonly did: "withdrawn" | "retired"; readonly reason: string | null }
  | { readonly did: "shared"; readonly for: SharedFor; readonly reason: string | null }
);

/** Takes a guide, a position and a limit (at most 200), and answers a page of the acts on it in the order they were
 *  done, none ever removed, though a reason may be; none for Civicsmith's. Admitted to a member's session. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export const guideHistory: Op<
  { readonly guide: string; readonly after: string | null; readonly limit: number },
  Page<GuideAct>,
  ArgumentsMalformed | PositionMalformed | GuideUnknown,
  "look"
> = guideHistoryImpl;

// ---- procedure guides ----

/** The label every answer of procedure guides carries, as a code the edge puts into words. */
// canon:0g18m6 — Procedure guide
export type ProcedureLabel = "legal_information_not_legal_advice";

/** A profile's procedure guide: what names it, by the first profile that gives it; its routes in the profile's order;
 *  whether it was researched or ruled; and each profile that gives it with the basis it states, as the profile writes
 *  it, which says when its source was read or that it has not yet been read again, and the date (`YYYY-MM-DD`) by which
 *  that profile says the guide is to be confirmed again, or `null` where it names none; and why the assistant would not
 *  be given it now, or `null`. */
// canon:vh1bas — Each profile carries a sourced procedure guide for each kind of action, listing replies and routes unranked
// canon:e9s7mm — Each entry of a shipped layer shows how current it is, and Civicsmith promises only the date it read
// canon:wenq8a — A shipped fact shows that its source has not yet been re-read until someone actually reads it again
export type ProfileGuide = {
  readonly ref: ProfileGuideRef;
  readonly items: readonly ProcedureItem[];
  readonly status: "researched" | "ruled";
  readonly withheldFromAssistant: WithheldFromAssistant | null;
  readonly bases: readonly {
    readonly profile: ProfileId;
    readonly basis: string;
    readonly confirmBy: string | null;
  }[];
};

/** What one profile says of a kind of action: that it follows a procedure or none, and the basis it states. */
export type ProcedureSaid = {
  readonly profile: ProfileId;
  readonly procedure: "followed" | "none";
  readonly basis: string;
};

/** What the active profiles give for a kind of action. `held`: one guide. `undetermined`: they disagree, and nothing is
 *  chosen: each one's guide where the guides differ; and what each says (`says`, else empty) where they differ on
 *  whether the kind follows a procedure at all, a guide that no other profile gives differently being withheld then.
 *  `missing`: the kind follows a procedure, and no active profile holds a guide for it yet. `none_needed`: every
 *  profile that holds the kind says that it follows no procedure. `not_given`: no active profile holds the kind, so
 *  nothing is said. */
// canon:vh1bas — Each profile carries a sourced procedure guide for each kind of action, listing replies and routes unranked
// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
export type ProfileGuides =
  | { readonly state: "held"; readonly guide: Given<ProfileGuide> }
  | {
      readonly state: "undetermined";
      readonly guides: readonly Given<ProfileGuide>[];
      readonly says: readonly ProcedureSaid[];
    }
  | { readonly state: "missing" }
  | { readonly state: "none_needed" }
  | { readonly state: "not_given" };

/** The procedure guides for a kind of action: the label; the profiles', on every page; and a page of the team's. */
export type ProcedureGuides = {
  readonly action: string;
  readonly label: ProcedureLabel;
  readonly profiles: ProfileGuides;
  readonly team: Page<Given<GuideShown>>;
};

/** Takes a kind of action, whether the caller's own guides count, a position and a limit (at most 200), and answers the
 *  profiles' guide and a page of the team's own beside it, in the order adopted, then, where they count, the caller's
 *  own that are not the team's, in the order written; for the assistant's class, those of the member its run is for,
 *  always counted, whatever `own` says. No guide or route is ranked, scored or preferred, and none takes the place of
 *  another. Whatever the profiles give, the team's guides are answered beside it. Admitted to a member's session and
 *  to the assistant's class. */
// canon:vh1bas — Each profile carries a sourced procedure guide for each kind of action, listing replies and routes unranked
// canon:0g18m6 — Procedure guide
// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
export const procedureGuides: Op<
  { readonly action: string; readonly own: boolean; readonly after: string | null; readonly limit: number },
  ProcedureGuides,
  ArgumentsMalformed | PositionMalformed,
  "look"
> = procedureGuidesImpl;
