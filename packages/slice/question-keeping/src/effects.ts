// What an act on a question leaves behind it: the document it lands in, its line in the history, what is told of it, and
// the record's flag on what rests on it. Each joins the act's transaction, and what it sets off is asked of `states.ts`.
import {
  type FrontMatterFields,
  type Id,
  type Instant,
  instantAt,
  parseId,
  writeDocument,
} from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type BundleView,
  cascade,
  citedOutside,
  dependentsOf,
  type GivenFile,
  INLINE_MAX,
  type Promotion,
  promote,
} from "@civicsmith/kernel-record";
import { type Actor, type ExpungeGround, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { INQUIRY, INQUIRY_ID, PRODUCED_BY, stateAs } from "./declare.ts";
import { type EdgeOwed, HELD_PATH, heldText } from "./document.ts";
import type { Planned } from "./rows.ts";
import { packed, runIn, type State } from "./state.ts";
import { ACT, ACT_WORDS, CHANGE, LAST } from "./tables.ts";
import { bytesIn, must, written } from "./values.ts";

/** Whether no member and no assistant made the call: what it does is the system's, and is said to be nobody's. */
export const bySystem = (ctx: CallContext): boolean => ctx.class === "scheduler";
export const doneBy = (ctx: CallContext): Actor | null => (bySystem(ctx) ? null : ctx.caller);

// ---- the document ----

const referencesOf = (state: State, edges: readonly EdgeOwed[]) => {
  const kinds = state.registered?.kinds;
  if (kinds === undefined) throw new Error("question-keeping: written before it was started");
  return edges.map(({ kind, target, status }) => ({ kind: kinds[kind], target, status, note: "" }));
};
/** The front matter the record reads of every document, as a new question has it; the record writes its id over the one
 *  here, which is only of the right form. */
const born = (now: Instant): FrontMatterFields => ({
  id: "INQ-2026-0000000000000000",
  object_type: INQUIRY,
  schema: `${INQUIRY}@1`,
  created: instantAt(Date.parse(now), "second"),
  produced_by: `${PRODUCED_BY.component.replace(/^@civicsmith\//, "")}@${PRODUCED_BY.version}`,
  group: "",
  state_history: [],
  annotations_open: 0,
  reeval_pending: false,
  visuals: [],
});

/** The two files of a question's document. Its state is written where it moved, with the act as the reason: the record
 *  keeps that line for good, so a member's own reason, which can be expunged, stands in the history here alone. */
// canon:mht3h3 — State history is append-only, each entry with its reason
export function filesOf(
  state: State,
  view: BundleView | null,
  question: Pick<C.HeldQuestion, "words" | "state">,
  { fields, held, edges }: Omit<Planned, "statements">,
  by: { readonly did: string; readonly ctx: CallContext; readonly now: Instant },
): readonly GivenFile[] {
  const was = view === null ? null : (view.state as string);
  const stays = was !== null && stateAs(was) === question.state;
  const at = instantAt(Date.parse(by.now), "second");
  const base = view?.fields ?? born(by.now);
  const history = (base.state_history ?? []) as readonly unknown[];
  const document = {
    ...base,
    title: question.words,
    current_state: stays ? was : question.state,
    prior_state: stays ? (base.prior_state ?? null) : was,
    last_updated: at,
    references: referencesOf(state, edges),
    state_history:
      was === null || stays
        ? history
        : [...history, { at, from: was, to: question.state, by: by.ctx.caller, reason: by.did }],
    ...fields,
  } as unknown as Parameters<typeof writeDocument>[0];
  return [
    { held: "inline", path: "bundle.md", text: writeDocument(document, view?.body ?? ""), sha256: null },
    { held: "inline", path: HELD_PATH, text: heldText(held), sha256: null },
  ];
}
/** Whether a document would outgrow what the record holds of one. */
export const tooLong = (files: readonly GivenFile[]): boolean =>
  files.some((file) => file.held === "inline" && bytesIn(file.text) > INLINE_MAX);

/** Writes a question's document. What the record refuses of one judged here is a defect. */
export function land(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  target: Promotion["target"],
  files: readonly GivenFile[],
): C.QuestionId {
  const { itself } = state.registered ?? {};
  const writer =
    bySystem(ctx) && !("create" in target) && itself !== undefined
      ? ({ writer: "mechanical", operation: itself } as const)
      : ({ writer: "authored" } as const);
  const landed = must(promote(state.given.record, tx, ctx, { target, writer, files, resolves: [] }), "a question");
  if (landed.landed !== "promoted") throw new Error("question-keeping: a question was written over another version");
  return landed.bundle as C.QuestionId;
}

// ---- the history ----

/** Writes a line of a question's history, and answers its place. */
export function line(
  state: State,
  tx: Transaction,
  question: C.QuestionId,
  did: C.ActDone,
  said: Partial<C.ActSaid>,
  {
    by,
    at,
    v = null,
    ground = null,
    made = said.suggestion?.made ?? null,
  }: {
    by: Actor | null;
    at: Instant;
    v?: number | null;
    ground?: ExpungeGround | null;
    made?: C.RunWords | null;
  },
): number {
  const { on = null, reason = null, words = null, wait = null, suggestion = null } = said;
  const stood = on?.stood == null ? null : packed(state, on.target, on.stood);
  const [row] = runIn(
    tx,
    sql`INSERT INTO ${ACT} (question, did, by_actor, at, leg, target, stood, v, wait, proposal, over, limited, stands, ground, worded, made_by, made_at) VALUES (${question}, ${did}, ${by}, ${at}, ${on?.leg ?? null}, ${written(on?.target)}, ${stood}, ${v}, ${wait}, ${suggestion?.proposal ?? null}, ${suggestion?.over ?? null}, ${suggestion === null ? null : JSON.stringify(suggestion.limited)}, ${suggestion === null ? null : suggestion.stands ? 1 : 0}, ${written(ground)}, ${reason === null && words === null ? 0 : 1}, ${made?.by ?? ""}, ${made?.at ?? null}) RETURNING place`,
  );
  const place = Number(row?.place);
  if (reason !== null || words !== null)
    runIn(
      tx,
      sql`INSERT INTO ${ACT_WORDS} (place, question, reason, words) VALUES (${place}, ${question}, ${reason}, ${words})`,
    );
  return place;
}

// ---- what is told ----

/** Tells of a change, under the position after the last that was ever given. */
export function tell(
  tx: Transaction,
  question: C.QuestionId,
  what: C.QuestionChanged["what"],
  v: number | null,
  at: Instant,
  setOff: string | null = null,
): void {
  const [row] = runIn(
    tx,
    sql`INSERT INTO ${LAST} (name, position) VALUES ('change', 1) ON CONFLICT (name) DO UPDATE SET position = position + 1 RETURNING position`,
  );
  runIn(
    tx,
    sql`INSERT INTO ${CHANGE} (position, question, what, v, at, set_off) VALUES (${Number(row?.position)}, ${question}, ${what}, ${v}, ${at}, ${setOff})`,
  );
}

/** What has an edge to a question, whoever may see it: each once, with whether one of its edges still supports. */
export function restingOn(state: State, question: C.QuestionId, ctx: CallContext): ReadonlyMap<Id<string>, boolean> {
  const live = new Map<Id<string>, boolean>();
  for (const { from, edge } of must(dependentsOf(state.given.record, ctx, question), "what rests on a question"))
    live.set(from, live.get(from) === true || edge.status !== "severed");
  return live;
}
/** Whether anything held cites a question, by an edge severed since too; it applies no sight. */
export const isRestedOn = (state: State, question: C.QuestionId): boolean =>
  restingOn(state, question, state.given.whole()).size > 0 || citersOf(state, question, state.given.whole()).length > 0;
/** Every bundle the caller may see that cites a question by an edge that still supports, each once: what the record's gate
 *  refuses a retirement for. A hold of this scope reads no project's edges by `dependentsOf`, so those of the projects the
 *  caller sees are asked for by `citedOutside`, which applies no sight; what is held team-wide is then judged by it. */
// canon:gse9ge — Retirement is refused while a live edge cites the item
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export function citersOf(state: State, question: C.QuestionId, ctx: CallContext): readonly Id<string>[] {
  const { everyProject, record, whole } = state.given;
  const projects = ctx.sight.projects === "all" ? everyProject() : ctx.sight.projects;
  const teamWide = restingOn(state, question, whole());
  const seen = restingOn(state, question, ctx);
  return citedOutside(record, [question], { bundles: [question], restrictedTo: [], projects }).filter(
    (from) => !teamWide.has(from) || seen.has(from),
  );
}
/** Sets the record's flag on each question that rests on this one, by an edge severed since too, and tells of each. A
 *  retirement is an event of the record's own already, by which it flagged whatever still cites the question unseen by
 *  the caller. It is set off here where something rests by a severed edge, which that didn't reach; the record sets an event
 *  off for all, so what has both is told of one (`heldFlag`). */
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
// canon:cqpe2q — A cascade flags every direct dependent
export function flagOthers(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  question: C.QuestionId,
  { retired, at }: { readonly retired: boolean; readonly at: Instant },
): void {
  const resting = restingOn(state, question, state.given.whole());
  if (!retired || [...resting.values()].includes(false))
    must(cascade(state.given.record, tx, ctx, { cause: "source_status", source: question }), "a cascade");
  for (const from of resting.keys()) {
    const other = parseId(INQUIRY_ID, from);
    if (other.ok) tell(tx, other.value, "flagged", null, at);
  }
}
