// What this package tells of a fact that it read in a letter whose file gave way since, or in a document that is gone
// itself: that one went from what binds a body, from whom a norm binds, or from what an office is outside of, and the day. `kernel/passages` judges who is told and says it.
// Each row keeps its document, what else it names and its instant once its passage is taken out, so the rows themselves
// are handed over. One that was withdrawn is missed by nobody.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type KeepsNotes, type ReadThen, type RemovedNote, removedNotes } from "@civicsmith/kernel-passages";
import { bundlesGaveWay } from "@civicsmith/kernel-record";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { Norm, NormId } from "@civicsmith/substrate-norms";
import { eventsRemoved, knownBy } from "@civicsmith/substrate-time";
import { editionsAdopted } from "./editions.ts";
import { namedBy, rowSeen } from "./facts.ts";
import type { FactKind } from "./feed.ts";
import { json, text } from "./shapes.ts";
import { type BindingState, isDecision } from "./state.ts";
import { EXPUNGED, TABLE_OF, WITHDRAWAL } from "./tables.ts";
import { standsInFor } from "./taken.ts";

/** The kinds of fact that are read in a document. */
type CitingKind = Exclude<FactKind, "benchmark">;

const keeps = (state: BindingState): KeepsNotes => ({
  store: state.given.store,
  record: state.given.record,
  tables: EXPUNGED,
  sees: (ctx, id) => state.sees(ctx, id),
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

/** The rows of the adoptions that one of these norms made, but those withdrawn, oldest first. */
export const adoptionsMadeBy = (state: BindingState, norms: readonly string[]): readonly Row[] =>
  norms.length === 0
    ? []
    : state.rows(
        sql`SELECT t.* FROM ${TABLE_OF.adoption} t WHERE t.act_norm IN (SELECT value FROM json_each(${JSON.stringify(norms)})) AND NOT EXISTS (SELECT 1 FROM ${WITHDRAWAL} w WHERE w.fact = t.id) ORDER BY t.write_order`,
      );

/** The rows that say what an office is outside of, but those withdrawn, oldest first. */
export const outsideHeldOf = (state: BindingState, isOffice: (body: string) => boolean): readonly Row[] =>
  state
    .rows(
      sql`SELECT t.* FROM ${TABLE_OF.outside} t WHERE NOT EXISTS (SELECT 1 FROM ${WITHDRAWAL} w WHERE w.fact = t.id) ORDER BY t.write_order`,
    )
    .filter((row) => isOffice(text(row.body)));

/** The rows of the offices outside a norm, or outside all, of its kind, of one of the bodies meant, but those withdrawn,
 *  oldest first. */
export const outsideHeldAt = (
  state: BindingState,
  { id, kind }: Pick<Norm, "id" | "kind">,
  isMeant: (body: string) => boolean,
): readonly Row[] =>
  state
    .rows(
      sql`SELECT t.* FROM ${TABLE_OF.outside} t WHERE (t.norm = ${id} OR t.all_of IS NOT NULL) AND NOT EXISTS (SELECT 1 FROM ${WITHDRAWAL} w WHERE w.fact = t.id) ORDER BY t.write_order`,
    )
    .filter((row) => {
      if (row.all_of === null) return true;
      const isOfKind = row.kinds === null ? !isDecision(kind) : json<readonly string[]>(row.kinds).includes(kind);
      return isOfKind && isMeant(text(row.all_of));
    });

/** What a fact was read in, and what else it takes to see it, as `rowSeen` judges: each norm and event that it names. */
function readThen(kind: CitingKind, row: Row): ReadThen {
  const { passages, norms, events, at } = namedBy(kind, row);
  const readIn = passages.map(({ document }) => document as Id<string>);
  return { readIn, seenBy: [...norms, ...events].map((id) => id as Id<string>), at };
}

/** The same as the kernel judges it. An event that the call sees takes nothing more; one that it doesn't was read in the
 *  documents of any one attestation by which it did, so that whoever could see the event once is told that it went, and
 *  nobody else that there was one. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function asRead(state: BindingState, ctx: CallContext, { readIn, seenBy, at }: ReadThen): readonly ReadThen[] {
  const isEvent = (id: string): boolean => id.startsWith("EVT-");
  let each: readonly (readonly Id<string>[])[] = [readIn];
  for (const event of seenBy.filter((id) => isEvent(id) && !state.seesEvent(ctx, id, at))) {
    const attested = knownBy(state.given.time, ctx, event, at);
    each = each.flatMap((documents) => attested.map((more) => [...documents, ...more]));
  }
  const others = seenBy.filter((id) => !isEvent(id));
  return each.map((documents) => ({ readIn: [...new Set(documents)], seenBy: others, at }));
}

/** What the call is told went from the facts of a kind listed of a norm (`other`), or of an office (`party`): of the rows
 *  that would stand there, whoever may see each. */
// canon:tnxf4b — The removal of cited material is never silent
export const listRemoved = (
  state: BindingState,
  ctx: CallContext,
  kind: CitingKind,
  { of, about }: { readonly of: Id<string>; readonly about: "other" | "party" },
  rows: () => readonly Row[],
): readonly RemovedNote[] => {
  if (bundlesGaveWay(state.given.record, ctx).size === 0) return [];
  const rests = rows().flatMap((row) => asRead(state, ctx, readThen(kind, row)));
  return removedNotes(keeps(state), ctx, { of, field: kind }, { holds: "several", rests, about });
};

/** The rows by which the answer whether a norm binds a body may turn, those that went among them: what was recorded of the
 *  norm for the body; the adoptions of it by a body above; what records either as outside; and the adoptions by a body
 *  that one is outside all of, though no line leads there; and the adoptions of another edition by the body or one above,
 *  by which one of this may have ended. Each of the five is told of by itself, since none stands in
 *  for another. Of the third and the fourth, one bears on the norm by the other: neither is told to whom the other is hidden. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function turningOn(
  state: BindingState,
  ctx: CallContext,
  norm: Norm,
  { isBody, isAbove }: Bodies,
  isLeftOut: (row: Row, read: ReadThen) => boolean,
) {
  const of = (kind: CitingKind, rows: readonly Row[]) =>
    rows.map((row) => ({ kind, row, read: readThen(kind, row) })).filter(({ row, read }) => !isLeftOut(row, read));
  const adopted = of("adoption", held(state, "adoption", norm.id, null));
  const by = (isMeant: (body: string) => boolean) => adopted.filter(({ row }) => isMeant(text(row.body)));
  /** Whether the call sees the fact, or is told that it went. */
  const isHeard = ({ kind, row, read }: (typeof adopted)[number]): boolean =>
    rowSeen(state, ctx, kind, row) ||
    removedNotes(
      keeps(state),
      ctx,
      { of: norm.id, field: kind },
      { holds: "several", rests: asRead(state, ctx, read), about: "party" },
    ).length > 0;
  const from = [
    ...("entity" in norm.issuer ? [norm.issuer.entity as string] : []),
    ...adopted.filter(isHeard).map(({ row }) => text(row.body)),
  ].map((body) => state.isBody(body));
  const isEither = (body: string) => isBody(body) || isAbove(body);
  const isOutside = ({ row }: (typeof adopted)[number]) => isEither(text(row.body));
  const outsideOf = (isMeant: (body: string) => boolean) =>
    of("outside", outsideHeldAt(state, norm, isMeant)).filter(isOutside);
  const allOf = outsideOf(() => true)
    .filter(({ row }) => row.all_of !== null && rowSeen(state, ctx, "outside", row))
    .map(({ row }) => state.isBody(text(row.all_of)));
  const isCarried = !isDecision(norm.kind);
  return [
    [
      ...by(isBody),
      ...(["imposition", "reliance"] as const).flatMap((kind) => of(kind, held(state, kind, norm.id, isBody))),
    ],
    isCarried ? by(isAbove) : [],
    outsideOf((body) => from.some((is) => is(body))),
    isCarried ? by((body) => !isEither(body) && allOf.some((is) => is(body))) : [],
    of("adoption", editionsAdopted(state, ctx, norm, isCarried ? isEither : isBody)),
  ];
}
/** Whether a body is the one asked about, and whether it is one above it. */
type Bodies = { readonly isBody: (body: string) => boolean; readonly isAbove: (body: string) => boolean };

/** What the call is told went from the answer whether a norm binds a body, worked out by the norms that lead to it: of
 *  each, what was recorded after the last that the call still sees, since what went before that one was
 *  answered by it already; and what went of an event that this last rests on, by which it may count from another day.
 *  What the question leaves out counts for nothing here either. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export function bindingRemoved(
  state: BindingState,
  ctx: CallContext,
  asked: NormId,
  leading: readonly NormId[],
  bodies: Bodies,
  without: ReadonlySet<string>,
): readonly RemovedNote[] {
  const gaveWay = bundlesGaveWay(state.given.record, ctx);
  if (gaveWay.size === 0) return [];
  const events = new Set<Id<string>>();
  const norms = leading.flatMap((id) => state.norm(ctx, id) ?? []);
  const isLeftOut = (row: Row, { seenBy }: ReadThen): boolean =>
    [text(row.id), text(row.body), ...seenBy].some((one) => without.has(one));
  const rests = norms
    .flatMap((norm) => turningOn(state, ctx, norm, bodies, isLeftOut))
    .flatMap((each) => {
      // Who sees each is judged only where one was read in such a letter, or rests on an event, which may have been.
      const mayBeGone = ({ readIn, seenBy }: ReadThen): boolean =>
        readIn.some((document) => gaveWay.has(document)) || seenBy.some((id) => id.startsWith("EVT-"));
      if (!each.some(({ read }) => mayBeGone(read))) return [];
      const facts = each.map(({ kind, row, read }) => ({ row, read, isSeen: rowSeen(state, ctx, kind, row) }));
      // One that takes in another part of the norm, or leaves open how much, stands in for none.
      const lastFor = (row: Row) =>
        Math.max(
          ...facts
            .filter((one) => one.isSeen && standsInFor(state, one.row, row))
            .map(({ read }) => Date.parse(read.at)),
        );
      for (const { read } of facts.filter(({ isSeen, read, row }) => isSeen && Date.parse(read.at) === lastFor(row)))
        for (const id of read.seenBy) if (id.startsWith("EVT-")) events.add(id);
      return facts.flatMap(({ read, row }) => (Date.parse(read.at) > lastFor(row) ? asRead(state, ctx, read) : []));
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
