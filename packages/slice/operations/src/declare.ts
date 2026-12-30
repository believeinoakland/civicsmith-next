// What operations declares: its package, and its ops with the parsers their arguments enter by from
// outside. A parser checks each argument's type and answers it with its own fields alone; what each says is judged by
// the op.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  declareOp,
  type Ground,
  type LookNature,
  type ModelUse,
  type Op,
  type Rung,
} from "@civicsmith/kernel-ops";
import type { CorpusScope, PackageDeclaration } from "@civicsmith/kernel-store";
import { FREQUENCIES } from "@civicsmith/slice-standing-acts";
import type * as C from "../contract.ts";
import { ARCHIVE_SAVES, isObject, PAGES_AS } from "./fields.ts";
import { MODEL_USES } from "./model-uses.ts";
import { named, PACKAGE_NAME } from "./names.ts";
import { accept, must, refuse } from "./outcome.ts";
import { frequencyReason, keysAre } from "./shapes.ts";
import { TABLES } from "./tables.ts";

// canon:kgdkx4 — The corpus: captures, their text and the text index, team-wide and append-only
export const OPERATIONS_PACKAGE: PackageDeclaration<CorpusScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "corpus",
  tables: TABLES,
  idKinds: Object.freeze([]),
  dependsOn: Object.freeze(
    [
      "intake-capture",
      "intake-fetch",
      "intake-file-safety",
      "intake-gathering",
      "intake-interpretation",
      "intake-review",
      "intake-text",
      "intake-withholding",
      "kernel-authority",
      "kernel-grammar",
      "kernel-notice",
      "kernel-ops",
      "kernel-record",
      "kernel-scheduler",
      "kernel-store",
      "slice-looks",
      "slice-standing-acts",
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
const truth: Field<boolean> = (value) => (typeof value === "boolean" ? value : undefined);
const orNull =
  <T>(field: Field<T>): Field<T | null> =>
  (value) =>
    value === null ? null : field(value);
const oneOf =
  <T extends string>(words: readonly T[]): Field<T> =>
  (value) =>
    words.find((word) => word === value);
/** An object whose own fields are judged by the op, which says what is wrong with each. */
const loose =
  <T extends object>(): Field<T> =>
  (value) =>
    isObject(value) ? (value as T) : undefined;

/** A parser for arguments of the given fields: an object holding each of them, of its type, and nothing else, but that
 *  those named in `optional` may be left out. */
function parser<A extends object>(
  fields: { readonly [K in keyof A]-?: Field<A[K]> },
  optional: readonly (keyof A)[] = [],
): (input: unknown) => Parsed<A> {
  return (input) => {
    if (!isObject(input)) return refuse("arguments_malformed");
    const stated = Object.entries<Field<unknown>>(fields).filter(
      ([key]) => Object.hasOwn(input, key) || !optional.includes(key as keyof A),
    );
    if (
      !keysAre(
        input,
        stated.map(([key]) => key),
      )
    )
      return refuse("arguments_malformed");
    const out: { [key: string]: unknown } = {};
    for (const [key, field] of stated) {
      const value = field(input[key]);
      if (value === undefined) return refuse("arguments_malformed");
      out[key] = value;
    }
    return accept(out as A);
  };
}

const page = oneOf<C.Watch["page"]>(PAGES_AS as C.Watch["page"][]);
const archiveSave = oneOf<C.Watch["archiveSave"]>(ARCHIVE_SAVES as C.Watch["archiveSave"][]);
const paged = { after: orNull(text), limit: number };

// ---- ops ----

/** The kind of object an act on a watch or a request names. */
export const TARGET = "standing_act";

type Weighed = { readonly rung: Rung } | { readonly rung: null; readonly ground: Ground };
const rung = (of: Rung): Weighed => ({ rung: of });

/** Declares an act of a member's in their own session. `reaches` says that its effect cannot be taken back outside. */
function authored<A, T extends JsonValue, Codes extends string>(
  name: string,
  weight: Weighed,
  parse: (input: unknown) => Outcome<A, Codes>,
  more: { readonly on?: typeof TARGET; readonly reaches?: true } = {},
): Op<A, T, Codes, AuthoredNature> {
  return must(
    declareOp<A, "one", T, Codes, AuthoredNature>({
      owner: PACKAGE_NAME,
      name,
      classes: ["interface"],
      applies: "one",
      target: more.on ?? null,
      dryRun: false,
      nature: "authored",
      weight: { ...weight, neverUndone: false, effectOutside: more.reaches === true },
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

const ON = { on: TARGET } as const;

// ---- looks ----

export const looksFor: typeof C.looksFor = look("looks_for", parser<Args<typeof C.looksFor>>({ act: text, ...paged }));

// canon:5x3e2t — Check a source now
// canon:fxwaxk — An act with no rung states one of four grounds: machinery, who may act, your own settings, or an observation
export const checkNow: typeof C.checkNow = authored(
  "check_now",
  { rung: null, ground: "observation" },
  parser<Args<typeof C.checkNow>>({ act: text }),
  { ...ON, reaches: true },
);

export const takeVersion: typeof C.takeVersion = authored(
  "take_version",
  rung("reversible"),
  parser<Args<typeof C.takeVersion>>({ act: text, document: text }),
  ON,
);

// ---- watches ----

export const watchDocument: typeof C.watchDocument = authored(
  "watch_document",
  rung("reversible"),
  parser<Args<typeof C.watchDocument>>({
    document: text,
    project: orNull(text),
    page,
    archiveSave,
    until: orNull(text),
  }),
);

export const changeWatch: typeof C.changeWatch = authored(
  "change_watch",
  rung("reversible"),
  parser<Args<typeof C.changeWatch>>({ watch: text, version: text, page, archiveSave }),
  ON,
);

export const setWatchEnd: typeof C.setWatchEnd = authored(
  "set_watch_end",
  rung("reversible"),
  parser<Args<typeof C.setWatchEnd>>({ watch: text, until: orNull(text) }),
  ON,
);

// canon:fbs21p — An address's own frequency is set only by an owner of a project holding a monitored document there, with a reason
export const setFrequency: typeof C.setFrequency = authored(
  "set_frequency",
  rung("reasoned"),
  parser<Args<typeof C.setFrequency>>({
    watch: text,
    frequency: orNull(oneOf(FREQUENCIES)),
    why: (value) => frequencyReason(value) ?? undefined,
  }),
  ON,
);

export const watches: typeof C.watches = look(
  "watches",
  parser<Args<typeof C.watches>>({
    which: oneOf(["all", "running", "due", "not_running", "flagged"]),
    project: orNull(text),
    address: orNull(text),
    document: orNull(text),
    ...paged,
  }),
);

export const readWatch: typeof C.readWatch = look("read_watch", parser<Args<typeof C.readWatch>>({ watch: text }));

// ---- named requests ----

export const plantRequest: typeof C.plantRequest = authored(
  "plant_request",
  rung("reversible"),
  parser<Args<typeof C.plantRequest>>({ fields: loose(), project: orNull(text) }),
);

export const changeRequest: typeof C.changeRequest = authored(
  "change_request",
  rung("reversible"),
  parser<Args<typeof C.changeRequest>>({ request: text, version: text, fields: loose() }),
  ON,
);

export const resumeRequest: typeof C.resumeRequest = authored(
  "resume_request",
  rung("reversible"),
  parser<Args<typeof C.resumeRequest>>({ request: text }),
  ON,
);

export const namedRequests: typeof C.namedRequests = look(
  "named_requests",
  parser<Args<typeof C.namedRequests>>({
    which: oneOf(["all", "running", "due", "not_running", "not_held"]),
    project: orNull(text),
    ...paged,
  }),
);

export const readNamedRequest: typeof C.readNamedRequest = look(
  "read_named_request",
  parser<Args<typeof C.readNamedRequest>>({ request: text }),
);

// ---- sources nobody watches ----

export const proposedWatches: typeof C.proposedWatches = look(
  "proposed_watches",
  parser<Args<typeof C.proposedWatches>>({ project: orNull(text), aside: truth, ...paged }, ["aside"]),
);

export const declineWatch: typeof C.declineWatch = authored(
  "decline_watch",
  rung("reasoned"),
  parser<Args<typeof C.declineWatch>>({ document: text, project: text, reason: text }),
);
