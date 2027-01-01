// What leaves the team locked, of the inbox: what of it one member's part of a copy holds.
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type ExpungeGround,
  type LockedRow,
  type OwnerLocked,
  type Row,
  sql,
  type TableDeclaration,
} from "@civicsmith/kernel-store";
import type { Inbox } from "../contract.ts";
import { keysOf } from "./keys.ts";
import { PACKAGE_NAME } from "./names.ts";
import { toldByDocuments } from "./notices.ts";
import { putBack } from "./put-back.ts";
import { InboxState } from "./state.ts";
import { CLEARED, CONTENT, CUT, EARLIER_KEY, GONE, ITEM, OTHER_DIGEST, REMOVED, SOURCE } from "./tables.ts";
import { bit, dayOf, isSet, json, written } from "./values.ts";
import { answersSeen, itemRow, View } from "./view.ts";

const locked = (table: TableDeclaration, key: string, rows: readonly Row[]): readonly LockedRow[] =>
  rows.map((row) => ({ table: table.name, key: String(row[key]), row }));

/** An item as the call would be told it, with what of it other packages are told and what the gatekeeper goes by. */
const itemFor = (view: View, row: Row): Row => {
  const { seq: _, received_ms, judged, clears_ms, opened, project, ...told } = row;
  return { ...told, project: typeof project === "string" && view.project(project) ? project : null };
};

/** The removals of items as the call may be told them. Whoever sees the item is told of it what the item says; the
 *  member who removed it, the reason they gave and whether a hold stood, too; and whoever is told that a document still
 *  holds the bytes (`SOURCES_ITEMS`), by which bytes, and else the ground and the day alone. */
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
function removalsFor(state: InboxState, ctx: CallContext, view: View): readonly Row[] {
  const told = new Set(toldByDocuments(state, ctx).map(({ removal }) => removal));
  return state.rows(sql`SELECT * FROM ${REMOVED} WHERE was = 'item' ORDER BY position`).flatMap((row) => {
    const { removal, item, ground, by_member, at, hold, reason, capture } = row;
    const bytes: Row = told.has(removal) ? { capture: capture ?? null } : {};
    const of = item === null ? null : itemRow(state, String(item));
    if (of !== null && view.item(of)) {
      const own: Row = by_member === ctx.caller ? { hold: hold ?? null, reason: reason ?? null } : {};
      return [{ removal, item, ground, by_member, at, ...own, ...bytes } as Row];
    }
    if (!told.has(removal)) return [];
    const alone = written({ ground: json<ExpungeGround>(ground).ground });
    return [{ removal, ground: alone, at: dayOf(String(at)), ...bytes } as Row];
  });
}

/** What a member's part of a copy holds of the inbox. */
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
// canon:jgsbj4 — The knocker's note travels with the capture as their words; their contact detail never leaves the inbox
function seenLocked(state: InboxState, ctx: CallContext): readonly LockedRow[] {
  answersSeen(state);
  const isMembers = ctx.class === "interface" && (ctx.session !== null || ctx.away);
  if (!isMembers || state.given.activeMember(ctx.caller) !== true) return [];
  const view = new View(state, ctx);
  const items = state.rows(sql`SELECT * FROM ${ITEM} ORDER BY received_ms, seq`).filter((row) => view.item(row));
  const seen = new Set(items.map(({ item }) => item));
  const sent = new Set(items.map(({ source }) => source));
  const contents = state
    .rows(sql`SELECT * FROM ${CONTENT} ORDER BY item`)
    .filter(({ item }) => seen.has(item as string))
    .map(({ waits, stayed, ...row }) => ({ ...row, stayed: bit(isSet(waits) || isSet(stayed)) }));
  const senders = state
    .rows(sql`SELECT source, digest, key_mark, pseudonym, gave_openly FROM ${SOURCE} ORDER BY seq`)
    .filter(({ source, gave_openly }) => sent.has(source as string) || isSet(gave_openly) || view.sender(`${source}`));
  const cleared = state
    .rows(sql`SELECT * FROM ${CLEARED} ORDER BY item`)
    .filter((row) => view.item({ ...row, document: null }));
  // Of the senders in these rows alone, so that it tells nobody of another.
  const digests = state
    .rows(sql`SELECT * FROM ${OTHER_DIGEST} ORDER BY digest`)
    .filter(({ stands }) => senders.some(({ digest }) => digest === stands));
  const keys = keysOf(state, new Set([...senders, ...digests].map(({ key_mark }) => key_mark)));
  return [
    ...locked(EARLIER_KEY, "mark", keys),
    ...locked(OTHER_DIGEST, "digest", digests),
    ...locked(SOURCE, "source", senders),
    ...locked(CLEARED, "item", cleared),
    ...locked(
      ITEM,
      "item",
      items.map((row) => itemFor(view, row)),
    ),
    ...locked(CONTENT, "item", contents),
    ...locked(REMOVED, "removal", removalsFor(state, ctx, view)),
    ...locked(GONE, "mark", state.rows(sql`SELECT mark FROM ${GONE} ORDER BY mark`)),
  ];
}

/** How many items were emptied for good, with their document or alone, here or as a part says, and how many reasons had an
 *  address cut: none is ever taken back, so it only grows. */
const goneFor = (state: InboxState): number =>
  Number(
    state.row(
      sql`SELECT (SELECT count(*) FROM ${ITEM} WHERE expunged IS NOT NULL) + (SELECT count(*) FROM ${GONE} WHERE own = 0) + (SELECT coalesce(sum(times), 0) FROM ${CUT}) AS n`,
    )?.n,
  );

/** Whether a document became one from an item here, which somebody sent: also where either is gone for good. */
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
const isSent = (state: InboxState, document: string): boolean =>
  state.rows(sql`SELECT 1 AS sent FROM ${ITEM} WHERE document = ${document} LIMIT 1`).length > 0;

export function inboxLocked(inbox: Inbox): OwnerLocked<CallContext> {
  const state = InboxState.of(inbox);
  return {
    owner: PACKAGE_NAME,
    seen: (call) => seenLocked(state, call),
    givenBy: (document) => isSent(state, document),
    expungings: () => goneFor(state),
    putBack: (rows, opened) => putBack(state, rows, opened),
  };
}
