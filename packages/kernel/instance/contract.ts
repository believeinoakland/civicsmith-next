// The contract of `kernel/instance`: which team this instance is, which jurisdiction profiles it uses, the team's own
// time zone and fiscal year, the bar it offers a project, who the team says it is, and what the instance reports about
// itself. Its tables live in the head. Installing the first administrator and arming the alarm are the owners' own
// install acts; this package installs only its own choices.

import type { ProfileId } from "@civicsmith/found-jurisdictions";
import type { Branded, GradeLetter, Instant, Outcome, TeamSlug, TeamSlugMalformed } from "@civicsmith/kernel-grammar";
import type { DryRunMismatch, Op, OpNameTaken, OpNotOwned, PackageOps } from "@civicsmith/kernel-ops";
import type {
  Actor,
  Clock,
  HeadScope,
  OwnerReadings,
  PackageDeclaration,
  PackageStore,
} from "@civicsmith/kernel-store";
import { BAR_REASON_MAX as BAR_REASON_MAXImpl } from "./src/checks.ts";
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

/** Takes the team's slug, and records it as the instance's producing team, once. Admitted to an administrator's
 *  session; an update never performs it. The slug is taken as text and checked after the caller is found to
 *  administer, so a caller refused as not administering learns nothing of it. */
// canon:xvg0vd — The store's recorded producing team governs
// canon:462r48 — Where an older copy still owes recording which team produces its record, an update says so and never performs the act
export const recordTeam: Op<
  { readonly team: string },
  { readonly team: TeamSlug },
  ArgumentsMalformed | TeamSlugMalformed | NotAnAdministrator | TeamRecorded,
  "authored"
> = recordTeamImpl;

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
 *  found to administer, so a caller refused as not administering learns nothing of them. */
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

// ---- the team's time zone ----

/** The time zone the team stated, as a zone name, or `null` while it has stated none. Read beside the profiles wherever
 *  a local day is placed: both are passed to `found/jurisdictions`' `governingZone`, which falls back to the profiles'
 *  zone when the team states none. Written only by `setTeamZone`. */
// canon:vkm3zt — `kernel/instance`: which team, which profiles, and the team's time zone
export type TeamZone = { readonly zone: string | null };

/** Takes nothing, and answers the time zone the team stated, or that it has stated none. Every class may ask. */
// canon:vkm3zt — `kernel/instance`: which team, which profiles, and the team's time zone
export const teamZone: Op<Record<never, never>, TeamZone, never, "look"> = teamZoneImpl;

/** The zone named is not one the runtime's zone database knows. */
export type ZoneUnknown = "zone_unknown";

/** Takes a zone name, and records it as the team's time zone, as the caller's act, every earlier one kept. The founder
 *  sets it at setup and an administrator corrects it afterward, both through this op. Admitted to an administrator's
 *  session alone: a member who sees a wrong zone asks an administrator. */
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
 *  administering learns nothing of it. A first day of `02-29` is taken, as the profiles take it. */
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
 *  checked after the caller is found to administer, so a caller refused as not administering learns nothing of it. */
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
