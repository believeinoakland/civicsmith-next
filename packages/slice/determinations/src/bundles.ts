// The bundle each record is held as: written by a member's own act and never edited but to take a later finding, to go
// on under a later determination, or to lose words that may not be held. Its document holds what the record states, with
// the words of the act that made it, which is where a search reads them; its edges are what the record rests on.
import {
  canonicalJson,
  type Id,
  instantAt,
  type JsonValue,
  type ObjectTypeName,
  sectionOf,
  writeDocument,
} from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type BundleView,
  type CheckSpec,
  CITES,
  type EdgeKind,
  flagOn,
  type GivenFile,
  heldAndVisible,
  promote,
  readBundle,
  recordReevaluation,
  type VersionKey,
} from "@civicsmith/kernel-record";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { TeamText } from "@civicsmith/slice-find";
import type * as C from "../contract.ts";
import {
  type Consequence,
  curesWhere,
  type Determination,
  type SaysConsequence,
  type SaysDetermination,
  type SaysSuccess,
  type Slot,
  type Success,
} from "./held.ts";
import { HEADING, type RecordKind, STATE, TYPES } from "./ids.ts";
import { PACKAGE_NAME } from "./names.ts";
import { accept, must } from "./outcome.ts";
import type { DeterminationsState } from "./state.ts";
import { WORDS } from "./tables.ts";
import { isObject, json, plain } from "./values.ts";

/** The kind of edge from the determination of a later act to the breach it cured. */
export const CURES = { name: "cures", meaning: "the act judged here cured the breach that the target found" } as const;
const RESTS_MEANING = "the record rests on the target";
const LEFT_OPEN_MEANING = "the outcome leaves the target's question open";

/** What a document states. */
type Stated = {
  readonly project: string;
  readonly states: unknown;
  readonly words: readonly { readonly place: string; readonly words: string; readonly machine: boolean }[];
};
type Pointed = { readonly target: string; readonly as: "cites" | "leaves_open" | "cures" };

// ---- what each record names ----

const ofEvidence = (evidence: readonly C.Evidence[]): readonly string[] =>
  evidence.map((one) => ("piece" in one ? one.piece.document : one.question));
const ofFigure = (from: C.FigureRead["from"]): string => ("calculation" in from ? from.calculation : from.fact);
const citing = (targets: readonly string[]): readonly Pointed[] => targets.map((target) => ({ target, as: "cites" }));

// canon:zx7qjw — A determination rests on published, held or accepted findings
export function namesOfDetermination(
  { event, says }: { readonly event: string; readonly says: SaysDetermination },
  cures: readonly string[],
): readonly Pointed[] {
  const rows = says.norms.flatMap((one) => one.rows);
  return [
    ...citing([
      event,
      ...says.shownBy.map(({ document }) => document),
      ...says.rests.flatMap((rest): readonly string[] =>
        rest.from === "accepted"
          ? [rest.finding.imported]
          : [rest.finding, ...(rest.from === "published" ? [rest.at.case] : [])],
      ),
      ...says.norms.map(({ norm }) => norm),
      ...rows.flatMap(({ requires, did }): readonly string[] => [
        requires.document,
        ...(did === null ? [] : ["piece" in did ? did.piece.document : did.calculation]),
      ]),
      ...ofEvidence(says.cause?.shownBy ?? []),
    ]),
    // A question left open is what the determination doesn't rest on: it may be set aside without asking here.
    ...says.norms.flatMap(({ questions }) => questions.map((target) => ({ target, as: "leaves_open" }) as const)),
    ...cures.map((target) => ({ target, as: "cures" }) as const),
  ];
}
export const namesOfConsequence = (determination: string, { affected, extent, followsBy }: SaysConsequence) =>
  citing([
    determination,
    ...(affected.is === "person" ? [affected.namedIn.document] : []),
    ...(extent.state === "computed" ? [ofFigure(extent.from)] : []),
    ...(extent.state === "assessed" ? ofEvidence(extent.restsOn) : []),
    ...(followsBy === null ? [] : [followsBy]),
  ]);
export const namesOfSuccess = ({ matter, shownBy, figures, cause }: SaysSuccess) =>
  citing([
    ...Object.values(matter),
    ...ofEvidence(shownBy),
    ...figures.map(({ from }) => ofFigure(from)),
    ...ofEvidence(cause?.shownBy ?? []),
  ]);

/** The edges a document is to hold: each target once, as what it weighs most. One that the call can't see and the
 *  document did not hold is left out, since the record refuses it. An outcome cures by a kind of its own. */
