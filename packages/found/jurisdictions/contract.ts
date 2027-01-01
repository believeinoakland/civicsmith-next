// The contract of `found/jurisdictions`: the profiles it ships, the validator that judges a profile, and the combiner
// that reads a team's active profiles as one view.

import { isLocale as isLocaleImpl, notYetReread as notYetRereadImpl } from "./src/checks.ts";
import { combine as combineImpl, governingZone as governingZoneImpl } from "./src/combine.ts";
import {
  ADDRESS_LEFT_OUT as ADDRESS_LEFT_OUT_IMPL,
  contactCutter as contactCutterImpl,
  contactFinder as contactFinderImpl,
  hasLeftOut as hasLeftOutImpl,
  headingLabel as headingLabelImpl,
  PHONE_LEFT_OUT as PHONE_LEFT_OUT_IMPL,
} from "./src/contacts.ts";
import { detailFinder as detailFinderImpl, outgoingContactFinder as outgoingContactFinderImpl } from "./src/details.ts";
import { telephoneHeadings as telephoneHeadingsImpl } from "./src/heading-lines.ts";
import { get as getImpl, list as listImpl } from "./src/held.ts";
import { rereadDue as rereadDueImpl } from "./src/horizon.ts";
import { languageWords as languageWordsImpl } from "./src/languages/words.ts";
import { legislativeSystems as legislativeSystemsImpl } from "./src/legislative.ts";
import { bodyLevel as bodyLevelImpl } from "./src/levels.ts";
import * as lists from "./src/lists.ts";
import { localityReader as localityReaderImpl } from "./src/localities.ts";
import { contactsInName as contactsInNameImpl } from "./src/names.ts";
import { personHeading as personHeadingImpl } from "./src/person-headings.ts";
import { federalCampaignFinance } from "./src/profiles/every-place.ts";
import { publicRegisters as publicRegistersImpl } from "./src/registers.ts";
import {
  ruleListFor as ruleListForImpl,
  ruleList as ruleListImpl,
  ruleListKnown as ruleListKnownImpl,
  ruleListsOf as ruleListsOfImpl,
  sameRuleText as sameRuleTextImpl,
} from "./src/rule-lists.ts";
import { numberSigns as numberSignsImpl } from "./src/signs.ts";
import { needsLawyerReview as needsLawyerReviewImpl } from "./src/templates.ts";
import { validate as validateImpl } from "./src/validate.ts";

/** A value a profile holds: plain JSON data. */
export type JsonValue = string | number | boolean | null | readonly JsonValue[] | { readonly [key: string]: JsonValue };

/** A profile's id: lower-case letters, digits and hyphens. `profileId` gives one only when it names a held profile. */
export type ProfileId = string & { readonly __brand: "ProfileId" };

/** The id of a combined view: the ids of the profiles it combines, in order, joined by `+`. */
export type ViewId = string & { readonly __brand: "ViewId" };

/**
 * A jurisdiction profile: its identity, then its sections, each plain data whose every fact names its basis. Only a
 * profile `validate` has passed has the sections' shape; this type promises the identity alone.
 *
 * Whose body a fact is for is said by level: `federal`, `state`, `county`, `city` or `district`. A records law says whom
 * it binds in `binds`, `{levels, text, citation, status, basis}`, `text` telling it to a reader with what the law leaves
 * out; the venue of a kind of action, with its receipt rule, cutoff and hours, and a deadline say it in `bodies`, a
 * list of levels. Of a body of another level they tell nothing; and where the level of the body isn't known, they hold
 * only if they are for every body that the kind's records laws bind. Else what holds is undetermined, unless another
 * entry says it. A profile whose kind names a records law always says all of this for it, that law's `binds` included.
 * An entry that says nothing, there being no such law or the profiles of a view disagreeing, doesn't tell whose it is.
 *
 * No two records laws of a kind bind no body in common, its venue and deadlines are for no body that none of them binds,
 * and a deadline that is a law's `response` is for none that law doesn't bind: `validate` refuses it (`laws_apart`), and
 * where it comes of combining profiles, the view withholds the kind's `laws`. So a request to a federal agency is a kind
 * of its own, `federal_records_request` in the profile of Oakland and Alameda. A kind is a records request if it is
 * `records_request` or its `shape` says `records_request`, never by its word alone; it goes by the laws, stages,
 * deadlines, guide and templates of its own entry.
 *
 * On whose closed days a request waits is said by the venue's `receipt`: its `closures` names the closure list by which
 * the next business day is told, for its rule and for what comes after the venue's `cutoff` alike, whatever list the
 * deadline is counted on; a venue with a `cutoff` always has a `receipt`. Each of the two says who sets it, in `set_by`:
 * `law`, or the `body` by a rule of its own, which doesn't settle from which day the law counts. A deadline's `amended`
 * text that counts business days without saying whose has `business_days: "unstated"`: its `closures` are then one
 * reading, and the body's own closed days another.
 *
 * Whose practice a deadline's `observed` is, is said by its `bodies`, levels among the deadline's own, always where the
 * deadline is for more than one; one that says nothing is the practice of the deadline's single level. It is no other
 * body's practice, and where the level of the body isn't known, it holds as a venue does; where the deadline doesn't say
 * whom it is for either, whose it is isn't known.
 *
 * Four more facts say whose they are. The days that minutes may take (`practice`, `minutes_due_days`) have `bodies`
 * always, and hold as a venue does. A system that publishes the meetings and records of the bodies of some levels alone
 * says so in its `bodies`. A system that a body keeps itself names that body in its `whose`, each body as the profile
 * names it, and only where a source shows it: a record fetched there was had from the body itself, and one fetched from a
 * system that names none, or that republishes another's records, can't be told to have been. A fiscal year (`fiscal_year`) is of the body named in `body`; or of every body of the level
 * named in `level`, which such an entry has in place of `body`; or, where `body` is `*`, of each body of the levels in
 * its `bodies` that no other entry names, and it is the one taken where nobody is named. No level is in two of them, in a
 * view either: where one profile gives a level's year by its `level` and another by its `*`, the two are compared, and the
 * view has the level's own entry, or, where they differ, neither, with the conflict `fiscal_year[<level>]`.
 *
 * A deadline whose last day the law moves past a day on which the office asked is itself closed all day says by whose
 * list that is told, in `office_closures`: for each group of levels (`bodies`) its closure list (`closures`), with the
 * law's `citation`. Such a last day moves past those days and past the ones of the deadline's own `closures`. A level in
 * none of them has its closed days held nowhere, so a last day for it isn't certain: it may be a later one.
 *
 * A venue that is one of the profile's own offices says which in `office`, `{role, body}`, as its entry in
 * `counterparties` does. One that names none is no office that the profile lists, whatever its `name` is like. In a view
 * it holds one value, as the venue's hours do, with the profiles that gave it.
 *
 * A venue that a profile can't know has, in place of `name` and `how`, `undetermined`, the reason in words, with its
 * `citation`. A deadline whose count may start later than the receipt it is counted from has `start_delay`,
 * `{days, count, when, citation}`: by how many days at most, and when. Its date is then between the one counted from
 * the receipt and the one counted from the last day it may start.
 */
// canon:70tr0q — A records request's due date cites a governing law, and every law that governs the body and the request is named
// canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
// canon:8ghvb1 — Undetermined is a first-class answer
export interface Profile {
  readonly id: ProfileId;
  readonly name: string;
  readonly covers: readonly string[];
  readonly test?: boolean;
  readonly [section: string]: JsonValue | undefined;
}

/** A held profile as `list` names it. */
export interface ProfileSummary {
  readonly id: ProfileId;
  readonly name: string;
  readonly covers: readonly string[];
  readonly test: boolean;
}

/**
 * The active profiles read as one. `profiles` are the ids combined, in order; every fact kept is tagged with the
 * `profile` that first gave it and the `bases` of every profile that gave it.
 */
export interface View {
  readonly id: ViewId;
  readonly name: string;
  readonly covers: readonly string[];
  readonly test: boolean;
  readonly profiles: readonly ProfileId[];
  readonly [section: string]: JsonValue | undefined;
}

