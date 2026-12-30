// The contract of `kernel/instance`: which team this instance is, which jurisdiction profiles it uses, the team's own
// time zone and fiscal year, the languages its members read, whether they are told what a court can reach, the bar it
// offers a project, who the team says it is, and what the instance reports about itself. Its tables live in the head. Installing the first administrator and arming the alarm are the owners' own
// install acts; this package installs only its own choices.

import type {
  DayCount,
  DutyHolder,
  ForumKind,
  PeriodDirection,
  PeriodStart,
  PeriodUnit,
  ProfileId,
} from "@civicsmith/found-jurisdictions";
import type { Branded, GradeLetter, Instant, Outcome, TeamSlug, TeamSlugMalformed } from "@civicsmith/kernel-grammar";
import type {
  ItemHold,
  ItemKind,
  ItemKindRaised,
  ItemKindUnbound,
  ItemProducerMalformed,
  ItemProducerName,
  ItemProducerTaken,
} from "@civicsmith/kernel-notice";
import type { DryRunMismatch, Op, OpNameTaken, OpNotOwned, PackageOps } from "@civicsmith/kernel-ops";
import type {
  Actor,
  Clock,
  HeadScope,
  OwnerReadings,
  PackageDeclaration,
  PackageName,
  PackageStore,
  Transaction,
} from "@civicsmith/kernel-store";
import {
  BAR_REASON_MAX as BAR_REASON_MAXImpl,
  PLACE_NAME_MAX as PLACE_NAME_MAXImpl,
  TEAM_LANGUAGES_MAX as TEAM_LANGUAGES_MAXImpl,
} from "./src/checks.ts";
import {
  INSTANCE_PACKAGE as INSTANCE_PACKAGEImpl,
  INSTANCE_READINGS as INSTANCE_READINGSImpl,
} from "./src/declaration.ts";
import {
  OWN_KIND_MAX as OWN_KIND_MAXImpl,
  TEAM_FOCUS_MAX as TEAM_FOCUS_MAXImpl,
  TEAM_FOCUSES_MAX as TEAM_FOCUSES_MAXImpl,
  TEAM_KINDS as TEAM_KINDSImpl,
  TEAM_PURPOSE_MAX as TEAM_PURPOSE_MAXImpl,
} from "./src/description.ts";
import {
  installInstance as installInstanceImpl,
  profilesReader as profilesReaderImpl,
  recordTeamAtClaim as recordTeamAtClaimImpl,
  startInstance as startInstanceImpl,
  teamDefaultBarReader as teamDefaultBarReaderImpl,
  teamDescriptionReader as teamDescriptionReaderImpl,
  teamFiscalYearReader as teamFiscalYearReaderImpl,
  teamReader as teamReaderImpl,
  teamZoneReader as teamZoneReaderImpl,
} from "./src/instance.ts";
import {
  chooseProfiles as chooseProfilesImpl,
  instanceReport as instanceReportImpl,
  producingTeam as producingTeamImpl,
  profiles as profilesImpl,
  recordTeam as recordTeamImpl,
  setTeamDefaultBar as setTeamDefaultBarImpl,
  setTeamDescription as setTeamDescriptionImpl,
  setTeamFiscalYear as setTeamFiscalYearImpl,
  setTeamZone as setTeamZoneImpl,
  teamDefaultBar as teamDefaultBarImpl,
  teamDescription as teamDescriptionImpl,
  teamFiscalYear as teamFiscalYearImpl,
  teamZone as teamZoneImpl,
} from "./src/ops.ts";
import { PLACE_ITEMS as PLACE_ITEMSImpl, registerPlaceItems as registerPlaceItemsImpl } from "./src/places.ts";
import {
  courtNotice as courtNoticeImpl,
  deadlineRules as deadlineRulesImpl,
  heldPlaces as heldPlacesImpl,
  nameWantedPlace as nameWantedPlaceImpl,
  placesToTurnTo as placesToTurnToImpl,
  proceedingKinds as proceedingKindsImpl,
  recordsHelp as recordsHelpImpl,
  responseStatuses as responseStatusesImpl,
  setCourtNotice as setCourtNoticeImpl,
  setTeamLanguages as setTeamLanguagesImpl,
  teamLanguages as teamLanguagesImpl,
  toldOfCourt as toldOfCourtImpl,
  wantedPlace as wantedPlaceImpl,
} from "./src/setup-ops.ts";

// ---- the parts the instance reports on ----

/** A part of an instance, as it reports on them: the main program, the store, the file store for captured bytes, the
 *  file store for what is published, a fleet member by name, the member interface, and the front page. */
// canon:c80kf8 — What an instance is made of
export type Part =
  | { readonly part: "main" }
  | { readonly part: "store" }
  | { readonly part: "captured_files" }
  | { readonly part: "published_files" }
  | { readonly part: "fleet_member"; readonly name: string }
  | { readonly part: "interface" }
  | { readonly part: "front_page" };

/** The binding answered as expected. */
export type BindingHealthy = "healthy";
/** The binding is missing or did not answer as expected. */
export type BindingUnhealthy = "unhealthy";
/** The binding could not be asked. */
export type BindingUnknown = "unknown";

/** One part's report: the build it serves (`null` when it cannot say) and whether its binding is healthy. */
// canon:cwnwzn — An instance reports which build each part serves and whether its bindings are healthy
export type PartReport = Part & {
  readonly build: string | null;
  readonly binding: BindingHealthy | BindingUnhealthy | BindingUnknown;
};

/** Asks the runtime, at the moment of the call, for every part's report. Given by the composition root, which alone
 *  reaches the runtime's bindings; it never answers a secret. */
export type PartsProbe = () => Promise<readonly PartReport[]>;

// ---- binding ----

/** What instance declares to the store and to ops: its name, the head scope, its tables and its dependencies. The
 *  composition root binds it once to each. */
export const INSTANCE_PACKAGE: PackageDeclaration<HeadScope> = INSTANCE_PACKAGEImpl;

/** What instance's rows name, for an export: no file, text or history, stated for each table whose rows travel. The
 *  composition root registers it with the package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const INSTANCE_READINGS: OwnerReadings = INSTANCE_READINGSImpl;

/** Instance's hold for the composition root: where its install act is called and its team reader taken. Held by the
 *  composition root alone. */
export type InstanceRoot = Branded<object, "InstanceRoot">;

