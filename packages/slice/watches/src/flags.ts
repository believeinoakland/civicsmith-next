// The team's flags for a second look; the act that takes their notes out for good; and the feed that tells of such an
// act done under a litigation hold.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { focusOf } from "@civicsmith/kernel-record";
import { type Actor, askHoldOf, type ExpungeGround, expunge, type Row, sql } from "@civicsmith/kernel-store";
import { OPERATIONS_PAGE_MAX } from "@civicsmith/slice-standing-acts";
import type * as C from "../contract.ts";
import { SECOND_LOOK_NOTE_MAX } from "./declare.ts";
import { flagsAreSeen } from "./marked.ts";
import { contributeRefused, firstOf, orderAfter, pageOf, runIn, State, textOrNull } from "./state.ts";
import { FLAG, FLAG_NOTE, UNDER_HOLD } from "./tables.ts";
import { accept, limitOf, refuse, shownText } from "./values.ts";

/** One flag as it is kept: `look` is what is told of it. */
type FlagRow = { readonly n: number; readonly item: C.MarkedItem; readonly look: C.SecondLook };
const rowOf = (row: Row): FlagRow => {
  const item = { kind: String(row.kind), id: String(row.item) };
  const done = (by: unknown, at: unknown) =>
    textOrNull(at) === null ? null : { by: String(by) as Actor, at: String(at) as Instant };
  const expunged = done(row.expunged_by, row.expunged_at);
  return {
    n: Number(row.n),
    item,
    look: {
      item,
      by: String(row.by_actor) as Actor,
      at: String(row.at) as Instant,
      note: textOrNull(row.note),
      expunged:
        expunged === null ? null : { ...expunged, ground: String(row.expunged_ground) as ExpungeGround["ground"] },
      cleared: done(row.cleared_by, row.cleared_at),
    },
  };
};
/** The open flag of an item, `null` for none. It applies no sight. */
export function openFlagOf(state: State, item: string): FlagRow | null {
  const [row] = state.rows(
    sql`SELECT f.*, t.note FROM ${FLAG} f LEFT JOIN ${FLAG_NOTE} t ON t.n = f.n WHERE f.item = ${item} AND f.cleared_at IS NULL`,
  );
  return row === undefined ? null : rowOf(row);
}
/** The flags on things the call may see that a page holds, and one more where there is one, the latest first. */
// canon:2aj7dr — A flag for a second look is seen by everyone who may see the item, and any of them who contributes clears it
function flagsSeen(
  state: State,
  ctx: CallContext,
  { item, open }: { readonly item: string | null; readonly open: boolean },
  before: number,
  most: number,
): readonly FlagRow[] {
  const rows = state.rows(
    sql`SELECT f.*, t.note FROM ${FLAG} f LEFT JOIN ${FLAG_NOTE} t ON t.n = f.n WHERE f.n < ${before} AND (${item} IS NULL OR f.item = ${item}) AND (${open ? 0 : 1} = 1 OR f.cleared_at IS NULL) ORDER BY f.n DESC`,
  );
  return firstOf(rows.map(rowOf), most + 1, (one) => flagsAreSeen(state, ctx, one.item));
}
export const flagsOpen = (state: State, ctx: CallContext, before: number, most: number): readonly FlagRow[] =>
  flagsSeen(state, ctx, { item: null, open: true }, before, most);

/** A note as it is kept, or why it isn't one. */
function noteOf(given: string) {
  const note = shownText(given);
  if (note === null || /[\n\r\v\f\u0085\u2028\u2029]/.test(note)) return refuse("note_malformed");
  const size = [...note].length;
  if (size <= SECOND_LOOK_NOTE_MAX) return accept(note);
  const facts = [
    { name: "size", value: size },
    { name: "bound", value: SECOND_LOOK_NOTE_MAX },
  ];
  return refuse("note_malformed", { facts });
}

/** Why the caller may not act on the flags of an item. */
function actRefused(state: State, ctx: CallContext, item: C.MarkedItem) {
  const refused = contributeRefused(state, ctx);
  return refused ?? (flagsAreSeen(state, ctx, item) ? null : "item_unknown");
}

export async function flagRun(
  state: State,
  ctx: CallContext,
  { item, note: given }: { readonly item: C.MarkedItem; readonly note: string },
) {
  return state.transact(ctx, (tx) => {
    const refused = actRefused(state, ctx, item);
    if (refused !== null) return refuse(refused);
    const note = noteOf(given);
    if (!note.ok) return note;
    const stood = openFlagOf(state, item.id);
    if (stood !== null) return accept({ flag: stood.look, stood: true });
    runIn(
      tx,
      sql`INSERT INTO ${FLAG} (kind, item, by_actor, at) VALUES (${item.kind}, ${item.id}, ${ctx.caller}, ${state.instant()})`,
    );
    runIn(
      tx,
      sql`INSERT INTO ${FLAG_NOTE} (n, item, note) SELECT n, item, ${note.value} FROM ${FLAG} WHERE item = ${item.id} AND cleared_at IS NULL`,
    );
    const flag = openFlagOf(state, item.id);
    if (flag === null) throw new TypeError("watches: a flag just raised is not held");
    return accept({ flag: flag.look, stood: false });
  });
}

