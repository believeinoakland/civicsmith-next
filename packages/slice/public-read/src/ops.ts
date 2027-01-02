// The package's ops as declared: who each admits, what it weighs, what it tells a model, and the parser its arguments
// enter by.
import { type Id, type JsonValue, type Outcome, parseSha256, type Sha256Hex } from "@civicsmith/kernel-grammar";
import { type CallerClass, declareOp, type ModelUse, type Op, shapes, type Weight } from "@civicsmith/kernel-ops";
import type * as Contract from "../contract.ts";
import type { ArgumentsMalformed, TeamAccount, TeamKind } from "../contract.ts";
import { accept, must, refuse } from "./outcome.ts";
import { isCase, isQuestion } from "./paths.ts";
import { PACKAGE_NAME } from "./tables.ts";

type Nothing = Record<never, never>;
type Args = Readonly<Record<string, unknown>>;
type Parsed<A> = Outcome<A, ArgumentsMalformed>;

const EVERY_CLASS: readonly CallerClass[] = ["interface", "assistant", "stranger", "scheduler", "operator"];
// A member acts only through their own signed-in session; whether it administers is read from its sight in the handler,
// before anything it sent is judged beyond its form.
const SESSION: readonly CallerClass[] = ["interface"];

const isRow = (value: unknown): value is Args => typeof value === "object" && value !== null && !Array.isArray(value);
// Half of a pair of code units is no character, and no text once it is written as UTF-8.
const isText = (value: unknown): value is string => typeof value === "string" && !/\p{Cs}/u.test(value);
const isTextOrNull = (value: unknown): value is string | null => value === null || isText(value);
const isCount = (value: unknown): value is number => Number.isSafeInteger(value) && (value as number) >= 1;

const takesNothing = (): Outcome<Nothing, never> => accept({});

/** A parser that takes an object, of which `read` makes the arguments, or `null` where one is not of its type. */
const reading =
  <A>(read: (given: Args) => A | null) =>
  (input: unknown): Parsed<A> => {
    const args = isRow(input) ? read(input) : null;
    return args === null ? refuse("arguments_malformed") : accept(args);
  };

const isNumber = (value: unknown): value is number => typeof value === "number";

// ---- the public face ----

type SetOp<A, T extends JsonValue, C extends string> = Op<
  A,
  T,
  ArgumentsMalformed | Contract.NotAnAdministrator | C,
  "authored"
>;

const set = <A, T extends JsonValue, C extends string>(
  name: string,
  effectOutside: boolean,
  parse: (input: unknown) => Parsed<A>,
): SetOp<A, T, C> =>
  must(
    declareOp<A, "one", T, ArgumentsMalformed | Contract.NotAnAdministrator | C, "authored">({
      owner: PACKAGE_NAME,
      name,
      classes: SESSION,
      nature: "authored",
      // The same act sets each back. A disclosure that was read cannot be unread, and its weight says so.
      // canon:2044b9 — A rung is read off what the system enforces, and the system assigns and publishes it
      // canon:1952m5 — An act whose effect cannot be taken back outside the record opens the full dialog, whatever its rung
      weight: { rung: "reversible", neverUndone: false, effectOutside } satisfies Weight,
      applies: "one",
      target: null,
      dryRun: false,
      parse,
    }),
    name,
  );

const textOf = <K extends string>(key: K) =>
  reading((given) => {
    const value = given[key];
    return isTextOrNull(value) ? ({ [key]: value } as { readonly [N in K]: string | null }) : null;
  });

export const setDisplayName: typeof Contract.setDisplayName = set("set_display_name", false, textOf("name"));
export const declareStake: typeof Contract.declareStake = set("declare_team_stake", true, textOf("says"));
export const setLogo: typeof Contract.setLogo = set("set_logo", false, textOf("picture"));
export const claimDomain: typeof Contract.claimDomain = set("claim_domain", false, textOf("host"));

const NAMED_KINDS: Readonly<Record<Extract<TeamKind, string>, true>> = {
  professional: true,
  issue_specific: true,
  neighborhood_or_community: true,
  catch_all: true,
};

