// Each member's own watch marks, and the team's flags for a second look, over whatever may be marked: a document, an
// entity and a follow, read here, and the kinds other packages offer.
import { documentFacts } from "@civicsmith/intake-capture";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type { PositionMalformed } from "@civicsmith/slice-standing-acts";
import { entityOf } from "@civicsmith/substrate-entities";
import type {
  Following,
  FollowingPage,
  ItemUnknown,
  MarkableKindTaken,
  MarkableReader,
  MarkedItem,
  MarksRead,
  MarksTold,
  NoteMalformed,
  NotFlagged,
  SecondLook,
} from "../contract.ts";
import { instantIn } from "./counting.ts";
import { accept, refuse } from "./outcome.ts";
import { pauseNow } from "./pausing.ts";
import { addressesOf, subjectOf } from "./schedule.ts";
import { ownSession, seenFollowed, seesDocument } from "./sight.ts";
import { asked, FollowingState, runIn } from "./state.ts";
import { FLAG, MARK } from "./tables.ts";
import { AT_ONCE, isLine, limitOf, pageOf, SECOND_LOOK_NOTE_MAX } from "./values.ts";

/** The kinds of thing read here. */
const OWN = ["document", "entity", "follow"] as const;

/** What a follow is called: the address it reads, or the body it follows. */
function titleOfFollow(state: FollowingState, ctx: CallContext, row: Row): string | null {
  const subject = subjectOf(row);
  if (subject.of !== "body") return addressesOf(subject)[0] ?? null;
  const body = entityOf(state.given.entities, ctx, subject.body);
  return body.ok ? body.value.label : null;
}

/** An item's title to a call that may see it, `null` for one with none, or a refusal. */
export function titled(
  state: FollowingState,
  ctx: CallContext,
  { kind, id }: MarkedItem,
): Outcome<string | null, ItemUnknown> {
  switch (kind) {
    case "document": {
      if (!seesDocument(state, ctx, id)) return refuse("item_unknown");
      const [facts = null] = documentFacts(state.given.capturing, [id as Id<string>]);
      return facts === null ? refuse("item_unknown") : accept(facts.name);
    }
    case "entity": {
      const held = entityOf(state.given.entities, ctx, id);
      return held.ok ? accept(held.value.label) : refuse("item_unknown");
    }
    case "follow": {
      const row = seenFollowed(state, ctx, id, "follow");
      return row === null ? refuse("item_unknown") : accept(titleOfFollow(state, ctx, row));
    }
    default: {
      const reader = state.markables.get(kind);
      const told = reader === undefined ? null : asked(() => reader.titled(ctx, id as Id<string>));
      return told?.ok === true ? accept(told.value) : refuse("item_unknown");
    }
  }
}

export const seesItem = (state: FollowingState, ctx: CallContext, item: MarkedItem): boolean =>
  titled(state, ctx, item).ok;
const itemOf = (row: Row): MarkedItem => ({ kind: String(row.kind), id: String(row.item) });

export function registerMarkable(
  following: Following,
  kind: string,
  reader: MarkableReader,
): Outcome<true, MarkableKindTaken> {
  const { markables } = FollowingState.of(following);
  if ((OWN as readonly string[]).includes(kind) || markables.has(kind)) return refuse("markable_kind_taken");
  markables.set(kind, reader);
  return accept(true);
}

// ---- marks ----

