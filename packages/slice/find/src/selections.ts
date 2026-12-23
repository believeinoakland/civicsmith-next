// The sets of things members hold to act on: made of things named or of everything a search finds, held for a term,
// and judged anew each time one is read.
import { type Extent, readExtent } from "@civicsmith/found-passages";
import { unitsNamed } from "@civicsmith/intake-acquisition";
import type { ArgumentsMalformed } from "@civicsmith/kernel-authority";
import type { Id, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type {
  Came,
  Drift,
  Finding,
  FindPosition,
  Held,
  HeldNow,
  Lane,
  LaneNotSearched,
  MatchKey,
  PositionMalformed,
  ReadAsk,
  SearchCut,
  SearchRefused,
  SelectionAsk,
  SelectionEmpty,
  SelectionId,
  SelectionShown,
  SelectionTooLarge,
  SelectionUnknown,
} from "../contract.ts";
import { readAsk } from "./asking.ts";
import { Call } from "./call.ts";
import { keyOf, passageKey } from "./keys.ts";
import { orUnreadable, type Ready } from "./lanes.ts";
import { accept, refuse } from "./outcome.ts";
import { type Made, opened, sealed } from "./positions.ts";
import { heldRow } from "./scope.ts";
import { passageStamp, seenNow, thingOf } from "./seeing.ts";
import { FindState, runIn } from "./state.ts";
import { PICKED, SELECTION } from "./tables.ts";
import {
  at,
  DOCUMENTS_AT_ONCE,
  HITS_MAX,
  idOf,
  inGroups,
  jsonOrNull,
  limitOf,
  plain,
  SELECTION_ITEMS_MAX,
  SELECTION_LOOKS,
  SELECTION_TERM_SECONDS,
  SELECTIONS_MAX,
  textOrNull,
  written,
} from "./values.ts";

/** A thing picked: what it is, and the key a search gives it. */
type Pick = { readonly held: Held; readonly match: MatchKey };

// ---- picking ----

/** Things named one by one, as far as the call sees them held. */
function named(
  call: Call,
  things: Extract<SelectionAsk, { of: "things" }>["things"],
): Outcome<{ readonly picks: readonly Pick[]; readonly leftOut: number }, ArgumentsMalformed> {
  const all: Pick[] = [];
  for (const thing of things) {
    if ("id" in thing) {
      all.push({ held: { id: idOf(thing.id) }, match: keyOf(thing.id) });
      continue;
    }
    const place = readExtent(thing.place);
    if (!place.ok) return refuse("arguments_malformed");
    const { extent } = place;
    all.push({
      held: { document: thing.document as never, place: extent as never },
      match: passageKey(thing.document, extent),
    });
  }
  const seen = seenNow(
    call,
    all.map(({ held }) => thingOf(held)),
  );
  const picks = [...new Map(all.filter(({ held }) => seen.has(thingOf(held))).map((one) => [one.match, one])).values()];
  const distinct = new Set(all.map(({ match }) => match)).size;
  return accept({ picks, leftOut: distinct - picks.length });
}

type Found = {
  readonly picks: readonly Pick[];
  readonly undetermined: number;
  readonly bounded: boolean;
  readonly isOver: boolean;
};

/** Everything a lane finds that matches, at most one more than a selection holds; `null` where its owner cannot
 *  answer. */
function everything(call: Call, ready: Extract<Ready, { asks: true }>): Found | null {
  const picks: Pick[] = [];
  const units: { readonly document: Id<string>; readonly unit: never }[] = [];
  let undetermined = 0;
  const read = orUnreadable(() =>
    ready.looking.through(SELECTION_LOOKS, (_, { key, held, place, undetermined: isUntold }) => {
      if (isUntold) undetermined += 1;
      else if (ready.lane === "passages") units.push({ document: idOf(held), unit: place as never });
      else
        picks.push({
          match: ready.lane === "content" ? passageKey(held, place as Extent) : key,
          held: place === null ? { id: idOf(held) } : { document: held as never, place: place as never },
        });
      return picks.length + units.length > SELECTION_ITEMS_MAX ? true : undefined;
    }),
  );
  if ("not" in read) return null;
  if (read.stopped === true) return { picks, undetermined, bounded: true, isOver: true };
  for (const group of inGroups(units, DOCUMENTS_AT_ONCE))
    for (const [n, unit] of unitsNamed(call.state.given.acquiring, call.ctx, group).entries()) {
      const document = group[n]?.document;
      if (unit === null || document === undefined) continue;
      picks.push({ match: passageKey(document, unit.place), held: { document: document as never, place: unit.place } });
    }
  return { picks, undetermined, bounded: read.cuts.length > 0, isOver: false };
}

const readyFor = (
  call: Call,
  ask: ReadAsk,
  lane: string,
): Outcome<Extract<Ready, { asks: true }>, SearchRefused | LaneNotSearched> => {
  const read = readAsk(call, { ...ask, lanes: [lane] });
  if (!read.ok) return read;
  const by = read.value.by(ask.join);
  if (by === null) return refuse("query_too_large");
  const [ready] = by.ready;
  return ready?.asks === true ? accept(ready) : refuse("lane_not_searched");
};

/** What tells of each thing whether it changed since. */
function stampsOf(call: Call, picks: readonly Pick[]): ReadonlyMap<MatchKey, string | null> {
  const seen = seenNow(
    call,
    picks.map(({ held }) => thingOf(held)),
  );
  return new Map(
    picks.map(({ held, match }) => [
      match,
      "id" in held ? (seen.get(held.id) ?? null) : passageStamp(call, held.document, held.place as Extent),
    ]),
  );
}

type Holding = SelectionShown & { readonly leftOut: number; readonly undetermined: number };

// canon:wfdzn6 — A selection is held by the system, not by the client
// canon:22rztf — A selection is a lease whose term is published when it is made
// canon:5qq0p7 — Selecting everything in a result is a different request from fetching a page of it
export async function hold(
  state: FindState,
  ctx: CallContext,
  { ask }: { readonly ask: SelectionAsk },
): Promise<Outcome<Holding, SearchRefused | SelectionEmpty | SelectionTooLarge | SearchCut | LaneNotSearched>> {
  const call = new Call(state, ctx);
  let picks: readonly Pick[];
  let [leftOut, undetermined] = [0, 0];
  if (ask.of === "things") {
    if (ask.things.length > SELECTION_ITEMS_MAX) return refuse("selection_too_large");
    const read = named(call, ask.things);
    if (!read.ok) return read;
    ({ picks, leftOut } = read.value);
  } else {
    const ready = readyFor(call, ask.ask, ask.lane);
    if (!ready.ok) return ready;
    const found = everything(call, ready.value);
    if (found === null) return refuse("lane_not_searched");
    if (found.isOver) return refuse("selection_too_large");
    if (found.bounded) return refuse("search_cut");
    ({ picks, undetermined } = found);
  }
  if (picks.length === 0) return refuse("selection_empty");
  const stamps = stampsOf(call, picks);
  const selection = state.drawn("SEL") as SelectionId;
  const [now, search] = [state.now(), ask.of === "search" ? { ask: ask.ask, lane: ask.lane as Lane } : null];
  const until = now + SELECTION_TERM_SECONDS * 1000;
  state.write(ctx, (tx) => {
    makeRoom(tx, ctx);
    runIn(
      tx,
      sql`INSERT INTO ${SELECTION} (selection, holder, ask, lane, made, until, read_at, picked) VALUES (${selection}, ${ctx.caller}, ${search === null ? null : written(search.ask)}, ${search?.lane ?? null}, ${now}, ${until}, ${now}, ${picks.length})`,
    );
    let n = 0;
    for (const group of inGroups(picks, 500)) {
      const rows = group.map(({ held, match }) => [
        n++,
        thingOf(held),
        "id" in held ? null : written(held.place),
        match,
        stamps.get(match) ?? null,
      ]);
      runIn(
        tx,
        sql`INSERT INTO ${PICKED} (selection, n, thing, place, match, stamp) SELECT ${selection}, json_extract(value, '$[0]'), json_extract(value, '$[1]'), json_extract(value, '$[2]'), json_extract(value, '$[3]'), json_extract(value, '$[4]') FROM json_each(${written(rows)})`,
      );
    }
  });
  await state.arm();
  const came: Came = search === null ? { came: "no_search" } : { came: "counted", n: 0, bounded: false };
  return accept(
    plain({
      selection,
      search,
      made: at(now),
      until: at(until),
      picked: picks.length,
      now: picks.length,
      drift: { changed: 0, gone: 0, untold: 0, came },
      leftOut,
      undetermined,
    }),
  );
}

/** Lets those of a member's selections go that were read longest ago, so that one more has room, and every one whose
 *  term has ended. */
function makeRoom(tx: Transaction, ctx: CallContext): void {
  const rows = runIn(
    tx,
    sql`SELECT selection FROM ${SELECTION} WHERE holder = ${ctx.caller} ORDER BY read_at DESC, selection_no DESC LIMIT -1 OFFSET ${SELECTIONS_MAX - 1}`,
  );
  letGo(
    tx,
    rows.map(({ selection }) => String(selection)),
  );
}

function letGo(tx: Transaction, selections: readonly string[]): void {
  if (selections.length === 0) return;
  const ids = written(selections);
  runIn(tx, sql`DELETE FROM ${PICKED} WHERE selection IN (SELECT value FROM json_each(${ids}))`);
  runIn(tx, sql`DELETE FROM ${SELECTION} WHERE selection IN (SELECT value FROM json_each(${ids}))`);
}

// ---- reading one ----

type Standing = {
  readonly row: Row;
  readonly things: readonly (HeldNow & { readonly n: number })[];
  readonly drift: Drift;
};

/** What a selection's search finds now that is not in it. */
// canon:1eemvj — An action lands on the set the member saw; a selection is never updated automatically
function cameSince(call: Call, row: Row, picked: ReadonlySet<string>): Came {
  const ask = jsonOrNull<ReadAsk>(row.ask);
  if (ask === null) return { came: "no_search" };
  const ready = readyFor(call, ask, String(row.lane));
  if (!ready.ok) return { came: "untold", why: ready.code };
  const found = everything(call, ready.value);
  if (found === null) return { came: "untold", why: "lane_not_searched" };
  const n = found.picks.filter(({ match }) => !picked.has(match)).length;
  return { came: "counted", n, bounded: found.bounded };
}

/** Everything in a selection as the call may see it now, in the order it was picked, with what changed. */
// canon:1eemvj — An action lands on the set the member saw; a selection is never updated automatically
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function standingOf(call: Call, row: Row): Standing {
  const rows = call.state.rows(sql`SELECT * FROM ${PICKED} WHERE selection = ${String(row.selection)} ORDER BY n`);
  const seen = seenNow(
    call,
    rows.map(({ thing }) => idOf(thing)),
  );
  const things: (HeldNow & { readonly n: number })[] = [];
  // A thing purged has taken its row with it.
  const counts = { changed: 0, gone: Number(row.picked) - rows.length, untold: 0 };
  for (const one of rows) {
    const thing = idOf(one.thing);
    if (!seen.has(thing)) {
      counts.gone += 1;
      continue;
    }
    const place = jsonOrNull<Extent>(one.place);
    const stamp = place === null ? (seen.get(thing) ?? null) : passageStamp(call, thing, place);
    const before = textOrNull(one.stamp);
    const since = stamp === null || before === null ? "untold" : stamp === before ? "same" : "changed";
    if (since !== "same") counts[since] += 1;
    const held: Held = place === null ? { id: thing } : { document: thing as never, place: place as never };
    things.push({ n: Number(one.n), held, since });
  }
  const came = cameSince(call, row, new Set(rows.map(({ match }) => String(match))));
  return { row, things, drift: { ...counts, came } };
}

const headOf = (row: Row): Omit<SelectionShown, "now" | "drift"> => {
  const ask = jsonOrNull<ReadAsk>(row.ask);
  return {
    selection: String(row.selection) as SelectionId,
    search: ask === null ? null : { ask, lane: String(row.lane) as Lane },
    made: at(Number(row.made)),
    until: at(Number(row.until)),
    picked: Number(row.picked),
  };
};

type ReadAnswer = {
  readonly selection: SelectionShown;
  readonly things: readonly HeldNow[];
  readonly next: FindPosition | null;
  readonly limit: number;
};

// canon:22rztf — A selection is a lease whose term is published when it is made
// canon:7k1ch7 — An expired selection and one that never existed answer identically
export async function readOne(
  state: FindState,
  ctx: CallContext,
  {
    selection,
    after,
    limit: given,
  }: { readonly selection: string; readonly after: string | null; readonly limit: number },
): Promise<Outcome<ReadAnswer, SelectionUnknown | PositionMalformed>> {
  const row = heldRow(state, ctx, selection);
  if (row === null) return refuse("selection_unknown");
  const made: Made = { read: "selection", caller: ctx.caller, ask: selection as JsonValue };
  const from = after === null ? -1 : opened<number>(state.secret(), made, after);
  if (from === null) return refuse("position_malformed");
  const { things, drift } = standingOf(new Call(state, ctx), row);
  const now = state.now();
  const until = now + SELECTION_TERM_SECONDS * 1000;
  state.write(ctx, (tx) =>
    runIn(tx, sql`UPDATE ${SELECTION} SET until = ${until}, read_at = ${now} WHERE selection = ${selection}`),
  );
  await state.arm();
  const limit = limitOf(given, HITS_MAX);
  const rest = things.filter(({ n }) => n > from);
  const page = rest.slice(0, limit);
  const last = page.at(-1);
  return accept(
    plain({
      selection: { ...headOf(row), until: at(until), now: things.length, drift },
      things: page.map(({ held, since }) => ({ held, since })),
      next: rest.length > limit && last !== undefined ? sealed(state.secret(), made, last.n) : null,
      limit,
    }),
  );
}

export const mine = (
  state: FindState,
  ctx: CallContext,
): Outcome<readonly Omit<SelectionShown, "now" | "drift">[], never> =>
  accept(
    plain(
      state
        .rows(
          sql`SELECT * FROM ${SELECTION} WHERE holder = ${ctx.caller} AND until > ${state.now()} ORDER BY made DESC, selection_no DESC`,
        )
        .map(headOf),
    ),
  );

export function release(
  state: FindState,
  ctx: CallContext,
  { selection }: { readonly selection: string | null },
): Outcome<{ readonly released: number }, SelectionUnknown> {
  if (selection !== null && heldRow(state, ctx, selection) === null) return refuse("selection_unknown");
  const held = mine(state, ctx);
  const ids = selection !== null ? [selection] : held.ok ? held.value.map((one) => one.selection as string) : [];
  state.write(ctx, (tx) => letGo(tx, ids));
  return accept({ released: ids.length });
}

export function selectionHeld(
  finding: Finding,
  ctx: CallContext,
  selection: string,
): Outcome<{ readonly things: readonly HeldNow[]; readonly drift: Drift }, SelectionUnknown> {
  const state = FindState.of(finding);
  const row = heldRow(state, ctx, selection);
  if (row === null) return refuse("selection_unknown");
  const { things, drift } = standingOf(new Call(state, ctx), row);
  return accept({ things: things.map(({ held, since }) => ({ held, since })), drift });
}

// canon:1eemvj — An action lands on the set the member saw; a selection is never updated automatically
// canon:8ghvb1 — Undetermined is a first-class answer
export function setMoved({ changed, gone, untold, came }: Drift): "moved" | "untold" | "same" {
  if (changed > 0 || gone > 0 || (came.came === "counted" && came.n > 0)) return "moved";
  return untold > 0 || came.came === "untold" || (came.came === "counted" && came.bounded) ? "untold" : "same";
}

/** Lets go of the selections whose term has ended, answering whether any had. */
export function sweep(state: FindState): boolean {
  const ended = state.rows(sql`SELECT selection FROM ${SELECTION} WHERE until <= ${state.now()}`);
  if (ended.length === 0) return false;
  state.write(null, (tx) =>
    letGo(
      tx,
      ended.map(({ selection }) => String(selection)),
    ),
  );
  return true;
}
export const nextEnd = (state: FindState): number | null => {
  const until = state.row(sql`SELECT MIN(until) AS until FROM ${SELECTION}`)?.until ?? null;
  return until === null ? null : Number(until);
};
