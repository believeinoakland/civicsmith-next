// Instance's ops as declared: who each admits, what it weighs, and the parser its arguments enter by from the door.
import type { Outcome, TeamSlug, TeamSlugMalformed } from "@civicsmith/kernel-grammar";
import { type CallerClass, declareOp, type ModelUse, type Op, shapes } from "@civicsmith/kernel-ops";
import type {
  ArgumentsMalformed,
  BarMalformed,
  FiscalYearMalformed,
  GivenDescription,
  NotAnAdministrator,
  PartReport,
  ProducingTeam,
  ProfileChoice,
  ProfileRepeated,
  ProfileUnknown,
  PublicUnwarned,
  ReasonMalformed,
  TeamBarSet,
  TeamDescription,
  TeamFiscalYear,
  TeamKindUnknown,
  TeamRecorded,
  TeamTextMalformed,
  TeamTextOver,
  TeamZone,
  ZoneUnknown,
} from "../contract.ts";
import { listOfStrings } from "./checks.ts";
import { INSTANCE_NAME, settled } from "./declaration.ts";

export type Nothing = Record<never, never>;

export const EVERY_CLASS: readonly CallerClass[] = ["interface", "assistant", "stranger", "scheduler", "operator"];
const ALL_BUT_STRANGER: readonly CallerClass[] = ["interface", "assistant", "scheduler", "operator"];
// A member acts only through their own signed-in session; whether the session administers is read from its sight in
// the handler.
// canon:ync1qf — No bearer token in a member's name reaches the ops; a member acts through their own signed-in session
export const SESSION: readonly CallerClass[] = ["interface"];

// What a look that takes no arguments tells a model.
export const tells = (purpose: string): ModelUse => ({ purpose, args: shapes.record("Nothing.", {}) });

// A look takes no arguments, so whatever is sent is ignored.
export const takesNothing = (): Outcome<Nothing, never> => ({ ok: true, value: {} });

/** Reads the named member of an object sent from outside, or `undefined` when the value is not an object. */
export function memberOf(input: unknown, name: string): unknown {
  return typeof input === "object" && input !== null && !Array.isArray(input)
    ? (input as Record<string, unknown>)[name]
    : undefined;
}

// The parsers check only each argument's shape. Its value is checked in the handler, after the caller is found to
// administer, so a caller refused as not administering learns nothing of what they sent, in every op alike.
function parseTeam(input: unknown): Outcome<{ readonly team: string }, ArgumentsMalformed> {
  const team = memberOf(input, "team");
  return typeof team === "string" ? { ok: true, value: { team } } : { ok: false, code: "arguments_malformed" };
}

function parseProfiles(input: unknown): Outcome<{ readonly profiles: readonly string[] }, ArgumentsMalformed> {
  const ids = listOfStrings(memberOf(input, "profiles"));
  return ids === null ? { ok: false, code: "arguments_malformed" } : { ok: true, value: { profiles: ids } };
}

function parseZone(input: unknown): Outcome<{ readonly zone: string }, ArgumentsMalformed> {
  const zone = memberOf(input, "zone");
  return typeof zone === "string" ? { ok: true, value: { zone } } : { ok: false, code: "arguments_malformed" };
}

/** The fiscal year as sent, before its values are checked. */
type SentFiscalYear = { readonly fiscalYear: { readonly start: string; readonly namedBy: string } | null };

function parseFiscalYear(input: unknown): Outcome<SentFiscalYear, ArgumentsMalformed> {
  const year = memberOf(input, "fiscalYear");
  if (year === null) return { ok: true, value: { fiscalYear: null } };
  const start = memberOf(year, "start");
  const namedBy = memberOf(year, "namedBy");
  return typeof start === "string" && typeof namedBy === "string"
    ? { ok: true, value: { fiscalYear: { start, namedBy } } }
    : { ok: false, code: "arguments_malformed" };
}

type SentDescription = { readonly description: GivenDescription | null };

function parseDescription(input: unknown): Outcome<SentDescription, ArgumentsMalformed> {
  const sent = memberOf(input, "description");
  if (sent === null) return { ok: true, value: { description: null } };
  const kinds = listOfStrings(memberOf(sent, "kinds"));
  const focus = listOfStrings(memberOf(sent, "focus"));
  const ownKind = memberOf(sent, "ownKind");
  const purpose = memberOf(sent, "purpose");
  const seenBy = memberOf(sent, "seenBy") ?? "members";
  const warned = memberOf(sent, "warned") ?? false;
  return kinds !== null &&
    focus !== null &&
    (ownKind === null || typeof ownKind === "string") &&
    (purpose === null || typeof purpose === "string") &&
    (seenBy === "members" || seenBy === "public") &&
    typeof warned === "boolean"
    ? { ok: true, value: { description: { kinds, ownKind, focus, purpose, seenBy, warned } } }
    : { ok: false, code: "arguments_malformed" };
}