/** Why a profile fails validation. */
export type ProfileFaultCode =
  /** The profile is not a plain object, or could not be read. */
  | "not_a_profile"
  /** A section or field the profile's shape does not have. */
  | "unknown_section"
  /** The id is not lower-case letters, digits and hyphens. */
  | "id_invalid"
  /** The profile has no name. */
  | "name_missing"
  /** The profile covers no named place. */
  | "covers_missing"
  /** A value has the wrong type or form, or repeats one that must be given once. */
  | "value_invalid"
  /** A fact names no basis. */
  | "basis_missing"
  /** A basis is not a dated reading or ruling of the form its fact requires, or its status disagrees with it. */
  | "basis_invalid"
  /** A pattern is not `{re, flags?}` compiling with flags from `i` and `u`, or is a language's word
   *  that no other pattern can take in (`LanguageWord`). */
  | "pattern_invalid"
  /** A normal form's parts or its cleaning are malformed, or name a group the pattern lacks. */
  | "normal_invalid"
  /** An id space that is not one of the spaces. */
  | "unknown_space"
  /** A form named twice in one space. */
  | "duplicate_form"
  /** A floor, file number or scheme names a system the profile does not hold. */
  | "system_unknown"
  /** A host is mixed and also belongs to a system with no path. */
  | "host_conflict"
  /** A crosswalk names no content hash of its capture. */
  | "crosswalk_unsourced"
  /** A crosswalk names a form its space does not have. */
  | "crosswalk_form_unknown"
  /** A crosswalk's value is not a value in its form. */
  | "crosswalk_value_invalid"
  /** A vocabulary key that is not one of the keys. */
  | "unknown_vocabulary"
  /** A code's copy is not one of the copies. */
  | "copy_unknown"
  /** A law's level, an office's, or a level of the bodies a fact is for, outside its list. */
  | "level_unknown"
  /** A standard source's kind outside its list. */
  | "source_kind_unknown"
  /** An issuer's sector outside its list, or missing where no level is given. */
  | "sector_unknown"
  /** A standard source names a code the vocabulary lacks. */
  | "code_unknown"
  /** A series is malformed, repeated, or its cite lacks the groups it needs. */
  | "series_invalid"
  /** An identifier names a scheme the profile lacks, or a scheme is malformed. */
  | "scheme_invalid"
  /** A kind is malformed or names no kind of this profile, or a procedure guide is for a kind said to follow no
   *  procedure. */
  | "kind_invalid"
  /** A kind given twice. */
  | "duplicate_kind"
  /** A language word a profile adds that its language's shared list, or the profile itself, already holds. */
  | "duplicate_word"
  /** A tier that is not 1, 2 or 3. */
  | "tier_invalid"
  /** A kind's law names no records law or standard source of this profile; a contracts source is none. */
  | "law_unknown"
  /** Two records laws of a kind bind no body in common; its venue or a deadline of it is for a body that none of them
   *  binds, or a law's `response` for one that law doesn't bind; or such a law, venue or deadline doesn't say whose
   *  body it is for. */
  | "laws_apart"
  /** A template lacks what says where it comes from: who wrote it, whoever else had a hand in it, its reviews and what
   *  each names, its sources, or its basis; or it names who approved it without the day, or the day alone. That nobody
   *  approved or reviewed it is no fault. */
  | "template_unattributed"
  /** A filing template on a Tier 3 kind. */
  | "template_tier3"
  /** An advisory note on a kind that is not Tier 2. */
  | "advisory_not_tier2"
  /** Evidence names no standard, or admits no grade. */
  | "evidence_no_standard"
  /** A grade off the one A to D scale. */
  | "grade_unknown"
  /** A deadline applies to no kind of this profile and not to a claim. */
  | "deadline_kind_unknown"
  /** A period's units outside their list, or a count given with units other than days. */
  | "unit_unknown"
  /** A count that is neither calendar nor business. */
  | "count_unknown"
  /** A direction that is neither forward nor backward. */
  | "direction_unknown"
  /** A period's start outside its list, or a third party's start naming no counterparty. */
  | "anchor_unknown"
  /** A closure list no holiday entry belongs to. */
  | "closures_unknown"
  /** A computation the profile does not hold. */
  | "computation_unknown"
  /** A legal organization evaluates a kind that is not Tier 2 or 3 of this profile. */
  | "org_kind_unknown"
  /** A legal organization neither evaluates a kind nor defends a team. */
  | "org_purpose_missing"
  /** A contact is malformed. */
  | "contact_invalid"
  /** A holiday entry is malformed, repeats a year for the same offices, or names an office the profile lacks. */
  | "holiday_invalid"
  /** Office hours are malformed or overlap. */
  | "hours_invalid"
  /** A venue's cutoff, outages or receipt rule are malformed. */
  | "channel_invalid"
  /** A venue's office is not given as the role and body of a counterparty of this profile. */
  | "office_unknown"
  /** A weekend is malformed or leaves no day open. */
  | "weekend_invalid"
  /** The day a week begins on is malformed or no weekday. */
  | "week_start_invalid"
  /** A fiscal year is malformed or given twice for one body. */
  | "fiscal_year_invalid"
  /** A law rank is malformed or given twice. */
  | "rank_invalid"
  /** A proceeding flow is malformed or names no proceeding kind. */
  | "flow_invalid"
  /** A lawful demand is malformed. */
  | "demand_invalid"
  /** A recurrence is outside civil time's subset of RFC 5545, or its start is not a local date-time. */
  | "recurrence_invalid"
  /** A legal fact's trigger outside its list. */
  | "trigger_unknown"
  /** A language tag that is not one well-formed BCP 47 tag. */
  | "locale_invalid"
  /** A pointer or official translation names no source. */
  | "source_missing"
  /** How addresses are written, or a town, its areas or its address points, is malformed, or a town is given twice. */
  | "locality_invalid";

/** One fault: where in the profile it is, as a path such as `deadlines[2].units`, and what it is. */
export interface ProfileFault {
  readonly path: string;
  readonly code: ProfileFaultCode;
}

/** A profile judged: passed, or refused with every fault found. */
export type Validation =
  { readonly ok: true; readonly profile: Profile } | { readonly ok: false; readonly errors: readonly ProfileFault[] };

/** Why a list of profiles cannot be combined. */
export type CombineFaultCode =
  /** What was given is not a list. */
  | "not_a_list"
  /** An id names no held profile. */
  | "unknown_profile"
  /** A profile fails validation (its faults given), or differs from one given earlier under the same id. */
  | "invalid_profile";

/** One refused entry of the list: its index (null when the list itself is refused), and its profile's faults. */
export interface CombineFault {
  readonly at: number | null;
  readonly code: CombineFaultCode;
  readonly errors: readonly ProfileFault[];
}

/** The section in which the active profiles disagree on a fact that holds one value, so the fact is withheld. */
export type ConflictCode =
  /** A form of an id space, an enactment kind's coverage floor, or whether a space's identifiers are published. */
  | "spaces"
  /** Which system a host and path publish, or how a legislative system's records are asked for. */
  | "systems"
  /** Whether a host serves many offices' publications or one system's. */
  | "mixed_hosts"
  /** A member type's capacity. */
  | "vocabulary"
  /** The period after which absent minutes raise a question. */
  | "practice"
  /** The locale. */
  | "locale"
  /** The language the documents are written in. */
  | "language"
  /** The time zone. */
  | "time_zone"
  /** The records-request help. */
  | "records_help"
  /** Whom a records law binds, its stages, its first-request window, or who may request under it. */
  | "records_laws"
  /** A document family's label, cite or normal form (the family is dropped), a source's level or sector, or a
   *  contracts source's publication mark (the mark is withheld). */
  | "standard_sources"
  /** An office's oversight mark, hours, zone, identifiers, parent organization or body-variant key. */
  | "counterparties"
  /** A kind's records laws, where profiles name some that bind no body in common; its tier, venue, template, advisory note, evidence standard, shape, whether it follows a procedure (`null` for
   *  a profile that does not say it follows none), or a venue's office, fact or channel. */
  | "action_kinds"
  /** A field of a deadline. */
  | "deadlines"
  /** A year's closure days for one list and set of offices. */
  | "holidays"
  /** The weekend. */
  | "weekend"
  /** The day a week begins on. */
  | "week_start"
  /** The instrument key's jurisdiction segment. */
  | "instrument_key"
  /** A computation rule. */
  | "computation"
  /** A body's fiscal year. */
  | "fiscal_year"
  /** A law rank. */
  | "law_ranks"
  /** A proceeding flow. */
  | "proceeding_flows"
  /** A lawful demand. */
  | "lawful_demands"
  /** A legal fact. */
  | "legal_facts"
  /** A procedure guide. */
  | "procedure_guides"
  /** An official local name's explanation or translation in one language. */
  | "local_names"
  /** How addresses are written. */
  | "address_form"
  /** A town's areas or address points. */
  | "localities"
  /** What a word that public registers' files are named with says. */
  | "public_registers";

/** One profile's value in a conflict, with its basis (and, for some facts, its status or count). */
export interface ConflictValue {
  readonly profile: ProfileId;
  readonly value: JsonValue;
  readonly [field: string]: JsonValue;
}

/** A fact withheld from the view: its section, its path (such as `deadlines[rule/kind].units`) and each giver's value. */
export interface Conflict {
  readonly code: ConflictCode;
  readonly at: string;
  readonly values: readonly ConflictValue[];
}

/** The active profiles combined, with what was withheld; or the refused entries. */
export type Combination =
  | { readonly ok: true; readonly view: View; readonly conflicts: readonly Conflict[] }
  | { readonly ok: false; readonly errors: readonly CombineFault[] };

/**
 * A memo of combinations for one request, given by the caller as the clock and randomness are, and dropped when the
 * request ends. `combine` consults it only for a list of held profile ids, finds an entry by that list (two lists with
 * the same ids in the same order are one entry), and keeps there a frozen copy of each answer it makes. The reason is
 * measured: one page open combined the same profiles 598 times from many packages, about a third of its CPU, and
 * serving repeats from a memo cut that work from 1,936 ms to 206 ms. A module-level memo would outlive the request.
 */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export interface CombineMemo {
  /** The combination kept for that list of ids, or undefined when none is kept. */
  get(ids: readonly ProfileId[]): Combination | undefined;
  /** Keeps the combination for that list of ids. */
  set(ids: readonly ProfileId[], combination: Combination): void;
}

/** Every profile held, sorted by id. Never throws. */
export const list: () => ProfileSummary[] = listImpl;

/** The held profile with that id, as the caller's own copy, or null. Never throws. */
export const get: (id: ProfileId) => Profile | null = getImpl;

/** The id, when it names a held profile; otherwise null. */
export const profileId = (value: unknown): ProfileId | null =>
  typeof value === "string" && listImpl().some((p) => p.id === value) ? (value as ProfileId) : null;

/** Judges a profile against its shape, reporting every fault found. Never throws. */
export const validate: (profile: unknown) => Validation = validateImpl;

/**
 * Combines held profiles and validated profile objects, in order, into one view, which is the caller's own copy. Lists
 * are unioned in order; a fact holding one value is kept only when every profile giving it agrees, and is otherwise
 * withheld and reported, never chosen. Given a memo, a list of held ids is answered from it when an answer is kept
 * there, and otherwise combined and kept; with no memo, every call combines afresh. Throws only what the memo throws.
 */
// canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
export const combine: (profiles: readonly (ProfileId | Profile)[], memo?: CombineMemo) => Combination = combineImpl;

/**
 * The team's governing time zone: `teamZone` when it is a zone the runtime knows, else the zone of the view the
 * profiles combine into (through the memo, when given), else null. Throws only what the memo throws.
 */
export const governingZone: (
  profileIds: readonly ProfileId[],
  teamZone: string | null,
  memo?: CombineMemo,
) => string | null = governingZoneImpl;

/** When a time rule falls due for re-reading. Past it the rule still applies, marked due for re-reading. */
export type RereadDue =
  /** Due from `date` (`YYYY-MM-DD`): 12 months after its source was read, or the earlier date a researcher set. */
  | { readonly due: "on"; readonly date: string }
  /** Due at once: no reading of its source is dated, as for a shipped fact not yet re-read. */
  | { readonly due: "now" }
  /** Not due: it rests only on rulings, and no date to confirm by is set. */
  | { readonly due: "none" };

