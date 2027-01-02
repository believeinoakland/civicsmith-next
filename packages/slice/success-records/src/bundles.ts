// The one bundle of this package, a success: its type, its document, and the check that nothing but an act here writes
// one. The document is written from the tables and never read back, but by a search, which is given the bundle alone; so
// the words stand in it too, and whoever takes a text out of `words` has the document written anew (`renewBundle`).
import {
  type FrontMatterFields,
  type FrontMatterValue,
  type Id,
  type ObjectTypeName,
  writeDocument,
} from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type BundleType,
  bundleHistory,
  type CheckSubject,
  CITES,
  cascade,
  declareBundleType,
  type FocusReader,
  flagOn,
  type MechanicalOperation,
  promote,
  readBundle,
  recordReevaluation,
  type VersionKey,
} from "@civicsmith/kernel-record";
import type { Actor, Transaction } from "@civicsmith/kernel-store";
import type { TeamText } from "@civicsmith/slice-find";
import type { Written } from "../contract.ts";
import { SUCCESS_ID } from "./package.ts";
import type { State } from "./state.ts";
import { accept, must, refuse } from "./values.ts";

const TYPE = "success_record" as ObjectTypeName;
const STATE = "recorded";
export const SUCCESS_RECORDS_TYPES: readonly BundleType[] = Object.freeze([
  must(
    declareBundleType(
      TYPE,
      SUCCESS_ID,
      [
        {
          version: 1,
          headings: [],
          machine: { states: [STATE], legacyStates: [], transitions: [], retired: [], lowest: STATE },
        },
      ],
      "own_work",
    ),
    "the type of a success",
  ),
]);
export { TYPE as SUCCESS_TYPE_NAME };

/** What the document of a success holds of its own, beside whom it cites. */
export type Said = {
  readonly project: string;
  readonly about: string;
  readonly changed_on: string;
  readonly replaces: string | null;
  readonly says: string | null;
  readonly sequence: string | null;
  readonly cause: string | null;
  readonly why: string | null;
  readonly labels: readonly (string | null)[];
  /** Whether the statement stands as a machine drafted it, which a search says beside it. */
  readonly machine_written: boolean;
};
const SAID = [
  "project",
  "about",
  "changed_on",
  "replaces",
  "says",
  "sequence",
  "cause",
  "why",
  "labels",
  "machine_written",
] as const;
/** The fields that hold members' words, which an expunging writes anew. */
export const WORDED = ["says", "sequence", "cause", "why", "labels"] as const;

/** Whom the document cites, each once, as what it was first named. */
export type Cites = readonly { readonly target: string; readonly as: "about" | "shown_by" | "cause" | "figure" }[];

/** The document of a success, from what is held of it. The record writes the fields that are its own to state. */
export function documentOf(said: Said, cites: Cites, by: Actor): string {
  const references = [...new Map(cites.toReversed().map((one) => [one.target, one])).values()]
    .toReversed()
    .map(({ target, as }) => ({ kind: CITES as string, target, status: "confirmed", note: as }));
  return writeDocument(
    {
      id: null,
      object_type: TYPE,
      schema: `${TYPE}@1`,
      title: TYPE,
      current_state: STATE,
      prior_state: null,
      created: null,
      last_updated: null,
      produced_by: { mode: "member", by },
      group: null,
      references,
      state_history: [],
      annotations_open: 0,
      reeval_pending: false,
      visuals: [],
      ...(said as unknown as FrontMatterFields),
    },
    "",
  );
}
/** One text for what a document says, by which the check compares it with what an act here means it to. */
export const saidIn = (fields: { readonly [key: string]: FrontMatterValue | undefined } | Said): string =>
  JSON.stringify(SAID.map((name) => (fields as Record<string, unknown>)[name] ?? null));

/** Judges a success's document: it says what the tables hold, or, as it is made, what the act making it states. */
export const onlyFromActs =
  (state: State, said: (success: string) => Said | null) =>
  (subject: CheckSubject): readonly { code: "not_from_its_acts"; severity: "error"; path: string | null }[] => {
    const held = said(subject.id);
    const meant = state.writing ?? (held === null ? null : saidIn(held));
    return meant === saidIn(subject.fields) ? [] : [{ code: "not_from_its_acts", severity: "error", path: null }];
  };