function kindOf(given: unknown): TeamKind | null {
  if (typeof given === "string") return Object.hasOwn(NAMED_KINDS, given) ? (given as TeamKind) : null;
  return isRow(given) && Object.keys(given).length === 1 && isText(given["inItsWords"])
    ? { inItsWords: given["inItsWords"] }
    : null;
}

/** A list that has something in it, `null` where the team shows none, or `undefined` for what is neither. */
function listOf<T>(given: unknown, read: (one: unknown) => T | null): readonly [T, ...T[]] | null | undefined {
  if (given === null) return null;
  if (!Array.isArray(given)) return undefined;
  const items = given.map(read);
  return items.length > 0 && items.every((one) => one !== null)
    ? (items as unknown as readonly [T, ...T[]])
    : undefined;
}

function accountOf(given: unknown): TeamAccount | null {
  if (!isRow(given)) return null;
  const kinds = listOf(given["kinds"], kindOf);
  const focus = listOf(given["focus"], (one) => (isText(one) ? one : null));
  const { why } = given;
  return kinds === undefined || focus === undefined || !isTextOrNull(why) ? null : { kinds, focus, why };
}

export const showAccount: typeof Contract.showAccount = set(
  "show_account",
  true,
  reading(({ account, warned }) => {
    const read = accountOf(account);
    return read === null || typeof warned !== "boolean" ? null : { account: read, warned };
  }),
);
// Nothing leaves by it, so it is an op of its own: a weight is an op's, whatever its arguments.
export const takeAccountOff: typeof Contract.takeAccountOff = must(
  declareOp<Nothing, "one", { readonly account: null }, Contract.NotAnAdministrator, "authored">({
    owner: PACKAGE_NAME,
    name: "take_account_off",
    classes: SESSION,
    nature: "authored",
    weight: { rung: "reversible", neverUndone: false, effectOutside: false },
    applies: "one",
    target: null,
    dryRun: false,
    parse: takesNothing,
  }),
  "take_account_off",
);

export const checkDomain: typeof Contract.checkDomain = must(
  declareOp<
    Nothing,
    "one",
    Contract.DomainAsked<Contract.DomainClaim>,
    Contract.NotAnAdministrator | Contract.DomainUnclaimed,
    "authored"
  >({
    owner: PACKAGE_NAME,
    name: "check_domain",
    classes: SESSION,
    nature: "authored",
    // canon:fxwaxk — An act with no rung states one of four grounds: machinery, who may act, your own settings, or an observation
    weight: { rung: null, ground: "observation", neverUndone: false, effectOutside: false },
    applies: "one",
    target: null,
    dryRun: false,
    parse: takesNothing,
  }),
  "check_domain",
);

export const identitySettings: typeof Contract.identitySettings = must(
  declareOp<Nothing, "one", Contract.IdentitySettings, never, "look">({
    owner: PACKAGE_NAME,
    name: "identity_settings",
    classes: SESSION,
    nature: "look",
    applies: "one",
    target: null,
    dryRun: false,
    parse: takesNothing,
  }),
  "identity_settings",
);

// ---- the public reads ----

// canon:gpxv9c — The public reads need no credential and are answered from the published record only
// canon:4j877t — Every capability is an op, and the interface and the assistant are two clients of the same ops
const look = <A, T extends JsonValue, C extends string>(
  name: string,
  parse: (input: unknown) => Outcome<A, C>,
  model: ModelUse,
): Op<A, T, C, "look"> =>
  must(
    declareOp<A, "one", T, C, "look">({
      owner: PACKAGE_NAME,
      name,
      classes: EVERY_CLASS,
      nature: "look",
      applies: "one",
      target: null,
      dryRun: false,
      parse,
      model,
    }),
    name,
  );

const CASE = shapes.text("The id of a published case.");
const EDITION = shapes.whole("The number of the edition.", { least: 1 });
const AFTER = shapes.orNull(
  shapes.text("The position a page of this same list gave as its next, or null for the start."),
);
const LIMIT = shapes.whole("The most items to answer.", { least: 1, most: 100 });
const asks = (purpose: string, fields: Parameters<typeof shapes.record>[1] = {}): ModelUse => ({
  purpose,
  args: shapes.record("What is asked for.", fields),
});