/** Takes instance's store handle, its ops hold, the probe of its parts and the clock, provides every op below, and
 *  returns its hold, or refuses as `provideOp` does. Called once, at startup. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export const startInstance: (
  store: PackageStore,
  ops: PackageOps,
  parts: PartsProbe,
  clock: Clock,
) => Outcome<InstanceRoot, OpNotOwned | OpNameTaken | DryRunMismatch> = startInstanceImpl;

// ---- codes ----

/** A profile named is not one held. */
export type ProfileUnknown = "profile_unknown";
/** A profile is named twice. */
export type ProfileRepeated = "profile_repeated";
/** An argument is missing or not of its type. */
export type ArgumentsMalformed = "arguments_malformed";
/** The caller does not administer: the call's sight says so. */
export type NotAnAdministrator = "not_an_administrator";

// ---- install ----

/** The profiles the instance uses, in the order chosen; none is a choice. */
// canon:zn6py3 — The install offers the jurisdiction profiles held, none preselected, and an update never changes the choice
export type ProfileChoice = readonly ProfileId[];

/** Instance's install act: takes its hold and the profiles chosen at install, and records the choice when none is
 *  recorded; when one is, as on an update, it keeps the recorded choice and changes nothing. Returns the choice that
 *  stands. Called by the composition root at install and at every update. */
// canon:zn6py3 — The install offers the jurisdiction profiles held, none preselected, and an update never changes the choice
export const installInstance: (
  root: InstanceRoot,
  profiles: ProfileChoice,
) => Outcome<ProfileChoice, ProfileUnknown | ProfileRepeated> = installInstanceImpl;

// ---- which team ----

/** The team the instance's record is produced by, or `null` while none is recorded. */
// canon:xvg0vd — The store's recorded producing team governs
export type ProducingTeam = { readonly team: TeamSlug | null };

/** Takes nothing, and answers the producing team recorded, or that none is. Every class may ask: the team's slug is
 *  public. */
// canon:km2fmf — The team's slug is public, written once, and its identity in everything signed
export const producingTeam: Op<Record<never, never>, ProducingTeam, never, "look"> = producingTeamImpl;

/** A producing team is already recorded; it is written once. */
// canon:km2fmf — The team's slug is public, written once, and its identity in everything signed
export type TeamRecorded = "team_recorded";

/** Takes the team's slug, and records it as the instance's producing team, once: for a copy whose founder's claim did not
 *  record it (`recordTeamAtClaim`), as one claimed before the claim did. Admitted to an administrator's session; an
 *  update never performs it. The slug is taken as text and checked after the caller is found to
 *  administer, so a caller refused as not administering learns nothing of it. */
// canon:xvg0vd — The store's recorded producing team governs
// canon:462r48 — Where an older copy still owes recording which team produces its record, an update says so and never performs the act
export const recordTeam: Op<
  { readonly team: string },
  { readonly team: TeamSlug },
  ArgumentsMalformed | TeamSlugMalformed | NotAnAdministrator | TeamRecorded,
  "authored"
> = recordTeamImpl;

/** Takes instance's hold, the transaction of the founder's claim, still open, the short name the copy was installed
 *  under and the founder's handle, and records the name as the producing team in that transaction, so that it lands with
 *  the claim or not at all. A team already recorded stays as it is. Called by the composition root within the claim
 *  alone (`FoundingAct` of `kernel/members`, which instance does not import), never at a start or an update. */
// canon:xvg0vd — The store's recorded producing team governs
// canon:48g26k — Choose your team's short name, then install
// canon:462r48 — Where an older copy still owes recording which team produces its record, an update says so and never performs the act
export const recordTeamAtClaim: (root: InstanceRoot, open: Transaction, team: TeamSlug, founder: Actor) => void =
  recordTeamAtClaimImpl;

/** Reads the producing team recorded, answering `null` while none is recorded; read afresh at every call, never kept.
 *  The same shape as `kernel/record`'s `TeamReader`, which instance does not import. */
// canon:xvg0vd — The store's recorded producing team governs
export type ProducingTeamReader = () => TeamSlug | null;

/** Takes instance's hold, and returns the reader of the recorded producing team that the composition root registers
 *  with `kernel/record` (`registerTeamReader`), so the record stamps the team without importing this package. A team
 *  recorded after startup is read from the next call on. */
// canon:xvg0vd — The store's recorded producing team governs
export const teamReader: (root: InstanceRoot) => ProducingTeamReader = teamReaderImpl;

// ---- which profiles ----

/** Takes nothing, and answers the profiles the instance uses. Admitted to every class but the stranger's. */
export const profiles: Op<Record<never, never>, { readonly profiles: ProfileChoice }, never, "look"> = profilesImpl;

/** Takes the profiles the instance is to use, none preselected and none allowed, and records the choice, every
 *  earlier one kept. Admitted to an administrator's session. The ids are taken as text and checked after the caller is
 *  found to administer, so a caller refused as not administering learns nothing of them. Rung: reversible: the same act
 *  chooses again. */
// canon:a1yezp — Name the team and choose its jurisdiction profiles
export const chooseProfiles: Op<
  { readonly profiles: readonly string[] },
  { readonly profiles: ProfileChoice },
  ArgumentsMalformed | NotAnAdministrator | ProfileUnknown | ProfileRepeated,
  "authored"
> = chooseProfilesImpl;

/** Reads the profiles the instance uses, none while none is chosen; read afresh at every call, never kept. */
export type ProfilesReader = () => ProfileChoice;

/** Takes instance's hold, and returns the reader of the profiles chosen, for the composition root, which combines them
 *  into the jurisdiction it gives the packages above. A choice made after startup is read from the next call on. */
// canon:a1yezp — Name the team and choose its jurisdiction profiles
export const profilesReader: (root: InstanceRoot) => ProfilesReader = profilesReaderImpl;

// ---- the places held, and one that is not ----

/** A place Civicsmith holds rules for, as a team chooses among them: the id `chooseProfiles` takes, its name, the places
 *  it covers by name, the language its institutions write in, as a language tag, or `null` where the profile states
 *  none, and whether it is made up, for a test. */
// canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
export type HeldPlace = {
  readonly profile: ProfileId;
  readonly name: string;
  readonly covers: readonly string[];
  readonly language: string | null;
  readonly test: boolean;
};

/** Takes nothing, and answers every place this release holds, in order of id, whatever the team chose. Admitted to a
 *  member's session. */
