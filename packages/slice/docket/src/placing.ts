// A filing as the package that places entries reads it and moves it: how it stands now, which wait for an owner, and what
// became of an entry under way. That an entry is being placed is kept in `PLACING`, and what the public docket took, as
// an act.
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { docketEntryAt } from "@civicsmith/slice-public-docket";
import type * as C from "../contract.ts";
import { barsOf, copiesFor } from "./bars.ts";
import { writeAct } from "./filing.ts";
import {
  documentTold,
  filingHeld,
  filingSeen,
  filingsAfter,
  type Held,
  seesFiling,
  standing,
  statedShown,
  statedTo,
} from "./held.ts";
import { unknownFiling } from "./judge.ts";
import { enters, isOwed, MOVES, type Move, mayNow } from "./stands.ts";
import { runIn, State } from "./state.ts";
import { ACT, PLACING, STATED } from "./tables.ts";
import { accept, limitOf, refuse } from "./values.ts";
import { withdrawalOf } from "./withdrawal.ts";

/** The acts that move a filing to where it is settled, by what `stands.ts` names them. */
const ENDS: readonly Move[] = MOVES.filter((move) => move !== "filed" && move !== "restated");

export const filingFor: typeof C.filingFor = (docket, ctx, filing) => {
  const state = State.of(docket);
  const held = filingSeen(state, ctx, filing);
  if (held === null) return unknownFiling(filing);
  const { kind, project, seen } = held;
  const { edition, who } = held.stated;
  const stands = standing(state, ctx, held);
  const [ended] = state.rows(
    sql`SELECT at FROM ${ACT} WHERE filing = ${held.filing} AND did IN (SELECT value FROM json_each(${JSON.stringify(ENDS)})) ORDER BY act DESC LIMIT 1`,
  );
  return accept({
    filing: held.filing,
    case: held.case,
    edition,
    project,
    kind,
    states: statedShown(state, ctx, held),
    document: documentTold(state, held),
    stands,
    seen,
    owed: isOwed(kind, who, stands),
    endedAt: ended === undefined ? null : (String(ended.at) as Instant),
  });
};

// ---- what waits for an owner ----

/** Since when a filing waits for an owner: since it was first filed or restated to be public, with nothing between; or
 *  since the entry it was placed under was taken back. */
function waitsSince(state: State, held: Held): Instant {
  const moves = state.rows(
    sql`SELECT a.did, a.at, a.entry, s.goes_on FROM ${ACT} a LEFT JOIN ${STATED} s ON s.filing = a.filing AND s.act = a.act WHERE a.filing = ${held.filing} AND a.did IN (SELECT value FROM json_each(${JSON.stringify(MOVES)})) ORDER BY a.act DESC`,
  );
  let since: Instant = held.at;
  for (const { did, at, entry, goes_on } of moves) {
    if (did !== "filed" && did !== "restated") {
      const placed = docketEntryAt(state.given.docket, held.case, Number(entry));
      const by = placed.ok ? placed.value.takenBack?.by : undefined;
      const back = by === undefined ? null : docketEntryAt(state.given.docket, held.case, by);
      return back?.ok ? back.value.publishedAt : since;
    }
    if (enters(goes_on as string | null) === "record_only") return since;
    since = String(at) as Instant;
  }
  return since;
}

/** How many filings are looked at in one go. */
const BATCH = 200;
/** The filings of a page that wait for an owner and that the call sees, and whether more follow. */
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
function waiting(state: State, ctx: CallContext, of: string, start: number, limit: number) {
  const found: { readonly held: Held; readonly owed: boolean }[] = [];
  for (let after = start; ; ) {
    const looked = filingsAfter(state, of, after, BATCH);
    for (const held of looked) {
      if (!seesFiling(state, ctx, held)) continue;
      const stands = standing(state, ctx, held);
      const owed = isOwed(held.kind, held.stated.who, stands);
      if (!owed && stands.is !== "to_place") continue;
      if (found.length === limit) return { found, more: true };
      found.push({ held, owed });
    }
    const last = looked.at(-1);
    if (last === undefined || looked.length < BATCH) return { found, more: false };
    after = last.n;
  }
}

export const filingsOwed: typeof C.filingsOwed = async (docket, ctx, of, after, limit) => {
  const state = State.of(docket);
  const { selected, copies } = await copiesFor(
    state,
    ctx,
    () => waiting(state, ctx, of, after ?? 0, limitOf(limit)),
    ({ found }) => found.map(({ held }) => held),
  );
  const items = selected.found.map(({ held, owed }): C.FilingDue => {
    const states = statedTo(state, ctx, held);
    return {
      position: held.n as C.DocketPosition,
      filing: held.filing,
      kind: held.kind,
      edition: held.stated.edition,
      from: states !== null && "from" in states ? states.from.name : null,
      since: waitsSince(state, held),
      owed,
      bars: barsOf(state, ctx, held, copies),
      withdrawn: withdrawalOf(state, ctx, held)?.day ?? null,
    };
  });
  return { items, next: selected.more ? (items.at(-1)?.position ?? null) : null };
};

// ---- what became of an entry ----

/** Keeps which placing is under way, `null` for none; each change counts, so that no reading of before comes back. */
function keepPlacing(tx: Transaction, filing: C.FilingId, placing: string | null): void {
  runIn(
    tx,
    sql`INSERT INTO ${PLACING} (filing, placing, moves) VALUES (${filing}, ${placing}, 1) ON CONFLICT (filing) DO UPDATE SET placing = excluded.placing, moves = moves + 1`,
  );
}
/** Whether an act of the filing says already that it was placed so under that entry. */
const isKept = (state: State, filing: C.FilingId, did: Move, entry: number): boolean => {
  const rows: readonly Row[] = state.rows(
    sql`SELECT act FROM ${ACT} WHERE filing = ${filing} AND did = ${did} AND entry = ${entry}`,
  );
  return rows.length > 0;
};

// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:343836 — A write over a stale base is never silently applied
// canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
export const entryMoved: typeof C.entryMoved = (docket, open, filing, did) => {
  const state = State.of(docket);
  const tx = state.join(open);
  const held = filingHeld(state, filing);
  if (held === null) return unknownFiling(filing);
  const isGoingOn = did.placing !== null && held.placing === did.placing;
  const items = [filing];
  if (did.did === "going_on") {
    if (state.stop === null) throw new Error("docket: nothing is registered that stops a placing, so none may begin");
    if (isGoingOn) return accept(true);
    if (held.seen !== did.seen) return refuse("filing_moved", { items });
    if (!mayNow(standing(state, null, held), "sign")) return refuse("filing_settled", { items });
    keepPlacing(tx, filing, did.placing);
    return accept(true);
  }
  if (did.did === "stopped") {
    if (isGoingOn) keepPlacing(tx, filing, null);
    return accept(true);
  }
  if (!docketEntryAt(state.given.docket, held.case, did.entry).ok)
    throw new Error(`docket: ${filing} is said to be placed as entry ${did.entry}, which the public docket hasn't`);
  if (isGoingOn) keepPlacing(tx, filing, null);
  if (isKept(state, filing, did.did, did.entry)) return accept(true);
  const day = did.did === "withdrawal_listed" ? { day: did.day } : {};
  writeAct(state, tx, { caller: did.by, session: did.session }, filing, held.acts + 1, {
    did: did.did,
    document: null,
    words: {},
    entry: did.entry,
    ...day,
  });
  return accept(true);
};

export const registerPlacings: typeof C.registerPlacings = (docket, stop) => {
  const state = State.of(docket);
  if (state.stop !== null) return refuse("placings_registered");
  state.stop = stop;
  return accept(true);
};