function edgesTo(
  state: DeterminationsState,
  ctx: CallContext,
  before: BundleView | null,
  pointed: readonly Pointed[],
): readonly object[] {
  const { cures } = state;
  if (cures === null) throw new TypeError("determinations: a record is written before its edge kind is registered");
  const edges = new Map<string, { readonly kind: EdgeKind; readonly target: string; readonly status: string }>();
  const carried = new Set((before?.edges ?? []).map(({ kind, target }) => `${kind} ${target}`));
  for (const { target, as } of pointed) {
    const kind = as === "cures" ? cures : CITES;
    const key = `${kind} ${target}`;
    if (edges.has(key)) continue;
    if (!carried.has(key) && !heldAndVisible(state.given.record, ctx, target as Id<string>).ok) continue;
    const note = as === "cures" ? CURES.meaning : as === "cites" ? RESTS_MEANING : LEFT_OPEN_MEANING;
    // canon:gse9ge — Retirement is refused while a live edge cites the item
    edges.set(key, { kind, target, status: as === "leaves_open" ? "severed" : "confirmed", note } as never);
  }
  return [...edges.values()];
}

// ---- the document ----

const slotsIn = (value: unknown): readonly Slot[] => {
  if (Array.isArray(value)) return value.flatMap(slotsIn);
  if (!isObject(value)) return [];
  if (typeof value.act === "string" && typeof value.place === "string") return [value as Slot];
  return Object.values(value).flatMap(slotsIn);
};
function bodyOf(state: DeterminationsState, act: string, project: string, says: unknown): string {
  const held = new Map(
    state
      .rows(sql`SELECT place, words FROM ${WORDS} WHERE act = ${act}`)
      .map((row) => [String(row.place), String(row.words)]),
  );
  const words = slotsIn(says).flatMap(({ place, drafted }) => {
    const text = held.get(place);
    // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
    return text === undefined ? [] : [{ place, words: text, machine: drafted !== null && !drafted.edited }];
  });
  const stated: Stated = { project, states: says, words };
  return `${HEADING}\n\n${canonicalJson(plain<JsonValue>(stated))}\n`;
}
/** What a document states, or `null` for one that does not read. */
function statedIn(body: string): Stated | null {
  const line = sectionOf(body, HEADING)
    ?.split("\n")
    .find((one) => one.startsWith("{"));
  if (line === undefined) return null;
  try {
    const read = json<unknown>(line);
    const formed = isObject(read) && typeof read.project === "string" && isObject(read.states);
    return formed && Array.isArray(read.words) ? (read as Stated) : null;
  } catch {
    return null;
  }
}

const inline = (text: string): GivenFile => ({ held: "inline", path: "bundle.md", text, sha256: null });
type Fields = Parameters<typeof writeDocument>[0];

/** Creates a record's bundle, seen only by those who may see its project's thinking. The words of its act are kept
 *  after, since they are kept under its id, so its document is written with them by `rewrite`. */
// canon:p61btm — Action's records live in a team-wide scope, each naming its project, and who sees the project sees them
export function createBundle(
  state: DeterminationsState,
  tx: Transaction,
  ctx: CallContext,
  kind: RecordKind,
  project: string,
): string {
  const now = state.now();
  const at = instantAt(now, "second");
  const type = TYPES[kind];
  const document = writeDocument(
    {
      id: `${type.kind.prefix}-0000`,
      object_type: type.name,
      schema: `${type.name}@1`,
      title: type.name,
      current_state: STATE,
      prior_state: null,
      created: at,
      last_updated: at,
      produced_by: PACKAGE_NAME,
      group: null,
      references: [],
      state_history: [],
      annotations_open: 0,
      reeval_pending: false,
      visuals: [],
    } as Fields,
    bodyOf(state, "", project, {}),
  );
  const landed = promote(state.given.record, tx, ctx, {
    target: {
      create: type.name,
      year: new Date(now).getUTCFullYear(),
      slug: null,
      restrictedTo: [project as Id<string>],
    },
    writer: { writer: "authored" },
    files: [inline(document)],
    resolves: [],
  });
  if (landed.ok) return landed.value.bundle;
  const found = landed.findings?.map(({ code }) => code).join(" ") ?? "";
  throw new TypeError(`determinations: the record refused a ${kind} (${landed.code} ${found})`);
}