// canon:zn6py3 — The install offers the jurisdiction profiles held, none preselected, and an update never changes the choice
export const heldPlaces: Op<Record<never, never>, readonly HeldPlace[], never, "look"> = heldPlacesImpl;

/** The longest name of a place not held, in characters (Unicode code points). */
export const PLACE_NAME_MAX: 200 = PLACE_NAME_MAXImpl;

/** The place the team works in that it did not find among those held: its name as an administrator wrote it, who named
 *  it and when, and the held places of that name that the team has not chosen, none while Civicsmith holds none. A place
 *  is of that name when its own name, or one it covers, is the same but for case, accents and spacing; a made-up one
 *  never is. */
// canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
export type WantedPlace = {
  readonly name: string;
  readonly by: Actor;
  readonly at: Instant;
  readonly held: readonly ProfileId[];
};

/** Takes nothing, and answers the place the team named, or `null` while it names none. Admitted to an administrator's
 *  session alone: the name is told to nobody else and sent nowhere. */
// canon:8a58kc — Places and offices
export const wantedPlace: Op<
  Record<never, never>,
  { readonly wanted: WantedPlace | null },
  NotAnAdministrator,
  "look"
> = wantedPlaceImpl;

/** The name is blank, longer than `PLACE_NAME_MAX` characters, not on one line, or holds a control character or half of a
 *  surrogate pair. */
export type PlaceNameMalformed = "place_name_malformed";

/** Takes the name of the place the team works in, or `null` to name none any longer, and records it, trimmed, as the
 *  caller's act, every earlier one kept. It adds no rules and no offices, and changes no profile chosen: the team adds
 *  its offices itself. Once a release holds the place, the administrators are told (`PLACE_ITEMS`). Admitted to an
 *  administrator's session alone. The name is checked after the caller is found to administer. */
// canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
// canon:f02fb3 — Set up your team's Civicsmith
export const nameWantedPlace: Op<
  { readonly name: string | null },
  { readonly wanted: WantedPlace | null },
  ArgumentsMalformed | NotAnAdministrator | PlaceNameMalformed,
  "authored"
> = nameWantedPlaceImpl;

/** What an item about places says: that Civicsmith holds the place the team named, what to do, and why when it came is
 *  undetermined. */
export type PlaceItemCode = "place_held_now" | "choose_place" | "came_with_release";
/** The kinds of item instance puts before members. */
export type PlaceItemKinds = readonly [ItemKind<PlaceItemCode>];

/** The kinds of item instance puts before members, for the composition root to bind to the catalog: one, a Status item to
 *  the administrators, seen by them alone, for each held place of the name the team gave that it has not chosen. Its
 *  values are `place`, the held place's name, and `named`, the name the team gave. It is worked out when it is read, and
 *  ends once the place is chosen, or the team names another or none. */
// canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
export const PLACE_ITEMS: PlaceItemKinds = PLACE_ITEMSImpl;

/** Takes instance's hold and its hold on the catalog of items, bound with `PLACE_ITEMS`, and registers the producer that
 *  raises them; or refuses as `registerItemProducer` does. Called by the composition root, at startup. */
// canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
export const registerPlaceItems: (
  root: InstanceRoot,
  items: ItemHold,
) => Outcome<
  ItemProducerName,
  ItemProducerMalformed | ItemProducerTaken | ItemKindUnbound | ItemKindRaised,
  { readonly heldBy?: PackageName }
> = registerPlaceItemsImpl;

// ---- where else to turn ----

/** What a place to turn to is: legal help free or at low cost, a court's own self-help, a service line, a public agency,
 *  an elected representative, or a line that takes tips. */
export type TurnToKind = "legalaid" | "selfhelp" | "service" | "agency" | "representative" | "tipline";

/** A way to reach a place to turn to: `value` is the address or number, as its own page gives it. */
export type TurnToContact = {
  readonly how: "web" | "email" | "phone" | "mail" | "address";
  readonly value: string;
};

/** A span of a week in which a place is open, from `open` to `close`, each `HH:MM` in the place's own time. */
export type OpenSpan = {
  readonly day: "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";
  readonly open: string;
  readonly close: string;
};

/** What a fact of a profile rests on: the profile that gave it, and its basis there, such as the day its source was read,
 *  or `NOT_YET_REREAD`. */
export type PlaceBasis = { readonly profile: ProfileId; readonly basis: string };

/** Somebody a member can turn to for what Civicsmith does not do, as the team's profiles list them: what they are, their
 *  name and what they do, in the profile's words; how to reach them; the hours they are open, `null` where the profile
 *  gives none; the languages they work in, as language tags, none where it gives none; the page this was read from; and
 *  what it rests on, the hours apart. */
// canon:e9s7mm — Each entry of a shipped layer shows how current it is, and Civicsmith promises only the date it read
export type TurnTo = {
  readonly kind: TurnToKind;
  readonly name: string;
  readonly does: string;
  readonly contacts: readonly TurnToContact[];
  readonly hours: { readonly weekly: readonly OpenSpan[]; readonly bases: readonly PlaceBasis[] } | null;
  readonly languages: readonly string[];
  readonly source: string;
  readonly bases: readonly PlaceBasis[];
};

/** Takes nothing, and answers the names of the places chosen that this release holds, and whom they list to turn to, in
 *  the order chosen: so a team that chose no place is told from one whose places list nobody. That somebody looked is
 *  kept nowhere. Admitted to a member's session. */
// canon:e9s7mm — Each entry of a shipped layer shows how current it is, and Civicsmith promises only the date it read
export const placesToTurnTo: Op<
  Record<never, never>,
  { readonly places: readonly string[]; readonly turnTo: readonly TurnTo[] },
  never,
  "look"
> = placesToTurnToImpl;

// ---- the rules, the kinds of proceeding and the response statuses the places give ----

/** What a deadline rule applies to: a claim at law, or one of the kinds of action a profile lists. `kind` is that kind's
 *  key, for programs, and `label` is what the profile calls it, which a screen shows; labels that profiles word
 *  differently are joined by `; `. */
export type RuleAppliesTo =
  { readonly what: "claim" } | { readonly what: "action_kind"; readonly kind: string; readonly label: string };

/** How much time a deadline rule gives. `count` says which days count, where the profile says it of a rule in days. */
export type RuleTime = { readonly amount: number; readonly units: PeriodUnit; readonly count: DayCount | null };

