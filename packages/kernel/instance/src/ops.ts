// Instance's ops as declared: who each admits, what it weighs, and the parser its arguments enter by from the door.
import { type Outcome, parseTeamSlug, type TeamSlug, type TeamSlugMalformed } from "@civicsmith/kernel-grammar";
import { type CallerClass, declareOp, type Op } from "@civicsmith/kernel-ops";
import type {
  ArgumentsMalformed,
  NotAnAdministrator,
  PartReport,
  ProducingTeam,
  ProfileChoice,
  ProfileRepeated,
  ProfileUnknown,
  TeamRecorded,
  TeamZone,
  ZoneUnknown,
} from "../contract.ts";
import { checkChoice, listOfStrings } from "./checks.ts";
import { INSTANCE_NAME, settled } from "./declaration.ts";

type Nothing = Record<never, never>;

const EVERY_CLASS: readonly CallerClass[] = ["interface", "assistant", "stranger", "scheduler", "operator"];
const ALL_BUT_STRANGER: readonly CallerClass[] = ["interface", "assistant", "scheduler", "operator"];
// An administrator acts only through their own signed-in session; whether the session administers is read from its
// sight in the handler.
// canon:y830vm — An administrator's powers beyond membership, and nothing else
const SESSION: readonly CallerClass[] = ["interface"];

// A look takes no arguments, so whatever is sent is ignored.
const takesNothing = (): Outcome<Nothing, never> => ({ ok: true, value: {} });

/** Reads the named member of an object sent from outside, or `undefined` when the value is not an object. */
function memberOf(input: unknown, name: string): unknown {
  return typeof input === "object" && input !== null && !Array.isArray(input)
    ? (input as Record<string, unknown>)[name]
    : undefined;
}

function parseTeam(input: unknown): Outcome<{ readonly team: TeamSlug }, ArgumentsMalformed | TeamSlugMalformed> {
  const team = memberOf(input, "team");
  if (typeof team !== "string") return { ok: false, code: "arguments_malformed" };
  const slug = parseTeamSlug(team);
  return slug.ok ? { ok: true, value: { team: slug.value } } : slug;
}

function parseProfiles(
  input: unknown,
): Outcome<{ readonly profiles: ProfileChoice }, ArgumentsMalformed | ProfileUnknown | ProfileRepeated> {
  const ids = listOfStrings(memberOf(input, "profiles"));
  if (ids === null) return { ok: false, code: "arguments_malformed" };
  const choice = checkChoice(ids);
  return choice.ok ? { ok: true, value: { profiles: choice.value } } : choice;
}

function parseZone(input: unknown): Outcome<{ readonly zone: string }, ArgumentsMalformed> {
  const zone = memberOf(input, "zone");
  return typeof zone === "string" ? { ok: true, value: { zone } } : { ok: false, code: "arguments_malformed" };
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
  }),
  "producing_team",
);

export const recordTeam: Op<
  { readonly team: TeamSlug },
  { readonly team: TeamSlug },
  ArgumentsMalformed | TeamSlugMalformed | NotAnAdministrator | TeamRecorded,
  "authored"
> = settled(
  declareOp<
    { readonly team: TeamSlug },
    "one",
    { readonly team: TeamSlug },
    ArgumentsMalformed | TeamSlugMalformed | NotAnAdministrator | TeamRecorded,
    "authored"
  >({
    owner: INSTANCE_NAME,
    name: "record_team",
    classes: SESSION,
    nature: "authored",
    // The record has no way back from it: the team is written once.
    // canon:jzwjqt — An act that can never be undone shows the Irreversible weight, and opens the full dialog where it is not a publication
    weight: { rung: "terminal", neverUndone: true, effectOutside: false },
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
  }),
  "team_profiles",
);

export const chooseProfiles: Op<
  { readonly profiles: ProfileChoice },
  { readonly profiles: ProfileChoice },
  ArgumentsMalformed | NotAnAdministrator | ProfileUnknown | ProfileRepeated,
  "authored"
> = settled(
  declareOp<
    { readonly profiles: ProfileChoice },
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
  }),
  "instance_report",
);
