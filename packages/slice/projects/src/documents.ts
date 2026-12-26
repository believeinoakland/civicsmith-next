// The project's one bundle, `project_work`: its writer, its files, and the edges to the questions its condition
// names. Each act is a file of its own, by its place in the project's order, so that a copy put back has every act in its
// place, and an expunging rewrites one file alone. The document itself has the words of the objective that stands, which a
// search is told of, made anew at each write.
import {
  type FrontMatterFields,
  type FrontMatterMap,
  type Id,
  type Instant,
  parseObjectTypeName,
  sha256,
  writeDocument,
} from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type BundleView,
  changeState,
  type GivenFile,
  judge,
  promote,
  readBundle,
  readOwnFile,
  registerEdgeKind,
  type VersionKey,
} from "@civicsmith/kernel-record";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { ActId } from "@civicsmith/slice-project-stances";
import { type Body, type Did, type Held, indexedOf, SUBJECT_OF, type Subject } from "./acts.ts";
import { PRODUCED_BY, WORK_STATE, WORK_TYPE } from "./declare.ts";
import { runIn, type State } from "./state.ts";
import { ACT } from "./tables.ts";
import { must } from "./values.ts";

const MEASURED_BY = "measured_by";
/** Registers the kind of edge from a project's work to what its objective and its condition name. */
export const registerEdges = (record: Parameters<typeof registerEdgeKind>[0]) =>
  registerEdgeKind(
    record,
    MEASURED_BY,
    "The condition of the project's objective names the target: what is asked of the record is asked of it. It is no evidence.",
  );
const NOTE = "the condition names it";
const BODY = "## Acts\n\nEach act is a file of its own under `acts`, by its place in the project's order.\n";
const OBJECTIVE = "\n## The objective as it stands\n\n";
/** What a search is told of the objective, which is given the document alone: its words, on one line, so that nothing a
 *  member writes reads as a heading; and whether a machine drafted them. Nothing where they were expunged. */
type Searched = { readonly words: string; readonly drafted: boolean };
function documentBody(objective: Held<"objective_stated"> | null): string {
  const { words, drafted } = objective?.body.statement ?? { words: null, drafted: null };
  return words === null ? BODY : `${BODY}${OBJECTIVE}${JSON.stringify({ words, drafted: drafted !== null })}\n`;
}
export function objectiveIn(body: string): Searched | null {
  const [, line] = body.split(OBJECTIVE.trim());
  return line === undefined ? null : (JSON.parse(line) as Searched);
}
const DOCUMENT = "bundle.md";
const pathOf = (n: number): string => `acts/${String(n).padStart(6, "0")}.json`;

type StoredAct = { readonly act: ActId; readonly n: number; readonly by: Actor; readonly at: Instant } & Body;
const textOf = ({ n, act, by, at, body }: Held): string => `${JSON.stringify({ act, n, by, at, ...body }, null, 1)}\n`;
/** An act as its file holds it. The file is this package's own, written by `textOf`. */
export function actIn(text: string): Held {
  const { act, n, by, at, ...body } = JSON.parse(text) as StoredAct;
  return { act, n, by, at, body };
}

// ---- the index ----

export type Indexed = {
  readonly n: number;
  readonly act: ActId;
  readonly did: Did;
  readonly word: string | null;
  readonly ends: Instant | null;
  readonly landed: Instant | null;
  readonly by: Actor;
  readonly at: Instant;
};
export const indexed = (row: Row): Indexed => ({
  n: Number(row.n),
  act: String(row.act) as ActId,
  did: String(row.did) as Did,
  word: row.word === null ? null : String(row.word),
  ends: row.ends === null ? null : (String(row.ends) as Instant),
  landed: row.landed === null ? null : (String(row.landed) as Instant),
  by: String(row.by_actor) as Actor,
  at: String(row.at) as Instant,
});
/** The acts on one thing of a project's, oldest first. */
export const actsOn = (state: State, project: Id<string>, subject: Subject): readonly Indexed[] =>
  state
    .rows(project, sql`SELECT * FROM ${ACT} WHERE project = ${project} AND subject = ${subject} ORDER BY n`)
    .map(indexed);
/** Every act of a project's, oldest first. */
export const allActs = (state: State, project: Id<string>): readonly Indexed[] =>
  state.rows(project, sql`SELECT * FROM ${ACT} WHERE project = ${project} ORDER BY n`).map(indexed);
