// The bundles, and the one way to write them. The acts stand in files beside the bundle's document, one act to a line and
// as many to a file as keep it short: a file is read with the whole document each time, so few are quick to read, and
// one that is short is little to keep again with each act. The documents are read under
// the scheduler's own context, since a published case lets in a member whose sight doesn't hold the project: whoever
// shows anything read here has first asked the gate (`eyes.ts`).

import type { Accepted, Outcome, Refused } from "@civicsmith/kernel-grammar";
import { canonicalJson, type FrontMatterMap, type Id, type JsonValue, writeDocument } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type BundleView,
  changeState,
  type GivenFile,
  INLINE_MAX,
  type Promoted,
  type Promotion,
  promote,
  readBundle,
  readOwnFile,
} from "@civicsmith/kernel-record";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { type Act, type ActBody, type Holds, KIND_OF, wordless } from "./acts.ts";
import { KEPT_STATE, PRODUCED_BY, TYPE_OF, WITHDRAWN } from "./declare.ts";
import { edgesOf } from "./edges.ts";
import { forgetEnded } from "./reminders.ts";
import { nextPlace, runIn, type State } from "./state.ts";
import { surfaceOf } from "./surface.ts";
import { ACT } from "./tables.ts";
import { accept, must, refuse } from "./values.ts";

const DOCUMENT = "bundle.md";
const FOLDER = "acts/";
/** How long a file of acts grows, in bytes, before the next act begins another; a longer act has a file to itself. */
const FILE_BYTES = 32_768;
/** How long a text is in UTF-8, whose surrogates come in pairs, each pair four bytes. */
const bytesOf = (text: string): number => {
  let bytes = 0;
  for (let i = 0; i < text.length; i += 1) {
    const unit = text.charCodeAt(i);
    bytes += unit < 0x80 ? 1 : unit < 0x800 || (unit >= 0xd800 && unit <= 0xdfff) ? 2 : 3;
  }
  return bytes;
};

/** A bundle as it is held: its acts, oldest first. */
export type Held = { readonly view: BundleView; readonly acts: readonly Act[] };

/** Every act of a bundle; `null` where it is held no longer. */
export function held(state: State, project: Id<string>, bundle: Id<string>): Held | null {
  const record = state.record(project);
  const ctx = state.given.whole();
  const read = readBundle(record, ctx, bundle);
  if (!read.ok) return null;
  const acts = read.value.files
    .filter(({ path }) => path.startsWith(FOLDER))
    .flatMap(({ path }) =>
      must(readOwnFile(record, ctx, bundle, path), `the file ${path}`)
        .text.trimEnd()
        .split("\n"),
    )
    .map((line) => JSON.parse(line) as Act)
    .sort((a, b) => a.n - b.n);
  return { view: read.value, acts };
}

/** The bundle of the project's one selection, or of its milestones; `null` until something was written in it. */
export function bundleOf(
  state: State,
  project: Id<string>,
  holds: Exclude<Holds, "project_account">,
): Id<string> | null {
  const [row] = state.rows(
    project,
    sql`SELECT bundle FROM ${ACT} WHERE project = ${project} AND holds = ${holds} LIMIT 1`,
  );
  return row === undefined ? null : (String(row.bundle) as Id<string>);
}
/** The acts of the project's one selection, or of its milestones, oldest first. */
export function actsOf(state: State, project: Id<string>, holds: Exclude<Holds, "project_account">): readonly Act[] {
  const bundle = bundleOf(state, project, holds);
  return bundle === null ? [] : (held(state, project, bundle)?.acts ?? []);
}

/** What the table `act` says of an act, taken from the act alone, so that it can be made again from the acts. */
export function rowOf(tx: Transaction, project: Id<string>, bundle: Id<string>, holds: Holds, act: Act): void {
  const question = act.did === "reported" ? act.question : null;
  const of = act.did === "claimed" ? act.from : "corrects" in act ? act.corrects : null;
  runIn(
    tx,
    sql`INSERT INTO ${ACT} (project, n, act, bundle, holds, did, kind, of_account, question, by_actor, at) VALUES (${project}, ${act.n}, ${act.act}, ${bundle}, ${holds}, ${act.did}, ${KIND_OF[act.did] ?? null}, ${of}, ${question}, ${act.by}, ${act.at})`,
  );
}

