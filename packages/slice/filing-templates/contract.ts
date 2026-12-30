// The contract of `slice/filing-templates`: the team's templates, from which the texts it sends and the briefings of
// counsel begin, and the starter ones that a profile carries. A member writes a version, puts it in use or takes it out,
// retires a template and records what a reviewer found; and here alone is said which version is offered for what, and
// whether it needs competent review before filing. The texts themselves are `slice/filings`', above.
//
// Nothing here is sent, and no template suggests an act. Templates are the team's, and every member sees them; a text
// that one was made from is seen by whoever sees its action, which `slice/filings` answers through one slot. A version is
// never edited: a change is a new one. It lives in the meaning scope.
//
// Rule: the label. A version carries the label that it needs competent review before filing where it is a starter one,
// or where it or an earlier version of its template was made, at whatever remove, from a starter one, reviewed or not,
// or from an approved text that, in it or an earlier version, took its words from one. It comes off by a review of the
// whole of that version, one its profile holds or one a member recorded here, made as a lawyer, that found
// `no_concerns`. One made as a lawyer that found anything else, of the whole or a part, later or on the same day in the
// team's zone, puts it back, until a later one of the whole finds none. `needsLawyerReview` of `found/jurisdictions`
// answers it once, of all the reviews together. No other review and no approval counts, and none of another version. A
// template written from nothing never has it. It stops nothing: such a version is offered, prepared from and sent all
// the same, and no page that is sent carries it.
//
// Rule: how a template and a version of it stand.
//
// | It is | Moved by | It comes to |
// |---|---|---|
// | a template in use | `retireTemplate` | retired, for good: it offers nothing, and stays readable |
// | a version in use, or out | `useTemplate` | out, or in use |
// | a version in use, or out | its words expunged | expunged, for good: it is offered no more, and nothing is made from it |
//
// Rule: whose words, and whether they are gone. What a member wrote is held once, by the act that wrote it, and is
// expunged with that act: a version with its notes, and the title with the first one; why a template was retired; and a
// review with the professional it names. Expunged words read `null`, and never as none given. What went on stays: the
// versions, who wrote each and when, and what a review found. `expungeFromFilings` of `slice/filings` is the one act that
// removes them.
//
// Rule: one spelling. Words are kept in Unicode's composed form with `\n` at line ends. Titles are compared trimmed,
// their spaces joined, without regard to case, those of starter templates too. A starter version is its number and the
// digest of its words: once its profile holds others, it is held no longer, and then reads as `later_version` and as
// needing review.
//
// Rule: acts that meet. An act judges in the transaction that writes, by what stands in it: two versions of one template
// both land, each with its number; and no act puts words back in use that were expunged meanwhile.
//
// Rule: what a refusal tells. What it concerns stands in its items by its id, and anything else as a fact (`RefusalFact`
// of `kernel/ops`): a starter template by its name (`template`); each `blank` by its words exactly as they stand, none
// left out; the `field` at fault; a `size` and its `bound`. A text hidden from the caller is refused as one not held.