/**
 * When a time rule of a profile or a view falls due for re-reading: 12 months after the earliest reading its basis
 * dates, or its `confirm_by` date when earlier; for a view's fact, the earliest over every profile that gave it. The
 * same is answered of a procedure guide, which carries `confirm_by` where it states a dated event. Reads no clock: the
 * caller compares the date with its own. Never refuses and never throws.
 */
// canon:rvfa3c — A time rule is due for re-reading 12 months after its source was last read, or earlier on a researcher's date
// canon:vh1bas — Each profile carries a sourced procedure guide for each kind of action, listing replies and routes unranked
export const rereadDue: (fact: JsonValue) => RereadDue = rereadDueImpl;

/**
 * Whether a template of a profile or a view still carries the label that it needs competent review before filing. It
 * does until a lawyer (`kind: "lawyer"`) has reviewed the whole of the version it now has (`whole: true`) and found no
 * concerns. A lawyer who then raises a concern or asks for changes on that version, of the whole or a part, brings the
 * label back, until a later review of the whole finds none; one of the same day leaves it on. A member's review, another
 * professional's, a lawyer's of a part or of an earlier version, and an approval leave the label on. What is no template
 * carries it too. Never throws.
 *
 * A view holds its templates in `action_kinds`. Each kind there has its name, `kind`; its `label`, which joins those of
 * the profiles that differ by "; "; its `labels`, each different one apart, more than one where they differ; and, where a profile gives it any, `templates`, one for each `purpose`: `initial`, or
 * another word in small letters such as `account` or `chance_to_fix`. A profile may give a kind one template alone, as
 * `template`, with no `purpose`: the view has it there still, and in `templates` as the `initial` one. One that the
 * profiles disagree on is left out of both, so `templates` may be empty or missing.
 *
 * A template has an `id`, which no other of its profile has; its `version`, a whole number from 1; its `use`, `file`
 * for a text that is sent or filed and `brief` for a briefing of counsel, which isn't; a `name`, which may be missing
 * from one given alone; its `text`, with the blanks of `templateBlanks`; `notes` on it, which may be empty; and
 * `contributors`, the names of whoever else had a hand in it, which may be none. In a view its `bases` name each
 * profile that gave it, `{profile, basis}`, and `profile` the first of them.
 *
 * It names who wrote it in `authored_by`, which is "Civicsmith" where no person did; in `sources` each source it rests
 * on, `{citation, basis}`, the basis saying where and on what day it was read; in `reviews` each review, `{reviewer,
 * kind, version, scope, whole, outcome, at}` with an `organisation` and a `credential` where stated, `kind` being
 * `member`, `professional` or `lawyer`, `scope` saying what was looked at, `whole` whether that is all of it, and
 * `outcome` being `no_concerns`, `concerns` or `changes_requested`; and in `approved_by` and `approved_at` who approved
 * it and when, both left out where nobody has. Who reviews or approves is a person other than its author, so never
 * "Civicsmith".
 */
// canon:mnvwe4 — Each profile carries a starter set of templates, labeled as needing competent review before filing until a lawyer has reviewed them
export const needsLawyerReview: (template: JsonValue) => boolean = needsLawyerReviewImpl;

/** The blanks a template's words may hold, each written `{{name}}`; a template with any other is refused. */
// canon:s8rx2c — Filing template
export const templateBlanks = lists.templateBlanks;
/** A blank a template's words may hold. */
export type TemplateBlank = (typeof templateBlanks)[number];

/** The basis a shipped fact carries until its source is actually read again. */
// canon:wenq8a — A shipped fact shows that its source has not yet been re-read until someone actually reads it again
export const notYetReread: "NOT_YET_REREAD" = notYetRereadImpl;

/** Whether a value is one well-formed BCP 47 language tag. Never throws. */
export const isLocale: (value: unknown) => value is string = isLocaleImpl;

/** The id spaces a profile's forms are written for. */
export const idSpaces = lists.idSpaces;
/** An id space a profile's forms are written for. */
export type IdSpace = (typeof idSpaces)[number];

/** The kinds of source a standard comes from: each a kind of norm. `court` is a court's decisions and orders, and
 *  `agency` a regulator's, commission's or agency's decisions and orders in its proceedings, never its rules of
 *  general application, which are `regulation` or `standard`. */
// canon:ztny68 — A regulator's or agency's decision in a proceeding is a judgment, with the agency as its forum
// canon:dq009p — An agency's rules of general application are law or standards, not judgments
export const standardSourceKinds = lists.standardSourceKinds;
/** A kind of source a standard comes from. */
export type StandardSourceKind = (typeof standardSourceKinds)[number];

/** The kinds a `standard_sources` entry may have: every kind of source a standard comes from, and `contract`, a
 *  source of contracts whose citation pattern composes a contract's instrument key. A contract is never a norm, so
 *  `contract` is not a `StandardSourceKind`; like a policy, its source has a level or a sector. A `contract` entry
 *  alone may carry `publication: { published, basis }`, whether its body publishes its contract or purchase order
 *  numbers (`published: false` where it does not); on any other kind it is `value_invalid`. Where the profiles
 *  combined disagree on it, the combined view leaves it out and names the conflict. */
// canon:1feb1y — A contract's terms are its text held as an instrument: each held text a version, each clause a portion
// canon:0cqtb8 — An instrument's key is composed only from profile data and the instrument's own number or section path
// canon:w836t9 — Where a city publishes no contract or PO numbers, that space reads "unpublished at source"
export const citationSourceKinds = lists.citationSourceKinds;
/** A kind a `standard_sources` entry may have. */
export type CitationSourceKind = (typeof citationSourceKinds)[number];

/** The sectors an issuer may be in. */
export const issuerSectors = lists.issuerSectors;
/** A sector an issuer may be in. */
export type IssuerSector = (typeof issuerSectors)[number];

/** The kinds of forum a proceeding is held in. */
export const forumKinds = lists.forumKinds;
/** A kind of forum a proceeding is held in. */
export type ForumKind = (typeof forumKinds)[number];

/** The levels a law is made at. */
export const lawLevels = lists.lawLevels;
/** A level a law is made at. */
export type LawLevel = (typeof lawLevels)[number];

/** The levels a body is at. */
export const bodyLevels = lists.bodyLevels;
/** A level a body is at. */
export type BodyLevel = (typeof bodyLevels)[number];

/**
 * The level of the body of that name, whatever its capitals: the one that the view's offices (`counterparties`, by their
 * `body`) and the issuers of its sources (`standard_sources`) all give it. Null where none names it, or they differ: the
 * level of a body that it is part of isn't taken for its own. Never throws.
 */
// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
// canon:8ghvb1 — Undetermined is a first-class answer
export const bodyLevel: (view: View, name: string) => BodyLevel | null = bodyLevelImpl;

/** The kinds of phrasing a profile adds to Civicsmith's own lists. */
export const phrasingKinds = lists.phrasingKinds;
/** A kind of phrasing a profile adds to Civicsmith's own lists. */
export type PhrasingKind = (typeof phrasingKinds)[number];

/** How a period's days are counted. */
export const dayCounts = lists.dayCounts;
/** How a period's days are counted. */
export type DayCount = (typeof dayCounts)[number];

/** Which way a period runs from its start. */
export const periodDirections = lists.periodDirections;
/** Which way a period runs from its start. */
export type PeriodDirection = (typeof periodDirections)[number];

/** The events a period may start from. */
export const periodStarts = lists.periodStarts;
/** An event a period may start from. */
export type PeriodStart = (typeof periodStarts)[number];

/** The units a period is measured in. */
export const periodUnits = lists.periodUnits;
/** A unit a period is measured in. */
export type PeriodUnit = (typeof periodUnits)[number];

/** Whose duty a deadline is. */
export const dutyHolders = lists.dutyHolders;
/** Whose duty a deadline is. */
export type DutyHolder = (typeof dutyHolders)[number];

/** The moments a legal fact is shown at. */
export const legalFactTriggers = lists.legalFactTriggers;
/** A moment a legal fact is shown at. */
export type LegalFactTrigger = (typeof legalFactTriggers)[number];

/** How a kind of action of a combined view stands to its procedure guide, which the view says of each in the `guide` of
 *  its `action_kinds` entry: the view holds one (`held`); its profiles disagree on it, or on whether the kind follows a
 *  procedure at all, so it is withheld and the conflict reported (`withheld`); the kind follows a procedure and no profile holds a guide for it yet (`missing`); or
 *  it follows none and needs no guide (`none`), which a profile says of a kind by `procedure: "none"`. A kind of which
 *  nothing is said follows one, so a guide nobody wrote is never taken for one nobody needs. */
// canon:vh1bas — Each profile carries a sourced procedure guide for each kind of action, listing replies and routes unranked
export const guideStates = lists.guideStates;
/** How a kind of action stands to its procedure guide. */
export type GuideState = (typeof guideStates)[number];

/** The keys of a profile's `vocabulary` that hold the words its jurisdiction's own clerks, staff and systems write to
 *  mark a document or its parts, each with the uses an entry `{use, pattern, basis}` names (a `register_words` entry
 *  may also name the `system` printing it). A reader asked for a use the view lacks answers its own stated code, never
 *  a word of its own. Of `register_words`, `entry_filing`, `entry_order` and `entry_hearing` say what an entry of a
 *  register is, tested on the kind the register writes for it, or on its text where it writes none; an entry none of
 *  them fits is of no kind the profiles tell. */
// canon:kgbb6h — Stack recognizers name no place; a content type takes a jurisdiction's vocabulary from its profile, never from code
export const documentWordUses = lists.documentWordUses;
/** A document-word key. */
export type DocumentWordKey = keyof typeof documentWordUses;