/** Writes a record's document as its rows now have it, answering the new version. */
function rewrite(
  state: DeterminationsState,
  tx: Transaction,
  ctx: CallContext,
  record: { readonly id: string; readonly act: string; readonly project: string; readonly says: unknown },
  pointed: readonly Pointed[],
): VersionKey {
  const view = must(readBundle(state.given.record, ctx, record.id as Id<string>), "the reading of a record's bundle");
  const document = writeDocument(
    { ...view.fields, references: edgesTo(state, ctx, view, pointed) } as unknown as Fields,
    bodyOf(state, record.act, record.project, record.says),
  );
  const landed = promote(state.given.record, tx, ctx, {
    target: { bundle: view.id, base: view.version },
    writer: { writer: "authored" },
    files: [inline(document)],
    resolves: [],
  });
  if (!landed.ok) {
    const found = landed.findings?.map(({ code }) => code).join(" ") ?? "";
    throw new TypeError(`determinations: the record refused a revision (${landed.code} ${found})`);
  }
  if (landed.value.landed !== "promoted") throw new TypeError("determinations: a record's revision diverged");
  return landed.value.version;
}
export const rewriteDetermination = (
  state: DeterminationsState,
  tx: Transaction,
  ctx: CallContext,
  held: Determination,
): VersionKey => {
  const cures = curesWhere(state, { by: held.id }).filter(({ ended }) => ended === null);
  return rewrite(
    state,
    tx,
    ctx,
    held,
    namesOfDetermination(
      held,
      cures.map(({ breach }) => breach),
    ),
  );
};
export const rewriteConsequence = (
  state: DeterminationsState,
  tx: Transaction,
  ctx: CallContext,
  held: Consequence,
): VersionKey => rewrite(state, tx, ctx, held, namesOfConsequence(held.determination, held.says));
export const rewriteSuccess = (
  state: DeterminationsState,
  tx: Transaction,
  ctx: CallContext,
  held: Success,
): VersionKey => rewrite(state, tx, ctx, held, namesOfSuccess(held.says));

/** What the record keeps as the note of a look, for good: a member's own words are in this package's history, where
 *  they can be expunged. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
const LOOKED_AGAIN = "A member looked again, and every outcome stands.";

/** Clears the record's flag on a determination, where it stands. */
// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
export function clearFlag(
  state: DeterminationsState,
  tx: Transaction,
  ctx: CallContext,
  id: C.DeterminationId,
  version: VersionKey,
): void {
  const flag = must(flagOn(state.given.record, ctx, id), "the reading of a flag");
  if (flag !== null)
    must(recordReevaluation(state.given.record, tx, ctx, id, version, LOOKED_AGAIN), "a recorded re-evaluation");
}

// ---- what the record is told at the start ----

/** Each document states what one of this package's own acts wrote. */
export const formedCheck: CheckSpec<"statement_malformed"> = {
  name: "determinations_formed",
  invariant: 2,
  appliesTo: Object.values(TYPES).map(({ name }) => ({ type: name, version: 1 })),
  scopes: ["meaning"],
  readsAcross: [],
  codes: ["statement_malformed"],
  judge: ({ body }) =>
    statedIn(body) === null ? [{ code: "statement_malformed", severity: "error", path: "bundle.md" }] : [],
};

/** The project each record names, which a hold on it covers. */
// canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
export const focusOf = (_bundle: Id<string>, restrictedTo: readonly Id<string>[] | null) => accept(restrictedTo ?? []);

// ---- what a search is told ----

/** Which of a record's texts a search finds, by where each stands. */
const PARTS: Readonly<Record<RecordKind, (place: string) => string | null>> = {
  determination: (place) => (place === "cause" ? "cause" : place.startsWith("note ") ? "note" : null),
  consequence: (place) => (place === "affected" ? "affected" : null),
  success_record: (place) => (place === "says" ? "statement" : null),
};
/** The entities a record is about, whose names and ids whoever sees the record is shown. */
const aboutOf = (states: unknown): readonly Id<string>[] => {
  const { affected } = states as Partial<SaysConsequence>;
  const entity = affected === undefined ? null : affected.entity;
  return entity === null ? [] : [entity];
};

// canon:5besgf — Fields and arms are resolved from registries, and the vocabulary a member can use is published
export const DETERMINATIONS_TEAM_TEXTS: readonly TeamText[] = Object.freeze(
  (Object.keys(TYPES) as readonly RecordKind[]).map((kind) => ({
    type: TYPES[kind].name as ObjectTypeName,
    fields: Object.freeze([]),
    awaitsReview: Object.freeze([]),
    read: ({ body }: BundleView) => {
      const stated = statedIn(body);
      if (stated === null) return null;
      return {
        title: null,
        parts: stated.words.flatMap(({ place, words, machine }) => {
          const part = PARTS[kind](place);
          return part === null ? [] : [{ part, text: words, machineWritten: machine }];
        }),
        about: aboutOf(stated.states),
        values: {},
      };
    },
  })),
);
