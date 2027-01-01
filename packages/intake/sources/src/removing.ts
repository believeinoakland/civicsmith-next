// Removing for good what a detail of a source and the evidence of it hold.
import type { EntryId, SourceExpunged, SourceFeedPosition } from "@civicsmith/intake-inbox";
import { type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type Actor,
  askHoldOf,
  type ExpungeGround,
  expunge,
  type GroundIncomplete,
  type HoldAnswer,
  type HoldAsking,
  type HoldInPlace,
  type HoldUnknown,
  sql,
  type TableDeclaration,
  type Transaction,
} from "@civicsmith/kernel-store";
import type { EntryUnknown, Sources, SourceUnknown } from "../contract.ts";
import { detailRow, History, removedOf } from "./history.ts";
import { accept, refuse } from "./outcome.ts";
import { idOf, runIn, SourcesState } from "./state.ts";
import { CONSENT, CONSENT_EVIDENCE, DETAIL, ENTRY, GONE, READER, REMOVED } from "./tables.ts";
import { documentsOf, tell } from "./telling.ts";
import { feedLimit, json, written } from "./values.ts";
import { View } from "./view.ts";

type Refusals = GroundIncomplete | HoldInPlace | HoldUnknown;

/** Removes one row for good, leaving its tombstone; the row is there, and the table is one of sources' own. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
function remove(
  tx: Transaction,
  table: TableDeclaration,
  key: { readonly [column: string]: string },
  ground: ExpungeGround,
  by: Actor,
  hold: HoldAnswer,
): Outcome<true, Refusals> {
  const done = expunge(tx, table, key, ground, by, hold);
  if (done.ok) return accept(true);
  if (done.code === "ground_incomplete" || done.code === "hold_in_place" || done.code === "hold_unknown")
    return refuse(done.code);
  throw new TypeError(`sources: an expunging was refused (${done.code})`);
}

const stoodOver = (hold: HoldAnswer): "none" | "in_place" | "unknown" =>
  hold.stands === false ? "none" : hold.stands === true ? "in_place" : "unknown";

/** Whether nobody but the caller, who wrote it, could ever read what an entry keeps: no other reader was named, no public
 *  citation opened it, and its source consented to nothing by which it may have been shown. */
// canon:zy2aav — A stored detail names who may read it, and every read is logged
function isWritersAlone(state: SourcesState, ctx: CallContext, entry: string): boolean {
  const [wrote] = state.rows(sql`SELECT 1 FROM ${ENTRY} WHERE entry = ${entry} AND by_member = ${ctx.caller}`);
  const [other] = state.rows(sql`SELECT 1 FROM ${READER} WHERE entry = ${entry} AND member <> ${ctx.caller} LIMIT 1`);
  const [shown] = state.rows(
    sql`SELECT 1 FROM ${CONSENT} WHERE source = (SELECT source FROM ${ENTRY} WHERE entry = ${entry}) LIMIT 1`,
  );
  const detail = detailRow(state, entry);
  const isOpened = shown !== undefined || detail === null || detail.public_at !== null;
  return wrote !== undefined && other === undefined && !isOpened;
}

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:97pwfh — The team may record that a detail is known without storing it
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export async function expungeDetail(
  state: SourcesState,
  ctx: CallContext,
  source: string,
  entry: string,
  ground: ExpungeGround,
  reason: string,
): Promise<Outcome<SourceExpunged, SourceUnknown | EntryUnknown | Refusals>> {
  let stood = false;
  const asking = (): HoldAsking => {
    const own = isWritersAlone(state, ctx, entry) ? { own: { member: ctx.caller, thing: entry } } : {};
    return { over: { form: "whole" }, ground: ground.ground, ...own };
  };
  const done = await askHoldOf(state.given.store, asking, (hold) => {
    stood = hold.stands !== false;
    const view = new View(state, ctx);
    if (!view.source(source)) return refuse("source_unknown");
    if (new History(view, source).find(entry) === null) return refuse("entry_unknown");
    const held = [
      ...state
        .rows(sql`SELECT entry FROM ${DETAIL} WHERE entry = ${entry}`)
        .map(() => ({ table: DETAIL, key: { entry } })),
      ...state
        .rows(
          sql`SELECT e.consent FROM ${CONSENT_EVIDENCE} e JOIN ${CONSENT} c ON c.consent = e.consent WHERE c.entry = ${entry}`,
        )
        .map((row) => ({ table: CONSENT_EVIDENCE, key: { consent: String(row.consent) } })),
    ];
    // What isn't here and was never removed is in a part of a team's copy still closed, which then brings none of it.
    if (held.length === 0 && state.row(sql`SELECT 1 FROM ${REMOVED} WHERE entry = ${entry}`) !== null)
      return refuse("entry_unknown");
    // Of what isn't here the store is asked nothing, so the hold is judged here as it judges it.
    if (held.length === 0 && ground.ground === "confidential" && hold.stands !== false)
      return refuse(hold.stands === null ? "hold_unknown" : "hold_in_place");
    // A detail no public citation opened is in no part but its readers', who see the entry for good.
    const isOthers = detailRow(state, entry)?.public_at !== null;
    return state.commit(ctx.caller, (tx): Outcome<true, Refusals> => {
      for (const { table, key } of held) {
        const removed = remove(tx, table, key, ground, ctx.caller, hold);
        if (!removed.ok) return removed;
      }
      runIn(
        tx,
        sql`INSERT INTO ${REMOVED} (removal, entry, ground, by_member, at, hold, reason) VALUES (${state.drawn()}, ${entry}, ${written(ground)}, ${ctx.caller}, ${state.instant()}, ${stoodOver(hold)}, ${reason})`,
      );
      if (isOthers)
        runIn(tx, sql`INSERT INTO ${GONE} (mark, own) VALUES (${sha256(entry)}, 1) ON CONFLICT (mark) DO NOTHING`);
      tell(tx, documentsOf(state, source), false);
      return accept(true);
    });
  });
  if (!done.ok) return done;
  return accept({
    expunged: { source: idOf<"SRC">(source), entry: entry as EntryId },
    ground,
    underHold: stood,
    stillHeld: { items: [], documents: [] },
  });
}

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export function detailsExpungedUnderHold(sources: Sources, after: SourceFeedPosition | null, limit: number) {
  const expunged = SourcesState.of(sources)
    .rows(
      sql`SELECT * FROM ${REMOVED} WHERE hold IN ('in_place', 'unknown') AND position > ${after ?? 0} ORDER BY position LIMIT ${feedLimit(limit)}`,
    )
    .map((row) => ({
      position: Number(row.position) as SourceFeedPosition,
      was: "detail" as const,
      ground: json<ExpungeGround>(row.ground).ground,
      by: removedOf(row).by,
      at: removedOf(row).at,
      hold: String(row.hold) as "in_place" | "unknown",
    }));
  return { expunged, next: expunged.at(-1)?.position ?? after };
}
