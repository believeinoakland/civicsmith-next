// What fetch declares: its package, and its ops with the parsers their arguments enter by from outside. A parser checks
// only each argument's type; what each holds is judged by the op.
import type { ArgumentsMalformed } from "@civicsmith/kernel-authority";
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  type CallerClass,
  declareOp,
  type LookNature,
  type ModelUse,
  type Op,
  type Weight,
} from "@civicsmith/kernel-ops";
import type { CorpusScope, PackageDeclaration } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { OWN_BROWSER_COSTS } from "./hand-over.ts";
import { ARCHIVE_SAVING_USE } from "./model-uses.ts";
import { named, PACKAGE_NAME } from "./names.ts";
import { accept, must, refuse } from "./outcome.ts";
import { TABLES } from "./tables.ts";

export const FETCH_PACKAGE: PackageDeclaration<CorpusScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "corpus",
  tables: TABLES,
  idKinds: Object.freeze([]),
  dependsOn: Object.freeze(
    ["grammar", "store", "ops", "scheduler", "credentials", "authority", "provenance"].map((kernel) =>
      named(`@civicsmith/kernel-${kernel}`),
    ),
  ),
}) as PackageDeclaration<CorpusScope>;

// ---- parsers ----

type Args<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
type Check = (value: unknown) => boolean;

const isObject = (value: unknown): value is { readonly [key: string]: unknown } =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Whether a value is text that reads back as it was given: a lone surrogate is stored as another character. */
const text: Check = (value) => typeof value === "string" && !/\p{Surrogate}/u.test(value);
const orNull =
  (check: Check): Check =>
  (value) =>
    value === null || check(value);
const figure: Check = (value) => typeof value === "number" && !Number.isNaN(value);
const flag: Check = (value) => typeof value === "boolean";
const oneOf =
  (words: readonly string[]): Check =>
  (value) =>
    typeof value === "string" && words.includes(value);
const list =
  (check: Check): Check =>
  (value) =>
    Array.isArray(value) && value.every(check);

/** Whether a value is an object holding each of the fields given, of its type, and nothing else. */
const fields =
  (checks: Readonly<Record<string, Check>>): Check =>
  (value) =>
    isObject(value) &&
    Object.keys(value).length === Object.keys(checks).length &&
    Object.entries(checks).every(([key, check]) => Object.hasOwn(value, key) && check(value[key]));

const password = fields({ kind: oneOf(["password"]), name: text, password: text });
const key = fields({ kind: oneOf(["key"]), header: text, key: text });

function parser<A>(checks: Readonly<Record<string, Check>>): (input: unknown) => Outcome<A, ArgumentsMalformed> {
  const check = fields(checks);
  return (input) => (check(input) ? accept(input as A) : refuse("arguments_malformed"));
}

// ---- ops ----

/** An act whose effect stays here and can be set right by another. */
const REVERSIBLE: Weight = { rung: "reversible", neverUndone: false, effectOutside: false };
/** An act that keeps what an outside service answered; `effectOutside` where asking tells another party something nothing
 *  here takes back. */
// canon:fxwaxk — An act with no rung states one of four grounds: machinery, who may act, your own settings, or an observation
// canon:1952m5 — An act whose effect cannot be taken back outside the record opens the full dialog, whatever its rung
const observing = (effectOutside: boolean): Weight => ({
  rung: null,
  ground: "observation",
  neverUndone: false,
  effectOutside,
});

const SESSION: readonly CallerClass[] = ["interface"];

type Spec<A, Codes extends string> = {
  readonly name: string;
  readonly classes: readonly CallerClass[];
  readonly parse: (input: unknown) => Outcome<A, Codes>;
};

const common = <A, Codes extends string>(spec: Spec<A, Codes>) => ({
  ...spec,
  owner: PACKAGE_NAME,
  applies: "one" as const,
  target: null,
  dryRun: false,
});

const lookOp = <A, T extends JsonValue, Codes extends string>(
  spec: Spec<A, Codes> & { readonly model?: ModelUse },
): Op<A, T, Codes, LookNature> =>
  must(declareOp<A, "one", T, Codes, LookNature>({ ...common(spec), nature: "look" }), `the op ${spec.name}`);

const authoredOp = <A, T extends JsonValue, Codes extends string>({
  weight,
  ...spec
}: Spec<A, Codes> & { readonly weight: Weight }): Op<A, T, Codes, AuthoredNature> =>
  must(
    declareOp<A, "one", T, Codes, AuthoredNature>({ ...common(spec), nature: "authored", weight }),
    `the op ${spec.name}`,
  );

// canon:6xms4q — Every signed-in member may see what the governor is holding; among signed-in people only the founder changes an appetite
export const hostPaces: typeof C.hostPaces = lookOp({
  name: "host_paces",
  classes: ["interface", "operator"],
  parse: parser({}),
});

// canon:tw15x6 — Administrators do not run the copy
export const setHostAppetite: typeof C.setHostAppetite = authoredOp({
  name: "set_host_appetite",
  classes: ["interface", "operator"],
  weight: REVERSIBLE,
  parse: parser({ host: text, perMinute: orNull(figure) }),
});

export const supplySourceLogin: typeof C.supplySourceLogin = authoredOp({
  name: "supply_source_login",
  classes: SESSION,
  weight: REVERSIBLE,
  parse: parser({
    host: text,
    whose: oneOf(["own", "team"]),
    login: (value) => password(value) || key(value),
    charge: orNull(text),
  }),
});

export const sourceLogins: typeof C.sourceLogins = lookOp({
  name: "source_logins",
  classes: SESSION,
  parse: parser({}),
});

export const withdrawSourceLogin: typeof C.withdrawSourceLogin = authoredOp({
  name: "withdraw_source_login",
  classes: SESSION,
  weight: { rung: "terminal", neverUndone: false, effectOutside: false },
  parse: parser({ login: text }),
});

export const beginOwnBrowserFetch: typeof C.beginOwnBrowserFetch = authoredOp({
  name: "begin_own_browser_fetch",
  classes: SESSION,
  weight: observing(true),
  parse: parser<Args<typeof C.beginOwnBrowserFetch>>({
    address: () => true,
    costsShown: list(oneOf(OWN_BROWSER_COSTS)),
  }),
});

export const archiveSaving: typeof C.archiveSaving = lookOp({
  name: "archive_saving",
  classes: ["interface", "assistant"],
  model: ARCHIVE_SAVING_USE,
  parse: parser({}),
});

export const setArchiveSaving: typeof C.setArchiveSaving = authoredOp({
  name: "set_archive_saving",
  classes: SESSION,
  weight: REVERSIBLE,
  parse: parser({ on: flag }),
});

export const requestTimestamp: typeof C.requestTimestamp = authoredOp({
  name: "request_timestamp",
  classes: SESSION,
  weight: observing(false),
  parse: parser({ capture: text }),
});

// canon:n22xc8 — Anything that becomes visible outside the team says so at the moment it is taken
export const requestArchiveSave: typeof C.requestArchiveSave = authoredOp({
  name: "request_archive_save",
  classes: SESSION,
  weight: observing(true),
  parse: parser({ capture: text }),
});