/** The kinds of word in a language's shared list: the words of the language itself (month and weekday names, number
 *  words, function words, unit, scale and street words, currency signs and names), never a place's. Five are phrases, by which a
 *  sentence about sources is read: it states a verdict on a source or speaker (`verdict_phrases`), sets how much
 *  support is enough (`threshold_phrases`), says what does not follow (`inference_block_phrases`), asks that something
 *  be checked (`scrutiny_phrases`) or claims a habit (`pattern_phrases`). A phrase found says the plain form is there
 *  and nothing of what was meant; none found says nothing. One sentence may hold several kinds, and which counts first
 *  is the reader's to say.
 *
 *  Amounts, dates, periods and requirements are read by thirteen more, which were measured on no documents and carry the
 *  basis `UNMEASURED`: the number words that `numbers` lacks, which its
 *  other readers were not measured with (`other_numbers`); a power of ten after a number (`magnitudes`); a currency's
 *  name and its hundredth part's (`currency_words`, `currency_hundredths`); what makes an amount approximate
 *  (`amount_qualifiers`); what joins the two ends of a range (`range_words`); what follows a day's number ("3rd",
 *  `ordinal_suffixes`) and joins it to its month (`date_joiners`); what says that somebody shall or must do
 *  something (`requirement_words`); what opens a range that "and" joins ("between", `range_openers`); and, beside the
 *  kinds other readers were measured with, the article that stands for one before a magnitude ("a million",
 *  `other_articles`), abbreviations a sentence does not end at (`other_abbreviations`), and limits before a length of
 *  time (`other_time_limits`).
 *
 *  Five are read in the headings of a register's columns, and carry `UNMEASURED` too: what names an address or a
 *  street (`address_heading_words`), what names a telephone number (`phone_heading_words`), what stands beside an
 *  address and says which part or fact of one the column holds (`address_part_heading_words`), what makes an
 *  address one of another kind, as "email" does (`other_address_heading_words`), and what says that the column counts
 *  or measures them and holds none (`counting_heading_words`). A pattern of these five is matched against whole words
 *  of a heading in small letters, one word or several that stand together, as the heading has them or with one blank
 *  between them; it takes the fewest words it fits. A letter and its mark are one character, however the heading or the
 *  pattern writes them. To a word of counting `#` and `%` are words too. One more, read by `telephoneHeadings`, is what
 *  the headings of a list of people are made of (`list_heading_words`).
 *
 *  Six more, `UNMEASURED` too, tell `contactFinder` what digits beside them are: what names a parcel of land's
 *  number right before it, "APN" or "parcel no." (`parcel_words`); what says that a telephone number stands right after
 *  it or, in parentheses, right before, "tel", "mobile", "call", or "reach her at", its other words among it
 *  (`phone_words`); what says so right after digits with no parentheses, "612 345 678 mobile" (`phone_after_words`);
 *  what says so by a colon after it or by its brackets, "home: 612 345 678", "612 345 678 (h)" (`phone_side_words`);
 *  the abbreviations and labels that say so in any of these places, "mob" (`phone_short_words`); and what names a number
 *  of another kind right before it, as a case's, an account's or a permit's (`reference_words`), "case no." or "permit
 *  number".
 *
 *  One more, `UNMEASURED` too, says of somebody that they violated, broke or failed to follow a rule (`accusing_words`):
 *  exact words and phrases, each in all its forms. A reader matches it without regard to letter case, with no letter
 *  or digit right before or after it, and only outside quotation marks, which is for the reader to see
 *  (`accusingWords` of `found/rule-questions`, which is the one that others ask). A match says that the words are there,
 *  whoever they are said of, a denial or a question among them, but not what stands behind "whether"; that nothing
 *  matches says of no text that it accuses nobody.
 *
 *  And one more, `UNMEASURED` too, says of somebody that they followed a rule (`followed_words`): matched as those are,
 *  by the same reader, which gives both alike. Each such word stands beside the name of a rule, a duty or the law, since
 *  "followed the usual procedure" and "the vote followed a hearing" say nothing of one; but for those that mean a rule
 *  by themselves ("lawful", "the city complied"). Said of a bidder, a tenant or another who is no office, right before
 *  the verb, they aren't matched. A language may lack this kind
 *  and have the other.
 *
 *  And one more, `UNMEASURED` too, calls a person or an office corrupt, a crook, a liar, a fraud or guilty, or says that
 *  they lied, committed fraud, bribed or were bribed, or covered something up (`blaming_words`): read by the same reader.
 *  It is found only right behind such a subject, by what they are, by "he", "she", "they" or "you", or by a name, for a
 *  file is corrupt too, and a unit is called "Fraud". A plain denial or question, what stands close behind "whether", "if"
 *  or "no evidence that", and what a court did are not matched. Here a pattern's own `flags` count: one of names has none, since capitals alone tell a name, and
 *  the others have `i`. That nothing matches says of no text that it accuses nobody. A language may lack this kind and
 *  have the others.
 *
 *  Two more, `UNMEASURED` too, are read by `personHeading` in the headings of a list of people: what says that a column
 *  tells the race, the sex, the age or the like of each (`person_fact_heading_words`), and what says that it tells who
 *  they are (`person_heading_words`), but for a telephone and an address, whose own kinds are read there too. They are
 *  matched as the five are, but the longest run of words that one of them fits is taken; and letters with strokes
 *  between them are one word, "r/s". */
// canon:r36beb — "Find in this", and browse
// canon:v3j2jh — A statement that assigns a truth value wholesale to a source is refused
// canon:9ntqgt — A statement that sets a threshold is refused; that is the project's bar
// canon:c02xkd — A member's own words never say whether an office or an official followed a rule
// canon:2acn4m — A member's own words never call a person or an office corrupt, a liar or the like, in a conclusion or in what leaves the team
export const languageWordKinds = lists.languageWordKinds;
/** A kind of word in a language's shared list. */
export type LanguageWordKind = (typeof languageWordKinds)[number];

/** One word of a language: its pattern, its value where its kind carries one, and its basis.
 *
 *  A reader composes the pattern into its own, with the flag `u` or without, and its flags apply where it is tested alone. The pattern of a phrase
 *  (the kinds ending in `_phrases`) is never composed: it carries its own word boundaries and flags, and is tested as it
 *  is against one whole sentence. `validate` refuses any other as `pattern_invalid` unless it compiles both with `u` and
 *  without and reads alike in both: it has no `\p{…}` or `\u{…}` and no character past U+FFFF in a class, repeated or
 *  as `\ud801\udc00`, names no group, refers back to none (`\1`), and takes a character wherever it fits, as `\b` or
 *  `(?=…)` alone does not. `é`, `[À-ÿ]` and `\u00e9` are sound.
 *
 *  Of an address in a heading the value says what the word is: `address`; `street`; `beside_street`, what may follow
 *  "street" in the heading of a street itself; `joining`, what joins the street to the parts after it; or `whole`, a
 *  heading that is these words alone, one blank between them. Of a telephone number it is `word` or `whole`. Of a part
 *  beside an address it is `town`, `region`, `postal_code` or `fact`, which is any other thing told of one. Of a word
 *  of counting it is the side of the address or number it stands on: `before`, as in "number of addresses", or `after`,
 *  as in "address count". Of a word that heads a list it is what stands under it: `name`, a name or a title; `who`, the
 *  person by what they are; `which`, which of several a thing is ("primary"); `own`, what says of
 *  a telephone that it is a person's ("home"); or `fact`, any other thing told of one; or `kind` and `value`, the headings
 *  of two columns that name nothing of their own ("Kind", "Value"); `contact`, that word itself; or else `number`, what follows the name of a number; `joining`, "and"; or `within`, "of", after which a word heads nothing by itself.
 *  Of a word over a fact of a person it is `word`, which says so wherever it stands; `whole`, which does as the whole
 *  of a heading; or `other`, words that mean another thing though one of them is listed ("sex offender"). Of a word
 *  over who a person is it is `name`, wherever it stands but beside an official; `own`, wherever it stands; `whole`, with
 *  nothing beside it but such words, a person and what is `beside` ("no.", "of"); `person`, what a listed person is
 *  called; `official`, who acts for an office; or `other`, as before ("school name").
 *
 *  The value is a month's or weekday's number (Monday 1), a number word's value, the unit a time word is (`minutes`,
 *  `hours`, `days`, `business_days`, `weeks`, `months`, `years`), the conjunction a word is (`and`, `or`), the part of a
 *  date a blank stands for (`any`, `day`, `month`, `year`), the power of ten a magnitude is (2 for a hundred), or the
 *  sign of the currency a name or a hundredth's name belongs to (`$`, `€`, `£`, `¥`). The basis is the shared list's for a word of the list,
 *  and the profile's for a word a profile adds. */
// canon:twx33c — Rules, calendars, vocabularies, encodings and identifier forms are profile data with citations
// canon:wenq8a — A shipped fact shows that its source has not yet been re-read until someone actually reads it again
export interface LanguageWord {
  readonly pattern: { readonly re: string; readonly flags?: string };
  readonly value?: number | string;
  readonly basis: string;
}

/** The words of a view's language by kind: the shared list held for it, then what each of the view's profiles adds
 *  that is not already there, in the view's order. */
export interface LanguageWords {
  readonly language: string;
  readonly words: { readonly [K in LanguageWordKind]: readonly LanguageWord[] };
}

/** Why a view has no language words. */
export type LanguageWordsCode =
  /** The view names no language, or its profiles disagree on it and it is withheld. */
  | "no_language"
  /** The view names a language this package holds no shared list for: what its profiles add is never the whole of
   *  a language, so nothing is read by it. */
  | "language_not_held";

/** A view's language words, or why there are none. */
export type LanguageWordsResult =
  { readonly ok: true; readonly words: LanguageWords } | { readonly ok: false; readonly code: LanguageWordsCode };

/**
 * The words of the view's language: one shared list per language, held once here beside the profiles, with what the
 * view's profiles add to it (`language_words`, each entry with its basis; a word the list or the profile already holds
 * is refused as `duplicate_word`). A profile names its language in `language` (`{value, basis}`, a primary language
 * subtag). Never throws.
 */
// canon:kgbb6h — Stack recognizers name no place; a content type takes a jurisdiction's vocabulary from its profile, never from code
// canon:twx33c — Rules, calendars, vocabularies, encodings and identifier forms are profile data with citations
export const languageWords: (view: View) => LanguageWordsResult = languageWordsImpl;

/** The programming interfaces of legislative systems that bodies' records are read through, a closed list, each one a
 *  reader exists for. `legistar_web_api` is the Web API whose addresses `found/readers-civic` reads. */
export const legislativeInterfaces = lists.legislativeInterfaces;
/** A legislative system's programming interface. */
export type LegislativeInterface = (typeof legislativeInterfaces)[number];