/** The last act on a thing, which the next act on it names. */
export function lastOn(state: State, project: Id<string>, subject: Subject): Indexed | null {
  const [row] = state.rows(
    project,
    sql`SELECT * FROM ${ACT} WHERE project = ${project} AND subject = ${subject} ORDER BY n DESC LIMIT 1`,
  );
  return row === undefined ? null : indexed(row);
}
/** Notes an act in the index, in the transaction that writes its file. */
export function noteAct(tx: Transaction, project: Id<string>, bundle: Id<string>, held: Held): void {
  const { n, act, by, at, body } = held;
  const { word, ends, landed } = indexedOf(body);
  runIn(
    tx,
    sql`INSERT INTO ${ACT} (project, n, act, bundle, subject, did, word, ends, landed, by_actor, at) VALUES (${project}, ${n}, ${act}, ${bundle}, ${SUBJECT_OF[body.did]}, ${body.did}, ${word}, ${ends}, ${landed}, ${by}, ${at}) ON CONFLICT (project, n) DO UPDATE SET word = excluded.word, ends = excluded.ends, landed = excluded.landed`,
  );
}

// ---- reading ----

/** The project's bundle, or `null` while nothing was written in it. */
export function bundleOf(state: State, project: Id<string>): Id<string> | null {
  const [row] = state.rows(project, sql`SELECT bundle FROM ${ACT} WHERE project = ${project} LIMIT 1`);
  return row === undefined ? null : (String(row.bundle) as Id<string>);
}
const fileOf = (state: State, project: Id<string>, bundle: Id<string>, path: string): string =>
  must(readOwnFile(state.record(project), state.whole(), bundle, path), "a file of the project's own").text;
/** An act as a file of the project's document holds it, whatever the index says. */
export const actInFile = (state: State, project: Id<string>, bundle: Id<string>, path: string): Held =>
  actIn(fileOf(state, project, bundle, path));
/** One act as its file holds it. */
export function heldAt<D extends Did>(state: State, project: Id<string>, at: Pick<Indexed, "n" | "did">): Held<D> {
  const bundle = must(orAbsent(bundleOf(state, project)), "the project's bundle");
  return actIn(fileOf(state, project, bundle, pathOf(at.n))) as unknown as Held<D>;
}
/** The last act on a thing whole, or `null` where there is none. */
export function lastHeld<D extends Did>(state: State, project: Id<string>, subject: Subject): Held<D> | null {
  const last = lastOn(state, project, subject);
  return last === null ? null : heldAt<D>(state, project, last);
}
/** A value that may be lacking, for `must`. */
export const orAbsent = <T>(value: T | null) =>
  value === null ? { ok: false as const, code: "absent" } : { ok: true as const, value };

// ---- writing ----

/** Every file of a version but its document, as a revision gives them again. */
const filesOf = (state: State, project: Id<string>, view: BundleView): readonly { path: string; text: string }[] =>
  view.files
    .filter(({ path }) => path !== DOCUMENT)
    .map(({ path }) => ({ path, text: fileOf(state, project, view.id, path) }));
const given = (path: string, text: string): GivenFile => ({ held: "inline", path, text, sha256: null });

function created(state: State, tx: Transaction, ctx: CallContext, project: Id<string>): Id<string> {
  const { name, schemas } = WORK_TYPE;
  const at = state.instant();
  const document = writeDocument(
    {
      id: "",
      object_type: name,
      schema: `${name}@${schemas.length}`,
      title: "What the project set out to do",
      current_state: WORK_STATE.open,
      prior_state: null,
      created: at,
      last_updated: at,
      produced_by: `${PRODUCED_BY.component}@${PRODUCED_BY.version}`,
      group: "",
      references: [],
      state_history: [],
      annotations_open: 0,
      reeval_pending: false,
      visuals: [],
    },
    BODY,
  );
  const made = must(
    promote(state.record(project), tx, ctx, {
      target: { create: must(parseObjectTypeName(name), name), year: Number(at.slice(0, 4)), slug: null },
      writer: { writer: "authored" },
      files: [given(DOCUMENT, document)],
      resolves: [],
    }),
    "a bundle of a project's work",
  );
  return made.bundle;
}

/** The edges once the work names these things: one to each, and one severed to each that it names no longer. */
function edgesTo(view: BundleView, names: readonly Id<string>[]): readonly FrontMatterMap[] {
  const before = view.edges.map(({ target }) => target).filter((target) => !names.includes(target));
  const edge = (target: Id<string>, status: "confirmed" | "severed") => ({
    kind: MEASURED_BY,
    target,
    status,
    note: NOTE,
  });
  return [...names.map((target) => edge(target, "confirmed")), ...before.map((target) => edge(target, "severed"))];
}