export const producingTeam: Op<Nothing, ProducingTeam, never, "look"> = settled(
  declareOp<Nothing, "one", ProducingTeam, never, "look">({
    owner: INSTANCE_NAME,
    name: "producing_team",
    classes: EVERY_CLASS,
    nature: "look",
    applies: "one",
    target: null,
    dryRun: false,
    parse: takesNothing,
    model: tells("Read which team this instance belongs to."),
  }),
  "producing_team",
);

export const recordTeam: Op<
  { readonly team: string },
  { readonly team: TeamSlug },
  ArgumentsMalformed | TeamSlugMalformed | NotAnAdministrator | TeamRecorded,
  "authored"
> = settled(
  declareOp<
    { readonly team: string },
    "one",
    { readonly team: TeamSlug },
    ArgumentsMalformed | TeamSlugMalformed | NotAnAdministrator | TeamRecorded,
    "authored"
  >({
    owner: INSTANCE_NAME,
    name: "record_team",
    classes: SESSION,
    nature: "authored",
    // The record has no way back from it: the team is written once, inside the instance, so the rung the system
    // enforces is terminal, and the act is shown as never undone.
    // canon:21ce86 — The rungs, in order: reversible, reasoned, terminal, attested, irreversible
    // canon:2044b9 — A rung is read off what the system enforces, and the system assigns and publishes it
    // canon:jzwjqt — An act that can never be undone shows the Irreversible weight, and opens the full dialog where it is not a publication
    weight: { rung: "terminal", neverUndone: true, effectOutside: false },
    // It is written once, at the setup, and destroys nothing.
    asksPassword: false,
    applies: "one",
    target: null,
    dryRun: false,
    parse: parseTeam,
  }),
  "record_team",
);

export const profiles: Op<Nothing, { readonly profiles: ProfileChoice }, never, "look"> = settled(
  declareOp<Nothing, "one", { readonly profiles: ProfileChoice }, never, "look">({
    owner: INSTANCE_NAME,
    name: "team_profiles",
    classes: ALL_BUT_STRANGER,
    nature: "look",
    applies: "one",
    target: null,
    dryRun: false,
    parse: takesNothing,
    model: tells("Read the jurisdiction profiles the team works under."),
  }),
  "team_profiles",
);

export const chooseProfiles: Op<
  { readonly profiles: readonly string[] },
  { readonly profiles: ProfileChoice },
  ArgumentsMalformed | NotAnAdministrator | ProfileUnknown | ProfileRepeated,
  "authored"
> = settled(
  declareOp<
    { readonly profiles: readonly string[] },
    "one",
    { readonly profiles: ProfileChoice },
    ArgumentsMalformed | NotAnAdministrator | ProfileUnknown | ProfileRepeated,
    "authored"
  >({
    owner: INSTANCE_NAME,
    name: "choose_profiles",
    classes: SESSION,
    nature: "authored",
    // No entry assigns this act a rung.
    // canon:bw2r6f — An act whose rung is not yet assigned is treated as reasoned
    weight: { rung: "reasoned", neverUndone: false, effectOutside: false },
    applies: "one",
    target: null,
    dryRun: false,
    parse: parseProfiles,
  }),
  "choose_profiles",
);

export const teamZone: Op<Nothing, TeamZone, never, "look"> = settled(
  declareOp<Nothing, "one", TeamZone, never, "look">({
    owner: INSTANCE_NAME,
    name: "team_zone",
    classes: EVERY_CLASS,
    nature: "look",
    applies: "one",
    target: null,
    dryRun: false,
    parse: takesNothing,
    model: tells("Read the team's time zone."),
  }),
  "team_zone",
);

export const setTeamZone: Op<
  { readonly zone: string },
  TeamZone,
  ArgumentsMalformed | NotAnAdministrator | ZoneUnknown,
  "authored"
> = settled(
  declareOp<
    { readonly zone: string },
    "one",
    TeamZone,
    ArgumentsMalformed | NotAnAdministrator | ZoneUnknown,
    "authored"
  >({
    owner: INSTANCE_NAME,
    name: "set_team_zone",
    classes: SESSION,
    nature: "authored",
    // No entry assigns this act a rung.
    // canon:bw2r6f — An act whose rung is not yet assigned is treated as reasoned
    weight: { rung: "reasoned", neverUndone: false, effectOutside: false },
    applies: "one",
    target: null,
    dryRun: false,
    parse: parseZone,
  }),
  "set_team_zone",
);

export const teamFiscalYear: Op<Nothing, TeamFiscalYear, never, "look"> = settled(
  declareOp<Nothing, "one", TeamFiscalYear, never, "look">({
    owner: INSTANCE_NAME,
    name: "team_fiscal_year",
    classes: EVERY_CLASS,
    nature: "look",
    applies: "one",
    target: null,
    dryRun: false,
    parse: takesNothing,
    model: tells("Read when the team's fiscal year starts and how it is named."),
  }),
  "team_fiscal_year",
);