/** One identifier scheme a legislative system issues: its key, the kinds of entity it names (`body`, `person`,
 *  `office`), its id space, and its form there, `null` where the profile names none. */
export interface IssuedScheme {
  readonly scheme: string;
  readonly entityKinds: readonly string[];
  readonly space: IdSpace;
  readonly form: string | null;
}

/** How the bodies of one legislative system are addressed: the system's origin in the profile; the interface that serves
 *  its records; the name by which that interface knows this publisher among its clients; and the identifier schemes the
 *  system issues. A body is asked for by its identifier in a scheme whose `entityKinds` hold `body`; where there is none,
 *  no body of it can be. */
export interface LegislativeSystem {
  readonly origin: string;
  readonly interface: LegislativeInterface;
  readonly client: string;
  readonly schemes: readonly IssuedScheme[];
}

/**
 * The legislative systems of a view whose bodies' records can be asked for, in the view's order, one for each origin. A
 * profile says it on an entry of `systems`, as `legislative: {interface, client, basis}`: a client is one part of an
 * address (letters, digits, `.`, `_`, `-`), and two entries of one origin say the same. An origin whose profiles
 * disagree is left out, and `combine` reports it. An origin that says nothing is left out too: the client is never
 * worked out from a host. Never throws.
 */
// canon:gadwf3 — The machine writes lines by itself only where an identifier backs the row
// canon:k6ra6a — Identifier schemes are profile data, and a scheme identifier resolves a reference at grade A
// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
export const legislativeSystems: (view: View) => readonly LegislativeSystem[] = legislativeSystemsImpl;

// ---- where an address is ----

/** An address as a source gives it: written whole, or its parts apart, each `null` where the source gives none; its
 *  region is its state or country. */
export type AddressGiven =
  | { readonly whole: string }
  | {
      readonly street: string | null;
      readonly town: string | null;
      readonly region: string | null;
      readonly postalCode: string | null;
    };

/** Why the area an address stands in cannot be told. */
export type AreaUntold =
  /** The address names no town, or none that can be told from its street. */
  | "town_unknown"
  /** The address names no house number and street. */
  | "no_street"
  /** The view holds no such areas, or no address points, of the town; or the address is in another state or country,
   *  where a town of the same name is another; or its postal code is none that the addresses of the town's table have. */
  | "not_held"
  /** The town's address points hold no such address: the number as written, with its letter or fraction, and both
   *  numbers of a range. */
  | "address_not_found"
  /** The address stands in none of the areas. */
  | "outside_areas"
  /** The address stands so near a line of the map that the map can't tell on which side it is. Only of a town whose
   *  addresses stand in a table. */
  | "near_line"
  /** Its points stand in more than one area; or, of an address in a table, a point of it stands far from the numbers
   *  next to its own on the street and in another area than theirs, so the source may have misplaced it. */
  | "areas_disagree";

/** Whose map an area is told by: its title and its publisher, as the profile gives them. A neighborhood has no official
 *  line, and another map may draw it otherwise, so whoever shows one says whose map it is. */
export type AreaMap = { readonly title: string; readonly publisher: string };

/** The area an address stands in, with whose map says so, and the basis of the areas and of the address points it was
 *  told by; or that it is undetermined, and why. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type AreaRead =
  | { readonly name: string; readonly map: AreaMap; readonly basis: readonly string[] }
  | { readonly undetermined: AreaUntold };

/** What may be kept of a person's home address: the town, by the view's own name for one it holds, else as written; the postal code, as
 *  much of it as the form of the place says names no house, `null` for either the address does not give; and the
 *  neighborhood and the council district it stands in. It never holds the house number, the unit or the street. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
export type Locality = {
  readonly town: string | null;
  readonly postalCode: string | null;
  readonly neighborhood: AreaRead;
  readonly district: AreaRead;
};

/**
 * Takes a view, and returns what tells of an address where it is. It is made once and asked of many addresses. It
 * works from the view alone and asks nothing outside. A town the view does not hold is told where the source gives it as
 * the town, or where a state, a country or a postal code follows it; words that name a unit, a part of a building or a
 * street are never one, nor are any with a digit or a mark such as "@" in them. An address written whole where its
 * street or its town goes is read as one. A text of more than 1,000 characters is read as no address.
 *
 * A profile says in `address_form` how addresses are written: `postal_code`, a pattern whose one group is the part that
 * is kept; `region`, the place's own state and country, and its county, as they may follow a town; `other_region`, any
 * other, each pattern matched at the end of what is left, `^` standing for the comma before it; `same_words`, lists of words that are one,
 * in small letters and without points (`["street", "st"]`); and its basis. With none, no postal code is read; and
 * with none, or no words of the view's language, nor is any town the view does not hold. A state or country given apart
 * that is not the place's own by `region` is another.
 *
 * It says in `localities`, for each town, once: `town`, its name; `also`, other names addresses give it; `neighborhoods`
 * and `districts`, each `{areas: [{name, rings}], basis}`, a ring being its corners as `longitude latitude`, commas
 * between, and a ring within a ring a hole; and `points`, `{streets: [{name, at}], basis}`, `at` being the street's
 * addresses as `number longitude latitude`, semicolons between; and its basis. Longitude and latitude are in decimal
 * degrees. Each of the three says whose it is: `title`, `publisher` and `license`, `null` where none is stated.
 *
 * A town's points may be too many for a profile, which is copied with every view. Such a town names a `table`, one this
 * package holds of the town's addresses with their areas already told, and its three facts say whose they are and hold
 * no `areas` and no `streets`. A table is one town's, made from sources of its own: a profile that names it for a town
 * of another name, or gives a fact another title or publisher than the table's, is refused. An address is found in a
 * table as among points, and one a few meters from a line of the map is told as neither side's. A name, letter case, points and `same_words` aside, is one town's: a profile that gives it to two is refused,
 * and profiles that differ on a town, or on whose a name is, leave it out of the view, and `combine` reports it. Never
 * throws.
 */
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
// canon:n9s455 — Person facts are dated names, birth, death, locality down to the neighborhood, and a contact other than a phone number
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
export const localityReader: (view: View) => (address: AddressGiven) => Locality = localityReaderImpl;

/** A stretch of a text that reads as a telephone number or a street address, from one offset up to another. */
export type ContactPlace = {
  readonly is: "phone" | "street_address";
  readonly from: number;
  readonly to: number;
};

/** What finds telephone numbers and street addresses in a text: whether it can tell a street, which takes the words of
 *  the view's language, so that whoever shows what was left out says that streets were not looked for; and the
 *  stretches it finds, in order and apart. */
export type ContactFinder = {
  readonly readsStreets: boolean;
  readonly in: (text: string) => readonly ContactPlace[];
};