/** What a deadline rule is counted from, and, where that is an act of another office, which one. */
export type RuleStart = {
  readonly start: PeriodStart;
  readonly office: { readonly role: string; readonly body: string } | null;
};

/** How the text of a deadline rule changes: the day (`YYYY-MM-DD`) from which it reads otherwise, the amount and the count
 *  of days it then has, each `null` where it stays as it was, the citation of the later text, and what that text rests on,
 *  for each place that gives it. */
export type RuleChange = {
  readonly from: string;
  readonly amount: number | null;
  readonly count: DayCount | null;
  readonly citation: string;
  readonly bases: readonly PlaceBasis[];
};

/** What one place says of a fact, and what the entry it stands in rests on there. */
export type PlaceSays<T> = PlaceBasis & { readonly says: T };

/** A fact of a deadline rule on which the places chosen differ, and what each place that states it says, in the order
 *  chosen: what the rule is called (`label`), how much time it gives (`time`), which way it runs (`direction`), what it is
 *  counted from (`countedFrom`), the weekdays it is for (`onlyOn`), how its text changes (`changes`), or whom it binds
 *  (`binds`). `else` is something else of the rule, which the list doesn't carry and the count of a date may need: each
 *  place then says the law in which its rule is to be read. */
// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
export type RuleDifference =
  | { readonly fact: "label" | "else"; readonly places: readonly PlaceSays<string>[] }
  | { readonly fact: "time"; readonly places: readonly PlaceSays<RuleTime>[] }
  | { readonly fact: "direction"; readonly places: readonly PlaceSays<PeriodDirection>[] }
  | { readonly fact: "counted_from"; readonly places: readonly PlaceSays<RuleStart>[] }
  | { readonly fact: "weekdays"; readonly places: readonly PlaceSays<readonly OpenSpan["day"][]>[] }
  | { readonly fact: "change"; readonly places: readonly PlaceSays<RuleChange>[] }
  | { readonly fact: "binds"; readonly places: readonly PlaceSays<DutyHolder>[] };

/** A deadline rule of the places chosen, as a member reads it to choose one. It is not the rule itself: when its days are
 *  moved, extended or stopped, at what hour they end, and what follows when it is missed are not told here, and a date is
 *  counted by `found/civil-time` alone, on the whole rule.
 *
 *  - `rule`: its key, as `substrate/calendar`'s `propose_deadline` and `substrate/obligations`' `declare_obligation` take
 *    it; for programs, not for a reader.
 *  - `label`: what the profile calls it.
 *  - `binds`: whose duty it is, the public body's or, as `group`, the team's.
 *  - `time`: how much time it gives.
 *  - `direction`: whether the time runs forward from what it is counted from, or backward.
 *  - `countedFrom`: what it is counted from.
 *  - `onlyOn`: the weekdays on one of which what it is counted from has to fall for the rule to apply.
 *  - `changes`: how its text changes from a later day.
 *  - `citation`: the law it stands in, as the profile cites it; citations that profiles give differently are joined by
 *    `; `.
 *  - `bases`: what it rests on. That one place's was read from the law and another's ruled on shows here alone: the rule
 *    is the same.
 *  - `withheld`: the facts on which the places chosen differ, with what each says. Each is `null` here, whole, and no
 *    place's is chosen.
 *  - `passedOver`: the rules that the places give under the same key for something else, each by what it applies to, its
 *    citation and what it rests on. The acts that take the key go by this rule, so none of those can be chosen.
 *
 *  A `null` that `withheld` doesn't name is a fact no profile gives: it is shown as not said, never as a usual value. */
// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
// canon:g518jn — A fact the profile does not supply is answered undetermined, never by a default
// canon:e9s7mm — Each entry of a shipped layer shows how current it is, and Civicsmith promises only the date it read
export type DeadlineRule = {
  readonly rule: string;
  readonly label: string | null;
  readonly appliesTo: RuleAppliesTo;
  readonly binds: DutyHolder | null;
  readonly time: RuleTime | null;
  readonly direction: PeriodDirection | null;
  readonly countedFrom: RuleStart | null;
  readonly onlyOn: readonly OpenSpan["day"][] | null;
  readonly changes: RuleChange | null;
  readonly citation: string;
  readonly bases: readonly PlaceBasis[];
  readonly withheld: readonly RuleDifference[];
  readonly passedOver: readonly {
    readonly appliesTo: RuleAppliesTo;
    readonly citation: string;
    readonly bases: readonly PlaceBasis[];
  }[];
};

/** Takes nothing, and answers the names of the places chosen that this release holds, and their deadline rules, in the
 *  order the places were chosen: so a team that chose no place is told from one whose places give no rule. Each key stands
 *  once. Where one key is given to rules for two things, the rule listed is the first, which is the one the acts that take
 *  the key go by, and it names the others. That somebody looked is kept nowhere. Admitted to a member's session. */
// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
export const deadlineRules: Op<
  Record<never, never>,
  { readonly places: readonly string[]; readonly rules: readonly DeadlineRule[] },
  never,
  "look"
> = deadlineRulesImpl;

/** A kind of proceeding of the places chosen: its key (`kind`), as `substrate/judgments`' `register_proceeding` takes it,
 *  for programs; what the profile calls it; the kind of forum it is held in; and what it rests on. Where the places
 *  chosen give one key two meanings, it stands once, `differs` is `true`, and `meanings` tells each with what it rests on,
 *  in the order chosen, none taken as the kind's own; that act refuses such a kind, so a screen says that the places differ
 *  on it, by what each calls it, and doesn't offer it. */
// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
// canon:e9s7mm — Each entry of a shipped layer shows how current it is, and Civicsmith promises only the date it read
export type ProceedingKind =
  | {
      readonly kind: string;
      readonly differs: false;
      readonly label: string;
      readonly forum: ForumKind;
      readonly bases: readonly PlaceBasis[];
    }
  | {
      readonly kind: string;
      readonly differs: true;
      readonly meanings: readonly {
        readonly label: string;
        readonly forum: ForumKind;
        readonly bases: readonly PlaceBasis[];
      }[];
    };

/** Takes nothing, and answers the names of the places chosen that this release holds, and the kinds of proceeding they
 *  list, in the order the places were chosen: so a team that chose no place is told from one whose places list none. That
 *  somebody looked is kept nowhere. Admitted to a member's session. */
// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
export const proceedingKinds: Op<
  Record<never, never>,
  { readonly places: readonly string[]; readonly kinds: readonly ProceedingKind[] },
  never,
  "look"
