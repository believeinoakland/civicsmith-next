// Removing for good what may not be held: all a filing states and every reason given on it, the note of a mark of
// pressure, a suggestion, or why a claim was set aside; leaving what was done, on what ground, by whom and when.
import { type InboxId, type InboxItem, inboxItem } from "@civicsmith/intake-sources";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import { arm } from "@civicsmith/kernel-scheduler";
import {
  askHold,
  type ExpungeGround,
  expunge,
  type GroundIncomplete,
  type HoldAnswer,
  type HoldInPlace,
  type HoldUnknown,
  type Row,
  sql,
  type TableDeclaration,
  type Transaction,
} from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { seesDocument } from "./documents.ts";
import { type Filing, filingSeen, keepAct } from "./filing.ts";
import { accept, type Judged, refuse, refuseOf } from "./outcome.ts";
import { stop } from "./placing.ts";
import type { RunOf } from "./runs.ts";
import { actRefused, type DocketState, nextPosition, runIn, seesProject } from "./state.ts";
import { openSuggestion } from "./suggestions.ts";
import {
  ACT,
  CLAIM_REASON,
  DECIDED,
  FILING,
  NOTE,
  REASON,
  STATED,
  SUGGESTED,
  UNDER_HOLD,
  UNDER_WAY,
} from "./tables.ts";
import { keyOf } from "./values.ts";

type GroundRefused = GroundIncomplete | C.DemandKindUnlisted;
/** Why a ground is none the record knows. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
function groundRefused(state: DocketState, ground: ExpungeGround): GroundRefused | null {
  if (ground.ground === "court_order") return ground.order.trim() === "" ? "ground_incomplete" : null;
  if (ground.ground !== "lawful_demand") return null;
  if (ground.demand.trim() === "" || ground.demandKind.trim() === "") return "ground_incomplete";
  return state.given.demandKinds().includes(ground.demandKind) ? null : "demand_kind_unlisted";
}

/** Rows to go: all of a key's in one table. */
type Going = { readonly table: TableDeclaration; readonly key: Row };
type Named = { readonly place: C.ExpungedPlace; readonly filing: Filing | null; readonly going: readonly Going[] };

const nameOf = (place: C.ExpungedPlace): string =>
  place.at === "suggestion" ? place.suggestion : place.at === "claim" ? place.item : place.filing;

/** What a place named holds, `null` where that is nothing or the call may not see it. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
function namedAt(state: DocketState, ctx: CallContext, place: C.ExpungedPlace): Named | null {
  if (place.at === "suggestion") {
    const known =
      openSuggestion(state, ctx, place.suggestion) !== null || decidedSeen(state, ctx, place.suggestion) !== null;
    const key = { suggestion: place.suggestion };
    return known ? { place, filing: null, going: [SUGGESTED, DECIDED].map((table) => ({ table, key })) } : null;
  }
  if (place.at === "claim") {
    // Every member sees the docket's items, handled ones too.
    const { item } = place;
    const isHeld = state.row(sql`SELECT 1 AS held FROM ${CLAIM_REASON} WHERE item = ${item}`) !== null;
    return isHeld ? { place, filing: null, going: [{ table: CLAIM_REASON, key: { item } }] } : null;
  }
  const filing = filingSeen(state, ctx, place.filing);
  if (filing === null) return null;
  const key = { filing: filing.id };
  const holding = (table: TableDeclaration): readonly Going[] =>
    state.row(sql`SELECT 1 AS held FROM ${table} WHERE filing = ${filing.id} LIMIT 1`) === null ? [] : [{ table, key }];
  // Why an earlier expunging was made is kept for good, and is nothing to expunge.
  const reasons = state
    .rows(
      sql`SELECT r.act FROM ${REASON} r JOIN ${ACT} a ON a.act = r.act WHERE r.filing = ${filing.id} AND a.did <> 'expunged' ORDER BY r.act`,
    )
    .map(({ act }): Going => ({ table: REASON, key: { ...key, act: act ?? null } }));
  // One taken up from a suggestion says again what that held, which no read gives any more.
  const suggested = state
    .rows(
      sql`SELECT s.suggestion FROM ${SUGGESTED} s JOIN ${DECIDED} d ON d.suggestion = s.suggestion WHERE d.filing = ${filing.id}`,
    )
    .map(({ suggestion }): Going => ({ table: SUGGESTED, key: { suggestion: suggestion ?? null } }));
  const going = place.at === "pressure" ? holding(NOTE) : [...holding(STATED), ...reasons, ...suggested];
  return going.length === 0 ? null : { place, filing, going };
}
/** A suggestion a member decided on, whose words are held still, as the call may see it. */
function decidedSeen(state: DocketState, ctx: CallContext, id: string): Row | null {
  const row = state.row(
    sql`SELECT s.*, d.filing FROM ${SUGGESTED} s JOIN ${DECIDED} d ON d.suggestion = s.suggestion WHERE s.suggestion = ${id}`,
  );
  if (row === null) return null;
  // One taken up opened to whoever sees its filing; one set aside is seen as it was.
  if (row.filing !== null) return filingSeen(state, ctx, row.filing) === null ? null : row;
  return isOpenTo(state, ctx, row) ? row : null;
}
const isOpenTo = (state: DocketState, ctx: CallContext, row: Row): boolean =>
  (Number(row.hides) === 0 || (row.project !== null && seesProject(ctx, String(row.project)))) &&
  seesDocument(state, ctx, String(row.document));