/**
 * Takes a view, and returns what finds telephone numbers and street addresses in a text, so that whoever takes words
 * from a source leaves them behind. It goes by shape and says nothing of whose they are. A street is a house number,
 * one to four words and a word such as "Avenue": "100 Broadway" is not found, nor is a post office box. Of a
 * file's name or an address of the web (`of`), which is told whole or not at all, it finds that too where a town that
 * the view holds has the street, by the list of its addresses, and there that number, or numbers to both sides of it.
 * A number that is written as a telephone number is taken for one, and a few words that only look like a street are
 * taken for one.
 * A number after a digit and ":", "/", "." or "," may be a house's, as in "Unit 4:12 Quay Street", so "at 10:30 Oak
 * Street" loses "30 Oak Street", and a ratio, a decimal or a section of a law its last digits before a street's name.
 * None is one that begins with 0 there ("10:05"), a time's minutes before "am" or "pm", the year of a date such as
 * 12/26/2026, or any of an amount right after "$" or of a second that a dash joins to it ("$12.50-15.75").
 *
 * A number is found in four ways, and in doubt it is one: by the "+" and code of its country; as a North American one,
 * of seven digits or ten; by a word or a slighter sign; and by the way other countries group theirs.
 *
 * By a word: where one of the language's words for a telephone (`phone_words`) stands right before digits, with only
 * blanks, a note in parentheses and signs such as ":" between, or in parentheses right after them, as in "91 123 45 67
 * (his mobile)", any 5 to 15 digits are a number, whatever their shape, run together or parted by blanks, dashes,
 * points, slashes or parentheses, whichever of them Unicode has (`numberSigns`); and so is each of 7 digits or more that follows in one list on that line, or after
 * "/", a blank or a line's end. Where such unlike numbers have only blanks between, where one ends is a guess. Where a
 * parcel's word is the nearer before them, they are the parcel's. None is a whole date or a range of dates, a time, or
 * an amount with commas; a comma after groups enough for a number ends it, "612 345 678,214". "Ph" is none before what the pH of water or a phase is written with: a figure such as "6.55";
 * or, with no colon, one digit and then only a year, two years or an amount with cents, "Ph. 2 2025-26", "Ph. 2
 * 125000.00". "Ph: 4-1234567" is a number. A number ends at a sentence's point, at a line's end after nine digits run
 * together, and before a date, a time, a street or a North American number.
 *
 * By a slighter sign, 7 digits or more beside it are a number: a letter of a contact line, T, M, C, H, W, P or F, as a
 * capital with a point or a blank after it, "M 612 345 678"; that letter, large or small, or a word of
 * `phone_side_words`, with a colon before the digits or in brackets on either side of them, "home: 612 345 678", "(m)
 * 612 345 678", "612 345 678 (work)", and so any other word for a telephone in brackets; and a word of
 * `phone_after_words` right after them on their line, with a blank or one sign between, "612 345 678 mobile", unless
 * digits follow that word, which it then speaks for; "telephone" and "cellular" are such only where no other word
 * follows, as in code titles. A capital with no colon is none right after "-", an initial ("P.C."), a figure of one
 * to four digits, or what a letter names one of ("Lot C", "Section C"). Whatever the sign, but for a letter with a
 * colon, which takes digits of any shape, these are none by theirs: a postal code with four digits more, "94612-2034",
 * before a word in brackets too, but not "11 91234-5678", a number of Brazil's; years and spans of them; two clock
 * hours that a dash joins, their minutes by fives, "0900-1700"; a range of two fives less than 2,000 apart, or of two fours that begin with 1
 * or 2 and are less than 100 apart, the lower first; a court's docket, "22-01234"; a figure with one decimal point; and
 * a section of a code, "17.128.110". But for these, what is no telephone's can't be told from one and is marked: a
 * name's initial and a sum or an employee's number after it, "Lee, Pat M. 1234567"; a row such as "F 100 200 300"; "W 1
 * 234 567"; "1 234 567 fax". And "no." or "number" is a sign before 7 digits or more where a line, a comma, a colon, a
 * parenthesis or a word such as "her" or "new" stands before it, "Pat Lee, no. 612 345 678", but where a docket's
 * number or a year begins them; so an identifier that nothing right before it names is marked, "Smith v. Jones, No.
 * 21-1234567".
 *
 * By an abbreviation or a label that can mean a telephone (`phone_short_words`), whatever else it means, 7 digits or
 * more beside it are a number, as by any slighter sign and but for the same shapes, however round they are: "mob. 612
 * 345 678", "mob. 5512000", "Tele. 5550 1200". So what a bid asks for its mobilization, a budget's line, votes and a
 * state's count are marked too, "Mob. 1250000", "Tele. 12500 13000", "D: 5512345", "WA: 7705310", until a member says
 * that they are no number. These are "mob", "cel", "tele", "teleph", "phn", "sms", "txt", "facsimile", "fx", "TTY",
 * "TDD", and "ph" after the digits; "hm", "wk", "ofc", "residence", "res", "hp" and "cells" with a colon or in
 * parentheses; "O", "D" and "WA" with a colon before the digits, or alone in parentheses; and with a colon "contact",
 * "contacts", "contact details" and, where a line or an item begins, "off".
 *
 * Those that need no colon stand before the digits, with a point, a blank, a colon, "is" or a sign between, or a line's
 * end; in parentheses or brackets on either side, with up to two words before them there and one after, "612 345 678
 * (mob, evenings)", "(Pat mob)"; or right after the digits: "mob" and "cel" whatever follows but a word such as
 * "violence" or "members", and the others where no other word follows, "612 345 678 mob. Call after 5." "Res" is none
 * beside a year and more after a dash, a resolution's number, "Res: 2023-0789", nor "D" before a date as a PDF file
 * writes it, "D:20190304". "Cel. 91234-5678" is a number, not a postal code.
 *
 * By its shape alone: 9 to 12 digits that begin with 0, run together, or in groups of two or more, as "06 12 34 56 78",
 * "020 7946 0958", "(0)20 7946 0958", "030 1234 567", "0171/1234567", "(0)6 12 34 56 78", "06·12·34·56·78", "0 30 / 12
 * 34 56 78", "(0 30) 12 34 56 78" and "0 532 123 45 67", with what a dash or a point joins to them; "00" or "011", a
 * country's code and the rest, 11 digits or more and 15 at most after the "00" or "011"; and with no 0 before them,
 * where no other digits stand beside them, "91 123 45 67", "612 34 56 78", "532 123 45 67" (an 8 or a 7 before it or
 * not), "138 1234 5678", "55 1234 5678" but where a four may be a year, and a code of two digits in parentheses with 7
 * to 10 digits run together or as in "(11) 91234-5678", "(11) 9 1234-5678", "(91) 98765 43210", "(91) 123 45 67" and
 * "(84) 912-345-678". What blanks part from one that begins with 0 is of it too, up to 14 digits in all, but for one
 * digit alone, and but after digits run together or five twos. Of those that begin with 0, these are none: what begins
 * with a date or a range of dates or months; two times or two days of a month, as "09.30 10.15"; a postal code with
 * four digits more, or with a number after it, which is found alone; what goes on past those digits by dashes or
 * points; 3-4-3 or 3-4-2 digits parted by one sign throughout, "024-0481-012", a parcel's shape; "000"; what goes on in
 * hexadecimal digits; and what stands right after a sign of an amount, "#", "§", capitals and a dash, or a word for a
 * parcel's number or one of another kind (`reference_words`), with those written alike that follow it in a list.
 *
 * So these are not found with neither a word nor a country's code: with no 0 before them "612 345 678", "12 34 56 78",
 * "9123 4567", "98765 43210", "(84) 912 345 678" and "(33) 6 12 34 56 78", which figures, years or postal codes may be;
 * "55-1234-5678" and "11 91234-5678"; the second of "(11) 91234-5678 / 91234-5679"; any other run together that is no
 * North American number; any of eight digits or fewer that isn't grouped 3-4; a 0 that a blank parts from the rest, but
 * as above ("0 6 12 34 56 78", "0 171 1234567"); groups parted by a sign not named here, "06_12_34_56_78"; digits right
 * after a letter, "M0612345678"; and those named above as none. Nor are these signs of one: "home", "work", "office"
 * and "direct" with neither a colon nor brackets, "work 612 345 678", "612 345 678 home", nor the labels named above as
 * taking a colon or parentheses without them, "res 612 345 678"; "sms", "ph" and the others but "mob" and "cel" right
 * after the digits where another word follows, "612 345 678 sms alerts"; an abbreviation but "mob" with nothing between
 * it and the digits, "SMS12345678"; "MBL" and "Mbl", a parcel's map, block and lot, "CP", a capital project, and "bus",
 * a route, whatever stands with them; a small letter with a point, "c. 1234567"; any label that isn't named here;
 * "telephone" and "cellular" right after the digits where another word follows, "612 345 678 telephone services", for a
 * budget's line and a code's title begin so; a small letter before them, "m 612 345 678", and any letter after them,
 * with neither; a slighter sign beside digits of a shape named above, "M 6123.4567" and "T 2123-2245" among them; "no."
 * or "number" after any other word, "Pat Lee no. 612 345 678"; or one with more between than the language's words
 * allow.
 *
 * Ten digits with no 0 before them, no country code and no word that can't be a North American number are none,
 * where nothing more is joined to them: those run together or with the area code in parentheses whose area code
 * would begin with 1 or exchange with 0 or 1, those parted 3-3-4 whose exchange would, and those that blanks alone
 * part 3-4-3, the first of them 1. But where only the first three can't be an area code, as in "Suite 100-555-0100",
 * or a blank parts seven of them, written 3-4, from the other three, the two may be two things. Then they are found:
 * whole where a dash or a point joins them, else the seven, `555-0100` in "Suite 100 555-0100", `555 0100` in "555
 * 0100 123 copies". Digits that a dash or a point joins are judged together. Those of a parcel's shape, 3-4-3, 3-4-2
 * or 3-4-3-2 parted by one and the same sign, with no word for a telephone by them, are none in two cases alone. One
 * is that the first of them is 0 or 1, as in `024-0481-012`, with which no North American number begins. The other
 * is that the text says they are a parcel's: a word of the language for one (`parcel_words`) stands right before
 * them on their line, with nothing but blanks, ":" or "#" between, as in "APN 555-0481-012", or before the first of
 * a list of them on that line, parted by commas, semicolons, "&" or the language's words for "and" and "or"; what a
 * list has on its next line is not told so. In doubt they are a number: a parcel's that nothing names so is found
 * too, one that only a column's heading names among them, since the finder is given no heading, and any in a view
 * without such words. Where all that is so joined is whole numbers, as in "555-0100-555-0101", each of them is
 * found, also where a blank parts the last: "555-0100-510 555-0101". Any other digits that hold a telephone number,
 * one run together or parted, are found whole, with what is joined to it: a footnote's figure in "555-0100.12", the
 * end of a range in "555-0100-0107", the two or three digits of "555-0100-12"; but ten digits that are a decimal's
 * fraction, as in "0.5105550100", are none. An address that is part of an organization's name ("1221 Oak Street
 * LLC") is none, nor is the number of an office or a court ("Division 3 Appellate Court"). Never throws.
 */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
export const contactFinder: (view: View, of?: "name") => ContactFinder = contactFinderImpl;

/** Takes a view, and returns what finds, in a text of a document that is to leave the team, all that `contactFinder`
 *  finds and, as `detailFinder` does but for a number that a line's end and blanks part, what is written with signs that
 *  show nothing, by the bytes of an address of the web or in signs of full width; each told by where it stands in the
 *  text as it is written. What takes words in goes by `contactFinder`: whatever is found there is left out of the record
 *  or refused, and more isn't to be. Never throws. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
export const outgoingContactFinder: (view: View) => ContactFinder = outgoingContactFinderImpl;

/** A stretch of a text that may tell where somebody lives or how they are reached. */
export type DetailPlace = {
  readonly is: ContactPlace["is"] | "email";
  readonly from: number;
  readonly to: number;
};