> = proceedingKindsImpl;

/** Where the places chosen give a response status: the law it stands in, as the profile cites it; the kind of action it is
 *  an answer to, by its key for programs and by what the profile calls it, which a screen shows (labels that profiles word
 *  differently are joined by `; `), or `null` where the profile says none; and what that rests on, for each place that
 *  gives it so. */
export type StatusGiven = {
  readonly citation: string;
  readonly appliesTo: { readonly kind: string; readonly label: string } | null;
  readonly bases: readonly PlaceBasis[];
};

/** A status that an office may report of what is asked of it, such as that a recommendation has been implemented, as the
 *  places chosen list it: its key (`status`), as `substrate/obligations`' `declare_obligation` takes it in `reported`, for
 *  programs; what it says, in the profile's words (`label`); and where the places give it, in the order chosen. The words
 *  are what an office reported, and never Civicsmith's own judgment of it.
 *
 *  Where the places word one key differently, it stands once, `differs` is `true`, and `meanings` tells each wording with
 *  where it is given, none taken as the status's own. That act takes such a key, and which wording was meant couldn't be
 *  told afterward: so a screen says that the places differ on it, by what each says, and doesn't offer it. Another law, or
 *  another kind of action, under the same words is no difference: `givenBy` tells each. */
// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
// canon:e9s7mm — Each entry of a shipped layer shows how current it is, and Civicsmith promises only the date it read
// canon:hyr2sg — Duties from orders, decrees, grand jury reports and audits are obligations, and a body's reported status is quoted, never graded
export type ResponseStatus =
  | {
      readonly status: string;
      readonly differs: false;
      readonly label: string;
      readonly givenBy: readonly StatusGiven[];
    }
  | {
      readonly status: string;
      readonly differs: true;
      readonly meanings: readonly { readonly label: string; readonly givenBy: readonly StatusGiven[] }[];
    };

/** Takes nothing, and answers the names of the places chosen that this release holds, and the response statuses they list,
 *  in the order the places were chosen: so a team that chose no place is told from one whose places list none. That
 *  somebody looked is kept nowhere. Admitted to a member's session. */
// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
export const responseStatuses: Op<
  Record<never, never>,
  { readonly places: readonly string[]; readonly statuses: readonly ResponseStatus[] },
  never,
  "look"
> = responseStatusesImpl;

// ---- what the places' public records law asks of an office ----

/** A fact of the places chosen, as those that give it say it: what it says and what that rests on, for each place that
 *  gives it so; where they differ (`differs`), what each says, in the order chosen, and none is chosen; or `null` where
 *  no place gives it, which is shown as not said, never as what is usual. A place that doesn't give a fact differs with
 *  nobody on it: `bases` says whose word it is. */
// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
// canon:g518jn — A fact the profile does not supply is answered undetermined, never by a default
export type PlacesFact<T> =
  | { readonly differs: false; readonly says: T; readonly bases: readonly PlaceBasis[] }
  | { readonly differs: true; readonly places: readonly PlaceSays<T>[] }
  | null;

/** What the public records law of the places chosen asks of an office that is asked for records, and what a member may
 *  use there, for a page that explains it. Words are the profile's own, and each `citation` the law as it cites it.
 *
 *  - `law`: the law's name.
 *  - `answer`: within how many days the office answers. `extension`: how many days more it may take. Neither tells which
 *    days count or from when: `deadlineRules` lists the rule, and a date is counted by `found/civil-time` alone.
 *  - `reasons`: the reasons for which it may take longer.
 *  - `change`: the day (`YYYY-MM-DD`) from which `answer` and `extension` read otherwise, the days each then gives, and
 *    which days count. It has a basis of its own, and no citation.
 *  - `portal`: the place's own page for requests, by its name and address.
 *  - `faster`: a request that the place answers faster: what it is called, under which ordinance, and within what time.
 *  - The rest say each where the law stands by which the office must help a person word a request (`assist`), release the
 *    rest of a record that is partly exempt (`segregate`), refuse in writing (`refuseInWriting`), give electronic records
 *    electronically (`electronic`), charge no more than a copy costs unless a law sets a fee (`cost`), nor for an electronic one unless data must be
 *    compiled, extracted or programmed for it (`costElectronic`), and let a person look at a record and photograph it
 *    (`inspectAndPhotograph`); and by which it may not go by what the records are wanted for (`purpose`). Each says where
 *    alone: places that differ on one each ask it, by a law of their own. */
// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
// canon:e9s7mm — Each entry of a shipped layer shows how current it is, and Civicsmith promises only the date it read
export type RecordsHelp = {
  readonly law: PlacesFact<string>;
  readonly answer: PlacesFact<{ readonly days: number; readonly citation: string }>;
  readonly extension: PlacesFact<{ readonly days: number; readonly citation: string }>;
  readonly reasons: PlacesFact<readonly { readonly reason: string; readonly citation: string }[]>;
  readonly change: PlacesFact<{
    readonly from: string;
    readonly answerDays: number;
    readonly extensionDays: number;
    readonly count: DayCount;
  }>;
  readonly portal: PlacesFact<{ readonly name: string; readonly url: string }>;
  readonly faster: PlacesFact<{
    readonly request: string;
    readonly ordinance: string;
    readonly window: string;
    readonly citation: string;
  }>;
  readonly assist: PlacesFact<string>;
  readonly segregate: PlacesFact<string>;
  readonly refuseInWriting: PlacesFact<string>;
  readonly electronic: PlacesFact<string>;
  readonly cost: PlacesFact<string>;
  readonly costElectronic: PlacesFact<string>;
  readonly inspectAndPhotograph: PlacesFact<string>;
  readonly purpose: PlacesFact<string>;
};

/** Takes nothing, and answers the names of the places chosen that this release holds, and what their public records law
 *  asks of an office, `null` where none of them says anything of it: so a team that chose no place is told from one
 *  whose places say nothing. That somebody looked is kept nowhere. Admitted to a member's session. */
// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
export const recordsHelp: Op<
  Record<never, never>,
  { readonly places: readonly string[]; readonly help: RecordsHelp | null },
  never,
  "look"
> = recordsHelpImpl;

// ---- the team's languages ----

/** The languages the team says its members read, each a language tag in its canonical form (`es`, `zh-Hant`), in the
 *  order given; none while it has stated none. A member may choose another all the same. */