type Clearing = { readonly tx: Transaction; readonly ground: ExpungeGround; readonly hold: HoldAnswer };
/** Removes rows, a tombstone in their place; what is not there is gone already. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
function clear(
  ctx: CallContext,
  { tx, ground, hold }: Clearing,
  { table, key }: Going,
): Judged<true, HoldInPlace | HoldUnknown | GroundIncomplete> {
  const left = expunge(tx, table, key, ground, ctx.caller, hold);
  if (left.ok || left.code === "nothing_to_expunge") return accept(true);
  const { code } = left;
  if (code === "hold_in_place" || code === "hold_unknown" || code === "ground_incomplete") return refuse(code);
  throw new TypeError(`docket: an expunging was refused (${code})`);
}

/** Marks a filing's statement as removed, and stops an entry of it that is being placed. */
function mark(
  state: DocketState,
  tx: Transaction,
  ctx: CallContext,
  { id }: Filing,
  ground: ExpungeGround,
  why: string,
) {
  const at = state.instant();
  runIn(tx, sql`UPDATE ${FILING} SET removed = ${keyOf({ ground, by: ctx.caller, at })} WHERE filing = ${id}`);
  // Why it went is kept for good, so it never holds what was removed, which the screen says as it asks.
  keepAct(state, tx, ctx, id, { did: "expunged", reason: why });
  for (const { placing } of runIn(
    tx,
    sql`SELECT placing FROM ${UNDER_WAY} WHERE filing = ${id} AND stopped_at IS NULL`,
  ))
    stop(state, tx, String(placing), "filing_barred");
}

type Codes =
  "not_a_session" | "capability_missing" | C.NothingThere | GroundRefused | HoldInPlace | HoldUnknown | C.TextMalformed;
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
export const expungeRun: RunOf<typeof C.expungeFromDocket> = async (state, ctx, args) => {
  type Fit = { readonly named: readonly Named[]; readonly why: string };
  const judge = (): Judged<Fit, Codes> => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const found = args.places.map((place) => namedAt(state, ctx, place));
    const absent = args.places.filter((_, i) => found[i] === null);
    if (absent.length > 0) return refuseOf("nothing_there", absent.map(nameOf));
    const ground = groundRefused(state, args.ground);
    if (ground !== null) return refuse(ground);
    const why = state.words(args.reason, "reason");
    return why === null ? refuse("text_malformed") : accept({ named: found.filter((one) => one !== null), why });
  };
  const first = judge();
  if (!first.ok) return first;
  const done = await askHold(state.given.store, { form: "whole" }, (hold) =>
    state.transact(ctx.caller, (tx): Judged<readonly Named[], Codes> => {
      const again = judge();
      if (!again.ok) return again;
      const { named, why } = again.value;
      for (const { place, filing, going } of named) {
        for (const rows of going) {
          const cleared = clear(ctx, { tx, ground: args.ground, hold }, rows);
          if (!cleared.ok) return cleared;
        }
        if (filing !== null && place.at === "filing") mark(state, tx, ctx, filing, args.ground, why);
        if (filing !== null && place.at === "pressure")
          keepAct(state, tx, ctx, filing.id, { did: "expunged", reason: why });
        if (hold.stands === false) continue;
        const what = place.at === "pressure" ? "filing" : place.at;
        runIn(
          tx,
          sql`INSERT INTO ${UNDER_HOLD} (position, what, named, ground, by_actor, at, hold) VALUES (${nextPosition(state, tx, UNDER_HOLD)}, ${what}, ${nameOf(place)}, ${args.ground.ground}, ${ctx.caller}, ${state.instant()}, ${hold.stands === null ? "unknown" : "in_place"})`,
        );
      }
      return accept(named);
    }),
  );
  if (!done.ok) return done;
  // What a placing it stopped had put of a file is dropped by the consumer.
  await arm(state.given.scheduler);
  return accept({ stillInInbox: await inInbox(state, ctx, done.value) });
};

/** The inbox items the filings named were sent as that still hold what their senders wrote. */
async function inInbox(state: DocketState, ctx: CallContext, named: readonly Named[]): Promise<readonly InboxId[]> {
  const left: InboxId[] = [];
  for (const { place, filing } of named) {
    if (filing === null || filing.item === null || place.at !== "filing" || left.includes(filing.item)) continue;
    const read = await call(state.given.ops, ctx, inboxItem, { item: filing.item });
    if (read.ok && (read.value as InboxItem).status !== "expunged") left.push(filing.item);
  }
  return left;
}