// canon:yjtmcf — Watch mark
// canon:25nyjs — A watch mark is read back only to the member who set it
export async function markWatched(
  state: FollowingState,
  ctx: CallContext,
  { item, on }: { readonly item: MarkedItem; readonly on: boolean },
): Promise<Outcome<{ readonly item: MarkedItem; readonly on: boolean; readonly stood: boolean }, ItemUnknown>> {
  if (!seesItem(state, ctx, item)) return refuse("item_unknown");
  const { kind, id } = item;
  const held = state.row(sql`SELECT n FROM ${MARK} WHERE member = ${ctx.caller} AND kind = ${kind} AND item = ${id}`);
  const stood = (held !== null) === on;
  if (!stood)
    state.write(ctx.caller, (tx) =>
      runIn(
        tx,
        on
          ? sql`INSERT INTO ${MARK} (member, kind, item, since) VALUES (${ctx.caller}, ${kind}, ${id}, ${state.instant()})`
          : sql`DELETE FROM ${MARK} WHERE member = ${ctx.caller} AND kind = ${kind} AND item = ${id}`,
      ),
    );
  return accept({ item: { kind, id }, on, stood });
}

/** The marks of a member, the latest first, from before a place. */
export const marksOf = (state: FollowingState, member: Actor, before = Number.MAX_SAFE_INTEGER): readonly Row[] =>
  state.rows(sql`SELECT * FROM ${MARK} WHERE member = ${member} AND n < ${before} ORDER BY n DESC`);

type Paged = { readonly after: string | null; readonly limit: number };

// canon:25nyjs — A watch mark is read back only to the member who set it
export async function watchMarks(
  state: FollowingState,
  ctx: CallContext,
  { after, limit }: Paged,
): Promise<
  Outcome<
    FollowingPage<{ readonly item: MarkedItem; readonly since: SecondLook["at"] }>,
    "not_a_session" | PositionMalformed
  >
> {
  if (!ownSession(ctx)) return refuse("not_a_session");
  const from = after === null ? Number.MAX_SAFE_INTEGER : state.orderOf(after);
  if (from === null) return refuse("position_malformed");
  const page = pageOf(
    marksOf(state, ctx.caller, from),
    limit,
    (row) => (seesItem(state, ctx, itemOf(row)) ? { item: itemOf(row), since: instantIn(row.since) } : null),
    ({ n }) => state.shown(Number(n)),
  );
  return accept({ ...page, paused: pauseNow(state) });
}

// ---- flags ----

const lookOf = (row: Row): SecondLook => ({
  item: itemOf(row),
  by: String(row.by) as Actor,
  at: instantIn(row.at),
  note: String(row.note),
  cleared: row.cleared_at === null ? null : { by: String(row.cleared_by) as Actor, at: instantIn(row.cleared_at) },
});

const openFlag = (state: FollowingState, { kind, id }: MarkedItem): Row | null =>
  state.row(sql`SELECT * FROM ${FLAG} WHERE kind = ${kind} AND item = ${id} AND cleared_at IS NULL`);

// canon:2aj7dr — A flag for a second look is seen by everyone who may see the item, and any of them who contributes clears it
export async function flagSecondLook(
  state: FollowingState,
  ctx: CallContext,
  { item, note }: { readonly item: MarkedItem; readonly note: string },
): Promise<Outcome<{ readonly flag: SecondLook; readonly stood: boolean }, ItemUnknown | NoteMalformed>> {
  if (!seesItem(state, ctx, item)) return refuse("item_unknown");
  if (!isLine(note, SECOND_LOOK_NOTE_MAX)) return refuse("note_malformed");
  const held = openFlag(state, item);
  if (held !== null) return accept({ flag: lookOf(held), stood: true });
  state.write(ctx.caller, (tx) =>
    runIn(
      tx,
      sql`INSERT INTO ${FLAG} (kind, item, by, at, note) VALUES (${item.kind}, ${item.id}, ${ctx.caller}, ${state.instant()}, ${note})`,
    ),
  );
  return accept({ flag: lookOf(openFlag(state, item) as Row), stood: false });
}