// canon:y1ahmd — Open “Where your team works”: choose your place, and the languages your members read
// canon:xydv97 — Each member chooses their language; a missing translation falls back to English word by word, never blank
export type TeamLanguages = { readonly languages: readonly string[] };

/** The most languages a team states. */
export const TEAM_LANGUAGES_MAX: 20 = TEAM_LANGUAGES_MAXImpl;

/** Takes nothing, and answers the languages the team stated. Every class may ask: an invitee chooses among them before
 *  they are a member. */
// canon:m3fwrt — The invitee opens the invitation and first chooses their language
export const teamLanguages: Op<Record<never, never>, TeamLanguages, never, "look"> = teamLanguagesImpl;

/** A language given is not one well-formed language tag of at most 100 characters. */
export type LanguageMalformed = "language_malformed";
/** A language is given twice. */
export type LanguageRepeated = "language_repeated";
/** More languages are given than `TEAM_LANGUAGES_MAX`. */
export type LanguagesOver = "languages_over";

/** Takes the languages the team's members read, none to state none any longer, and records them whole as the caller's act,
 *  every earlier statement kept. No member's own choice changes, and no translation is made. Admitted to an
 *  administrator's session alone. What is given is checked after the caller is found to administer. */
// canon:y1ahmd — Open “Where your team works”: choose your place, and the languages your members read
export const setTeamLanguages: Op<
  { readonly languages: readonly string[] },
  TeamLanguages,
  ArgumentsMalformed | NotAnAdministrator | LanguageMalformed | LanguageRepeated | LanguagesOver,
  "authored"
> = setTeamLanguagesImpl;

// ---- what a court can reach ----

/** When a member was told that a court order can still require what is not public to be shown: `occasion` is `joining`, or
 *  the kind of non-public act they were about to do or had just done, by the act's name. */
export type CourtTold = { readonly occasion: string; readonly at: Instant };

/** Whether the team tells its members, `null` while no administrator has chosen, which tells nobody; and the occasions on
 *  which the caller was told, the first first, kept though the team has since stopped telling. */
// canon:6skcb0 — Each team's administrator chooses whether members are told that a court order can still require material to be shown
export type CourtNotice = { readonly tell: boolean | null; readonly told: readonly CourtTold[] };

/** Takes nothing, and answers whether the team tells its members, and on which occasions the caller was told; never that
 *  another was. A screen tells the member where `tell` is `true` and the occasion is not among those told. Admitted to a
 *  member's session. The explanation that anything not public carries says the same always, whatever is chosen here. */
// canon:6skcb0 — Each team's administrator chooses whether members are told that a court order can still require material to be shown
// canon:gyreax — What is not public is explained one hover away, and Civicsmith holds as little as it can
export const courtNotice: Op<Record<never, never>, CourtNotice, never, "look"> = courtNoticeImpl;

/** Takes whether members are told, and records the choice as the caller's act, every earlier one kept. It undoes no
 *  telling: a member told before is not told again on that occasion. Admitted to an administrator's session alone. */
// canon:6skcb0 — Each team's administrator chooses whether members are told that a court order can still require material to be shown
// canon:y830vm — An administrator's powers beyond membership, and nothing else
export const setCourtNotice: Op<
  { readonly tell: boolean },
  { readonly tell: boolean },
  ArgumentsMalformed | NotAnAdministrator,
  "authored"
> = setCourtNoticeImpl;

/** The occasion is neither `joining` nor an act's name: lower-case words of `[a-z0-9]` joined by underscores, at most 100
 *  characters. Whether an act has that name is not asked. */
export type OccasionMalformed = "occasion_malformed";
/** The team does not tell its members now, so nobody was told on its behalf; nothing was written. */
export type CourtNoticeOff = "court_notice_off";

/** Takes the occasion on which the caller has just been shown the notice, and records that they were told, so that they
 *  are told once on each. Called once the words stood before them, never ahead of it: nothing here can tell that they
 *  did. An occasion recorded already keeps its first instant. Nobody records it for another. Admitted to a member's
 *  session. */
// canon:6skcb0 — Each team's administrator chooses whether members are told that a court order can still require material to be shown
export const toldOfCourt: Op<
  { readonly occasion: string },
  CourtTold,
  ArgumentsMalformed | OccasionMalformed | CourtNoticeOff,
  "authored"
> = toldOfCourtImpl;

// ---- the team's time zone ----

/** The time zone the team stated, as a zone name, or `null` while it has stated none. Read beside the profiles wherever
 *  a local day is placed: both are passed to `found/jurisdictions`' `governingZone`, which falls back to the profiles'
 *  zone when the team states none. Written only by `setTeamZone`. */
// canon:vkm3zt — `kernel/instance`: which team, which profiles, and the team's time zone and fiscal year
export type TeamZone = { readonly zone: string | null };

/** Takes nothing, and answers the time zone the team stated, or that it has stated none. Every class may ask. */
// canon:vkm3zt — `kernel/instance`: which team, which profiles, and the team's time zone and fiscal year
export const teamZone: Op<Record<never, never>, TeamZone, never, "look"> = teamZoneImpl;

/** The zone named is not one the runtime's zone database knows. */
export type ZoneUnknown = "zone_unknown";

/** Takes a zone name, and records it as the team's time zone, as the caller's act, every earlier one kept. The founder
 *  sets it at setup and an administrator corrects it afterward, both through this op. Admitted to an administrator's
 *  session alone: a member who sees a wrong zone asks an administrator. Rung: reversible: the same act sets another. */
// canon:a7dtpp — The founder sets the team's time zone at setup, and afterward only an administrator corrects it
// canon:y830vm — An administrator's powers beyond membership, and nothing else
export const setTeamZone: Op<
  { readonly zone: string },
  TeamZone,
  ArgumentsMalformed | NotAnAdministrator | ZoneUnknown,
  "authored"
> = setTeamZoneImpl;

/** Reads the time zone the team stated, answering `null` while it has stated none; read afresh at every call, never
 *  kept. */
export type TeamZoneReader = () => string | null;

/** Takes instance's hold, and returns the reader of the team's stated time zone, for the composition root, which gives
 *  it to `found/jurisdictions`' `governingZone` wherever a package reads a local day. */
// canon:a7dtpp — The founder sets the team's time zone at setup, and afterward only an administrator corrects it
export const teamZoneReader: (root: InstanceRoot) => TeamZoneReader = teamZoneReaderImpl;