export const readTeamPage: typeof Contract.readTeamPage = look(
  "read_team_page",
  takesNothing,
  asks("Read the team's own public page: who it is, as far as it chose to say, and its public signing keys."),
);

export const listCases: typeof Contract.listCases = look(
  "list_cases",
  reading(({ project, after, limit }) =>
    isTextOrNull(project) && isTextOrNull(after) && isNumber(limit)
      ? { project: project as Id<string> | null, after, limit }
      : null,
  ),
  asks("List the cases the team has published, the most recent first.", {
    project: shapes.orNull(shapes.text("The id of the project whose cases to list, or null for every one.")),
    after: AFTER,
    limit: LIMIT,
  }),
);

export const readCase: typeof Contract.readCase = look(
  "read_case",
  reading(({ case: of, edition }) =>
    isCase(of) && (edition === null || isCount(edition)) ? { case: of, edition } : null,
  ),
  asks("Read a published case: its text, how each finding opens, its signatures, its editions and its case file.", {
    case: CASE,
    edition: shapes.orNull(EDITION),
  }),
);

export const readCaseWords: typeof Contract.readCaseWords = look(
  "read_case_words",
  reading(({ case: of, edition, from }) =>
    isCase(of) && (edition === null || isCount(edition)) && isTextOrNull(from) ? { case: of, edition, from } : null,
  ),
  asks(
    "Read the words of a published case, a few parts at a time, each under its heading. `id` names the case with the edition read; `standing` says whether that edition is withdrawn, and which is the newest where there is a newer.",
    {
      case: CASE,
      edition: shapes.orNull(EDITION),
      from: shapes.orNull(shapes.text("What the answer before gave as its next, or null for the start.")),
    },
  ),
);

export const readPublishedFinding: typeof Contract.readPublishedFinding = look(
  "read_published_finding",
  reading(({ question, after, limit }) =>
    isQuestion(question) && isTextOrNull(after) && isNumber(limit) ? { question, after, limit } : null,
  ),
  asks("Read what each published edition that has a question as a finding says of it.", {
    question: shapes.text("The id of the question."),
    after: AFTER,
    limit: LIMIT,
  }),
);

export const readDocket: typeof Contract.readDocket = look(
  "read_docket",
  reading(({ case: of, after, limit }) =>
    isCase(of) && isTextOrNull(after) && isNumber(limit) ? { case: of, after, limit } : null,
  ),
  asks("Read a published case's public docket, oldest entry first.", { case: CASE, after: AFTER, limit: LIMIT }),
);

export const readDocketEntry: typeof Contract.readDocketEntry = look(
  "read_docket_entry",
  reading(({ case: of, entry }) => (isCase(of) && isCount(entry) ? { case: of, entry } : null)),
  asks("Read one entry of a published case's public docket.", {
    case: CASE,
    entry: shapes.whole("The entry's number.", { least: 1 }),
  }),
);

export const readOpenedSeals: typeof Contract.readOpenedSeals = look(
  "read_opened_seals",
  reading(({ case: of, edition, after, limit }) =>
    isCase(of) && isCount(edition) && isTextOrNull(after) && isNumber(limit)
      ? { case: of, edition, after, limit }
      : null,
  ),
  asks("Read the weekly seals of the team's work that were opened for an edition of a published case.", {
    case: CASE,
    edition: EDITION,
    after: AFTER,
    limit: LIMIT,
  }),
);

/** A digest given in capitals or not, as the one form a digest is kept in, or `null`. */
export function digestOf(given: unknown): Sha256Hex | null {
  const read = parseSha256(typeof given === "string" ? given.toLowerCase() : given);
  return read.ok ? read.value : null;
}

export const checkFingerprint: typeof Contract.checkFingerprint = look(
  "check_fingerprint",
  reading(({ sha256 }) => (digestOf(sha256) === null ? null : { sha256: sha256 as string })),
  asks("Check whether the team published a file of a given SHA-256 fingerprint, and where.", {
    sha256: shapes.text("The fingerprint: 64 hexadecimal characters."),
  }),
);

export const readCheckerPage: typeof Contract.readCheckerPage = look(
  "read_checker_page",
  takesNothing,
  asks("Read what anyone needs to check a published case without the team: the checker's program and the formats."),
);