/** Takes a view, and returns what finds, in a text that is to leave the team, all that `contactFinder` finds and each
 *  e-mail address, in order and apart; `of` is that one's. A file's ending is no part of an address, ".zip" in a name
 *  alone. All three are looked for in the text by its plain signs, and told by where they stand in it as it is written:
 *  without what shows nothing, and with each sign that an address of the web writes by its bytes ("jane%40mail.example",
 *  "412%20Elm%20Street") or a layout by one of its own, as it is on a keyboard; a dash is a hyphen's in the first part
 *  of a domain alone, since about an address it parts words. A line may end right before or after an address's sign,
 *  within the first part of its domain and beside the first point of that; right before it only where the
 *  name there is no word, as "jane.doe" or "jane7", since an account's name may stand beneath somebody's. One written out,
 *  "jane at mail.example", isn't found, nor is an account's name at a site, "@jane@social.example". An e-mail address is passed over where the view names it as an
 *  office's or an organization's: one it gives (`pointers`, `legal_organisations`), and any at the host of their pages, of `mixed_hosts` or of `systems`, or beneath
 *  it. Nothing else counts as known, whatever documents say, so that the answer is the same whoever asks. Whoever keeps
 *  words from a source goes by `contactFinder`, which finds none. Never throws. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
export const detailFinder: (view: View, of?: "name") => (text: string) => readonly DetailPlace[] = detailFinderImpl;

/** What stands in a text in place of a telephone number that was left out of it. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
export const PHONE_LEFT_OUT: "[telephone number left out]" = PHONE_LEFT_OUT_IMPL;

/** What stands in a text in place of a street address that was left out of it. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
export const ADDRESS_LEFT_OUT: "[street address left out]" = ADDRESS_LEFT_OUT_IMPL;

/** What takes telephone numbers and street addresses out of a text: `readsStreets`, as `ContactFinder` has it; and
 *  `cut`, which answers the text with each stretch that `contactFinder` finds in it replaced by `PHONE_LEFT_OUT` or
 *  `ADDRESS_LEFT_OUT`, and the words around it as they were. Nothing that `contactFinder` finds is left in an answer. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
export type ContactCutter = {
  readonly readsStreets: boolean;
  readonly cut: (text: string) => string;
};

/** Takes a view, and returns what takes contacts out of a text. It is made once and asked of many texts, and cuts the
 *  same text under the same view alike. Never throws. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
export const contactCutter: (view: View) => ContactCutter = contactCutterImpl;

/** Takes a view, the name of a file, or an address of the web, and what looks for telephone numbers and street addresses in a text,
 *  as `contactFinder(view, "name").in` does or a caller's own that passes over some; and returns what that look finds in the name
 *  as it is written or, where it finds nothing, in its words: "Letter_1221-Oak-St.pdf", "1221OakStreet.pdf",
 *  "412%20Elm%20Street" and, by the view's street words, "412elmst.pdf" are read as "1221 Oak St", "1221 Oak Street",
 *  "412 Elm Street" and "412 elm st". What looks is given those words then, and a place it answers is one in them. It
 *  is the one judge of whether a document's name may be told outside the team; whether the name itself was public, and
 *  may be told whatever it holds (`isCalledOpenly` of `slice/renditions`), is asked by the caller. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
export const contactsInName: <T>(view: View, name: string, look: (text: string) => readonly T[]) => readonly T[] =
  contactsInNameImpl;

/** Takes the heading of a table's column, and returns what is put right before a cell of that column so that
 *  `contactFinder` and `contactCutter` read the heading as the words beside it: "– Home: " for "Home", so that they find
 *  a number in "– Home: 612 345 678" which they don't find in "612 345 678". A heading alone over a column is a label,
 *  so it is written with a colon; and it begins no line, so "Number" or "No." alone, which may be over any numbers, says
 *  nothing of a telephone. Its figures are left out ("Phone 2"), since they would be read as the number's, and words run
 *  together are parted ("cell_phone", "homePhone"). Empty for a heading with no letter. What is found in the cell alone
 *  is found whatever its heading says, so a caller asks of both. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
export const headingLabel: (heading: string) => string = headingLabelImpl;

/** What tells of a line that isn't parted into cells, as on a page of a PDF, which of its words stand over a column of
 *  telephone numbers, and of a table's row which cell names another a telephone's. It is for whoever keeps what it reads, where nobody can say that a figure is no number: in doubt
 *  nothing is a heading. Pure; none throws.
 *
 *  `inLine` answers their labels, as `headingLabel` writes them, in the line's order. A line of headings is one made up of
 *  heading words alone (`list_heading_words`, the words of a telephone, an address, an e-mail address or an extension, a
 *  parcel's, "case no." and the like, the profiles' `roster_headers`), however they are parted, with "and", "of", "no." and
 *  "number" among them: "Name and Phone", "Name Phone Term of Office", "Phone Number". Any other word makes a name or a
 *  sentence of it, and it answers none: "Oakland Mobile Crisis Team", "Telephone or Zoom", and "Vessel Phone Berth" too.
 *  In such a line a word that says so with no colon, as "phone" and "mobile" do in `contactFinder`, counts at the line's
 *  end, before "number" or another such word, and anywhere beside a name, who is listed, an address, an e-mail address or
 *  an extension; not before what it is no telephone's before, "mobile home". One that a colon alone makes so, as "home",
 *  "office" or "contact", counts where the line is it alone, or beside a name, a title, one of those addresses or an
 *  extension, but not where a blank alone parts it from the heading of another column but an extension's, "Home Address",
 *  "Work Type" or "Work Order No.". None counts after "of". A name made of such words alone,
 *  "Department Telephone", can't be told from a heading and counts.
 *
 *  `isTotal` says whether the words before a figure count or sum up, as "Grand total" does and "Per Olsen" doesn't.
 *
 *  `isAnothers` says whether the words that stand between a figure and what is before it on its line name another thing's
 *  number: "Permit", "account" or "Case no.", as `contactFinder` has it, and "Parcel". What it takes for one only with
 *  "no.", "file" or "order", does so here too where nothing else stands there, "Purchase order", or in small letters; so
 *  "Jimmy Page" names nobody's file, and "Page" alone does.
 *
 *  `inRows` is for a table whose rows name the kind of a value in a cell of their own, "Home phone" before "5550142".
 *  It takes the headings of the columns, by the columns' places from the left, and answers `null` where no two of them are
 *  such a pair; else what takes a row's cells, by the same places, and the place of one, and answers the label to put
 *  before that cell, as `headingLabel` writes it, empty where no cell speaks for it. **The first cell speaks for the next
 *  only where that one's heading names nothing of its own:** "Value", "Details" and "Contact" do not, nor does "Number";
 *  "Request", "Amount", "Value ($)", a year and an empty heading do, or may. The first one's heading must be a kind's
 *  too, "Kind", "Type", "Contact type" or "Phone type", since under "Item" a budget's line stands and under "Source" the
 *  way that a request came in; "Contact" is one where no other stands before it. Nothing filled may stand between the two.
 *  The first cell is a telephone's with who or which before it and nothing more, "Phone", "Owner's cell", "Fax 2", and no
 *  total; "Home" and "Office" alone are where the first heading says "phone". The next holds digits alone, 7 or more, with
 *  an extension or none, in no shape of a sum, round thousands among them, a day, years, a docket's or a parcel's number.
 *  Where the first cell says that the telephone is a person's, "Home phone", "Contact phone" or "Owner's cell", or either
 *  heading says "phone" or "contact", that is enough. Else it is bare, "Telephone", "Cell phone", "Office phone" or "Public
 *  telephone", which a budget and a bill have too: then under "Number" it says nothing, and digits run together with
 *  nothing after them are taken for a sum, "1234567", but for ten or eleven. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
export type TelephoneHeadings = {
  readonly inLine: (line: string) => readonly string[];
  readonly isTotal: (words: string) => boolean;
  readonly isAnothers: (words: string) => boolean;
  readonly inRows: (
    headings: ReadonlyMap<number, string>,
  ) => ((cells: ReadonlyMap<number, string>, at: number) => string) | null;
};
/** Takes a view, and returns what tells the headings of telephone numbers in its language. It is made once and asked of
 *  many lines. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
export const telephoneHeadings: (view: View) => TelephoneHeadings = telephoneHeadingsImpl;

/** What the heading of a column says of the people listed under it: a `fact` of the kind of race, ethnicity, national
 *  origin, religion, sex, age, disability, or marital or veteran status; `who` they are, by a name, a full date of birth,
 *  a number by which another paper names them, an address, a telephone or whatever else; or `both`, where one column
 *  holds the two, as under "Name/Race" or "DOB (Age)". */
export type PersonHeading = "fact" | "who" | "both";
/** Takes a view, and returns what tells of the heading of a table's column which of these it is, or `null`; **or
 *  `null` in its place, where the view has no language or one without such words:** then no heading was read, which is
 *  not to be told as nothing found. It is made once and asked of many headings, by the words of the view's language (`person_fact_heading_words`,
 *  `person_heading_words`, and those of an address and a telephone): shortened ("Vic Eth"), run together ("SuspectAge",
 *  "LAST_NAME"), or several in one cell with a stroke, a comma, brackets, "and" or a line's end between them.
 *
 *  **It is a guess from a few words, to propose by and never to decide by.** `null` says nothing of what stands under a
 *  heading: "R" over B and W, "No.", "Location" and a heading in another language than the view's all answer it. And one answered may be over something else, as "Race" is in a table of an election's contests.
 *
 *  A year of birth is a fact, as an age is. The name or the number of whoever acts for an office, "Officer name" or "Badge
 *  no.", is `null`, unless a person is named in the same heading or another's name stands before them,
 *  "Name/Supervisor"; an employee, one of a staff, a witness and an attorney are persons. So a roster of officers by race
 *  has a fact and nobody who is told. A number is `who`, "Clock no.", but for what is known to number no person or their
 *  papers, "Page no.". A
 *  firm's, a school's or a program's name is `null`, and so are the place where something happened, a postal code, a word
 *  that counts ("Number of applicants", "% Black"), and what is told of a name or a number and isn't it ("ID type").
 *  Where a person's word says whose the fact beside it is, the heading is a fact: "Victim/Suspect Race". A person's
 *  word alone, "Applicant", is `who`. Neither throws. */
// canon:ew2jnz — A published case gives a person's race, ethnicity, sex, age or the like only where that is material to the case
export const personHeading: (view: View) => ((heading: string) => PersonHeading | null) | null = personHeadingImpl;

/** Takes a text, and returns it with every sign that may stand between the digits of one number written as the
 *  keyboard's: "-" for each dash, hyphen and minus that Unicode has, "." for each full stop, "\u00b7" for each dot at half
 *  height, "/" for each stroke, and a blank for what parts digits and shows nothing. A comma that parts a number of 7 to
 *  15 digits from the next cell is written ";", so that "612 345 678,214" ends where the number does and "214,612 345
 *  678" begins where it does, which no amount's thousands would tell. Every character keeps its place. Whoever reads the
 *  numbers of a text by its own patterns reads them in this, so that there is one list of such signs. Pure. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
export const numberSigns: (text: string) => string = numberSignsImpl;

/** Whether something was left out of a text: `PHONE_LEFT_OUT` or `ADDRESS_LEFT_OUT` stands in it. */
export const hasLeftOut: (text: string) => boolean = hasLeftOutImpl;

// ---- public registers ----

/** A limit that a law sets on what the rows of a public register are used for: its key, by which a profile states it;
 *  the law, cited; the words that tell it to a reader; and what a register under it is known by, whatever it is called:
 *  the hosts it is published at, in small letters, each standing for itself and for every host under it, as `fec.gov`
 *  does for `www.fec.gov`; or the headings that its columns have together. One of the two lists may be empty, which
 *  tells of no register. */
// canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
export type RegisterUseLimit = {
  readonly limit: string;
  readonly law: string;
  readonly words: string;
  readonly hosts: readonly string[];
  readonly headings: readonly string[];
};