export async function clearRun(state: State, ctx: CallContext, { item }: { readonly item: C.MarkedItem }) {
  return state.transact(ctx, (tx) => {
    const refused = actRefused(state, ctx, item);
    if (refused !== null) return refuse(refused);
    const flag = openFlagOf(state, item.id);
    if (flag === null) return refuse("not_flagged");
    const cleared = { by: ctx.caller, at: state.instant() };
    runIn(tx, sql`UPDATE ${FLAG} SET cleared_by = ${cleared.by}, cleared_at = ${cleared.at} WHERE n = ${flag.n}`);
    return accept({ ...flag.look, cleared });
  });
}

type FlagsAsked = {
  readonly item: C.MarkedItem | null;
  readonly open: boolean;
  readonly after: string | null;
  readonly limit: number;
};
export async function flagsRun(state: State, ctx: CallContext, { item, open, after, limit }: FlagsAsked) {
  if (item !== null && !flagsAreSeen(state, ctx, item)) return refuse("item_unknown");
  const id = item?.id ?? null;
  const list = `flags of ${id ?? "any"}${open ? ", open" : ""}`;
  const from = orderAfter(state, list, after, Number.MAX_SAFE_INTEGER);
  if (!from.ok) return from;
  const most = limitOf(limit, OPERATIONS_PAGE_MAX);
  const found = flagsSeen(state, ctx, { item: id, open }, from.value, most);
  return accept(pageOf(state, list, found, most, ({ look }) => look));
}

// ---- notes that may not be held ----

type Expunging = { readonly item: C.MarkedItem; readonly ground: ExpungeGround };
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export async function expungeNotesRun(state: State, ctx: CallContext, { item, ground }: Expunging) {
  const { record, store, demandKnown } = state.given;
  const judge = () => {
    const refused = actRefused(state, ctx, item);
    if (refused !== null) return refuse(refused);
    if (state.rows(sql`SELECT n FROM ${FLAG_NOTE} WHERE item = ${item.id} LIMIT 1`).length === 0)
      return refuse("nothing_to_expunge");
    const isUnlisted = ground.ground === "lawful_demand" && ground.demandKind.trim() !== "";
    return isUnlisted && !demandKnown(ground.demandKind) ? refuse("demand_kind_unlisted") : accept(true);
  };
  const first = judge();
  if (!first.ok) return first;
  // Of a document, and of a bundle of a project, the check can say whether a hold covers it. Of what belongs to no
  // project, is no bundle, as an entity, or isn't found from here, it can't, so any hold in the team counts.
  const projects = focusOf(record, item.id as Id<string>);
  const isToldApart = item.kind === "document" || (projects.ok && projects.value.length > 0);
  const over = isToldApart ? (item.id as Id<string>) : null;
  const what = over === null ? ({ form: "whole" } as const) : ({ form: "bundle", bundle: over } as const);
  return askHoldOf(store, { over: what, ground: ground.ground }, (hold) =>
    state.transact(ctx, (tx) => {
      const refused = judge();
      if (!refused.ok) return refused;
      const at = state.instant();
      runIn(
        tx,
        sql`UPDATE ${FLAG} SET expunged_by = ${ctx.caller}, expunged_at = ${at}, expunged_ground = ${ground.ground} WHERE n IN (SELECT n FROM ${FLAG_NOTE} WHERE item = ${item.id})`,
      );
      const left = expunge(tx, FLAG_NOTE, { item: item.id }, ground, ctx.caller, hold);
      if (!left.ok) {
        if (left.code === "table_unreachable" || left.code === "row_malformed")
          throw new TypeError(`watches: an expunging of notes was refused (${left.code})`);
        return refuse(left.code);
      }
      if (hold.stands !== false) {
        const how = hold.stands === null ? "unknown" : "in_place";
        runIn(
          tx,
          // A position is an instant, or one more than the last where that is no later, so it is no count and goes on
          // past every one given before a copy was put back, which has none of these rows.
          sql`INSERT INTO ${UNDER_HOLD} (position, held_over, ground, by_actor, at, hold) VALUES (max(${state.given.clock.now()}, (SELECT coalesce(max(position), 0) + 1 FROM ${UNDER_HOLD})), ${over}, ${ground.ground}, ${ctx.caller}, ${at}, ${how})`,
        );
      }
      return accept({ expunged: true } as const);
    }),
  );
}

export const notesExpungedUnderHold: typeof C.notesExpungedUnderHold = (watches, after, limit) => {
  const expunged = State.of(watches)
    .rows(
      sql`SELECT * FROM ${UNDER_HOLD} WHERE position > ${after ?? 0} ORDER BY position LIMIT ${limitOf(limit, OPERATIONS_PAGE_MAX)}`,
    )
    .map((row) => ({
      position: Number(row.position) as C.NotesPosition,
      over: textOrNull(row.held_over) as Id<string> | null,
      ground: String(row.ground) as ExpungeGround["ground"],
      by: String(row.by_actor) as Actor,
      at: String(row.at) as Instant,
      hold: String(row.hold) as "in_place" | "unknown",
    }));
  return { expunged, next: expunged.at(-1)?.position ?? after };
};