/** What an act is to be written as: what it did; the bundle it changes, `null` for one made by it; and the acts there
 *  whose words go with it, for an expunging. */
export type Writing = {
  readonly holds: Holds;
  readonly bundle: Id<string> | null;
  readonly body: ActBody;
  readonly wordless?: ReadonlySet<string>;
};

/** Writes one act in the caller's transaction: the act, the document's surface and edges made anew from all the acts
 *  there are now, and its row. It reads the bundle in that transaction, so it stands over whatever landed meanwhile, and
 *  writes back no text that was read before. It refuses what the record can't hold in one document or in one project,
 *  and, naming each, what the act names that no edge may be drawn to from here; a refusal is to end the transaction. */
export function writeAct(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  project: Id<string>,
  { holds, bundle, body, wordless: gone }: Writing,
):
  | Accepted<{ readonly act: Act; readonly bundle: Id<string>; readonly acts: readonly Act[] }>
  | Refused<"too_many">
  | Refused<"thing_unknown", { readonly items: readonly Id<string>[] }> {
  const before = bundle === null ? null : held(state, project, bundle);
  if (bundle !== null && before === null) throw new TypeError(`project-journal: ${bundle} is held no longer`);
  const act = {
    ...body,
    n: nextPlace(tx, project),
    act: state.newAct(),
    by: ctx.caller,
    at: state.instant(),
  } as Act;
  const acts = [...(before?.acts ?? []).map((one) => (gone?.has(one.act) ? wordless(one) : one)), act];
  const files = filesOf(state, holds, before?.view ?? null, acts);
  if (files === null) return refuse("too_many");
  const landed = land(state, tx, ctx, project, {
    target:
      before === null
        ? { create: TYPE_OF[holds].name, year: Number(act.at.slice(0, 4)), slug: null }
        : { bundle: before.view.id, base: before.view.version },
    files,
  });
  if (landed === "too_many") return refuse("too_many");
  if (landed === "unlinked") {
    // An edge severed cites nothing, so one that stands again is judged as a new one.
    const had = new Set(
      (before?.view.edges ?? []).flatMap(({ target, status }) => (status === "severed" ? [] : [target])),
    );
    const fresh = edgesOf(holds, acts).flatMap(({ target, status }) =>
      status === "severed" || had.has(target) ? [] : [target],
    );
    return refuse("thing_unknown", { items: unlinkable(state, tx, ctx, project, fresh) });
  }
  if (body.did === "withdrawn")
    must(
      changeState(state.record(project), tx, ctx, {
        bundle: landed.bundle,
        base: landed.version,
        to: WITHDRAWN,
        reason: "Whoever gave these words withdrew them.",
      }),
      "the withdrawal of an account",
    );
  rowOf(tx, project, landed.bundle, holds, act);
  forgetEnded(state, tx, project);
  return accept({ act, bundle: landed.bundle, acts });
}

/** All the files of a bundle that has these acts, or `null` where its document would be past what the record holds. */
export function filesOf(
  state: State,
  holds: Holds,
  before: BundleView | null,
  acts: readonly Act[],
): readonly GivenFile[] | null {
  const document = documentOf(state, holds, before, edgesOf(holds, acts), surfaceOf(holds, acts));
  if (bytesOf(document) > INLINE_MAX) return null;
  return [inline(DOCUMENT, document), ...filesOfActs(acts).map(({ path, text }) => inline(path, text))];
}
const inline = (path: string, text: string): GivenFile => ({ held: "inline", path, text, sha256: null });
function documentOf(
  state: State,
  holds: Holds,
  before: BundleView | null,
  edges: ReturnType<typeof edgesOf>,
  surface: string,
): string {
  const kinds = state.kinds();
  const references = edges.map(
    ({ kind, target, status }) => ({ kind: kinds[kind], target, status, note: "" }) satisfies FrontMatterMap,
  );
  const now = state.instant();
  const fresh = {
    id: "",
    object_type: TYPE_OF[holds].name,
    schema: `${TYPE_OF[holds].name}@1`,
    title: TITLES[holds],
    current_state: KEPT_STATE,
    prior_state: null,
    created: now,
    last_updated: now,
    produced_by: { mode: "authored", component: PRODUCED_BY.component },
    group: "",
    references: [],
    state_history: [],
    annotations_open: 0,
    reeval_pending: null,
    visuals: [],
  };
  return writeDocument({ ...fresh, ...(before?.fields ?? {}), references }, surface);
}
/** The acts in their files, each file named by the first of its acts. Where only the last act is new, so is only the
 *  last file. */
