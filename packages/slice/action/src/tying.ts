// The consumer that ties what came back to an action to the step it was started for. It reads the feed of actions by a
// position of its own, notes each reply it is to tie, and does a piece before it marks it done; it may be stopped at any
// instant, or run twice. The table of how far each reply has come is in this package's `CLAUDE.md`.
//
// A reply taken back is withdrawn from the step whatever is noted of it, since a stop may have fallen between the tying and
// the note that it was done, and a copy put back has no notes.
import { type Instant, instantAt } from "@civicsmith/kernel-grammar";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import {
  type ActionChanged,
  type ActionPosition,
  actionOf,
  actionsChangedAfter,
  responseOf,
} from "@civicsmith/slice-action-keeping";
import { type Product, productWithdrawn, recordProduct } from "@civicsmith/slice-steps";
import type * as C from "../contract.ts";
import { runIn, type State } from "./state.ts";
import { TYING } from "./tables.ts";
import { accept, must } from "./values.ts";

/** How many acts one firing reads, and how many replies it ties. */
const READS = 200;
const TIES = 20;
/** How long after a try that came to nothing a reply is tried again. */
const AGAIN = 60 * 60 * 1000;
/** The row that holds how far the feed was read: it is of no entry. */
const FEED = "";

const NAME: C.ActionConsumer = "action-step-products";
/** What a reply is to a step: the entry itself, which its document, if it has one, is read from. */
const productOf = (entry: C.EntryId): Product => ({ record: entry });

function readTo(state: State): ActionPosition | null {
  const [row] = state.rows(sql`SELECT position FROM ${TYING} WHERE entry = ${FEED}`);
  return row === undefined ? null : (Number(row.position) as ActionPosition);
}
const moveTo = (tx: Transaction, position: ActionPosition | null) =>
  void runIn(
    tx,
    sql`INSERT INTO ${TYING} (entry, position) VALUES (${FEED}, ${position}) ON CONFLICT (entry) DO UPDATE SET position = excluded.position`,
  );
const isBehind = (state: State): boolean => actionsChangedAfter(state.handle, readTo(state), 1).changes.length > 0;

/** When a reply that waits is to be tried: at once, or an hour after the last try. */
const dueOf = (tried: unknown): Instant | null =>
  tried === null ? null : instantAt(Date.parse(String(tried)) + AGAIN, "millisecond");
/** When there is something to do, asked afresh of what is held; `null` with nothing owed. */
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
function wanted(state: State, now: Instant): Instant | null {
  if (isBehind(state)) return now;
  const [first] = state.rows(sql`SELECT tried FROM ${TYING} WHERE state = 'to_tie' ORDER BY tried LIMIT 1`);
  return first === undefined ? null : (dueOf(first.tried) ?? now);
}

type Owed = { readonly entry: C.EntryId; readonly step: Parameters<typeof recordProduct>[2] };
/** Reads on in the feed: notes each reply that came back for a step, and withdraws each that was taken back. */
// canon:rmtktn — The consequences of a change are written before the record of the change
function readOn(state: State): number {
  const { changes, next } = actionsChangedAfter(state.handle, readTo(state), READS);
  if (changes.length === 0) return 0;
  const stepOf = ({ action }: ActionChanged) => {
    const held = actionOf(state.handle, state.given.whole(), action);
    return held.ok ? held.value.step : null;
  };
  const noted: { readonly one: ActionChanged; readonly step: Owed["step"] }[] = [];
  const gone: C.EntryId[] = [];
  for (const one of changes) {
    const { did, entry } = one;
    if (entry === null || (did !== "recorded" && did !== "taken_back")) continue;
    const step = stepOf(one);
    if (step === null) continue;
    if (did === "taken_back") {
      productWithdrawn(state.given.steps, state.given.whole(), step, productOf(entry), entry);
      gone.push(entry);
      // `null` for what the team sent, for a silence, and for a reply taken back since, which the feed is still to tell.
    } else if (responseOf(state.handle, entry) !== null) noted.push({ one, step });
  }
  state.transact(null, (tx) => {
    for (const { one, step } of noted)
      runIn(
        tx,
        sql`INSERT INTO ${TYING} (entry, action, step, state) VALUES (${one.entry}, ${one.action}, ${step}, 'to_tie') ON CONFLICT (entry) DO NOTHING`,
      );
    for (const entry of gone) runIn(tx, sql`DELETE FROM ${TYING} WHERE entry = ${entry}`);
    moveTo(tx, next);
    return accept(true);
  });
  return changes.length;
}
const mark = (state: State, entry: string, to: "to_tie" | "tied" | "given_up") =>
  state.transact(null, (tx) => {
    runIn(tx, sql`UPDATE ${TYING} SET state = ${to}, tried = ${state.instant()} WHERE entry = ${entry}`);
    return accept(true);
  });
/** Ties what waits, what has waited longest first: replies are noted in the order they came, and one tried in vain waits
 *  its hour, so that none keeps the others back. */
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
// canon:tbh9sh — A records request a step needs is started as an action, and what comes back is the step's product
async function tie(state: State): Promise<number> {
  const before = instantAt(state.given.clock.now() - AGAIN, "millisecond");
  const owed = state.rows(
    sql`SELECT entry, step FROM ${TYING} WHERE state = 'to_tie' AND (tried IS NULL OR tried <= ${before}) ORDER BY rowid LIMIT ${TIES}`,
  ) as unknown as readonly Owed[];
  let ended = 0;
  for (const { entry, step } of owed) {
    // Marked as tried first, so that one whose tying fails outright lets the rest go before it at the next firing.
    mark(state, entry, "to_tie");
    const done = await recordProduct(state.given.steps, state.given.whole(), step, productOf(entry), entry);
    if (!done.ok && done.code === "product_unknown") continue;
    mark(state, entry, done.ok ? "tied" : "given_up");
    ended += 1;
  }
  return ended;
}

export const stepProducts = (state: State): ConsumerSpec => ({
  name: NAME,
  // After steps' own consumers.
  phase: must(parsePhase(7), "the phase"),
  wake: (now) => wanted(state, now),
  due: (now) => wanted(state, now),
  holdsItself: false,
  async run() {
    const read = readOn(state);
    return { endedRows: read + (await tie(state)) > 0 };
  },
});

/** The notes start anew: each reply is noted again as the feed is read from its start, and one tied already ties nothing
 *  more. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const forget = (state: State): void =>
  void state.transact(null, (tx) => {
    runIn(tx, sql`DELETE FROM ${TYING}`);
    return accept(true);
  });