import type { Jurisdiction } from "@civicsmith/found-civil-time";
import type { TemplateBlank } from "@civicsmith/found-jurisdictions";
import type {
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  NotASession,
} from "@civicsmith/kernel-authority";
import type { Branded, Id, IdKind, Instant, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type {
  CallContext,
  DryRunMismatch,
  OffendingItems,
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
  HoldAnswer,
  HoldInPlace,
  HoldUnknown,
  MeaningScope,
  OwnerReadings,
  PackageDeclaration,
  PackageStore,
  Randomness,
  Transaction,
} from "@civicsmith/kernel-store";
import type { DraftMark } from "@civicsmith/kernel-work";
import type {
  ActionKind,
  Actions,
  KindUnknown,
  PositionMalformed,
  RegistrationRefused,
  TextMalformed,
  Wording,
} from "@civicsmith/slice-action";
import type { TeamText } from "@civicsmith/slice-find";
import type { JurisdictionReader } from "@civicsmith/slice-guides";
import { FILING_TEMPLATES_TEAM_TEXTS as FILING_TEMPLATES_TEAM_TEXTS_IMPL } from "./src/bundle.ts";
import {
  FILING_TEMPLATES_MAX as FILING_TEMPLATES_MAX_IMPL,
  FILING_TEMPLATES_PACKAGE as FILING_TEMPLATES_PACKAGE_IMPL,
  FILING_TEMPLATES_PAGE_MAX as FILING_TEMPLATES_PAGE_MAX_IMPL,
  FILING_TEMPLATES_TYPES as FILING_TEMPLATES_TYPES_IMPL,
  readTemplate as readTemplateImpl,
  retireTemplate as retireTemplateImpl,
  reviewTemplate as reviewTemplateImpl,
  TEMPLATE_ID as TEMPLATE_ID_IMPL,
  templates as templatesImpl,
  useTemplate as useTemplateImpl,
  writeTemplate as writeTemplateImpl,
} from "./src/declare.ts";
import {
  removeTemplateWords as removeTemplateWordsImpl,
  templatesFor as templatesForImpl,
  templateWrote as templateWroteImpl,
  versionSince as versionSinceImpl,
  versionToUse as versionToUseImpl,
} from "./src/for-above.ts";
import { FILING_TEMPLATES_READINGS as FILING_TEMPLATES_READINGS_IMPL } from "./src/readings.ts";
import {
  registerApprovedTexts as registerApprovedTextsImpl,
  startFilingTemplates as startFilingTemplatesImpl,
} from "./src/start.ts";

// ---- binding ----

/** What the package declares to the store and to ops: its name, the meaning scope, its tables, its id kind and its
 *  dependencies. Templates, their versions and reviews leave with a copy of either kind; the secret behind a page's
 *  position never does. No table says who gave the team something, so none is a source's. A purge of a template clears
 *  what belongs to it. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const FILING_TEMPLATES_PACKAGE: PackageDeclaration<MeaningScope> = FILING_TEMPLATES_PACKAGE_IMPL;
/** What its rows name, for an export. Nothing of it is made again once a copy is put back. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const FILING_TEMPLATES_READINGS: OwnerReadings = FILING_TEMPLATES_READINGS_IMPL;

/** A team's template's id kind: prefix `TMPL`, opaque. */
// canon:dcw5xt — An id carries no count and is never issued again
export const TEMPLATE_ID: IdKind<"TMPL"> = TEMPLATE_ID_IMPL;
/** The id of a team's template. */
export type TemplateId = Id<"TMPL">;
/** The type of its bundles, a template, which is in use or retired. */
export const FILING_TEMPLATES_TYPES: readonly BundleType[] = FILING_TEMPLATES_TYPES_IMPL;
/** What of these a search of the team's texts may find (`registerTeamText`): a template's name, words and notes. */
// canon:5besgf — Fields and arms are resolved from registries, and the vocabulary a member can use is published
export const FILING_TEMPLATES_TEAM_TEXTS: readonly TeamText[] = FILING_TEMPLATES_TEAM_TEXTS_IMPL;

/** The package's handle, given by the composition root to `slice/filings`. */
export type FilingTemplates = Branded<object, "FilingTemplates">;
/** What the package is given at startup: its store handle; its holds on ops and the record; the actions, of which it asks
 *  what a kind is; the active profiles read as one; authority's reader of who may contribute; the team's jurisdiction, in
 *  whose zone the day of a review is read; the context of the scheduler's own calls, by which it reads its own bundles;
 *  the clock and the randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type FilingTemplatesStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly actions: Actions;
  readonly profiles: JurisdictionReader;
  readonly contribute: ContributeReader;
  readonly jurisdiction: () => Jurisdiction;
  readonly whole: () => CallContext;
  readonly clock: Clock;
  readonly randomness: Randomness;
};
/** Takes what the package is given; registers with the record that no template belongs to a project; provides every op
 *  below; and returns the handle, or refuses. Called once by the composition root, at startup, before `slice/filings`.
 *
 *  Every op that looks admits a member's session and the assistant. Every authored op admits a member's session, and asks
 *  contribute alone. */
// canon:6yerxn — A member takes every act that commits the team
// canon:rdgm2h — The machine may find, compare, compute, propose and draft, labeled, and never files or sends
export const startFilingTemplates: (
  start: FilingTemplatesStart,
) => Outcome<
  FilingTemplates,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startFilingTemplatesImpl;

/** The most items one page of a read holds. A larger limit is read as this one, and one that is no positive whole
 *  number as 1. */
export const FILING_TEMPLATES_PAGE_MAX: 200 = FILING_TEMPLATES_PAGE_MAX_IMPL;
/** A page of the library: its templates, and the opaque position to read the next page after, or `null` when nothing
 *  more follows. */
export type TemplatesPage = { readonly items: readonly TemplateListed[]; readonly next: string | null };
/** The most a template's words hold, in bytes of UTF-8. A title is held to `ACTION_TEXT_MAX.name`; notes, a reason and
 *  a review to `ACTION_TEXT_MAX.long`. */
export const FILING_TEMPLATES_MAX: { readonly words: 65_536 } = FILING_TEMPLATES_MAX_IMPL;

/** The id of one act here, opaque. Everything a member wrote was written by an act, and is named by it. */
export type TemplateActId = Branded<string, "TemplateActId">;
/** Something a member wrote: the act that wrote it; the words, or `null` with why they are gone; and the draft's mark. */
export type TemplateWritten = {
  readonly act: TemplateActId;
  readonly words: string | null;
  readonly gone: "expunged" | null;
  readonly drafted: DraftMark | null;
};
/** What a refusal of any act here begins with. */
type ActRefused = ArgumentsMalformed | NotASession | CapabilityMissing | TextMalformed;
/** The version's words were expunged: it is approved, and put in use, no more. A new version is written. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type WordsRemoved = "words_removed";

// ---- templates ----

/** What a template is for: words to file or send, or a briefing for counsel, which only ever makes a packet's own
 *  section (`slice/counsel-packets`). */
// canon:w37m75 — At tier 3 counsel drafts and files, and tier 3 filing templates are excluded from evidence packages
// canon:7616x2 — A plan is never published, and a counsel packet is never published or fileable as it stands
export type TemplateUse = "send" | "brief";
/** The blanks a template or a text may hold, each written `{{name}}`. The first are filled from the record: whom the
 *  action speaks to, by role, body or description; what was done (`act`), and on what day; the norms, findings and
 *  governing laws; the dates it runs under; the venue and how it takes filings; the team's name; and the day of
 *  preparing. The rest a member fills, from `records` on: the records asked for, their period, their form and the most
 *  to pay; how an office knows what the text is about, such as a request's number and day, an agenda item or a docket;
 *  what the member has to say, such as what happened or their reasons; what would put it right; for whom a motion is
 *  made and what is at stake for them; the name and office of whoever signs; and how to reach the team. */
export type BlankName = TemplateBlank;
/** What a text is for: to be sent as the action's own; an account that documents a possible infraction, for an
 *  audience; or a notice that offers whoever broke a norm the chance to fix it. */
// canon:d349za — Documenting an infraction: an account for an audience, drafted or assembled, sent to invite a response
// canon:0a4ywc — Every plan for an infraction offers the violating party the chance to fix and remediate
export type TextPurpose =
  | { readonly for: "action" }
  | { readonly for: "account"; readonly audience: "the_office" | "members" | "oversight" | "public" | "anyone" }
  | { readonly for: "chance_to_fix" };
/** Whose a template is: part of the starter set of a profile, which is Civicsmith's own; or a member's. */
// canon:7j4qch — The starter set of templates is Civicsmith's own, not a member's work
export type TemplateOrigin = "starter" | "team";
/** A source a starter template rests on, as its profile gives it: its citation, and where and on what day it was read. */
export type TemplateSource = { readonly citation: string; readonly basis: string };
/** One version of a template as it is read: the template, by the id of a team's or the name a profile gives a starter
 *  one; the version; its words, `null` once expunged; its notes; whether it is offered, which one expunged never is;
 *  who wrote it, for one that no person wrote a `named` Civicsmith, as its profile says, and what it was made from,
 *  `withheld` where that is a text the call may not see; every other member who had a hand in it, or person the profile
 *  names; its reviews; when it was written, `null` for a starter one whose profile doesn't say; for a starter one what
 *  its profile states of it, its sources and who approved it, `null` where nobody has; and `needsReview`, whether it
 *  carries the label (rule: the label). */
// canon:xcm3zz — A template version is never edited, carries its notes, attribution and reviews, and needs no other person's approval
export type TemplateVersion = {
  readonly template: string;
  readonly version: number;
  readonly words: TemplateWritten | { readonly profile: string };
  readonly notes: TemplateWritten | { readonly profile: string } | null;
  readonly inUse: boolean;
  readonly by: Actor | { readonly named: string };
  readonly from:
    | { readonly template: string; readonly version: number }
    | { readonly text: Id<string> }
    | { readonly withheld: true }
    | null;
  readonly contributors: readonly (Actor | { readonly named: string })[];
  readonly reviews: readonly TemplateReview[];
  readonly at: string | null;
  readonly sources: readonly TemplateSource[];
  readonly approvedBy: string | null;
  readonly needsReview: boolean;
};
/** A review of one version: the act that recorded it, `null` for one its profile holds; by whom, a member, or a
 *  professional outside the team, by name, organization and the credential they state, which nobody here checked;
 *  whether they made it as a lawyer; what they found; what they looked at, and whether that is the whole version; their
 *  words; and who recorded it, and when. Once its act is expunged a professional's `named` reads `null`, with all they
 *  wrote, and what the review found stays. It is shown, and is a condition of nothing; a lawyer's bears on the label
 *  (rule: the label). */
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export type TemplateReview = {
  readonly act: TemplateActId | null;
  readonly by:
    | Actor
    | { readonly named: string | null; readonly of: string | null; readonly credential: string | null };
  readonly asLawyer: boolean;
  readonly found: "no_concerns" | "concerns" | "changes_asked" | "comment";
  readonly looked: TemplateWritten | string;
  readonly whole: boolean;
  readonly says: TemplateWritten | string | null;
  readonly recordedBy: Actor | null;
  readonly at: string;
};
/** A template as it is listed: its id or name; whose it is; its title, `null` once the act that gave it was expunged;
 *  the kind of action it is for; what it is for; the purpose of the texts it is offered for, `null` for a briefing; the
 *  profiles it was written for, `null` for any place; when and why it was retired, or `null`; its latest version in
 *  use, `null` for none; and whether that version carries the label (rule: the label). */
// canon:s8rx2c — Filing template
export type TemplateListed = {
  readonly template: string;
  readonly origin: TemplateOrigin;
  readonly title: string | null;
  readonly kind: ActionKind;
  readonly use: TemplateUse;
  readonly purpose: TextPurpose["for"] | null;
  readonly profiles: readonly string[] | null;
  readonly retired: { readonly by: Actor; readonly at: Instant; readonly why: TemplateWritten } | null;
  readonly latest: number | null;
  readonly needsReview: boolean;
};

/** No template or version is held under that name. */
export type TemplateUnknown = "template_unknown";
/** The words hold a blank that is none of `BlankName`; facts name each (`blank`). */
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
export type TemplateRetired = "template_retired";
/** The template is for another kind of action or another purpose, is a briefing, or that version is not in use. */
export type TemplateNotOffered = "template_not_offered";
/** The template is a profile's starter one, which is not the team's to add a version to, put in use, take out or
 *  retire. A change to one is a new template of the team's, made from it. */
export type TemplateStarter = "template_starter";

/** No text has the id, or it has no such version, or the call may not see it; all alike. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type TextUnknown = "text_unknown";
/** The caller has no approval standing of that version; for a partner's signature, or a template made from a text, no
 *  member has one of any. */
export type NotApproved = "not_approved";

/** Takes a template a new version is for, or for a new one its title, its kind, what it is for, the purpose of the
 *  texts it is to be offered for, or `null` to keep that of what it was made from, `action` where that is nothing, and
 *  the profiles it is written for or `null`; its words and notes; the version or the approved text it was made from, or
 *  `null`; and whether it is in use at once; and keeps the version, for good as it is. A change to a starter one is a
 *  new template of the team's, which carries the label (rule: the label). No other member's approval is needed. Rung:
 *  reversible. */
// canon:xcm3zz — A template version is never edited, carries its notes, attribution and reviews, and needs no other person's approval
// canon:7j4qch — The starter set of templates is Civicsmith's own, not a member's work
// canon:ryzrxm — A machine proposes template wording and nothing else
export const writeTemplate: Op<
  {
    readonly of:
      | { readonly template: string }
      | {
          readonly title: string;
          readonly kind: string;
          readonly use: TemplateUse;
          readonly purpose: TextPurpose["for"] | null;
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
> = writeTemplateImpl;
/** Takes a version of a team's template and whether it is in use, and puts it in use or takes it out. Rung:
 *  reversible. */
// canon:14xb01 — Every version in use is offered for a filing, the latest by default, and a retired template offers none
export const useTemplate: Op<
  { readonly template: string; readonly version: number; readonly inUse: boolean },
  { readonly template: TemplateListed },
  ActRefused | TemplateUnknown | TemplateStarter | TemplateRetired | WordsRemoved,
  "authored"
> = useTemplateImpl;
/** Takes a team's template and why, and retires it whole: it offers nothing from then on, and everything of it stays
 *  readable. No machine drafts the reason, so a mark of a draft on it is refused (`arguments_malformed`); one kept from
 *  before is read with it. It asks for no password, since nothing is lost. Rung: terminal. */
// canon:4kb8pd — No draft is ever placed in a field that states a member's reason for an act
// canon:14xb01 — Every version in use is offered for a filing, the latest by default, and a retired template offers none
export const retireTemplate: Op<
  { readonly template: string; readonly reason: Wording & { readonly drafted: null } },
  { readonly template: TemplateListed },
  ActRefused | TemplateUnknown | TemplateStarter | TemplateRetired,
  "authored"
> = retireTemplateImpl;
/** Takes a version of a template, a starter one too, and a review of it, the member's own or one a professional gave
 *  them, with whether it was made as a lawyer, and keeps it beside the version. Whether they are one is the member's
 *  word. A lawyer's may take the label off, in this team alone (rule: the label). Rung: reversible. */
// canon:mnvwe4 — Each profile carries a starter set of templates, labeled as needing competent review before filing until a lawyer has reviewed them
// canon:xcm3zz — A template version is never edited, carries its notes, attribution and reviews, and needs no other person's approval
export const reviewTemplate: Op<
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
> = reviewTemplateImpl;
/** Takes a kind or `null`, whether retired ones are listed too, a position (or `null`) and a limit, and answers the
 *  library: the team's templates and the starter ones, by kind and title. It suggests no act. */
// canon:mnvwe4 — Each profile carries a starter set of templates, labeled as needing competent review before filing until a lawyer has reviewed them
export const templates: Op<
  {
    readonly kind: string | null;
    readonly retired: boolean;
    readonly after: string | null;
    readonly limit: number;
  },
  TemplatesPage,
  ArgumentsMalformed | PositionMalformed,
  "look"
> = templatesImpl;
/** Takes a template, and answers it with every version, the latest first; a starter one with the version its profile
 *  has now. */
// canon:xcm3zz — A template version is never edited, carries its notes, attribution and reviews, and needs no other person's approval
export const readTemplate: Op<
  { readonly template: string },
  { readonly template: TemplateListed; readonly versions: readonly TemplateVersion[] },
  ArgumentsMalformed | TemplateUnknown,
  "look"
> = readTemplateImpl;

// ---- for `slice/filings` ----

/** A version of a template by which what was taken from it is known: a team's by its id, or a starter one by the name its
 *  profile gives it, and then by the digest of its words too, else `null` (rule: one spelling). */
export type TemplateNamed = {
  readonly template: string;
  readonly version: number;
  readonly digest: Sha256Hex | null;
};
/** A version as a text takes it: by what it is known; its words with the blanks in them, `null` once expunged, and the
 *  mark of the draft they began as; and `starterBorn`, whether it is a starter one or began, at whatever remove, as one.
 *  One that `named` gives a digest is a starter one, whose sentences are Civicsmith's. */
export type VersionToUse = {
  readonly named: TemplateNamed;
  readonly words: string | null;
  readonly drafted: DraftMark | null;
  readonly starterBorn: boolean;
};
/** What a version is asked for: words to send, for a kind and a purpose; or a briefing, for one kind or any. */
export type TemplateFor =
  | { readonly use: "send"; readonly kind: ActionKind; readonly purpose: TextPurpose["for"] }
  | { readonly use: "brief"; readonly kind: ActionKind | null };
/** Takes the handle, a template and a version from outside and what it is asked for, and returns it, with why it isn't
 *  offered for that now or `null`; or refuses. */
// canon:14xb01 — Every version in use is offered for a filing, the latest by default, and a retired template offers none
export const versionToUse: (
  templates: FilingTemplates,
  template: unknown,
  version: unknown,
  asked: TemplateFor,
) => Outcome<VersionToUse & { readonly refusedFor: TemplateRetired | TemplateNotOffered | null }, TemplateUnknown> =
  versionToUseImpl;
/** Takes the handle and what is asked for, and returns the templates offered for it, in the library's order, each with
 *  its versions offered, the latest first, and whether each carries the label (rule: the label). */
// canon:14xb01 — Every version in use is offered for a filing, the latest by default, and a retired template offers none
// canon:mnvwe4 — Each profile carries a starter set of templates, labeled as needing competent review before filing until a lawyer has reviewed them
export const templatesFor: (
  templates: FilingTemplates,
  asked: TemplateFor,
) => readonly (TemplateListed & {
  readonly versions: readonly { readonly version: number; readonly needsReview: boolean }[];
})[] = templatesForImpl;
/** Takes the version that a text's words were taken from, and returns how it stands now: whether it is the latest in use,
 *  and whether it carries the label; its words, `null` once they are held no more, as where its profile gives a starter
 *  one others; and the profiles its template is written for, `null` for any place, or where the template is held no
 *  more. */
// canon:14xb01 — Every version in use is offered for a filing, the latest by default, and a retired template offers none
export const versionSince: (
  templates: FilingTemplates,
  of: TemplateNamed,
) => {
  readonly since: "current" | "later_version" | "retired";
  readonly needsReview: boolean;
  readonly words: string | null;
  readonly profiles: readonly string[] | null;
} = versionSinceImpl;

/** What answers of the texts that templates are made from, each by the sight of the call. */
export type TextsReader = {
  /** For a text's id from outside: the text; its latest version that somebody approved and whose words are held, which is
   *  the one a template is made from; what it is for; and whether it, or an earlier version, took its words from a version
   *  that is `starterBorn`; or why not. */
  readonly approved: (
    ctx: CallContext,
    text: string,
  ) => Outcome<
    {
      readonly text: Id<string>;
      readonly version: number;
      readonly purpose: TextPurpose["for"];
      readonly starterBorn: boolean;
    },
    TextUnknown | NotApproved,
    OffendingItems
  >;
  /** For a text and a version: who wrote each version up to that one, the first first, and which version of a template it
   *  took its words from, or `null`; and `null` for the whole where the call may not see the text, or that would tell of a
   *  source that a published case withholds. */
  readonly wrote: (
    ctx: CallContext,
    text: Id<string>,
    version: number,
  ) => readonly { readonly by: Actor; readonly template: TemplateNamed | null }[] | null;
};
/** The slot is filled already. */
export type SlotFilled = "slot_filled";
/** Takes the handle and the one reader of texts, which `slice/filings` gives at startup; refused where it has one. While
 *  it has none, no text is known: a template is made from none, and one that was reads as made from what is withheld. */
export const registerApprovedTexts: (templates: FilingTemplates, reader: TextsReader) => Outcome<true, SlotFilled> =
  registerApprovedTextsImpl;

/** Takes the handle and an act's id from outside, and returns on what it wrote words here, a team's template or, for a
 *  review of a starter one, `null`, and whether any of them are held still; or `null` for an act that is none of these or
 *  gave no words. */
export const templateWrote: (
  templates: FilingTemplates,
  act: string,
) => { readonly on: TemplateId | null; readonly stands: boolean } | null = templateWroteImpl;
/** Takes the handle, an open transaction, the call's context, acts that wrote on one template, or on none of the team's,
 *  the ground and what the hold answered of that template, or of the whole store, and removes for good the words they
 *  wrote, each leaving a tombstone (rule: whose words); writes the template's bundle anew where a version's went, and
 *  removes the versions before it; or answers why the store refused, and then nothing is to land. What is gone already is
 *  passed over. It joins the transaction. `slice/filings` alone asks it, within `expungeFromFilings`, which judged the
 *  caller, asked the hold and keeps that something went, and why. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const removeTemplateWords: (
  templates: FilingTemplates,
  tx: Transaction,
  ctx: CallContext,
  acts: readonly string[],
  on: { readonly ground: ExpungeGround; readonly hold: HoldAnswer },
) => GroundIncomplete | HoldInPlace | HoldUnknown | null = removeTemplateWordsImpl;
