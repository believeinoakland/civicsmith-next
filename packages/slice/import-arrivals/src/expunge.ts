// Removing for good what an entry of a publisher's docket says, and the feed of what went so while a litigation hold
// stood or could not be asked.
import type { DemandKindUnlisted } from "@civicsmith/intake-withholding";
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type Actor,
  askHold,
  type ExpungeGround,
  expunge,
  type GroundIncomplete,
  type HoldAnswer,
  type HoldInPlace,
  type HoldUnknown,
  sql,
  type Transaction,
} from "@civicsmith/kernel-store";
import { type NothingThere, noteAct, type TextMalformed } from "@civicsmith/slice-import";
import { armImportsHeld, forgetMove, type ImportId, type ImportUnknown } from "@civicsmith/slice-import-keeping";
import type * as C from "../contract.ts";
import { forgetPages } from "./bringings.ts";
import { importAsked } from "./held.ts";
import { FEED_MOST } from "./limits.ts";
import { type Answer, accept, refuse } from "./outcome.ts";
import { ArrivalsState, actRefused, runIn, setReached } from "./state.ts";
import { ENTRY_SAYS, ENTRY_UNDER_HOLD, GONE_ENTRY } from "./tables.ts";
import { limitOf, reasonKept } from "./values.ts";

/** Why a ground is none the record knows. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
function groundRefused(state: ArrivalsState, ground: ExpungeGround): GroundIncomplete | DemandKindUnlisted | null {
  if (ground.ground === "court_order") return ground.order.trim() === "" ? "ground_incomplete" : null;
  if (ground.ground !== "lawful_demand") return null;
  if (ground.demand.trim() === "" || ground.demandKind.trim() === "") return "ground_incomplete";
  return state.given.demandKnown(ground.demandKind) ? null : "demand_kind_unlisted";
}

type Held = HoldInPlace | HoldUnknown | GroundIncomplete;
type Removing = {
  readonly imported: ImportId;
  readonly entry: number;
  readonly ground: ExpungeGround;
  readonly by: Actor;
};
/** Removes what this package holds that an entry says, then what every move drawn from it and the publisher's pages say
 *  of it; or answers why not, and the caller undoes all. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
function removes(
  state: ArrivalsState,
  tx: Transaction,
  { imported, entry, ground, by }: Removing,
  hold: HoldAnswer,
): Held | NothingThere | null {
  const left = expunge(tx, ENTRY_SAYS, { imported, entry }, ground, by, hold);
  if (!left.ok && left.code !== "nothing_to_expunge") {
    const { code } = left;
    if (code === "hold_in_place" || code === "hold_unknown" || code === "ground_incomplete") return code;
    throw new TypeError(`import-arrivals: an expunging was refused (${code})`);
  }
  const beneath = forgetMove(state.given.writing, tx, imported, entry, ground, by, hold);
  if (beneath !== "nothing_said") return beneath;
  return left.ok ? null : "nothing_there";
}

const FEED = "feed entry_under_hold";
/** Keeps, for the package that keeps the holds, that an entry's words went while one stood or could not be asked. Its
 *  position follows the clock and passes the last given, so that no two tell how much lies between them, and none is
 *  given again in a copy put back. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:m3nb22 — A count is a disclosure
function keepUnderHold(
  state: ArrivalsState,
  tx: Transaction,
  { imported, entry, ground, by }: Removing,
  { stands }: HoldAnswer,
): void {
  if (stands === false) return;
  const [last] = runIn(tx, sql`SELECT max(position) AS last FROM ${ENTRY_UNDER_HOLD}`);
  const position = Math.max(Number(last?.last ?? 0) + 1, (state.reached(FEED) ?? 0) + 1, state.now());
  setReached(tx, FEED, position);
  runIn(
    tx,
    sql`INSERT INTO ${ENTRY_UNDER_HOLD} (position, imported, entry, ground, by_actor, at, hold) VALUES (${position}, ${imported}, ${entry}, ${ground.ground}, ${by}, ${state.instant()}, ${stands === null ? "unknown" : "in_place"})`,
  );
}

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export async function expungeEntryRun(
  state: ArrivalsState,
  ctx: CallContext,
  args: {
    readonly imported: string;
    readonly entry: number;
    readonly ground: ExpungeGround;
    readonly reason: string;
  },
): Answer<
  { readonly expunged: true },
  "not_a_session" | "capability_missing" | ImportUnknown | NothingThere | DemandKindUnlisted | Held | TextMalformed
> {
  type Done = Awaited<ReturnType<typeof expungeEntryRun>>;
  const { entry, ground } = args;
  const judge = () => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const held = importAsked(state, args.imported);
    if (!held.ok) return held;
    const unfit = groundRefused(state, ground);
    if (unfit !== null) return refuse(unfit);
    const reason = reasonKept(args.reason);
    return reason.ok ? accept({ of: held.value, reason: reason.value }) : reason;
  };
  const first = judge();
  if (!first.ok) return first;
  const done = await askHold(state.given.store, { form: "whole" }, (hold) =>
    state.transact(ctx, (tx): Done => {
      const again = judge();
      if (!again.ok) return again;
      const { of, reason } = again.value;
      const { imported } = of;
      const by = ctx.caller;
      const removing = { imported, entry, ground, by };
      const refused = removes(state, tx, removing, hold);
      if (refused !== null) return refuse(refused);
      forgetPages(state, tx, of);
      runIn(
        tx,
        sql`INSERT OR REPLACE INTO ${GONE_ENTRY} (imported, entry, by_actor, at, ground, reason) VALUES (${imported}, ${entry}, ${by}, ${state.instant()}, ${ground.ground}, ${reason})`,
      );
      noteAct(state.given.within, tx, imported, {
        edition: null,
        did: "expunged",
        what: "docket_entry",
        ground: ground.ground,
        by,
      });
      keepUnderHold(state, tx, removing, hold);
      return accept({ expunged: true });
    }),
  );
  if (done.ok) await armImportsHeld(state.given.writing);
  return done;
}

export const entriesExpungedUnderHold: typeof C.entriesExpungedUnderHold = (arrivals, after, limit) => {
  const expunged = ArrivalsState.of(arrivals)
    .rows(
      sql`SELECT * FROM ${ENTRY_UNDER_HOLD} WHERE position > ${after ?? 0} ORDER BY position LIMIT ${limitOf(limit, FEED_MOST)}`,
    )
    .map((row) => ({
      position: Number(row.position) as C.EntryPosition,
      imported: String(row.imported) as ImportId,
      entry: Number(row.entry),
      over: null,
      ground: String(row.ground) as ExpungeGround["ground"],
      by: String(row.by_actor) as Actor,
      at: String(row.at) as Instant,
      hold: String(row.hold) as "in_place" | "unknown",
    }));
  return { expunged, next: expunged.at(-1)?.position ?? after };
};
