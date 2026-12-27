// What this package tells of an adoption or an imposition that it read in a letter whose file gave way since, or in a document that is gone itself: that one
// went from what binds a body, or from whom a norm binds, and the day. `kernel/passages` judges who is told and says it.
// Each row keeps its document, what else it names and its instant once its passage is taken out, so the rows themselves
// are handed over. One that was withdrawn is missed by nobody.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type KeepsNotes, type ReadThen, type RemovedNote, removedNotes } from "@civicsmith/kernel-passages";
import { bundlesGaveWay } from "@civicsmith/kernel-record";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { NormId } from "@civicsmith/substrate-norms";
import { eventAttestedOnce, eventsRemoved } from "@civicsmith/substrate-time";
import { namedBy, rowSeen } from "./facts.ts";
import type { FactKind } from "./feed.ts";
import { text } from "./shapes.ts";
import type { BindingState } from "./state.ts";
import { EXPUNGED, TABLE_OF, WITHDRAWAL } from "./tables.ts";

/** The kinds of fact that are read in a document. */
type CitingKind = Exclude<FactKind, "benchmark">;

const keeps = (state: BindingState): KeepsNotes => ({
  store: state.given.store,
  record: state.given.record,
  tables: EXPUNGED,
  sees: (ctx, id) => state.sees(ctx, id) || state.seesEvent(ctx, id),
});

/** What tells whether a body is the one meant (`isBody` of `src/state.ts`), or `null` for any. */
export type Whose = ((body: string) => boolean) | null;
/** The rows of the kind about a norm, for the body meant or for any, but those withdrawn; oldest first. */
export function held(state: BindingState, kind: FactKind, norm: string, isBody: Whose): readonly Row[] {
  const rows = state.rows(
    sql`SELECT t.* FROM ${TABLE_OF[kind]} t WHERE t.norm = ${norm} AND NOT EXISTS (SELECT 1 FROM ${WITHDRAWAL} w WHERE w.fact = t.id) ORDER BY t.write_order`,
  );
  return isBody === null ? rows : rows.filter((row) => isBody(text(row.body)));
}

/** What a fact was read in, and what else it takes to see it, as `rowSeen` judges: each norm and event that it names. */
function readThen(kind: CitingKind, row: Row): ReadThen {
  const { passages, norms, events, at } = namedBy(kind, row);
  const readIn = passages.map(({ document }) => document as Id<string>);
  return { readIn, seenBy: [...norms, ...events].map((id) => id as Id<string>), at };
}

/** The same as the kernel judges it. An event that the call sees takes nothing more; one that it doesn't was read in the
 *  documents of any one attestation it had, so that whoever could see the event once is told that it went. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
function asRead(state: BindingState, ctx: CallContext, { readIn, seenBy, at }: ReadThen): readonly ReadThen[] {
  const isGone = (id: string): boolean => id.startsWith("EVT-") && !state.seesEvent(ctx, id);
  let each: readonly (readonly Id<string>[])[] = [readIn];
  for (const event of seenBy.filter(isGone)) {
    const attested = eventAttestedOnce(state.given.time, event);
    each = each.flatMap((documents) => attested.map((more) => [...documents, ...(more as readonly Id<string>[])]));
  }
  const others = seenBy.filter((id) => !isGone(id));
  return each.map((documents) => ({ readIn: [...new Set(documents)], seenBy: others, at }));
}

/** What the call is told went from the adoptions of a norm, or from its impositions. */
// canon:tnxf4b — The removal of cited material is never silent
export const listRemoved = (
  state: BindingState,
  ctx: CallContext,
  kind: CitingKind,
  norm: NormId,
): readonly RemovedNote[] => {
  if (bundlesGaveWay(state.given.record, ctx).size === 0) return [];
  const rests = held(state, kind, norm, null).flatMap((row) => asRead(state, ctx, readThen(kind, row)));
  return removedNotes(keeps(state), ctx, { of: norm, field: kind }, { holds: "several", rests, about: "other" });
};

/** What the call is told went from the answer whether a norm binds a body, worked out by the norms that lead to it: of
 *  each, what was recorded for the body after the last that the call still sees, since what went before that one was
 *  answered by it already; and what went of an event that this last rests on, by which it may count from another day.
 *  What the question leaves out counts for nothing here either. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export function bindingRemoved(
  state: BindingState,
  ctx: CallContext,
  asked: NormId,
  leading: readonly NormId[],
  isBody: Whose,
  without: ReadonlySet<string>,
): readonly RemovedNote[] {
  const gaveWay = bundlesGaveWay(state.given.record, ctx);
  if (gaveWay.size === 0) return [];
  const events = new Set<Id<string>>();
  const rests = leading.flatMap((norm) => {
    const each = (["adoption", "imposition"] as const).flatMap((kind) =>
      held(state, kind, norm, isBody).map((row) => ({ kind, row, read: readThen(kind, row) })),
    );
    // Who sees each is judged only where one was read in such a letter, or rests on an event, which may have been.
    const mayBeGone = ({ readIn, seenBy }: ReadThen): boolean =>
      readIn.some((document) => gaveWay.has(document)) || seenBy.some((id) => id.startsWith("EVT-"));
    if (!each.some(({ read }) => mayBeGone(read))) return [];
    const facts = each.flatMap(({ kind, row, read }) =>
      [{ row, read, isSeen: rowSeen(state, ctx, kind, row) }].filter(
        ({ row, read }) => ![text(row.id), ...read.seenBy].some((one) => without.has(one)),
      ),
    );
    const last = Math.max(...facts.filter(({ isSeen }) => isSeen).map(({ read }) => Date.parse(read.at)));
    for (const { read } of facts.filter(({ isSeen, read }) => isSeen && Date.parse(read.at) === last))
      for (const id of read.seenBy) if (id.startsWith("EVT-")) events.add(id);
    return facts.flatMap(({ read }) => (Date.parse(read.at) > last ? asRead(state, ctx, read) : []));
  });
  return oneEach([
    ...removedNotes(keeps(state), ctx, { of: asked, field: "binding" }, { holds: "one", rests, about: "party" }),
    ...[...events].flatMap((event) => eventsRemoved(state.given.time, ctx, { event }, "party")),
  ]);
}

/** One note for each letter, by its id, with the last day told of it. */
export function oneEach(notes: readonly RemovedNote[]): readonly RemovedNote[] {
  const last = new Map<string, RemovedNote>();
  for (const note of notes) if ((last.get(note.document)?.on ?? "") < note.on) last.set(note.document, note);
  return [...last.values()].sort((a, b) => (a.document < b.document ? -1 : 1));
}