const inline = (text: string) => [{ held: "inline", path: "bundle.md", text, sha256: null } as const];

/** Makes the bundle of a success in the open transaction, seen by those who see its project alone. */
// canon:p61btm — Action's records live in a team-wide scope, each naming its project, and who sees the project sees them
export function makeBundle(state: State, tx: Transaction, ctx: CallContext, said: Said, cites: Cites): Id<"GAIN"> {
  const { record, clock } = state.given;
  state.writing = saidIn(said);
  try {
    const made = promote(record, tx, ctx, {
      target: {
        create: TYPE,
        year: new Date(clock.now()).getUTCFullYear(),
        slug: null,
        restrictedTo: [said.project as Id<string>],
      },
      writer: { writer: "authored" },
      files: inline(documentOf(said, cites, ctx.caller)),
      resolves: [],
    });
    return must(made, "the bundle of a success").bundle as Id<"GAIN">;
  } finally {
    state.writing = null;
  }
}

/** Writes the document of a success anew from the tables, within the transaction that took words out of them. It is the
 *  package's own doing, by the sight of the whole record, since the member may not see all that the success cites. */
export function renewBundle(
  state: State,
  tx: Transaction,
  success: Id<string>,
  document: string,
  operation: MechanicalOperation,
): void {
  const { record, whole } = state.given;
  const base = must(readBundle(record, whole(), success), "a success's bundle").version;
  const target = { bundle: success, base };
  const renewed = promote(record, tx, whole(), {
    target,
    writer: { writer: "mechanical", operation },
    files: inline(document),
    resolves: [],
  });
  must(renewed, "a success's document written anew");
}
/** Every version of a success but the one that stands. */
export function earlierVersions(state: State, success: Id<string>): readonly VersionKey[] {
  const { record, whole } = state.given;
  const live = must(readBundle(record, whole(), success), "a success's bundle").version;
  const versions: VersionKey[] = [];
  for (let after = 0; ; ) {
    const page = must(bundleHistory(record, whole(), success, after, 100), "a success's history");
    versions.push(...page.revisions.map(({ version }) => version).filter((version) => version !== live));
    if (page.revisions.length === 0 || page.next === after) return versions;
    after = page.next;
  }
}

/** Tells what cites a success that another took its place, and clears the record's flag on it: what was under that and
 *  the member who made the other wasn't told of goes on under the other (`flagsLeft` of `successes.ts`). Before the new
 *  one is made: it cites no success. */
// canon:cqpe2q — A cascade flags every direct dependent
export function bundleReplaced(state: State, tx: Transaction, ctx: CallContext, success: Id<string>): void {
  const { record } = state.given;
  must(cascade(record, tx, ctx, { cause: "source_status", source: success }), "the cascade of a success");
  if (must(flagOn(record, ctx, success), "the flag on a success") === null) return;
  const { version } = must(readBundle(record, ctx, success), "a success's bundle");
  must(recordReevaluation(record, tx, ctx, success, version, "replaced"), "the flag on a success settled");
}

/** The project of a success, a hold on which covers it. */
// canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
export const focusReader =
  (projectOf: (success: string) => string | null): FocusReader =>
  (bundle) => {
    const project = projectOf(bundle);
    return project === null ? refuse("focus_unknown") : accept([project as Id<string>]);
  };

/** What a search may know of a success: its statement. Whoever finds it sees the project, and nothing it names is
 *  told. */
// canon:5besgf — Fields and arms are resolved from registries, and the vocabulary a member can use is published
export const SUCCESS_RECORDS_TEAM_TEXTS: readonly TeamText[] = Object.freeze([
  {
    type: TYPE,
    fields: [],
    awaitsReview: [],
    read: ({ fields }) => ({
      title: null,
      parts:
        typeof fields.says === "string"
          ? [{ part: "says", text: fields.says, machineWritten: fields.machine_written === true }]
          : [],
      about: [],
      values: {},
    }),
  },
]);
/** Whether a text stands as a machine drafted it. */
export const machineWrote = (one: Written | null): boolean =>
  one !== null && one.drafted !== null && !one.drafted.edited;
