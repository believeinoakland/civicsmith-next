// The contract of `slice/filings`: the words the team sends. A text is prepared for one action, from a template or in
// the member's own words, with its blanks filled from the record; each sentence is checked against what it cites, and
// those that read as an assertion, a policy position or an ask for the team's own benefit are pointed out; and the
// member who sends it approves it. Here too are the team's templates, and the packets that brief counsel.
//
// Nothing here sends anything: a member sends by the venue's own means, and records it, which `slice/action` keeps.
// Nothing is refused for its wording alone or for the grade of its evidence; a statement of fact that the record
// contradicts is never approved. It lives in the meaning scope.
//
// A text and a packet are of their action's project, or of the project named, and are seen by those who may see that
// project's thinking; one of no project, by every member. To any other call each answers exactly as one that does not
// exist, and no list, count or refusal turns on it. Whoever sees one and may not see something it draws on is told
// that something is withheld, and not what or how many. Templates are the team's, and every member sees them. A
// version, of a text, a template or a packet, is never edited: a change is a new one.

import type { TemplateBlank } from "@civicsmith/found-jurisdictions";
import type { AsData } from "@civicsmith/intake-file-safety";
import type {
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  CounselMatterReader,
  JoinedReader,
  NotASession,
  PositionCode,
  PositionReader,
} from "@civicsmith/kernel-authority";
import type { Grade, GradeLetter } from "@civicsmith/kernel-dimension";
import type { Branded, Id, IdKind, Instant, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { ItemHold, ItemKind } from "@civicsmith/kernel-notice";
import type {
  CallContext,
  DryRunMismatch,
  ForeignCode,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
  StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import type { BundleType, RecordHold } from "@civicsmith/kernel-record";
import type {
  Actor,
  Clock,
  ExpungeGround,
  GroundIncomplete,
  HoldInPlace,
  HoldUnknown,
  MeaningScope,
  OwnerReadings,
  PackageDeclaration,
  PackageStore,
  Randomness,
} from "@civicsmith/kernel-store";
import type {
  DraftMark,
  OpenProposal,
  OpenProposalsAsked,
  ProposalHeld,
  ProposalSetAside,
  Proposed,
  SettingAside,
  WorkHold,
  WorkKind,
  WorkProposalId,
} from "@civicsmith/kernel-work";
import type {
  ActionId,
  ActionKind,
  Actions,
  ActionUnknown,
  BreachUngrounded,
  DemandKindUnlisted,
  DocumentUnknown,
  EntryId,
  EntryUnknown,
  HeldAs,
  HeldAsAsked,
  KindUnknown,
  NothingThere,
  PositionMalformed,
  RegistrationRefused,
  SlotFilled,
  TextMalformed,
  TooMany,
  Wording,
} from "@civicsmith/slice-action";
import type {
  ActionDates,
  ClockId,
  ClockUnknown,
  Disclosure,
  ProposalUnknown,
  SentRefused,
  SentWithNext,
} from "@civicsmith/slice-action-dates";
import type { Credit, RiskTier } from "@civicsmith/slice-case-facts";
import type { SentenceFault } from "@civicsmith/slice-case-judging";
import type { Contents, PieceNamed } from "@civicsmith/slice-content";
import type {
  DeterminationId,
  Determinations,
  DeterminationUnknown,
  FindingAsked,
  FindingRefused,
  HeldCases,
  RestsOn,
} from "@civicsmith/slice-determinations";
import type { TeamText } from "@civicsmith/slice-find";
import type { JurisdictionReader } from "@civicsmith/slice-guides";
import type { Importing } from "@civicsmith/slice-import";
import type { Inquiries, QuestionId, QuestionUnknown } from "@civicsmith/slice-inquiry";
import type {
  LitigationHold,
  LitigationHolds,
  LitigationHoldUnknown,
  PressureAt,
  PressureUnknown,
  RemovedUnderHoldSource,
} from "@civicsmith/slice-litigation-holds";
import type { OwnWordsChecker } from "@civicsmith/slice-project-journal";
import type { DemandKindReader, OpenedReader } from "@civicsmith/slice-project-stances";
import type { StakeUnread } from "@civicsmith/slice-projects";
import type { InBandStamp, PublicRead } from "@civicsmith/slice-public-read";
import type { Publication } from "@civicsmith/slice-publication";
import type { CreditNotYours, Leaves } from "@civicsmith/slice-review-copies";
import type { DueDate } from "@civicsmith/substrate-calendar";
import type { AsJson, Entities, EntityId, EntityUnknown } from "@civicsmith/substrate-entities";
import type { NormId, Norms, NormUnknown } from "@civicsmith/substrate-norms";
import type { Organisations } from "@civicsmith/substrate-organisations";
import type { Time, Timeline } from "@civicsmith/substrate-time";

// ---- binding ----

/** What filings declares to the store and to ops: its name, the meaning scope, its tables, its id kinds and its
 *  dependencies. Texts, approvals, templates and packets are exported, each of a project marked with it; proposals not
 *  taken up never are. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:p61btm — Action's records live in a team-wide scope, each naming its project, and who sees the project sees them
export declare const FILINGS_PACKAGE: PackageDeclaration<MeaningScope>;
/** What its rows name, for an export. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export declare const FILINGS_READINGS: OwnerReadings;

/** The id kind of a text prepared to be sent: prefix `OUTG`, opaque. */
// canon:dcw5xt — An id carries no count and is never issued again
export declare const TEXT_ID: IdKind<"OUTG">;
/** The id of a text prepared to be sent. */
export type TextId = Id<"OUTG">;
/** A team's template's id kind: prefix `TMPL`, opaque. */
// canon:dcw5xt — An id carries no count and is never issued again
export declare const TEMPLATE_ID: IdKind<"TMPL">;
/** The id of a team's template. */
export type TemplateId = Id<"TMPL">;
/** A counsel packet's id kind: prefix `BRIEF`, opaque. */
// canon:dcw5xt — An id carries no count and is never issued again
export declare const PACKET_ID: IdKind<"BRIEF">;
/** A counsel packet's id. */
export type PacketId = Id<"BRIEF">;
/** The types of its bundles, each with one state but a template's, which is in use or retired. */
export declare const FILINGS_TYPES: readonly BundleType[];
/** What of these a search of the team's texts may find (`registerTeamText`): a text's latest words, and a template's
 *  name, words and notes. A packet is read on its page alone. */
// canon:5besgf — Fields and arms are resolved from registries, and the vocabulary a member can use is published
export declare const FILINGS_TEAM_TEXTS: readonly TeamText[];

/** Answers whether a project is hidden and the caller's own, nobody else taking part in it. The composition root makes
 *  it from `kernel/authority`. */
// canon:rdj7v6 — The advocacy check is on a member's own text, kept in their hidden project and never the team's act
export type OwnHiddenReader = (ctx: CallContext, project: Id<string>) => boolean;

/** Filings' handle, given by the composition root to the packages that depend on it. */
export type Filings = Branded<object, "Filings">;

/** What filings is given at startup: its store handle; its holds on ops, the record, work, bound with `FILINGS_WORK`,
 *  and items, bound with `FILINGS_ITEMS`; the handles it reads by; the reader of held cases; the
 *  active profiles read as one; authority's readers; the kinds of lawful demand; the clock and the randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type FilingsStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly work: WorkHold;
  readonly items: ItemHold;
  readonly actions: Actions;
  readonly dates: ActionDates;
  readonly holds: LitigationHolds;
  readonly determinations: Determinations;
  readonly inquiries: Inquiries;
  readonly publication: Publication;
  readonly importing: Importing;
  readonly publicRead: PublicRead;
  readonly contents: Contents;
  readonly norms: Norms;
  readonly time: Time;
  readonly entities: Entities;
  readonly organisations: Organisations;
  readonly held: HeldCases;
  readonly profiles: JurisdictionReader;
  readonly contribute: ContributeReader;
  readonly position: PositionReader;
  readonly joined: JoinedReader;
  readonly ownHidden: OwnHiddenReader;
  readonly counselMatter: CounselMatterReader;
  readonly demandKinds: DemandKindReader;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** Takes what filings is given; registers with the record its types, its citing of what each rests on, so that whatever
 *  moves that flags it, and the project each names as the reader of its focus; registers its producer of items;
 *  provides every op below; and returns the handle, or refuses. Called once by the composition root, at startup. It
 *  registers nothing with the scheduler.
 *
 *  Every op that looks admits a member's session and the assistant, but for `exportPacket`, `holdNotice` and
 *  `checkOwnWords`, which admit a session alone. Every authored op admits the session of a member who holds contribute
 *  and, for something of a project, has joined it. */
// canon:6yerxn — A member takes every act that commits the team
// canon:rdgm2h — The machine may find, compare, compute, propose and draft, labeled, and never files or sends
export declare const startFilings: (
  start: FilingsStart,
) => Outcome<
  Filings,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
>;

/** The most items one page of a read holds. A larger limit is read as this one, and one that is no positive whole
 *  number as 1. */
export declare const FILINGS_PAGE_MAX: 200;
/** A page of a read: its items, and the opaque position to read the next page after, or `null` when nothing more that
 *  the call may see follows. */
// canon:m3nb22 — A count is a disclosure
export type FilingsPage<T> = { readonly items: readonly T[]; readonly next: string | null };
/** The most a text or a template holds, in bytes of UTF-8; and the most of each: cites of one sentence, things a packet
 *  is about, statements challenged, theories, and joint signatories. A reason, a note or a review is held to
 *  `ACTION_TEXT_MAX`. */
export declare const FILINGS_MAX: {
  readonly words: 65_536;
  readonly cites: 20;
  readonly matters: 50;
  readonly challenged: 50;
  readonly theories: 50;
  readonly signatories: 20;
};

/** The id of one act here, opaque. Everything a member wrote was written by an act, and is named by it. */
export type FilingsActId = Branded<string, "FilingsActId">;
/** Something a member wrote: the act that wrote it, the words, `null` once they are expunged, and the draft's mark. */
export type Written = {
  readonly act: FilingsActId;
  readonly words: string | null;
  readonly drafted: DraftMark | null;
};
/** What a refusal of any act here begins with. */
type ActRefused = ArgumentsMalformed | NotASession | CapabilityMissing | PositionCode | TextMalformed;

// ---- templates ----

/** What a template is for: words to file or send, or a briefing for counsel, which only ever makes a packet's own
 *  section. */
// canon:w37m75 — At tier 3 counsel drafts and files, and tier 3 filing templates are excluded from evidence packages
// canon:7616x2 — A plan is never published, and a counsel packet is never published or fileable as it stands
export type TemplateUse = "send" | "brief";
/** The blanks a template or a text may hold, each written `{{name}}`. The first are filled from the record: whom the
 *  action speaks to, by role, body or description; the act judged and its day; the norms, findings and governing laws;
 *  the dates it runs under; the venue and how it takes filings; the team's name; and the day of preparing. The rest a
 *  member fills, from `records` on: the records asked for, their period, their form and the most to pay; how an office
 *  knows what the text is about, such as a request's number and day, an agenda item or a docket; what the member has to
 *  say, such as what happened or their reasons; what would put it right; for whom a motion is made and what is at stake
 *  for them; the name and office of whoever signs; and how the team can be reached. */
export type BlankName = TemplateBlank;
/** Whose a template is: part of the starter set of a profile, which is Civicsmith's own; or a member's. */
// canon:7j4qch — The starter set of templates is Civicsmith's own, not a member's work
export type TemplateOrigin = "starter" | "team";
/** A source a starter template rests on, as its profile gives it: its citation, and where and on what day it was read. */
// canon:mnvwe4 — Each profile carries a starter set of templates, labeled as needing competent review before filing until a lawyer has reviewed them
export type TemplateSource = { readonly citation: string; readonly basis: string };
/** One version of a template as it is read: the template, by the id of a team's or the name a profile gives a starter
 *  one; the version; its words, `null` once expunged; its notes; whether it is offered; who wrote it and what it was
 *  made from; every other member who had a hand in it, or person the profile names; its reviews; when it was written,
 *  `null` for a starter one whose profile doesn't say; for a starter one what its profile states of it, its sources and
 *  who approved it, `null` where nobody has; and `needsReview`, whether it carries the label that it needs competent
 *  review before filing.
 *
 *  Every version of a starter template begins with the label, and so does every version of a team's template that was
 *  made from one: where this version or an earlier one of the template names as `from` a starter version, reviewed or
 *  not, a version of another such template, or an approved text that began as either. A version keeps it until a review
 *  of the whole of that same version, one its profile holds or one a member of the team recorded, was made as a lawyer
 *  and found `no_concerns`. One made as a lawyer that then found anything else, or came the same day, puts it back,
 *  until a later one of the whole finds none. No other review and no approval takes it off, and a review of one version
 *  says nothing of another. A template the team wrote from nothing never has it. The label tells and stops nothing: the
 *  version is offered, prepared from and sent all the same, and no page that is sent carries it. One that no person
 *  wrote is `by` a `named` Civicsmith, as its profile says. */
// canon:xcm3zz — A template version is never edited, carries its notes, attribution and reviews, and needs no other person's approval
// canon:mnvwe4 — Each profile carries a starter set of templates, labeled as needing competent review before filing until a lawyer has reviewed them
export type TemplateVersion = {
  readonly template: string;
  readonly version: number;
  readonly words: Written | { readonly profile: string };
  readonly notes: Written | { readonly profile: string } | null;
  readonly inUse: boolean;
  readonly by: Actor | { readonly named: string };
  readonly from: { readonly template: string; readonly version: number } | { readonly text: TextId } | null;
  readonly contributors: readonly (Actor | { readonly named: string })[];
  readonly reviews: readonly TemplateReview[];
  readonly at: string | null;
  readonly sources: readonly TemplateSource[];
  readonly approvedBy: string | null;
  readonly needsReview: boolean;
};
/** A review of one version: by a member, or by a professional outside the team, by name, organization and the
 *  credential they state, which nobody here checked, as a member recorded it; whether they made it as a lawyer; what
 *  they found; what they looked at, and whether that is the whole version; and their words. It is shown, and is a
 *  condition of nothing; a lawyer's takes the label off a version that carries it (`TemplateVersion`). */
// canon:mnvwe4 — Each profile carries a starter set of templates, labeled as needing competent review before filing until a lawyer has reviewed them
// canon:xcm3zz — A template version is never edited, carries its notes, attribution and reviews, and needs no other person's approval
export type TemplateReview = {
  readonly by: Actor | { readonly named: string; readonly of: string | null; readonly credential: string | null };
  readonly asLawyer: boolean;
  readonly found: "no_concerns" | "concerns" | "changes_asked" | "comment";
  readonly looked: Written | string;
  readonly whole: boolean;
  readonly says: Written | string | null;
  readonly recordedBy: Actor | null;
  readonly at: string;
};
/** A template as it is listed: its id or name; whose it is; its title; the kind of action it is for; what it is for;
 *  the profiles it was written for, `null` for any place; when and why it was retired, or `null`; its latest version in
 *  use, `null` for none; and whether that version carries the label that it needs competent review before filing. */
// canon:mnvwe4 — Each profile carries a starter set of templates, labeled as needing competent review before filing until a lawyer has reviewed them
// canon:14xb01 — Every version in use is offered for a filing, the latest by default, and a retired template offers none
// canon:s8rx2c — Filing template
export type TemplateListed = {
  readonly template: string;
  readonly origin: TemplateOrigin;
  readonly title: string;
  readonly kind: ActionKind;
  readonly use: TemplateUse;
  readonly profiles: readonly string[] | null;
  readonly retired: { readonly by: Actor; readonly at: Instant; readonly why: Written } | null;
  readonly latest: number | null;
  readonly needsReview: boolean;
};

/** No template or version is held under that name. */
export type TemplateUnknown = "template_unknown";
/** The words hold a blank that is none of `BlankName`; the detail names the first. */
export type BlankUnknown = "blank_unknown";
/** Words to send are kept for a kind that a profile says only counsel may file: at that risk a template is a
 *  briefing. */
// canon:372vkk — The three risk tiers and what Civicsmith prepares at each
// canon:w37m75 — At tier 3 counsel drafts and files, and tier 3 filing templates are excluded from evidence packages
export type CounselOnly = "counsel_only";
/** Words to send are kept for a kind whose venue is a court. */
// canon:20c81h — Certification of an output by a licensed professional, and court-petition templates, are not yet offered
export type CourtPetition = "court_petition";
/** Another template in use, of that kind, has the title. */
export type TitleTaken = "title_taken";
/** The template is retired: no version is added to it, and it offers none. */
// canon:14xb01 — Every version in use is offered for a filing, the latest by default, and a retired template offers none
export type TemplateRetired = "template_retired";
/** The template is a profile's starter one, which is not the team's to add a version to, put in use, take out or
 *  retire. A change to one is a new template of the team's, made from it. */
// canon:7j4qch — The starter set of templates is Civicsmith's own, not a member's work
export type TemplateStarter = "template_starter";

/** Takes a template a new version is for, or for a new one its title, its kind, what it is for and the profiles it is
 *  written for or `null`; its words and notes; the version or the approved text it was made from, or `null`; and
 *  whether it is in use at once; and keeps the version, for good as it is. A change to a starter one is a new template
 *  of the team's, which carries the label of what needs a lawyer's review (`TemplateVersion`). No other member's
 *  approval is needed. Rung: reversible. */
// canon:xcm3zz — A template version is never edited, carries its notes, attribution and reviews, and needs no other person's approval
// canon:7j4qch — The starter set of templates is Civicsmith's own, not a member's work
// canon:ryzrxm — A machine proposes template wording and nothing else
export declare const writeTemplate: Op<
  {
    readonly of:
      | { readonly template: string }
      | {
          readonly title: string;
          readonly kind: string;
          readonly use: TemplateUse;
          readonly profiles: readonly string[] | null;
        };
    readonly words: Wording;
    readonly notes: Wording | null;
    readonly from: { readonly template: string; readonly version: number } | { readonly text: string } | null;
    readonly inUse: boolean;
  },
  { readonly template: TemplateId; readonly version: number },
  | ActRefused
  | TemplateUnknown
  | TemplateStarter
  | TemplateRetired
  | KindUnknown
  | TitleTaken
  | BlankUnknown
  | CounselOnly
  | CourtPetition
  | TextUnknown
  | NotApproved,
  "authored"
>;
/** Takes a version of a team's template and whether it is in use, and puts it in use or takes it out. Rung:
 *  reversible. */
// canon:14xb01 — Every version in use is offered for a filing, the latest by default, and a retired template offers none
export declare const useTemplate: Op<
  { readonly template: string; readonly version: number; readonly inUse: boolean },
  { readonly template: TemplateListed },
  ActRefused | TemplateUnknown | TemplateStarter | TemplateRetired,
  "authored"
>;
/** Takes a team's template and why, and retires it whole: it offers nothing from then on, and everything of it stays
 *  readable. Rung: terminal. */
// canon:14xb01 — Every version in use is offered for a filing, the latest by default, and a retired template offers none
export declare const retireTemplate: Op<
  { readonly template: string; readonly reason: Wording },
  { readonly template: TemplateListed },
  ActRefused | TemplateUnknown | TemplateStarter | TemplateRetired,
  "authored"
>;
/** Takes a version of a template, a starter one too, and a review of it, the member's own or one a professional gave
 *  them, with whether it was made as a lawyer, and keeps it beside the version. Whether they are one is the member's
 *  word. Of a version that carries the label, a starter one or a team's made from one, a lawyer's of the whole that
 *  found no concerns takes it off that version, in this team alone.
 *  Rung: reversible. */
// canon:mnvwe4 — Each profile carries a starter set of templates, labeled as needing competent review before filing until a lawyer has reviewed them
// canon:xcm3zz — A template version is never edited, carries its notes, attribution and reviews, and needs no other person's approval
export declare const reviewTemplate: Op<
  {
    readonly template: string;
    readonly version: number;
    readonly by: "me" | { readonly named: string; readonly of: string | null; readonly credential: string | null };
    readonly asLawyer: boolean;
    readonly found: TemplateReview["found"];
    readonly looked: Wording;
    readonly whole: boolean;
    readonly says: Wording | null;
  },
  { readonly review: TemplateReview },
  ActRefused | TemplateUnknown,
  "authored"
>;
/** Takes a kind or `null`, whether retired ones are listed too, a position (or `null`) and a limit, and answers the
 *  library: the team's templates and the starter ones, by kind and title. It suggests no act. */
// canon:mnvwe4 — Each profile carries a starter set of templates, labeled as needing competent review before filing until a lawyer has reviewed them
export declare const templates: Op<
  {
    readonly kind: string | null;
    readonly retired: boolean;
    readonly after: string | null;
    readonly limit: number;
  },
  FilingsPage<TemplateListed>,
  ArgumentsMalformed | PositionMalformed,
  "look"
>;
/** Takes a template, and answers it with every version, the latest first. */
// canon:xcm3zz — A template version is never edited, carries its notes, attribution and reviews, and needs no other person's approval
export declare const readTemplate: Op<
  { readonly template: string },
  { readonly template: TemplateListed; readonly versions: readonly TemplateVersion[] },
  ArgumentsMalformed | TemplateUnknown,
  "look"
>;

// ---- what the record gives for a text ----

/** What a text is for: to be sent as the action's own; an account that documents a possible infraction, for an
 *  audience; or a notice that offers whoever broke a norm the chance to fix it. */
// canon:d349za — Documenting an infraction: an account for an audience, drafted or assembled, sent to invite a response
// canon:0a4ywc — Every plan for an infraction offers the violating party the chance to fix and remediate
export type TextPurpose =
  | { readonly for: "action" }
  | { readonly for: "account"; readonly audience: "the_office" | "members" | "oversight" | "public" | "anyone" }
  | { readonly for: "chance_to_fix" };
/** Something shown once as a text is prepared, never on its face and never a refusal: a legal fact that bears on the
 *  kind, or, once the member says that the text names a pending measure or a candidate, the rule on campaign spending,
 *  each in the profile's words with its citation; that thanks name staff publicly; that a packet for counsel can be
 *  made too; that the template was written for other places; and whether the team has a stake here beyond its usual
 *  one, asked where the risk is not the first tier. */
// canon:g620gz — Legal facts are shown with their citations at the moment they matter
// canon:y8zgab — When an action's text names a pending measure or a candidate, the campaign-spending rule is shown once
// canon:qnq3rg — Recognition may name staff in their official roles without consent, with a one-time reminder that thanks names them publicly
// canon:372vkk — The three risk tiers and what Civicsmith prepares at each
// canon:xn8hzq — A team may also declare a stake in one matter, and is asked about it before a higher-stakes action
export type TextNotice =
  | {
      readonly notice: "legal_fact" | "campaign_rule";
      readonly says: string;
      readonly citation: string;
    }
  | { readonly notice: "thanks_name_staff" | "packet_offered" | "stake_asked" }
  | { readonly notice: "written_elsewhere"; readonly profiles: readonly string[] };
/** One exhibit a text or a packet rests on: the piece; its capture grade; whether another party's copy bears it out;
 *  and how it stands to what the venue asks: accepted, short of it, or one the other side could contest; `undetermined`
 *  where the profile states nothing. No action is refused for it. */
// canon:bwetvc — Every filing and counsel packet shows each exhibit's grade beside the venue's standard, and says where a grade could be contested
// canon:q23br9 — The venue sets the standard of evidence, and no action is refused for its evidence grade
// canon:frq2dt — Grade A is the highest grade the product offers, not a minimum
export type Exhibit = {
  readonly piece: PieceNamed;
  readonly grade: Grade | null;
  readonly borneOut: boolean | "undetermined";
  readonly atVenue: "accepted" | "short" | "contestable" | "undetermined";
};
/** The standard of evidence a kind's venue sets, in the profile's words, with the letters it accepts. */
// canon:q23br9 — The venue sets the standard of evidence, and no action is refused for its evidence grade
export type VenueStandard = { readonly says: string; readonly accepts: readonly GradeLetter[] };
/** A blank as the record fills it: its value and what that was read from; or why it has none: nothing is recorded, it
 *  can't be told, something is withheld from the caller, or a member fills it. A value is never invented. */
// canon:0c0fxw — Preparing and sending: choose the act, fill from the record, check, approve, send, record
// canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
export type BlankFilled = { readonly name: BlankName } & (
  | { readonly value: string; readonly from: readonly Id<string>[] | "member" | "profile" | "team" }
  | { readonly value: null; readonly why: "not_recorded" | "undetermined" | "withheld" | "yours_to_fill" }
);
/** One point of an account, put together from the record without any AI: what was done, by which office; what the norm
 *  requires; how the two sit; what the breach did; or what is still uncertain. Each is quoted from the record, with
 *  what a sentence that says it would cite, and with its grade where it has one. */
// canon:ppqfx5 — For a possible infraction, the first option the plan offers is to describe and document it
// canon:d349za — Documenting an infraction: an account for an audience, drafted or assembled, sent to invite a response
export type AccountPoint = {
  readonly point: "act" | "norm" | "finding" | "consequence" | "uncertain";
  readonly says: string;
  readonly cites: readonly TextCite[];
  readonly grade: Grade | null;
};
/** Takes an action that has not ended and what a text would be for, and answers what the record gives for it: the
 *  templates offered, now that the act is chosen, a starter one whether or not anybody has reviewed or approved it, each
 *  version with whether it carries the label that it needs competent review before filing, the latest of each first and
 *  none at the highest risk; how each blank would be filled; the points of an account; the exhibits and the venue's standard; the official responsible in
 *  the office addressed, `null` where the record names none; what is shown once; and every code by which preparing one
 *  would be refused.
 *
 *  A starter template that its profile gives for the purpose `account` or `chance_to_fix` is offered for a text of that
 *  purpose alone, and any other for one that is the action's own. */
// canon:qjcerb — A template is offered only after a member has chosen the act
// canon:mnvwe4 — Each profile carries a starter set of templates, labeled as needing competent review before filing until a lawyer has reviewed them
// canon:14xb01 — Every version in use is offered for a filing, the latest by default, and a retired template offers none
// canon:0c0fxw — Preparing and sending: choose the act, fill from the record, check, approve, send, record
// canon:mvz62j — A write-up names the office and the official responsible, and staff below only where the evidence turns on their own act
// canon:33xz5s — Every act has four beats: choose, see what it will refuse, author the reason, get a receipt
export declare const beforePreparing: Op<
  { readonly action: string; readonly purpose: TextPurpose },
  {
    readonly templates: readonly (TemplateListed & {
      readonly versions: readonly { readonly version: number; readonly needsReview: boolean }[];
    })[];
    readonly blanks: readonly BlankFilled[];
    readonly points: readonly AccountPoint[];
    readonly exhibits: readonly Exhibit[];
    readonly standard: VenueStandard | null;
    readonly responsible: EntityId | null;
    readonly notices: readonly TextNotice[];
    readonly refusedFor: readonly (PrepareRefused | PositionCode)[];
  },
  ArgumentsMalformed | ActionUnknown,
  "look"
>;

// ---- a text's sentences ----

/** What a sentence rests on, unchecked: a finding of the three kinds a determination may rest on; a determination; or
 *  an entry of the team's own dated correspondence. */
// canon:ens6rx — Claims about a body rest on published, held or accepted findings, or on the team's own dated correspondence
export type TextCiteAsked =
  { readonly finding: FindingAsked } | { readonly determination: string } | { readonly entry: string };
/** The same as it is read. */
// canon:ens6rx — Claims about a body rest on published, held or accepted findings, or on the team's own dated correspondence
export type TextCite =
  { readonly finding: RestsOn } | { readonly determination: DeterminationId } | { readonly entry: EntryId };
/** How a member states a sentence: as fact; as their opinion or a question, which are never flagged for want of
 *  evidence; or as what the team itself is doing, which needs none. Each lifts the need for evidence and nothing else:
 *  a sentence is held to whatever it cites, however it is stated. */
// canon:wh5t51 — A statement of fact the record contradicts is not sent, and a member's own opinion or question is never flagged
// canon:ens6rx — Claims about a body rest on published, held or accepted findings, or on the team's own dated correspondence
export type StatedAs = "fact" | "opinion" | "question" | "own_doing";
/** How a member resolves a sentence pointed out, for whatever reason, but by rewriting it: it stands, and why, in their
 *  own words, such as that the act only asks, that it is no policy position, that it asks nothing for the team, or that
 *  a name is needed; or it does say that a norm was broken, and the action claims so. Nothing judges those words. */
// canon:v0sc9r — The member resolves each sentence pointed out, and nothing is refused for wording alone
// canon:kd939c — Tools are advisory, transparent and optional
export type ResolutionAsked = { readonly stands: Wording } | { readonly claimsBreach: true };
/** What a member says of one sentence, named by its words exactly as the text has them: how it is stated, what it rests
 *  on, and how it is resolved, `null` where nothing was pointed out or nobody has yet. */
export type SentenceMark = {
  readonly sentence: string;
  readonly as: StatedAs;
  readonly cites: readonly TextCiteAsked[];
  readonly resolved: ResolutionAsked | null;
};
/** A mark names a sentence the text does not have, or two name the same one. */
export type SentenceUnknown = "sentence_unknown";

/** Why a sentence is pointed out: it reads as asserting a breach; as stating a policy position; as asking something for
 *  the team or its members; or it names staff below the official responsible. A sentence reads so by a phrase of the
 *  lists held for the text's language, which a profile may extend, or, for a name, by one the record holds among those
 *  who acted; or because somebody who looked the text through proposed it, labeled the assistant's work where it is.
 *  Whoever pointed it out, the member resolves it. */
// canon:fbybmj — Sentences that read as assertions are pointed out before approval, from a list of phrasings for each language
// canon:n32n8k — In testimony prepared as the team's act, a sentence stating a policy position is pointed out for removal
// canon:xnx12s — A notice or demand asks only for what the rule requires, the remedy and the legal routes, and the system drafts nothing for the team's benefit
// canon:mvz62j — A write-up names the office and the official responsible, and staff below only where the evidence turns on their own act
export type PointedOut = {
  readonly for: "asserts_breach" | "states_position" | "asks_own_benefit" | "names_staff";
  readonly phrase: string;
  readonly by: "list" | "record" | { readonly proposal: WorkProposalId };
};
/** One sentence as it is read: its words; how it is stated and what it rests on; what the record does not bear out in
 *  it, or contradicts, by the check a case's account is held to; what is pointed out; and how that was resolved. */
// canon:33kt9c — Every filing and communication gets the sentence-by-sentence check a case's account gets
// canon:wh5t51 — A statement of fact the record contradicts is not sent, and a member's own opinion or question is never flagged
export type SentenceShown = {
  readonly words: string;
  readonly as: StatedAs;
  readonly cites: readonly TextCite[];
  readonly faults: readonly Pick<SentenceFault, "code" | "said">[];
  readonly pointed: readonly PointedOut[];
  readonly resolved: { readonly stands: Written } | { readonly claimsBreach: true } | null;
};

// ---- preparing a text ----

/** The action has ended. */
export type ActionOver = "action_over";
/** Nobody has said how much harm a wrong filing could do, and the action claims that a norm was broken, so nothing is
 *  prepared for a venue: a member states the risk on the action first. What claims no breach only asks, seeks evidence
 *  or enforces the team's own request, and is never held back for it. */
// canon:bdt86h — A kind's tier comes from the profile, an action's is set by a member, the stricter governs, and undetermined is never tier 1
// canon:v54d2e — Outward acts are classed by what their text does, and asking, seeking evidence and enforcing the team's own request are never held back
export type RiskUnstated = "risk_unstated";
/** At this risk counsel drafts and files: a packet is made instead. */
// canon:w37m75 — At tier 3 counsel drafts and files, and tier 3 filing templates are excluded from evidence packages
export type CounselDrafts = "counsel_drafts";
/** The template is for another kind of action, is a briefing, or that version is not in use. */
// canon:14xb01 — Every version in use is offered for a filing, the latest by default, and a retired template offers none
export type TemplateNotOffered = "template_not_offered";
/** The language is not one a text can be written in: no language tag. A language with no list of phrasings is taken,
 *  and the text then says that its sentences were not looked through. */
// canon:fbybmj — Sentences that read as assertions are pointed out before approval, from a list of phrasings for each language
export type LanguageMalformed = "language_malformed";
/** An account is asked for, or a chance to fix, and the action rests on no determination and no question. Whether what
 *  it rests on may be an infraction is a member's to say, and is not judged here. */
export type NothingToDocument = "nothing_to_document";
/** Why a text is not prepared for an action. */
export type PrepareRefused = ActionOver | RiskUnstated | CounselDrafts | NothingToDocument;

/** What a text states, unchecked: where its words start, a version of a template, whose blanks are filled, or the
 *  member's own; what the member fills blanks with; its marks; its language, by its tag; whether it names a pending
 *  measure or a candidate; and the dated entry of the action by which an answer is asked for, or `null`. */
export type TextAsked = {
  readonly words: Wording | { readonly template: string; readonly version: number };
  readonly fills: Readonly<Partial<Record<BlankName, string>>>;
  readonly marks: readonly SentenceMark[];
  readonly language: string;
  readonly namesBallot: boolean;
  readonly answerBy: string | null;
};
/** Why what a text states is refused. */
export type TextStatedRefused =
  | TemplateUnknown
  | TemplateRetired
  | TemplateNotOffered
  | BlankUnknown
  | LanguageMalformed
  | SentenceUnknown
  | FindingRefused
  | DeterminationUnknown
  | EntryUnknown
  | ClockUnknown
  | TooMany;
/** Takes an action, what the text is for and what it states, and keeps it as a draft's first version, each blank the
 *  record has a value for filled and every other left standing. It commits the team to nothing. Rung: reversible. */
// canon:0c0fxw — Preparing and sending: choose the act, fill from the record, check, approve, send, record
// canon:5azazj — Communication
// canon:extqfz — Filing
// canon:d349za — Documenting an infraction: an account for an audience, drafted or assembled, sent to invite a response
// canon:0a4ywc — Every plan for an infraction offers the violating party the chance to fix and remediate
export declare const prepareText: Op<
  { readonly action: string; readonly purpose: TextPurpose; readonly states: TextAsked },
  { readonly text: TextShown },
  ActRefused | ActionUnknown | PrepareRefused | TextStatedRefused,
  "authored"
>;
/** No text has the id, or it has no such version, or the call may not see it; all alike. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type TextUnknown = "text_unknown";
/** How a text read when a member looked at it, with everything of its action that it draws on, opaque; given back with
 *  an act that revises or approves it. */
// canon:343836 — A write over a stale base is never silently applied
export type TextSeen = Branded<string, "TextSeen">;
/** Another version was written, or the action's basis, as far as the member may see it, its risk, laws, addressee or
 *  dates moved, since the member read it.
 *  Nothing is written: they read it again. */
// canon:343836 — A write over a stale base is never silently applied
export type TextMoved = "text_moved";
/** The text was recorded as sent. Another is prepared. */
export type TextSent = "text_sent";
/** Takes a text not yet sent, how it read and what it states now, and keeps that as its next version. No approval of an
 *  earlier one holds for it. Rung: reversible. */
// canon:d349za — Documenting an infraction: an account for an audience, drafted or assembled, sent to invite a response
export declare const reviseText: Op<
  { readonly text: string; readonly seen: string; readonly states: TextAsked },
  { readonly text: TextShown },
  ActRefused | TextUnknown | TextMoved | TextSent | PrepareRefused | TextStatedRefused,
  "authored"
>;

/** Something printed with a text, before its words and in this order, as a code and what it is about: for a filing of
 *  the second tier, the profile's advice to have it reviewed; everything the action discloses of what it rests on; for
 *  a request for comment, and an account sent to the office, that a reply may be quoted unless it says otherwise; the
 *  terms of a press action; the day an answer is asked by; and the exhibits whose grade the other side could
 *  contest. */
// canon:a99j6g — A tier 2 filing carries its advisory note recommending legal review before filing
// canon:mdja54 — The ground and the reason are disclosed on the action and on everything prepared from it
// canon:tytt9b — Everything prepared from an action resting on held findings says so
// canon:hy2tqr — Everything resting on accepted findings names them, with that team's identity and declared stake
// canon:00ss3p — A departure from the team's standard is visible to every reader
// canon:1qqb0q — A request for comment states that the reply may be quoted unless it says otherwise
// canon:0zcpjb — Press terms are noted on each press action
// canon:bwetvc — Every filing and counsel packet shows each exhibit's grade beside the venue's standard, and says where a grade could be contested
export type FaceLine =
  | { readonly line: "advice"; readonly says: string | null }
  | { readonly line: "discloses"; readonly what: Disclosure }
  | { readonly line: "may_be_quoted" }
  | { readonly line: "press_terms"; readonly embargoUntil: string | null; readonly releaseAt: string | null }
  | { readonly line: "answer_by"; readonly clock: ClockId; readonly due: AsJson<DueDate> }
  | { readonly line: "contestable"; readonly exhibits: readonly PieceNamed[] };
/** What an approved text is, whole: its words, language, lines and exhibits. */
export type OutgoingFile = {
  readonly format: "civicsmith-outgoing/1";
  readonly words: string;
  readonly language: string;
  readonly lines: readonly FaceLine[];
  readonly exhibits: readonly Exhibit[];
};
/** A member's approval of one version: who, when, how they are credited; what they approved; `text`, the canonical JSON
 *  of exactly that; the stamp over its bytes, with the team's identity and its stakes as they stood; the fingerprint of
 *  the words alone, the same in every copy that has the same words; and when and why it was taken back, or `null`.
 *  Whoever makes the page puts `text` in the file too, so that the stamp can be checked. */
// canon:vfprv3 — Each filing and communication is approved by the member who sends it, apart from recording the sending
// canon:s51j82 — Anything leaving the copy addressed to someone carries the in-band stamp
// canon:rhyyaf — Everything the team sends or publishes carries its public identity and its declared stake
// canon:7etyts — A joint text is approved by each team's own sending act, its fingerprint matching in each
export type Approval = {
  readonly approval: FilingsActId;
  readonly version: number;
  readonly by: Actor;
  readonly at: Instant;
  readonly file: OutgoingFile;
  readonly text: string;
  readonly stamp: InBandStamp;
  readonly fingerprint: Sha256Hex;
  readonly takenBack: { readonly at: Instant; readonly why: Written } | null;
};
/** A partner's signature to a joint text, as that organization gave it by its own act: whose; the fingerprint of the
 *  words it approved; how that is held; and who recorded it, when. */
// canon:7etyts — A joint text is approved by each team's own sending act, its fingerprint matching in each
export type Signatory = {
  readonly of: EntityId;
  readonly fingerprint: Sha256Hex;
  readonly held: HeldAs;
  readonly by: Actor;
  readonly at: Instant;
};
/** A text as it is listed: its id, action and project; whether it goes to a venue, as a filing does, or is any other
 *  communication, by whether the kind of its action has a venue; what it is for; its latest version, by whom and when;
 *  who approved that version, their approvals standing; and, once one is recorded as sent, which version, the entry
 *  that records it, and whether the document sent holds the words approved: `true` where its own text has them, else
 *  `undetermined`, as of a scan or a venue's form. `null` until then. */
// canon:extqfz — Filing
// canon:5azazj — Communication
export type TextListed = {
  readonly text: TextId;
  readonly action: ActionId;
  readonly project: Id<string> | null;
  readonly is: "filing" | "communication";
  readonly purpose: TextPurpose;
  readonly version: number;
  readonly by: Actor;
  readonly at: Instant;
  readonly approvedBy: readonly Actor[];
  readonly sent: {
    readonly version: number;
    readonly entry: EntryId;
    readonly asApproved: true | "undetermined";
  } | null;
};
/** One version of a text as its page reads it: what a list shows; its words; its sentences; its blanks still open; the
 *  template version it began as, with whether a later one is in use or it was retired since, and whether that version
 *  carries the label that it needs competent review before filing, as it stands when read; its language, and whether
 *  a list of phrasings is held for it; the lines it would carry; what is shown once; its exhibits and the venue's
 *  standard; the approvals and signatories; whether something the action rests on, that the call may see, moved since
 *  the version was written, of anything else `withheld` alone being said; whether anything is withheld; and how it
 *  read. What it says stays a draft until a member approves it. */
// canon:0c0fxw — Preparing and sending: choose the act, fill from the record, check, approve, send, record
// canon:mnvwe4 — Each profile carries a starter set of templates, labeled as needing competent review before filing until a lawyer has reviewed them
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
// canon:bwetvc — Every filing and counsel packet shows each exhibit's grade beside the venue's standard, and says where a grade could be contested
// canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed
export type TextShown = TextListed & {
  readonly words: Written;
  readonly sentences: readonly SentenceShown[];
  readonly blanks: readonly BlankFilled[];
  readonly template: {
    readonly template: string;
    readonly version: number;
    readonly since: "current" | "later_version" | "retired";
    readonly needsReview: boolean;
  } | null;
  readonly language: string;
  readonly phrasingsHeld: boolean;
  readonly lines: readonly FaceLine[];
  readonly notices: readonly TextNotice[];
  readonly exhibits: readonly Exhibit[];
  readonly standard: VenueStandard | null;
  readonly approvals: readonly Approval[];
  readonly signatories: readonly Signatory[];
  readonly basisMoved: boolean;
  readonly withheld: boolean;
  readonly seen: TextSeen;
};
/** Takes a text and a version, or `null` for the latest, and answers it. */
export declare const readText: Op<
  { readonly text: string; readonly version: number | null },
  { readonly text: TextShown },
  ArgumentsMalformed | TextUnknown,
  "look"
>;
/** Takes an action or a project or neither, whether only those approved and not recorded as sent, a position (or
 *  `null`) and a limit, and answers the texts the call may see, newest first. To list by something the call may not see
 *  answers none, as by an id that names nothing. */
// canon:m3nb22 — A count is a disclosure
export declare const texts: Op<
  {
    readonly action: string | null;
    readonly project: string | null;
    readonly unsent: boolean;
    readonly after: string | null;
    readonly limit: number;
  },
  FilingsPage<TextListed>,
  ArgumentsMalformed | PositionMalformed,
  "look"
>;

// ---- approving and sending ----

/** A sentence says other than what it cites holds; the detail gives each. No act sends it: the member rewrites it. One
 *  that is their own opinion or question is said in their own words, citing nothing it departs from; to state the same
 *  sentence with the same cite as an opinion changes nothing (`slice/case-judging`'s `checkSentences`). */
// canon:wh5t51 — A statement of fact the record contradicts is not sent, and a member's own opinion or question is never flagged
// canon:x4f8n3 — A sentence the record contradicts is refused, and the refusal is final in any medium
export type SentenceContradictedHeld = "sentence_contradicted_held";
/** A sentence pointed out, by a list, the record or a proposal, is not resolved; the detail gives each. */
// canon:v0sc9r — The member resolves each sentence pointed out, and nothing is refused for wording alone
export type SentenceUnresolved = "sentence_unresolved";
/** A sentence is resolved as saying that a norm was broken, and the action does not claim so. The member makes it claim
 *  so first (`slice/action`'s `changeWithReason`). */
// canon:v0sc9r — The member resolves each sentence pointed out, and nothing is refused for wording alone
// canon:7tkt9r — A sentence asserting a breach as the team's finding needs a live noncompliant determination
export type BreachNotClaimed = "breach_not_claimed";
/** A blank still stands in the words; the detail names each. */
export type BlankOpen = "blank_open";
/** A notice of the chance to fix, or an account sent to the office, names no day by which an answer is asked for. */
// canon:0a4ywc — Every plan for an infraction offers the violating party the chance to fix and remediate
// canon:d349za — Documenting an infraction: an account for an audience, drafted or assembled, sent to invite a response
export type AnswerDayMissing = "answer_day_missing";
/** Why a text is not approved. */
export type ApproveRefused =
  | PrepareRefused
  | SentenceContradictedHeld
  | SentenceUnresolved
  | BreachNotClaimed
  | BreachUngrounded
  | BlankOpen
  | AnswerDayMissing
  | StakeUnread
  | TextSent;
/** Takes a text, and answers every code by which approving its latest version would be refused now, with the sentences
 *  each is about. */
// canon:33xz5s — Every act has four beats: choose, see what it will refuse, author the reason, get a receipt
export declare const beforeApproving: Op<
  { readonly text: string },
  {
    readonly refusedFor: readonly {
      readonly code: ApproveRefused | PositionCode;
      readonly sentences: readonly string[];
    }[];
  },
  ArgumentsMalformed | TextUnknown,
  "look"
>;
/** Takes a text, how it read and how the caller is credited, and approves its latest version as the member who will
 *  send it: the check is made again on the words as they stand, and what is approved is stamped, which waits while the
 *  stake in the matter can't be read. It waits for no other member, and sends nothing; each member who sends the text
 *  approves it. A sentence the record does not support, and is not said to be contradicted by, is pointed out and stops
 *  nothing. Rung: reversible. */
// canon:vfprv3 — Each filing and communication is approved by the member who sends it, apart from recording the sending
// canon:33kt9c — Every filing and communication gets the sentence-by-sentence check a case's account gets
// canon:wh5t51 — A statement of fact the record contradicts is not sent, and a member's own opinion or question is never flagged
// canon:v0sc9r — The member resolves each sentence pointed out, and nothing is refused for wording alone
// canon:ym3ysx — Nothing leaves by a system path, and the instance transmits nothing
// canon:6yerxn — A member takes every act that commits the team
export declare const approveText: Op<
  { readonly text: string; readonly seen: string; readonly credit: Credit },
  { readonly text: TextShown; readonly approval: Approval },
  ActRefused | TextUnknown | TextMoved | ApproveRefused | CreditNotYours,
  "authored"
>;
/** The caller has no approval standing of that version; for a partner's signature, no member has one of any. */
// canon:vfprv3 — Each filing and communication is approved by the member who sends it, apart from recording the sending
export type NotApproved = "not_approved";
/** Takes a version of a text the caller approved and why, and takes that approval back, so that nobody is reminded to
 *  send it. Rung: reasoned. */
export declare const takeBackApproval: Op<
  { readonly text: string; readonly version: number; readonly reason: Wording },
  { readonly text: TextShown },
  ActRefused | TextUnknown | NotApproved | TextSent,
  "authored"
>;
/** Takes the version of a text the caller approved and sent, the document that holds what was sent, captured first,
 *  and what else `slice/action-dates` asks of a sending; and records that they sent it, in one commit with the action's
 *  own entry. That a later version was written since, or that what the text rests on moved, does not refuse it: it
 *  happened. Nor does a document whose words can't be told to be those approved, which the text then says (`sent`).
 *  Rung: reversible. */
// canon:ej45e4 — A member sends by the venue's own means, and records the sending with the bytes sent
// canon:vfprv3 — Each filing and communication is approved by the member who sends it, apart from recording the sending
// canon:ym3ysx — Nothing leaves by a system path, and the instance transmits nothing
export declare const recordTextSent: Op<
  {
    readonly text: string;
    readonly version: number;
    readonly document: string;
    readonly sent: Omit<SentWithNext, "action" | "held">;
  },
  { readonly text: TextShown },
  ActRefused | TextUnknown | NotApproved | TextSent | ActionUnknown | SentRefused,
  "authored"
>;
/** The organization is no partner of the text's action. */
// canon:7etyts — A joint text is approved by each team's own sending act, its fingerprint matching in each
export type NotAPartner = "not_a_partner";
/** The fingerprint is that of no version a member here approved: the two teams approved different words. */
// canon:7etyts — A joint text is approved by each team's own sending act, its fingerprint matching in each
export type FingerprintDiffers = "fingerprint_differs";
/** Takes a text some member approved, a partner, the fingerprint of what the partner approved in its own copy and how
 *  that is held, and records its signature. It is that organization's own act, recorded here; no team approves for
 *  another. Rung: reversible. */
// canon:7etyts — A joint text is approved by each team's own sending act, its fingerprint matching in each
export declare const recordSignatory: Op<
  { readonly text: string; readonly of: string; readonly fingerprint: string; readonly held: HeldAsAsked },
  { readonly signatory: Signatory },
  ActRefused | TextUnknown | NotApproved | EntityUnknown | NotAPartner | FingerprintDiffers | DocumentUnknown | TooMany,
  "authored"
>;

/** The hold was released, so nothing is to be kept for it. */
export type HoldOver = "hold_over";
/** Takes a litigation hold that stands, the words of a notice telling members what to keep outside Civicsmith, or
 *  `null` for none yet, their language and how the caller is credited; and answers the hold, from which the words are
 *  put together, and, for words, the file to send, stamped, with the mark of the machine's draft they began as, `null`
 *  for none, which its text states too. It keeps nothing: the member sends it by their own hand and says so
 *  (`slice/litigation-holds`' `recordHoldNotice`). */
// canon:9sq2hv — A notice of what to keep outside Civicsmith is sent by a member's own hand, and nothing records who read it
// canon:c0p1qh — Hold notice
// canon:s51j82 — Anything leaving the copy addressed to someone carries the in-band stamp
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export declare const holdNotice: Op<
  {
    readonly hold: string;
    readonly words: Wording | null;
    readonly language: string;
    readonly credit: Credit;
  },
  {
    readonly hold: LitigationHold;
    readonly file: {
      readonly text: string;
      readonly stamp: InBandStamp;
      readonly drafted: DraftMark | null;
    } | null;
  },
  | ArgumentsMalformed
  | NotASession
  | LitigationHoldUnknown
  | HoldOver
  | LanguageMalformed
  | TextMalformed
  | StakeUnread
  | CreditNotYours,
  "look"
>;

/** The project is not a hidden one of the caller's own. */
// canon:rdj7v6 — The advocacy check is on a member's own text, kept in their hidden project and never the team's act
export type NotOwnHidden = "not_own_hidden";
/** Takes the caller's own hidden project, words of their own and what they say of each sentence, and answers how each
 *  claim and position in them stands to the record: borne out, not borne out, or contradicted. It keeps nothing, since
 *  what is kept here is the team's: `slice/project-journal`'s `keepOwnWords` keeps the words with their check, made
 *  anew by the same rules (`ownWordsChecker`). It prepares nothing, points nothing out for its wording, and is told to
 *  nobody else. */
// canon:rdj7v6 — The advocacy check is on a member's own text, kept in their hidden project and never the team's act
// canon:tanrdb — Civicsmith must not be weaponized by those with a policy agenda; it only assesses whether positions are supported
export declare const checkOwnWords: Op<
  {
    readonly project: string;
    readonly words: string;
    readonly marks: readonly Omit<SentenceMark, "resolved">[];
    readonly language: string;
  },
  {
    readonly sentences: readonly (Omit<SentenceShown, "pointed" | "resolved"> & {
      readonly stands: "supported" | "not_supported" | "contradicted";
    })[];
  },
  | ArgumentsMalformed
  | NotASession
  | PositionCode
  | NotOwnHidden
  | TextMalformed
  | LanguageMalformed
  | SentenceUnknown
  | FindingRefused
  | DeterminationUnknown
  | EntryUnknown
  | TooMany,
  "look"
>;
/** Takes the handle, and returns what checks a member's own words before `slice/project-journal` keeps them
 *  (`registerOwnWordsChecker`): `checkOwnWords`, with its refusals. */
// canon:rdj7v6 — The advocacy check is on a member's own text, kept in their hidden project and never the team's act
export declare const ownWordsChecker: (filings: Filings) => OwnWordsChecker;

// ---- briefing counsel ----

/** Counsel whom the team names. */
// canon:73kaj7 — Counsel packet
export type Counsel = { readonly name: string; readonly of: string; readonly contact: string | null };
/** Something a packet is about, unchecked: a determination, or a question still open. */
// canon:g65vv8 — Counsel may be briefed at any tier and stage without a determination, and named counsel is required at tier 3
export type PacketMatterAsked = { readonly determination: string } | { readonly question: string };
/** A theory counsel might weigh, unchecked: what it is; the remedy it would seek, or `null`; the norms it rests on; and
 *  the proposal it was taken from, or `null`. */
// canon:g4s4a6 — A counsel packet holds the facts, chronology, exhibits, norms and candidate theories, and never asserts a claim
export type TheoryAsked = {
  readonly says: Wording;
  readonly remedy: Wording | null;
  readonly norms: readonly string[];
  readonly proposal: string | null;
};
/** What a packet states, unchecked: the packet a new version is of, or `null`; the action it briefs counsel for, or
 *  `null`; else the project, or `null`; whether it is for a claim or for the team's own defense; what it is about; for
 *  a defense, each statement challenged with the findings it rests on, and the pressure received; counsel, or `null`;
 *  the theories; a briefing in words or from a template, or `null`; and why it is made. */
// canon:g65vv8 — Counsel may be briefed at any tier and stage without a determination, and named counsel is required at tier 3
// canon:84v8v9 — A defense packet holds each challenged statement with its findings, the pressure received and the defense deadlines
export type PacketAsked = {
  readonly packet: string | null;
  readonly action: string | null;
  readonly project: string | null;
  readonly for: "claim" | "defense";
  readonly about: readonly PacketMatterAsked[];
  readonly challenged: readonly { readonly statement: Wording; readonly findings: readonly FindingAsked[] }[];
  readonly pressure: readonly (
    | { readonly entry: string }
    | { readonly filing: string }
    | { readonly pressure: string }
  )[];
  readonly counsel: Counsel | null;
  readonly theories: readonly TheoryAsked[];
  readonly brief: Wording | { readonly template: string; readonly version: number } | null;
  readonly reason: Wording;
};
/** The action's risk is the highest, and no counsel is named. */
// canon:g65vv8 — Counsel may be briefed at any tier and stage without a determination, and named counsel is required at tier 3
export type CounselMissing = "counsel_missing";
/** The packet is about nothing, or holds what only a defense does. */
export type PacketMalformed = "packet_malformed";
/** No packet has the id, or the call may not see it; the two answer alike. Whoever may not see its project's thinking,
 *  or a matter it is about, a finding a challenged statement rests on or pressure it names, may not see that it
 *  exists, whichever project it was made in. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
export type PacketUnknown = "packet_unknown";

/** One matter as a packet states it: a determination, or a question; how it stands as it is, in the findings it rests
 *  on; and, for a determination, the norms it was judged against. */
// canon:g65vv8 — Counsel may be briefed at any tier and stage without a determination, and named counsel is required at tier 3
export type PacketMatter =
  | {
      readonly determination: DeterminationId;
      readonly rests: readonly RestsOn[];
      readonly norms: readonly NormId[];
    }
  | { readonly question: QuestionId; readonly open: boolean; readonly grade: Grade | null };
/** What a packet is marked as, always the first three: prepared for counsel's review; no legal advice; and not for
 *  filing. The last is there where its project is a counsel matter, or it holds something of one that the call may
 *  see, and warns against sharing it outside. */
// canon:g4s4a6 — A counsel packet holds the facts, chronology, exhibits, norms and candidate theories, and never asserts a claim
// canon:7616x2 — A plan is never published, and a counsel packet is never published or fileable as it stands
// canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
export type PacketMarks = readonly ["for_counsels_review", "no_legal_advice", "not_for_filing", ..."privileged"[]];
/** One version of a counsel packet, with its marks. It holds the matters; the statements challenged and the pressure;
 *  the chronology, what others did and what the team did kept apart; the exhibits; each norm with the pieces of its
 *  text relied on; the theories, each labeled a candidate and by whom; the deadlines that bind a claim or a defense,
 *  each worked out or said not to be known; what the action discloses; the briefing; and the profile's legal
 *  organizations that take such matters, as facts. It never says that there is a claim, or that a protection applies,
 *  and has no caption, signature or prayer.
 *
 *  A version holds what its maker might see. A caller who sees the packet and may not see all it holds is given its
 *  head, with `holds` as `null`. `moved` says that something it draws on, that the call may see, changed since. */
// canon:g4s4a6 — A counsel packet holds the facts, chronology, exhibits, norms and candidate theories, and never asserts a claim
// canon:svd9p8 — A packet never says "you have a claim", nor whether a protection applies
// canon:84v8v9 — A defense packet holds each challenged statement with its findings, the pressure received and the defense deadlines
// canon:7616x2 — A plan is never published, and a counsel packet is never published or fileable as it stands
// canon:bwetvc — Every filing and counsel packet shows each exhibit's grade beside the venue's standard, and says where a grade could be contested
// canon:mdja54 — The ground and the reason are disclosed on the action and on everything prepared from it
// canon:372vkk — The three risk tiers and what Civicsmith prepares at each
export type PacketShown = {
  readonly packet: PacketId;
  readonly version: number;
  readonly action: ActionId | null;
  readonly project: Id<string> | null;
  readonly for: "claim" | "defense";
  readonly tier: RiskTier;
  readonly counsel: Counsel | null;
  readonly marked: PacketMarks;
  readonly why: Written;
  readonly by: Actor;
  readonly at: Instant;
  readonly moved: boolean;
  readonly holds: {
    readonly matters: readonly PacketMatter[];
    readonly challenged: readonly { readonly statement: Written; readonly findings: readonly RestsOn[] }[];
    readonly pressure: readonly PressureAt[];
    readonly chronology: Pick<Timeline, "whatTheyDid" | "whatWeDid" | "refused">;
    readonly exhibits: readonly Exhibit[];
    readonly standard: VenueStandard | null;
    readonly norms: readonly { readonly norm: NormId; readonly pieces: readonly PieceNamed[] }[];
    readonly theories: readonly {
      readonly says: Written;
      readonly remedy: Written | null;
      readonly norms: readonly NormId[];
      readonly by: Actor;
      readonly machine: boolean;
    }[];
    readonly deadlines: readonly {
      readonly rule: string;
      readonly citation: string;
      readonly due: AsJson<DueDate> | null;
    }[];
    readonly discloses: readonly Disclosure[];
    readonly brief: Written | null;
    readonly organizations: readonly {
      readonly name: string;
      readonly contacts: readonly { readonly how: string; readonly value: string }[];
    }[];
  } | null;
};
/** Takes what a packet states and assembles it, or its next version. It may be made at any risk, before any
 *  determination, and says how each matter stands as it is. Rung: reasoned. */
// canon:g65vv8 — Counsel may be briefed at any tier and stage without a determination, and named counsel is required at tier 3
// canon:g4s4a6 — A counsel packet holds the facts, chronology, exhibits, norms and candidate theories, and never asserts a claim
export declare const assemblePacket: Op<
  PacketAsked,
  { readonly packet: PacketShown },
  | ActRefused
  | PacketUnknown
  | PacketMalformed
  | ActionUnknown
  | DeterminationUnknown
  | QuestionUnknown
  | FindingRefused
  | PressureUnknown
  | EntryUnknown
  | NormUnknown
  | ProposalUnknown
  | CounselMissing
  | TemplateUnknown
  | TemplateRetired
  | TemplateNotOffered
  | BlankUnknown
  | TooMany,
  "authored"
>;
/** Takes a packet and a version, or `null` for the latest, and answers it. */
export declare const readPacket: Op<
  { readonly packet: string; readonly version: number | null },
  { readonly packet: PacketShown; readonly versions: number },
  ArgumentsMalformed | PacketUnknown,
  "look"
>;
/** Takes an action or a project or neither, a position (or `null`) and a limit, and answers the packets the call may
 *  see, the latest version of each, newest first. To list by something the call may not see answers none, as by an id
 *  that names nothing. */
// canon:m3nb22 — A count is a disclosure
export declare const packets: Op<
  {
    readonly action: string | null;
    readonly project: string | null;
    readonly after: string | null;
    readonly limit: number;
  },
  FilingsPage<Omit<PacketShown, "holds">>,
  ArgumentsMalformed | PositionMalformed,
  "look"
>;
/** Something in the packet is not the caller's to see, so it is not theirs to take out. */
export type PacketWithheld = "packet_withheld";
/** Takes a packet, a version, how the caller is credited and that they were told that what leaves can't be called back;
 *  and answers its file: the canonical JSON of the packet, its marks in it, and the stamp over its bytes. It keeps
 *  nothing of it. Admitted to a session alone, of a member who has joined the packet's project. */
// canon:7616x2 — A plan is never published, and a counsel packet is never published or fileable as it stands
// canon:s51j82 — Anything leaving the copy addressed to someone carries the in-band stamp
// canon:v97yv2 — At the export and the grant, the member is told what leaves cannot be revoked, and the grant can
export declare const exportPacket: Op<
  { readonly packet: string; readonly version: number; readonly credit: Credit; readonly told: Leaves },
  { readonly text: string; readonly stamp: InBandStamp },
  ArgumentsMalformed | NotASession | PositionCode | PacketUnknown | PacketWithheld | StakeUnread | CreditNotYours,
  "look"
>;

// ---- what is proposed ----

/** What the machine proposes here, or a member who does the work asked for: sentences of one version of a text that
 *  read as something to point out, each with why; or theories for a packet about some matters, each with why. What a
 *  text or a template says is drafted in its field, and is no proposal. */
// canon:edrpre — Who does what in Action: the member, the assistant and the system
// canon:fbybmj — Sentences that read as assertions are pointed out before approval, from a list of phrasings for each language
// canon:g4s4a6 — A counsel packet holds the facts, chronology, exhibits, norms and candidate theories, and never asserts a claim
export type FilingsProposal =
  | {
      readonly propose: "pointing";
      readonly text: string;
      readonly version: number;
      readonly sentences: readonly {
        readonly sentence: string;
        readonly for: PointedOut["for"];
        readonly why: string;
      }[];
    }
  | {
      readonly propose: "theories";
      readonly project: string | null;
      readonly about: readonly PacketMatterAsked[];
      readonly theories: readonly {
        readonly says: string;
        readonly remedy: string | null;
        readonly norms: readonly string[];
        readonly why: string;
      }[];
    };
/** What the work is asked about: a version of a text, or matters. */
export type FilingsAsk =
  | { readonly propose: "pointing"; readonly text: string; readonly version: number }
  | {
      readonly propose: "theories";
      readonly project: string | null;
      readonly about: readonly PacketMatterAsked[];
    };
/** The kind of work by which a member has a text looked through, or theories looked for. */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export declare const FILINGS_WORK: WorkKind<FilingsAsk, FilingsProposal>;
/** Takes what to look at, and asks for it: the request goes to the member, who may do it or hand it to the assistant by
 *  starting a run. Rung: reversible. */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export declare const askForFilings: Op<
  FilingsAsk,
  { readonly request: string },
  ActRefused | TextUnknown | DeterminationUnknown | QuestionUnknown | TooMany | ForeignCode,
  "authored"
>;
/** Takes a proposal and holds it apart, labeled the machine's where the assistant sent it. A pointing shows on each
 *  version of the text that has the sentence, until a member resolves it there; a theory enters a packet only as a
 *  member puts it there (`TheoryAsked`). Admitted to a member's session and to the assistant. */
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export declare const proposeForFilings: Op<
  Proposed<FilingsProposal>,
  ProposalHeld,
  | ArgumentsMalformed
  | TextUnknown
  | SentenceUnknown
  | DeterminationUnknown
  | QuestionUnknown
  | NormUnknown
  | TextMalformed
  | TooMany,
  "propose"
>;
/** Answers the proposals not set aside that name nothing the call may not see. */
// canon:3c03sk — Proposal
export declare const openFilingsProposals: Op<
  OpenProposalsAsked,
  readonly OpenProposal<FilingsProposal>[],
  ArgumentsMalformed,
  "look"
>;
/** The proposal points a sentence out, which is resolved on the text (`ResolutionAsked`) and never set aside. */
// canon:v0sc9r — The member resolves each sentence pointed out, and nothing is refused for wording alone
export type PointingStands = "pointing_stands";
/** Takes a proposed theory and why, or `null`, and sets it aside for good. Rung: terminal. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export declare const setFilingsProposalAside: Op<
  SettingAside,
  ProposalSetAside,
  ArgumentsMalformed | NotASession | CapabilityMissing | ProposalUnknown | PointingStands,
  "authored"
>;

// ---- removing what may not be held ----

/** Takes the acts that wrote what is to go, with the version of a text, a template or a packet each wrote, or a
 *  proposal, the ground and why, and removes those words for good wherever they stand here, an approved file's among
 *  them, leaving a tombstone. That a text was approved and sent, by whom and when, and its digests, stay. What was
 *  sent is a document, which goes by its own package's act. While a litigation hold covers the action a text or a
 *  packet is for, by itself or an entry of it, or the project of either, the confidential ground waits, and the other
 *  three go on; for a template it waits while any hold stands in the team. Rung: terminal; it can never be undone. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export declare const expungeFromFilings: Op<
  {
    readonly what: readonly ({ readonly act: string } | { readonly proposal: string })[];
    readonly ground: AsData<ExpungeGround>;
    readonly reason: string;
  },
  { readonly expunged: true },
  ActRefused | NothingThere | GroundIncomplete | DemandKindUnlisted | HoldInPlace | HoldUnknown,
  "authored"
>;

// ---- what members are told ----

/** What an item about an approved text says: that nobody recorded sending it; or that what it rests on moved
 *  besides. */
export type UnsentCode = "approved_unsent" | "approved_basis_moved";
/** The kind of item filings puts before members, for the composition root to bind to the catalog: a To-do for each
 *  approval standing of a text's latest version that is not recorded as sent, while its action goes on, to the member
 *  who approved it alone. It leaves by `recordTextSent`, `takeBackApproval`, or a new version. */
// canon:ej45e4 — A member sends by the venue's own means, and records the sending with the bytes sent
// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
export declare const FILINGS_ITEMS: readonly [ItemKind<UnsentCode>];

// ---- for the packages above, and slots of others ----

/** A text as `slice/plans` reads it, for where a matter stands: what it is for; when the first approval that still
 *  stands of any version was given, `null` for none, one taken back counting for nothing; and when it was sent, or
 *  `null`. */
// canon:h9ewz1 — Each matter records what the team wants of it, in its own words, and shows a plain state
export type TextOfAction = {
  readonly text: TextId;
  readonly purpose: TextPurpose;
  readonly approvedAt: Instant | null;
  readonly sentAt: Instant | null;
};
/** Takes the handle, the call's context and an action, and returns its texts that the call may see. It answers at
 *  once. */
export declare const textsOfAction: (filings: Filings, ctx: CallContext, action: ActionId) => readonly TextOfAction[];
/** Takes the handle and a bundle, and returns the action a text or a packet of that id is for, or `null`, for the check
 *  by which a hold on the action keeps it from a purge too (`slice/litigation-holds`' `registerBundleAction`).
 *  Internal: it applies no sight. */
// canon:6v3f9w — Nothing named in a litigation hold is purged
// canon:rtryvj — Nothing named in a hold is purged, published on a schedule, or cleared through the doorbell while it stands
export declare const actionOfFiling: (filings: Filings, bundle: Id<string>) => ActionId | null;
/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns this package's own
 *  expungings that went on under a hold, for `slice/litigation-holds` (`registerRemovedUnderHold`). Internal: it
 *  applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export declare const filingsExpungedUnderHold: (
  filings: Filings,
  after: string | null,
  limit: number,
) => ReturnType<RemovedUnderHoldSource>;
/** Takes the handle and the reader of the package that signs a case, and registers it; there is one. Until it is, a
 *  project's texts are read by those who may see its thinking alone. Once it answers `team` or `public` of a project,
 *  every op here that looks admits any member's session to its texts, but for a counsel matter's; what would tell of a
 *  source the case withholds is then withheld, and said to be. A packet is opened by nothing, and no act is. */
// canon:hcfewr — Publishing a case opens what it carries; the rest of a hidden project's thinking is the publisher's choice
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
// canon:7616x2 — A plan is never published, and a counsel packet is never published or fileable as it stands
export declare const registerOpened: (filings: Filings, reader: OpenedReader) => Outcome<true, SlotFilled>;