function filesOfActs(acts: readonly Act[]): readonly { readonly path: string; readonly text: string }[] {
  const files: { path: string; text: string; bytes: number }[] = [];
  for (const act of acts) {
    const line = `${canonicalJson(act as unknown as JsonValue)}\n`;
    const bytes = bytesOf(line);
    const last = files.at(-1);
    if (last !== undefined && last.bytes + bytes <= FILE_BYTES) {
      last.text += line;
      last.bytes += bytes;
    } else files.push({ path: `${FOLDER}${String(act.n).padStart(12, "0")}.jsonl`, text: line, bytes });
  }
  return files;
}
const TITLES: Readonly<Record<Holds, string>> = Object.freeze({
  project_selection: "What the project selected",
  project_milestones: "Milestones",
  project_account: "An account",
});

/** The codes by which the record's gate refuses an edge to a thing that this project's hold doesn't reach, as an account
 *  of another project, or that was retired or deleted. */
// canon:1zq178 — A retired object is not citable by any path
const UNLINKED: ReadonlySet<string> = new Set(["edge_target_unresolved", "edge_target_retired", "edge_target_deleted"]);
/** Writes a bundle, or answers why the gate refused what the act names; any other refusal is a defect here. */
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
function land(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  project: Id<string>,
  write: Pick<Promotion, "target" | "files">,
): Promoted | "unlinked" | "too_many" {
  const landed = promote(state.record(project), tx, ctx, { ...write, writer: { writer: "authored" }, resolves: [] });
  if (!landed.ok) {
    const codes = (landed.findings ?? []).flatMap(({ severity, code }) => (severity === "error" ? [String(code)] : []));
    if (landed.code === "checks_failed" && codes.length > 0) {
      if (codes.every((code) => UNLINKED.has(code))) return "unlinked";
      if (codes.every((code) => code === "citations_over_bound" || UNLINKED.has(code))) return "too_many";
    }
    throw new TypeError(`project-journal: a write was refused (${JSON.stringify(landed)})`);
  }
  if (landed.value.landed !== "promoted") throw new TypeError("project-journal: a write diverged");
  return landed.value;
}
/** How many things one such try names, far fewer than a document may. */
const TRIED_AT_ONCE = 500;
/** Which of these things no edge may be drawn to from this project. The gate says of a whole document that some may not,
 *  so each is tried in one of its own, in a transaction that is undone after. */
function unlinkable(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  project: Id<string>,
  things: readonly Id<string>[],
): readonly Id<string>[] {
  const holds = "project_selection";
  const target = { create: TYPE_OF[holds].name, year: Number(state.instant().slice(0, 4)), slug: null } as const;
  const tried = (some: readonly Id<string>[]) => {
    const edges = some.map((thing) => ({ kind: "selects", target: thing, status: "confirmed" }) as const);
    const files = [inline(DOCUMENT, documentOf(state, holds, null, edges, ""))];
    return land(state, tx, ctx, project, { target, files });
  };
  const all = [...new Set(things)];
  const refused: Id<string>[] = [];
  for (let from = 0; from < all.length; from += TRIED_AT_ONCE) {
    const some = all.slice(from, from + TRIED_AT_ONCE);
    if (typeof tried(some) === "string") refused.push(...some.filter((one) => tried([one]) === "unlinked"));
  }
  return refused;
}
/** The same, for whoever leaves such things out of what it writes, asked before its own transaction. */
export function unlinkableNow(
  state: State,
  ctx: CallContext,
  project: Id<string>,
  things: readonly Id<string>[],
): ReadonlySet<Id<string>> {
  const tried = state.transact(
    project,
    ctx,
    (tx): Outcome<true, "tried", { readonly items: readonly Id<string>[] }> =>
      refuse("tried", { items: unlinkable(state, tx, ctx, project, things) }),
  );
  return new Set(tried.ok ? [] : tried.items);
}
