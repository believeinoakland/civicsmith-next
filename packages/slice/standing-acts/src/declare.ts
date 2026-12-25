// What this package declares: itself, and its ops with the parsers their arguments enter by from outside. A parser
// checks each argument's type and answers it with its own fields alone; what each says is judged by the op.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  declareOp,
  type LookNature,
  type ModelUse,
  type Op,
  type Rung,
} from "@civicsmith/kernel-ops";
import type { CorpusScope, PackageDeclaration } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { NAMED_REQUEST_ID, SWEEP_ID, WATCH_ID } from "./ids.ts";
import { MODEL_USES } from "./model-uses.ts";
import { named, PACKAGE_NAME } from "./names.ts";
import { accept, must, refuse } from "./outcome.ts";
import { expungeGround, isObject, keysAre, standingWordsItem } from "./shapes.ts";
import { TABLES } from "./tables.ts";

// canon:kgdkx4 — The corpus: captures, their text and the text index, team-wide and append-only
export const STANDING_ACTS_PACKAGE: PackageDeclaration<CorpusScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "corpus",
  tables: TABLES,
  idKinds: Object.freeze([WATCH_ID, NAMED_REQUEST_ID, SWEEP_ID]),
  dependsOn: Object.freeze(
    [
      "intake-capture",
      "intake-fetch",
      "kernel-authority",
      "kernel-grammar",
      "kernel-notice",
      "kernel-ops",
      "kernel-record",
      "kernel-scheduler",
      "kernel-store",
    ].map((name) => named(`@civicsmith/${name}`)),
  ),
}) as PackageDeclaration<CorpusScope>;

// ---- parsers ----

type Args<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
type Parsed<A> = Outcome<A, "arguments_malformed">;

/** A reader of one argument: its value, or `undefined` for one that is not of its type. */
type Field<T> = (value: unknown) => T | undefined;

const text: Field<string> = (value) => (typeof value === "string" ? value : undefined);
const number: Field<number> = (value) => (typeof value === "number" && Number.isFinite(value) ? value : undefined);
const orNull =
  <T>(field: Field<T>): Field<T | null> =>
  (value) =>
    value === null ? null : field(value);

/** A parser for arguments of the given fields: an object holding each of them, of its type, and nothing else. */
function parser<A extends object>(fields: { readonly [K in keyof A]-?: Field<A[K]> }): (input: unknown) => Parsed<A> {
  return (input) => {
    if (!isObject(input) || !keysAre(input, Object.keys(fields))) return refuse("arguments_malformed");
    const out: { [key: string]: unknown } = {};
    for (const [key, field] of Object.entries<Field<unknown>>(fields)) {
      const value = field(input[key]);
      if (value === undefined) return refuse("arguments_malformed");
      out[key] = value;
    }
    return accept(out as A);
  };
}

const paged = { after: orNull(text), limit: number };

// ---- ops ----

/** The kind of object an act on a watch, a request or a sweep names. */
export const TARGET = "standing_act";

/** Declares an act of a member's in their own session. The terminal one, an expunging, can never be undone and asks for
 *  the password. */
function authored<A, T extends JsonValue, Codes extends string>(
  name: string,
  rung: Rung,
  parse: (input: unknown) => Outcome<A, Codes>,
  target: typeof TARGET | null = null,
): Op<A, T, Codes, AuthoredNature> {
  const isTerminal = rung === "terminal";
  return must(
    declareOp<A, "one", T, Codes, AuthoredNature>({
      owner: PACKAGE_NAME,
      name,
      classes: ["interface"],
      applies: "one",
      target,
      dryRun: false,
      nature: "authored",
      weight: { rung, neverUndone: isTerminal, effectOutside: false },
      ...(isTerminal ? { asksPassword: true } : {}),
      parse,
    }),
    `the op ${name}`,
  );
}

/** Declares a look, a member's and the assistant's. */
function look<A, T extends JsonValue, Codes extends string>(
  name: keyof typeof MODEL_USES,
  parse: (input: unknown) => Outcome<A, Codes>,
): Op<A, T, Codes, LookNature> {
  const model: ModelUse = MODEL_USES[name];
  return must(
    declareOp<A, "one", T, Codes, LookNature>({
      owner: PACKAGE_NAME,
      name,
      classes: ["interface", "assistant"],
      applies: "one",
      target: null,
      dryRun: false,
      nature: "look",
      parse,
      model,
    }),
    `the op ${name}`,
  );
}

// ---- any act ----

export const stopAct: typeof C.stopAct = authored(
  "stop_act",
  "reversible",
  parser<Args<typeof C.stopAct>>({ act: text, reason: orNull(text) }),
  TARGET,
);

export const takeOverAct: typeof C.takeOverAct = authored(
  "take_over_act",
  "reversible",
  parser<Args<typeof C.takeOverAct>>({ act: text }),
  TARGET,
);

export const actHistory: typeof C.actHistory = look(
  "act_history",
  parser<Args<typeof C.actHistory>>({ act: text, ...paged }),
);

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
export const expungeStandingWords: typeof C.expungeStandingWords = authored(
  "expunge_standing_words",
  "terminal",
  parser<Args<typeof C.expungeStandingWords>>({
    item: (value) => standingWordsItem(value) ?? undefined,
    ground: (value) => expungeGround(value) ?? undefined,
  }),
);

// ---- the pause ----

// canon:bw2r6f — An act whose rung is not yet assigned is treated as reasoned
export const pauseFetching: typeof C.pauseFetching = authored(
  "pause_fetching",
  "reasoned",
  parser<Args<typeof C.pauseFetching>>({ reason: orNull(text) }),
);

// The pause is put back by `pauseFetching`.
// canon:21ce86 — The rungs, in order: reversible, reasoned, terminal, attested, irreversible
// canon:2044b9 — A rung is read off what the system enforces, and the system assigns and publishes it
export const resumeFetching: typeof C.resumeFetching = authored(
  "resume_fetching",
  "reversible",
  parser<Args<typeof C.resumeFetching>>({}),
);

export const fetchingPauses: typeof C.fetchingPauses = look(
  "fetching_pauses",
  parser<Args<typeof C.fetchingPauses>>(paged),
);
