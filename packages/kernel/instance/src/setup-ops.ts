// The ops of what a team settles as it is set up, as declared: the places held and one that is not, what the places
// chosen give (whom to turn to, deadline rules, kinds of proceeding, response statuses, what their records law asks), the team's languages, and whether
// members are told what a court can reach.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { type CallerClass, declareOp, type ModelUse, type Op, type Weight } from "@civicsmith/kernel-ops";
import type * as C from "../contract.ts";
import { listOfStrings } from "./checks.ts";
import { INSTANCE_NAME, settled } from "./declaration.ts";
import { EVERY_CLASS, memberOf, type Nothing, SESSION, SETTING, takesNothing, tells } from "./ops.ts";

type Parsed<A, K extends string> = (input: unknown) => Outcome<A, K>;

/** Every op here acts on nothing in particular, with no dry run. */
const common = { owner: INSTANCE_NAME, applies: "one", target: null, dryRun: false } as const;

const looks = <T extends JsonValue, K extends string = never>(
  name: string,
  classes: readonly CallerClass[],
  model?: ModelUse,
): Op<Nothing, T, K, "look"> =>
  settled(
    declareOp<Nothing, "one", T, K, "look">({
      ...common,
      name,
      classes,
      nature: "look",
      parse: takesNothing,
      model,
    }),
    name,
  );

const acts = <A, T extends JsonValue, K extends string>(
  name: string,
  weight: Weight,
  parse: Parsed<A, K>,
): Op<A, T, K, "authored"> =>
  settled(
    declareOp<A, "one", T, K, "authored">({ ...common, name, classes: SESSION, nature: "authored", weight, parse }),
    name,
  );

/** The act records only what the caller was shown, for the caller alone. */
const OWN: Weight = { rung: null, ground: "own_settings", neverUndone: false, effectOutside: false };

const malformed = { ok: false, code: "arguments_malformed" } as const;

export const heldPlaces: typeof C.heldPlaces = looks("held_places", SESSION);
export const wantedPlace: typeof C.wantedPlace = looks("wanted_place", SESSION);
export const placesToTurnTo: typeof C.placesToTurnTo = looks("places_to_turn_to", SESSION);
export const deadlineRules: typeof C.deadlineRules = looks("deadline_rules", SESSION);
export const proceedingKinds: typeof C.proceedingKinds = looks("proceeding_kinds", SESSION);
export const responseStatuses: typeof C.responseStatuses = looks("response_statuses", SESSION);
export const recordsHelp: typeof C.recordsHelp = looks("records_help", SESSION);
export const teamLanguages: typeof C.teamLanguages = looks(
  "team_languages",
  EVERY_CLASS,
  tells("Read the languages the team says its members read."),
);
export const courtNotice: typeof C.courtNotice = looks("court_notice", SESSION);

export const nameWantedPlace: typeof C.nameWantedPlace = acts("name_wanted_place", SETTING, (input) => {
  const name = memberOf(input, "name");
  return name === null || typeof name === "string" ? { ok: true, value: { name } } : malformed;
});

export const setTeamLanguages: typeof C.setTeamLanguages = acts("set_team_languages", SETTING, (input) => {
  const languages = listOfStrings(memberOf(input, "languages"));
  return languages === null ? malformed : { ok: true, value: { languages } };
});

export const setCourtNotice: typeof C.setCourtNotice = acts("set_court_notice", SETTING, (input) => {
  const tell = memberOf(input, "tell");
  return typeof tell === "boolean" ? { ok: true, value: { tell } } : malformed;
});

export const toldOfCourt: typeof C.toldOfCourt = acts("told_of_court", OWN, (input) => {
  const occasion = memberOf(input, "occasion");
  return typeof occasion === "string" ? { ok: true, value: { occasion } } : malformed;
});