/** One word, in small letters, that the names and addresses of public registers' files are written with, and what it
 *  says there: how settled the source says the file's figures are (`partial`, `preliminary`, `final`, `amended`);
 *  `quarter`, beside a number from 1 to 4 ("q"); `year`, beside a calendar year or asking for one ("year=2024"); or
 *  `plain`, nothing of a period, a date or a standing. Whoever writes a profile answers for its words, which nothing here
 *  can judge: one given as `plain` says that it turns neither a standing nor a year round, as "not", "since", "over"
 *  and "fiscal" do, since a reader tells what a text says only where it knows every word of it. */
// canon:kgbb6h — Stack recognizers name no place; a content type takes a jurisdiction's vocabulary from its profile, never from code
// canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
export type RegisterFileWord = {
  readonly word: string;
  readonly is: "partial" | "preliminary" | "final" | "amended" | "quarter" | "year" | "plain";
};

/**
 * What a view says of public registers: the limits on their use, and the words their files are named with, each in the
 * view's order. One limit is told of every view, before the others, whatever its profiles say and where they say
 * nothing or a malformed thing: the federal law's on the use of campaign finance reports, `federal_campaign_finance`,
 * once with the headings of the files that the Commission's site writes, then once with those of its bulk files. A bulk
 * file has its headings in a file apart: one read without them is told by its host alone. A profile that states it by
 * that key adds to it, as below, and never takes its place. Any other limit, and every word, is told only where a
 * profile states it.
 *
 * A profile says it in `public_registers`, as `limits`, each `{limit, law, words, hosts, headings, basis}`, and
 * `words`, each `{word, is, basis}`; each entry of the view carries its bases. The federal limit that the
 * package itself holds is in no view, and `federalLimitBasis` is its basis. A limit names a host or a heading, or is
 * refused; so is a limit or a word that one profile gives twice. A limit that several profiles state is told as each of
 * them states it: its `law` and its `words` hold every one that differs, one after another in the view's order, and its
 * `hosts` are those of all; where they name different sets of headings, it stands once for each set, alike in all else.
 * What a word says holds one value: profiles that differ on it leave it out of the view, and `combine` reports it.
 * Never throws.
 */
// canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
// canon:kgbb6h — Stack recognizers name no place; a content type takes a jurisdiction's vocabulary from its profile, never from code
// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
export const publicRegisters: (view: View) => {
  readonly limits: readonly RegisterUseLimit[];
  readonly words: readonly RegisterFileWord[];
} = publicRegistersImpl;

/** The basis of the federal limit that `publicRegisters` tells of every view: the dated readings of the law, and of the
 *  program and the files that give the Commission's files their headings, each a day and an address, with `; ` between. */
// canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
export const federalLimitBasis: string = federalCampaignFinance.basis;

// ---- the lists of what rules turn on ----
//
// The evidence decides whether a rule was followed, and Civicsmith states what the evidence shows, by a fixed list of
// questions for that rule. The lists are shipped here as data, for the place whose rules they are, as its deadlines are;
// what a list means, whether it is whole and what follows from the answers are `found/rule-questions`', which depends on
// this package, so nothing of its form is known here. A list is data of its own and no part of a profile: a profile names,
// in its section `rule_lists`, `{list, whose, basis}` for each of its own place, `whose` being the bodies whose records the
// list names, each as the profile names it: in its `covers`, or as the `body` of an office in `counterparties` or the
// `label` of what that is `within`. `validate` refuses a list not held, and a body the profile doesn't name
// (`value_invalid`). In a view they are the union of its profiles', and whose a list is, the profile of its own place
// alone says.
//
// Rule: whose acts a list is for. It names the records of its own place ("the Town Clerk's certificate"), its closed days
// and its exceptions; so for a body whose records they are not, though the same law in the same words binds it, an outcome
// would rest on the wrong records. Such a body has a list of its own, shipped with its place, or none.
//
// Rule: where the data stands. One file for each list, `src/lists/<place>/<list>.ts`, holding its newest version alone;
// `src/lists/held.ts` names the files; and `src/lists/past.ts` has one line for each earlier version ever shipped, its id,
// version and digest, with what the version after it says it corrects, and never less than it had. `contract.ts` holds none
// of it.
//
// | A version of a list is | When | Moved on by |
// |---|---|---|
// | current | it is the newest shipped | the release that ships the next: a correction, by the list's own `corrects` |
// | corrected | a later one was shipped | nothing; its digest stays, so a case that states by it is still known as ours |
// | not known | this copy or checker never shipped it | an update that does |
//
// No team changes, adds or switches off a list; it reports one. A rule amended isn't a list corrected: its new text has a
// list of another id, or none, and the old list stays current for acts of the old text's days.

/** A list as it is held: its id and version; the citation of its rule and its title; `holds`, the whole list as
 *  `readList` of `found/rule-questions` takes it, its basis among it and the part of the rule that it asks about; and `sha256`, the digest of its canonical JSON (keys
 *  in code-unit order at every depth, no whitespace), by which a case file's copy of it is known to be the one shipped. */
// canon:0bwqpp — What a norm turns on is asked in one published list of questions, the same for everybody
// canon:twx33c — Rules, calendars, vocabularies, encodings and identifier forms are profile data with citations
// canon:3j86ah — A team never changes a shipped layer: it corrects a calendar fact, reports a law or deadline, and adds its own rules beside
export type RuleListHeld = {
  readonly list: string;
  readonly version: number;
  readonly citation: string;
  readonly title: string;
  readonly holds: JsonValue;
  readonly sha256: string;
};

/** Takes two texts of a law, and returns whether they are the same words: compared letter for letter and by letter case,
 *  but for spacing, line breaks and the hyphens that break a word at one, and how a quotation mark, an apostrophe or a
 *  dash is drawn or letters are joined ("ﬁ" for "fi"), which a copy's making changes. A word, a digit or a stop more or
 *  less is another text. */
export const sameRuleText: (a: string, b: string) => boolean = sameRuleTextImpl;

/** What is found for a rule: its `list`; `other_wording`, that the view has a list for that citation and that it is tied
 *  to other words, so that the text held was amended, is an older one, or was misread; `other_body`, that it has a list
 *  for these very words, and none that names the records of the body whose act is at issue, or nothing given tells that
 *  it does; `other_citation`, that it has one for these very words and that body, and the citation given isn't that of
 *  one, tells not of which, or is none; or `none`. The first three hold those lists' ids, so that whoever holds the rule
 *  is told what stands in the way. Only `list` ever leads to an outcome, and only on the part that the list asks about
 *  (`ListPart` of `found/rule-questions`): of the rest nothing is stated. */
// canon:qqqxdc — A norm without a published list gets no outcome: its words stand beside the facts
export type RuleListFound =
  | { readonly found: "list"; readonly held: RuleListHeld }
  | { readonly found: "other_wording" | "other_body" | "other_citation"; readonly lists: readonly string[] }
  | { readonly found: "none" };
/** A body as a team holds it: its `name`, and in `seeded` the profile and the entry it was made from, as `SeededOffice` of
 *  `substrate/organisations` writes them (`counterparties/<role>/<body>`), `null` for one that a member named. */
export type BodyHeld = {
  readonly name: string;
  readonly seeded: { readonly profile: string; readonly entry: string } | null;
};
/** Takes a view; the words of a rule or of the portion of it at issue as a team holds them, whole; its citation, that of
 *  the portion where one is at issue, blank for none; and in `bodies` the office whose act is at issue with each body it
 *  is part of, at any remove. It returns the list of that rule for that office. It is found by the words alone, against
 *  the list's text and each other printing it gives (`sameRuleText`); the citation alone never finds one: it tells
 *  `other_wording` from `none`, where it names the code and the section as a list for that office does.
 *
 *  A list is only ever found for a body whose records it names (rule: whose acts a list is for): one of `bodies` has the
 *  name of one in its `whose`, whatever its capitals, or was seeded from an entry of the list's own place that is of or
 *  within one. One seeded from another place's entry is that place's, whatever its name; and where the profile says that
 *  the one in `whose` is within a body, its name ("Finance Department") tells only with that body's among `bodies`.
 *  What isn't given is not guessed: a department held without the city it is part of finds `other_body`, and its list
 *  once that is recorded. Whether the rule binds the office is not asked here.
 *
 *  And the citation must have the numbers of the list's own, each whole and in their order, however the code's name is
 *  written. It may stop at the section where the list's goes on to a part of it ("§ 54954.2" for "§ 54954.2(a)(1)"), and
 *  names no other part. Any other, or none, finds `other_citation`; and so it is where several lists have the same words
 *  and the citation names no single one. Words that hold more or less than the rule's text or a printing find none.
 *  Never throws. */
// canon:0bwqpp — What a norm turns on is asked in one published list of questions, the same for everybody
export const ruleListFor: (
  view: View,
  rule: { readonly words: string; readonly citation: string; readonly bodies: readonly BodyHeld[] },
) => RuleListFound = ruleListForImpl;

/** Takes a list's id, and returns its newest version, as the caller's own copy, or `null` for one not held. */
export const ruleList: (list: string) => RuleListHeld | null = ruleListImpl;

/** Every list a view has, by id: for a page that shows for which rules Civicsmith can state what the evidence shows. */
export const ruleListsOf: (view: View) => readonly Pick<RuleListHeld, "list" | "version" | "citation" | "title">[] =
  ruleListsOfImpl;

/** Takes the id, version and digest of a list as somebody else's file states it, and returns whether it is one that was
 *  shipped: `current`; `corrected`, with the newest version and, for each version after the one named, the oldest first,
 *  what it says it corrects; or `not_known`: never shipped, shipped after this copy or checker was made, or changed by
 *  somebody. A file whose list is not known states nothing that a reader should take for Civicsmith's. */
// canon:rk77wf — Before a norm's list is published, every sentence of the norm is accounted for, and a second person reads it
export const ruleListKnown: (named: { readonly list: string; readonly version: number; readonly sha256: string }) =>
  | { readonly is: "current" }
  | {
      readonly is: "corrected";
      readonly by: number;
      readonly corrections: readonly {
        readonly version: number;
        readonly why: string;
        readonly changed: readonly string[];
      }[];
    }
  | { readonly is: "not_known" } = ruleListKnownImpl;