export const setTeamFiscalYear: Op<
  SentFiscalYear,
  TeamFiscalYear,
  ArgumentsMalformed | NotAnAdministrator | FiscalYearMalformed,
  "authored"
> = settled(
  declareOp<
    SentFiscalYear,
    "one",
    TeamFiscalYear,
    ArgumentsMalformed | NotAnAdministrator | FiscalYearMalformed,
    "authored"
  >({
    owner: INSTANCE_NAME,
    name: "set_team_fiscal_year",
    classes: SESSION,
    nature: "authored",
    // No entry assigns this act a rung.
    // canon:bw2r6f — An act whose rung is not yet assigned is treated as reasoned
    weight: { rung: "reasoned", neverUndone: false, effectOutside: false },
    applies: "one",
    target: null,
    dryRun: false,
    parse: parseFiscalYear,
  }),
  "set_team_fiscal_year",
);

/** The bar as sent, before its letters are checked. */
type SentBar = {
  readonly bar: { readonly capture: string | null; readonly connection: string | null } | null;
  readonly reason: string;
};

function parseBar(input: unknown): Outcome<SentBar, ArgumentsMalformed> {
  const bar = memberOf(input, "bar");
  const reason = memberOf(input, "reason");
  if (typeof reason !== "string") return { ok: false, code: "arguments_malformed" };
  if (bar === null) return { ok: true, value: { bar, reason } };
  const capture = memberOf(bar, "capture");
  const connection = memberOf(bar, "connection");
  return (capture === null || typeof capture === "string") && (connection === null || typeof connection === "string")
    ? { ok: true, value: { bar: { capture, connection }, reason } }
    : { ok: false, code: "arguments_malformed" };
}

export const teamDefaultBar: Op<Nothing, { readonly standard: TeamBarSet | null }, never, "look"> = settled(
  declareOp<Nothing, "one", { readonly standard: TeamBarSet | null }, never, "look">({
    owner: INSTANCE_NAME,
    name: "team_default_bar",
    classes: ALL_BUT_STRANGER,
    nature: "look",
    applies: "one",
    target: null,
    dryRun: false,
    parse: takesNothing,
    model: tells("Read the standard of evidence the team offers a project that has declared none."),
  }),
  "team_default_bar",
);

type BarCode = ArgumentsMalformed | NotAnAdministrator | BarMalformed | ReasonMalformed;

export const setTeamDefaultBar: Op<SentBar, { readonly standard: TeamBarSet | null }, BarCode, "authored"> = settled(
  declareOp<SentBar, "one", { readonly standard: TeamBarSet | null }, BarCode, "authored">({
    owner: INSTANCE_NAME,
    name: "set_team_default_bar",
    classes: SESSION,
    nature: "authored",
    // No entry assigns this act a rung.
    // canon:bw2r6f — An act whose rung is not yet assigned is treated as reasoned
    weight: { rung: "reasoned", neverUndone: false, effectOutside: false },
    applies: "one",
    target: null,
    dryRun: false,
    parse: parseBar,
  }),
  "set_team_default_bar",
);

export const teamDescription: Op<Nothing, { readonly description: TeamDescription | null }, never, "look"> = settled(
  declareOp<Nothing, "one", { readonly description: TeamDescription | null }, never, "look">({
    owner: INSTANCE_NAME,
    name: "team_description",
    classes: EVERY_CLASS,
    nature: "look",
    applies: "one",
    target: null,
    dryRun: false,
    parse: takesNothing,
    model: tells("Read what kind of team this is, what it focuses on and why it exists, in its own words."),
  }),
  "team_description",
);

type DescriptionCode =
  ArgumentsMalformed | NotAnAdministrator | TeamKindUnknown | TeamTextMalformed | TeamTextOver | PublicUnwarned;

export const setTeamDescription: Op<
  SentDescription,
  { readonly description: TeamDescription | null },
  DescriptionCode,
  "authored"
> = settled(
  declareOp<SentDescription, "one", { readonly description: TeamDescription | null }, DescriptionCode, "authored">({
    owner: INSTANCE_NAME,
    name: "set_team_description",
    classes: SESSION,
    nature: "authored",
    // No entry assigns this act a rung.
    // canon:bw2r6f — An act whose rung is not yet assigned is treated as reasoned
    weight: { rung: "reasoned", neverUndone: false, effectOutside: false },
    applies: "one",
    target: null,
    dryRun: false,
    parse: parseDescription,
  }),
  "set_team_description",
);

export const instanceReport: Op<Nothing, readonly PartReport[], never, "look"> = settled(
  declareOp<Nothing, "one", readonly PartReport[], never, "look">({
    owner: INSTANCE_NAME,
    name: "instance_report",
    classes: ALL_BUT_STRANGER,
    nature: "look",
    applies: "one",
    target: null,
    dryRun: false,
    parse: takesNothing,
    model: tells("Read the versions and readiness of the instance's parts."),
  }),
  "instance_report",
);