// ---- the team's fiscal year ----

/** A fiscal year as a team states it: its first day, as `MM-DD`, and whether a year is named by the calendar year it
 *  starts in (`start`) or ends in (`end`); the form a jurisdiction profile gives a body's fiscal year in. */
// canon:xsghym — A team's fiscal year is read from its jurisdiction profile, and a team's own statement of it is kept beside its time zone
export type StatedFiscalYear = { readonly start: string; readonly namedBy: "start" | "end" };

/** The fiscal year the team stated, or `null` while it states none. A fiscal label naming a body is placed by that
 *  body's year from the jurisdiction profile that holds it, whatever the team states; the team's statement places only
 *  a label that names no body. Written only by `setTeamFiscalYear`. */
// canon:xsghym — A team's fiscal year is read from its jurisdiction profile, and a team's own statement of it is kept beside its time zone
export type TeamFiscalYear = { readonly fiscalYear: StatedFiscalYear | null };

/** Takes nothing, and answers the fiscal year the team stated, or that it states none. Every class may ask, as for the
 *  zone. */
// canon:xsghym — A team's fiscal year is read from its jurisdiction profile, and a team's own statement of it is kept beside its time zone
export const teamFiscalYear: Op<Record<never, never>, TeamFiscalYear, never, "look"> = teamFiscalYearImpl;

/** The first day is not a day of the year as `MM-DD`, or a year is said to be named by neither its start nor its
 *  end. */
export type FiscalYearMalformed = "fiscal_year_malformed";

/** Takes a fiscal year, or `null` to withdraw the team's statement so a label naming no body is placed again by
 *  the fiscal year the team's profiles give where they agree, and
 *  records it as the team's, as the caller's act, every earlier one kept. Kept beside the zone and set as it is: the
 *  founder at setup and an administrator afterward, through this op, admitted to an administrator's session alone.
 *  The fiscal year is taken as text and checked after the caller is found to administer, so a caller refused as not
 *  administering learns nothing of it. A first day of `02-29` is taken, as the profiles take it. Rung: reversible: the same act sets another or
 *  withdraws it. */
// canon:xsghym — A team's fiscal year is read from its jurisdiction profile, and a team's own statement of it is kept beside its time zone
// canon:y830vm — An administrator's powers beyond membership, and nothing else
export const setTeamFiscalYear: Op<
  { readonly fiscalYear: { readonly start: string; readonly namedBy: string } | null },
  TeamFiscalYear,
  ArgumentsMalformed | NotAnAdministrator | FiscalYearMalformed,
  "authored"
> = setTeamFiscalYearImpl;

/** Reads the fiscal year the team stated, answering `null` while it states none; read afresh at every call, never
 *  kept. The same shape as `substrate/money`'s `TeamFiscalYearReader`, which instance does not import. */
// canon:xsghym — A team's fiscal year is read from its jurisdiction profile, and a team's own statement of it is kept beside its time zone
export type TeamFiscalYearReader = () => StatedFiscalYear | null;

/** Takes instance's hold, and returns the reader of the team's stated fiscal year that the composition root gives
 *  `substrate/money` at its start. A statement recorded after startup is read from the next call on. */
// canon:xsghym — A team's fiscal year is read from its jurisdiction profile, and a team's own statement of it is kept beside its time zone
export const teamFiscalYearReader: (root: InstanceRoot) => TeamFiscalYearReader = teamFiscalYearReaderImpl;

// ---- the team's default bar ----

/** The standard of evidence the team offers a project that declares none: a letter for capture and one for connection,
 *  `null` on an axis it leaves unset. It sets at least one, and capture has no D. The same shape as `slice/basis`'
 *  `Bar`, which instance does not import. */
// canon:pzvntd — Declare the evidence bar for a project; set the team's default
export type TeamBar =
  | { readonly capture: Exclude<GradeLetter, "D">; readonly connection: GradeLetter | null }
  | { readonly capture: null; readonly connection: GradeLetter };

/** The default bar as it was set: the letters, who set it, when and why. */
export type TeamBarSet = {
  readonly bar: TeamBar;
  readonly by: Actor;
  readonly at: Instant;
  readonly reason: string;
};

/** Takes nothing, and answers the team's default bar, or `null` where it has none. It is offered to an owner who
 *  declares a project's bar, and is never a project's by itself. Admitted to every class but the stranger's. */
// canon:pzvntd — Declare the evidence bar for a project; set the team's default
// canon:5mhwtg — A project that declares no bar has none, stated as absent and never as zero
export const teamDefaultBar: Op<
  Record<never, never>,
  { readonly standard: TeamBarSet | null },
  never,
  "look"
> = teamDefaultBarImpl;

/** The bar sets neither letter, or one that is none of its axis'. */
export type BarMalformed = "bar_malformed";
/** The reason is blank, longer than `BAR_REASON_MAX` characters, or holds half of a surrogate pair. */
export type ReasonMalformed = "reason_malformed";

/** The longest reason, in characters (Unicode code points). */
export const BAR_REASON_MAX: 2_000 = BAR_REASON_MAXImpl;

/** Takes a bar, or `null` to offer none any longer, and why; and records it as the team's default, as the caller's
 *  act, every earlier one kept. No project's own bar changes. Admitted to an administrator's session alone. What is
 *  given is checked after the caller is found to administer, so a caller refused as not administering learns nothing of
 *  it. */
// canon:pzvntd — Declare the evidence bar for a project; set the team's default
// canon:y830vm — An administrator's powers beyond membership, and nothing else
export const setTeamDefaultBar: Op<
  {
    readonly bar: { readonly capture: string | null; readonly connection: string | null } | null;
    readonly reason: string;
  },
  { readonly standard: TeamBarSet | null },
  ArgumentsMalformed | NotAnAdministrator | BarMalformed | ReasonMalformed,
  "authored"
> = setTeamDefaultBarImpl;

/** Reads the team's default bar, answering `null` where it has none; read afresh at every call, never kept. It serves
 *  as `slice/projects`' `DefaultBarReader`, which instance does not import. */
// canon:pzvntd — Declare the evidence bar for a project; set the team's default
export type TeamDefaultBarReader = () => TeamBar | null;

/** Takes instance's hold, and returns the reader of the team's default bar, for the packages the composition root gives
 *  it to: a project's, and an imported finding's, shown against the importing team's own. */