/** What an act changes of the bundle beside its own file. */
export type With = {
  /** The questions the condition names from now on, where the act changes it. No edge leads to an entity that it names,
   *  since none ever goes, and an edge to one would have nothing to tell. */
  readonly names?: readonly Id<string>[];
  /** The state the act moves the bundle to. */
  readonly state?: "open" | "closed";
};
/** The version that the document would be with an act in it, from the one that stands. */
function versionWith(
  state: State,
  project: Id<string>,
  view: BundleView,
  names: readonly Id<string>[] | undefined,
  held: Held | null,
): Parameters<typeof promote>[3] {
  const path = held === null ? null : pathOf(held.n);
  const fields = names === undefined ? view.fields : { ...view.fields, references: edgesTo(view, names) };
  const stated = lastOn(state, project, "objective");
  const isStated = held?.body.did === "objective_stated" && held.n >= (stated?.n ?? 0);
  const objective = isStated ? held : stated === null ? null : heldAt(state, project, stated);
  const body = documentBody(objective as Held<"objective_stated"> | null);
  return {
    target: { bundle: view.id, base: view.version },
    writer: { writer: "authored" },
    files: [
      given(DOCUMENT, writeDocument(fields as Parameters<typeof writeDocument>[0] & FrontMatterFields, body)),
      ...filesOf(state, project, view)
        .filter((file) => file.path !== path)
        .map((file) => given(file.path, file.text)),
      ...(held === null || path === null ? [] : [given(path, textOf(held))]),
    ],
    resolves: [],
  };
}
/** Whether the condition may name a question: the record lets no new edge lead to one that was dismissed for the team.
 *  One that it names already stays. */
export function isNameable(state: State, ctx: CallContext, project: Id<string>, question: Id<string>): boolean {
  const bundle = must(orAbsent(bundleOf(state, project)), "the project's bundle");
  const record = state.record(project);
  const view = must(readBundle(record, state.whole(), bundle), "the project's bundle");
  const standing = view.edges.filter(({ status }) => status === "confirmed").map(({ target }) => target);
  if (standing.includes(question)) return true;
  const write = versionWith(state, project, view, [...standing, question], null);
  const found = must(judge(record, ctx, write), "a judgment of the project's work");
  return !found.some(({ code }) => code === "edge_target_retired");
}
function revised(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  project: Id<string>,
  bundle: Id<string>,
  held: Held,
  also: With,
): void {
  const record = state.record(project);
  const view = must(readBundle(record, state.whole(), bundle), "the project's bundle");
  const landed = must(
    promote(record, tx, ctx, versionWith(state, project, view, also.names, held)),
    "an act of a project",
  );
  if (landed.landed !== "promoted") throw new TypeError("projects: a version written in one transaction diverged");
  noteAct(tx, project, bundle, held);
  if (also.state !== undefined && view.state !== WORK_STATE[also.state])
    moved(state, tx, ctx, project, bundle, landed.version, also.state);
}
/** Moves the bundle's state. The record keeps the sentence for good, so it is a fixed one and no member's words. */
function moved(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  project: Id<string>,
  bundle: Id<string>,
  base: VersionKey,
  to: "open" | "closed",
): void {
  const reason = to === "closed" ? "An owner closed the project." : "An owner opened the project again.";
  must(changeState(state.record(project), tx, ctx, { bundle, base, to: WORK_STATE[to], reason }), "a state's change");
}

/** Writes an act, in the caller's own transaction, and returns it as it is held. */
export function writeAct<D extends Did>(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  project: Id<string>,
  body: Extract<Body, { readonly did: D }>,
  also: With = {},
): Held<D> {
  const bundle = bundleOf(state, project) ?? created(state, tx, ctx, project);
  const [row] = runIn(tx, sql`SELECT max(n) AS n FROM ${ACT} WHERE project = ${project}`);
  const bytes = new Uint8Array(32);
  state.given.randomness.fill(bytes);
  // The prefix says to the three packages of a project's which of them keeps the act.
  const act = `pw-${sha256(bytes).slice(0, 32)}` as ActId;
  const held = { n: Number(row?.n ?? 0) + 1, act, by: ctx.caller, at: state.instant(), body } as unknown as Held<D>;
  revised(state, tx, ctx, project, bundle, held as unknown as Held, also);
  return held;
}
/** Writes an act's file anew with what changed of it, read in the same transaction, so that no words expunged meanwhile
 *  come back. */
export function rewriteAct<D extends Did>(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  project: Id<string>,
  at: Pick<Indexed, "n" | "did">,
  change: (body: Extract<Body, { readonly did: D }>) => Extract<Body, { readonly did: D }>,
): Held<D> {
  const before = heldAt<D>(state, project, at);
  const held = { ...before, body: change(before.body as never) } as Held<D>;
  const bundle = must(orAbsent(bundleOf(state, project)), "the project's bundle");
  revised(state, tx, ctx, project, bundle, held as unknown as Held, {});
  return held;
}