// canon:2aj7dr — A flag for a second look is seen by everyone who may see the item, and any of them who contributes clears it
export async function clearSecondLook(
  state: FollowingState,
  ctx: CallContext,
  { item }: { readonly item: MarkedItem },
): Promise<Outcome<SecondLook, ItemUnknown | NotFlagged>> {
  if (!seesItem(state, ctx, item)) return refuse("item_unknown");
  const held = openFlag(state, item);
  if (held === null) return refuse("not_flagged");
  const [cleared] = state.write(ctx.caller, (tx) =>
    runIn(
      tx,
      sql`UPDATE ${FLAG} SET cleared_by = ${ctx.caller}, cleared_at = ${state.instant()} WHERE n = ${Number(held.n)} RETURNING *`,
    ),
  );
  return accept(lookOf(cleared as Row));
}

// canon:2aj7dr — A flag for a second look is seen by everyone who may see the item, and any of them who contributes clears it
export async function secondLooks(
  state: FollowingState,
  ctx: CallContext,
  { item, open, after, limit }: Paged & { readonly item: MarkedItem | null; readonly open: boolean },
): Promise<Outcome<FollowingPage<SecondLook>, ItemUnknown | PositionMalformed>> {
  if (item !== null && !seesItem(state, ctx, item)) return refuse("item_unknown");
  const from = after === null ? Number.MAX_SAFE_INTEGER : state.orderOf(after);
  if (from === null) return refuse("position_malformed");
  const [kind, id] = [item?.kind ?? null, item?.id ?? null];
  const page = pageOf(
    state.rows(
      sql`SELECT * FROM ${FLAG} WHERE n < ${from} AND (${kind} IS NULL OR (kind = ${kind} AND item = ${id})) AND (${open ? 0 : 1} = 1 OR cleared_at IS NULL) ORDER BY n DESC`,
    ),
    limit,
    (row) => (seesItem(state, ctx, itemOf(row)) ? lookOf(row) : null),
    ({ n }) => state.shown(Number(n)),
  );
  return accept({ ...page, paused: pauseNow(state) });
}

// ---- for whoever browses the record ----

/** What a browse is filtered and marked by, each thing named by its id alone, which says of what kind it is. */
// canon:25nyjs — A watch mark is read back only to the member who set it
export function marksReader(following: Following): MarksRead {
  const state = FollowingState.of(following);
  /** The rows of what the caller watches, or of what has an open flag, from before a place. */
  const rows = (ctx: CallContext, which: "watched" | "flagged", before: number): readonly Row[] => {
    if (which === "watched") return ownSession(ctx) ? marksOf(state, ctx.caller, before) : [];
    return state.rows(sql`SELECT * FROM ${FLAG} WHERE cleared_at IS NULL AND n < ${before} ORDER BY n DESC`);
  };
  return Object.freeze({
    marked: (ctx: CallContext, which: "watched" | "flagged", after: string | null, limit: number) =>
      asked(() => {
        const from = after === null ? Number.MAX_SAFE_INTEGER : state.orderOf(after);
        if (from === null) return null;
        const page = pageOf(
          rows(ctx, which, from),
          limitOf(limit),
          (row) => (seesItem(state, ctx, itemOf(row)) ? (String(row.item) as Id<string>) : null),
          ({ n }) => state.shown(Number(n)),
        );
        return { ids: page.items, next: page.next };
      }),
    marksOf: (ctx: CallContext, ids: readonly Id<string>[]) =>
      ids.length > AT_ONCE
        ? null
        : asked(() =>
            ids.map((id): MarksTold => {
              const flag = state.row(sql`SELECT * FROM ${FLAG} WHERE item = ${id} AND cleared_at IS NULL LIMIT 1`);
              const mark = ownSession(ctx)
                ? state.row(sql`SELECT * FROM ${MARK} WHERE member = ${ctx.caller} AND item = ${id} LIMIT 1`)
                : null;
              const isSeen = (row: Row | null): row is Row => row !== null && seesItem(state, ctx, itemOf(row));
              return {
                watched: isSeen(mark),
                flagged: isSeen(flag)
                  ? { by: String(flag.by) as Actor, at: instantIn(flag.at), note: String(flag.note) }
                  : null,
              };
            }),
          ),
  });
}