// canon:pzvntd — Declare the evidence bar for a project; set the team's default
// canon:962bct — An imported finding is shown against the importing team's own bar
export const teamDefaultBarReader: (root: InstanceRoot) => TeamDefaultBarReader = teamDefaultBarReaderImpl;

// ---- who the team is ----

/** The kinds of team offered to choose from; a team may choose several, or describe a kind of its own beside them. */
// canon:tb8wcx — Kinds of team
// canon:v74v0c — An administrator chooses the kind of team it is
export type TeamKind = "professional" | "issue_specific" | "community" | "catch_all";

/** The kinds of team offered, a closed list, in the order offered. */
// canon:tb8wcx — Kinds of team
export const TEAM_KINDS: readonly TeamKind[] = TEAM_KINDSImpl;

/** Only the team's own see it: every caller but one with no credential. */
export type SeenByMembers = "members";
/** The public may see it too. */
export type SeenByPublic = "public";

/** Who the team says it is: the kinds it chose; a kind it describes itself, or `null`; what it focuses on, each an
 *  issue, a place, an office or an agency it watches; why it exists, or `null`; and who may see it. The texts are the
 *  team's own words, kept as written. It says at least one of these. It limits nothing a member can do. */
// canon:v74v0c — An administrator chooses the kind of team it is
// canon:sc094c — An administrator names what it focuses on: issues, places, offices or agencies it watches
// canon:58segb — An administrator writes in the team's own words why it exists, as long or short as it likes
// canon:8b7npp — An administrator chooses who sees it: members only (the default) or also the public page and the network directory
export type TeamDescription = {
  readonly kinds: readonly TeamKind[];
  readonly ownKind: string | null;
  readonly focus: readonly string[];
  readonly purpose: string | null;
  readonly seenBy: SeenByMembers | SeenByPublic;
};

/** The longest kind a team describes itself, in characters (Unicode code points), as the bounds below are. */
export const OWN_KIND_MAX: 120 = OWN_KIND_MAXImpl;
/** The most things a team says it focuses on. */
export const TEAM_FOCUSES_MAX: 100 = TEAM_FOCUSES_MAXImpl;
/** The longest one of them, in characters. */
export const TEAM_FOCUS_MAX: 200 = TEAM_FOCUS_MAXImpl;
/** The longest account of why a team exists, in characters: more than anyone is expected to write, and what one row
 *  holds with room to spare. */
// canon:58segb — An administrator writes in the team's own words why it exists, as long or short as it likes
export const TEAM_PURPOSE_MAX: 100_000 = TEAM_PURPOSE_MAXImpl;

/** Takes nothing, and answers who the team says it is, or `null` while it says nothing. Every class may ask; a caller
 *  with no credential is answered only what the team lets the public see, and `null` for the rest as for nothing said. */
// canon:3yw02d — What kind of team it is, its focus and why it exists are public only if the team chooses, after a warning
export const teamDescription: Op<
  Record<never, never>,
  { readonly description: TeamDescription | null },
  never,
  "look"
> = teamDescriptionImpl;

/** A kind named is not one offered, or is named twice. */
export type TeamKindUnknown = "team_kind_unknown";
/** A text is blank, holds half of a surrogate pair, or names a focus twice. */
export type TeamTextMalformed = "team_text_malformed";
/** A text is longer than its bound, or more things are named than a team may focus on. */
export type TeamTextOver = "team_text_over";
/** The public is to see the description, and whoever sets it was not warned that those the team examines will. */
// canon:3yw02d — What kind of team it is, its focus and why it exists are public only if the team chooses, after a warning
export type PublicUnwarned = "public_unwarned";

/** A description as given. `seenBy` left out is the members alone. `warned` says that the member was shown, before this
 *  act, the warning that those the team examines will see the description; it is asked whenever the public is to see it,
 *  an edit of a public one included, and is not kept. */
// canon:3yw02d — What kind of team it is, its focus and why it exists are public only if the team chooses, after a warning
// canon:8b7npp — An administrator chooses who sees it: members only (the default) or also the public page and the network directory
export type GivenDescription = {
  readonly kinds: readonly string[];
  readonly ownKind: string | null;
  readonly focus: readonly string[];
  readonly purpose: string | null;
  readonly seenBy?: SeenByMembers | SeenByPublic;
  readonly warned?: boolean;
};

/** Takes who the team is, or `null` to say nothing any longer, and records it whole as the caller's act, in place of
 *  what was said before, every earlier one kept. One that names no kind, no focus and no purpose says nothing, and is
 *  recorded and answered as `null`. Never required. Admitted to an administrator's session alone. What is given is
 *  checked after the caller is found to administer, so a caller refused as not administering learns nothing of it.
 *  Rung: reversible: the same act says another, or nothing any longer. */
// canon:xdg7jf — The team says who it is and why
// canon:n304vg — An administrator changes any of it at any time
// canon:3yw02d — What kind of team it is, its focus and why it exists are public only if the team chooses, after a warning
export const setTeamDescription: Op<
  { readonly description: GivenDescription | null },
  { readonly description: TeamDescription | null },
  ArgumentsMalformed | NotAnAdministrator | TeamKindUnknown | TeamTextMalformed | TeamTextOver | PublicUnwarned,
  "authored"
> = setTeamDescriptionImpl;

/** Reads who the team says it is, answering `null` while it says nothing; read afresh at every call, never kept. It
 *  judges no caller: whoever holds it shows a caller with no credential only a description the public may see. */
// canon:r225dx — The team's self-description may open a new bias set but proposes no statement
export type TeamDescriptionReader = () => TeamDescription | null;

/** Takes instance's hold, and returns the reader of who the team says it is, for the packages the composition root gives
 *  it to: the declared bias, which a new set may open from. */
// canon:r225dx — The team's self-description may open a new bias set but proposes no statement
export const teamDescriptionReader: (root: InstanceRoot) => TeamDescriptionReader = teamDescriptionReaderImpl;

// ---- what it is ----

/** Takes nothing, and answers every part's report as the runtime gives it at the moment asked, never a stored one,
 *  each carrying only what `PartReport` names: anything else the probe gives is dropped. Admitted to every class but
 *  the stranger's. */
// canon:cwnwzn — An instance reports which build each part serves and whether its bindings are healthy
// canon:367jtg — An instance keeps its own record current unattended, and tells the truth about what it is and what it can do
export const instanceReport: Op<Record<never, never>, readonly PartReport[], never, "look"> = instanceReportImpl;
