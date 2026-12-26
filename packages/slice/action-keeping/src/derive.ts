// What is worked out of an action from what members did, for a reader that answers at once: how it stands, every thing it
// names, the entities it was addressed to, the marks of pressure, and its acts' places in the feed. Whoever writes an
// action calls this in the same transaction, once its rows are written, and it alone writes these tables; the rebuild of
// a copy put back calls it for each action.
import type { Id } from "@civicsmith/kernel-grammar";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { stampAfter, standsAfter, stateAfter } from "./fold.ts";
import { doneOn, type HeldAction, heldAction, lettersOf, type Standing, standingOf } from "./held.ts";
import { keep, runIn, type State } from "./state.ts";
import { ACTION, ADDRESSED, DEED, FEED, MARKED, NAMED, STANDING } from "./tables.ts";

/** How an action names a thing: whom it is `to`; what it `rests_on` or `advances`; whose thing it `seeks`; and, by an
 *  entry, the document `held` as it, that of a `sent` entry which stands, that of its `receipt`, whoever else a standing
 *  reply is `said_by`, and what has `arisen` from one. */
export type Naming = "to" | "rests_on" | "advances" | "seeks" | "held" | "sent" | "receipt" | "said_by" | "arisen";

type Named = readonly [thing: string, how: Naming, entry: string];
/** The entity an action is addressed to, as it was named; `null` for an audience and for one not yet determined. */
export function addressedTo(held: HeldAction): string | null {
  const to = held.part("to")?.value;
  if (to === undefined) return null;
  if (to.is === "office") return to.office;
  if (to.is === "press") return to.outlet;
  return to.is === "organization" || to.is === "civic_team" ? to.of : null;
}
const documentOf = (
  held: { readonly document: string | null } | { readonly account: unknown } | null,
): string | null => (held !== null && "document" in held ? held.document : null);
/** Everything an action names now, those entries taken back among it, since they stay readable. */
function namedBy(held: HeldAction): readonly Named[] {
  const addressee = addressedTo(held);
  const of = (thing: string | null, how: Naming, entry = ""): readonly Named[] =>
    thing === null ? [] : [[thing, how, entry]];
  const rests = (held.part("rests")?.value ?? []).flatMap(({ on, as }) => of(Object.values(on)[0] ?? null, as));
  const seeks = (held.part("seeks")?.value ?? []).flatMap((one) => of(one.of, "seeks"));
  const entries = held.entries.flatMap(({ entry, says, receipt, takenBack, arisen }) => {
    const document = documentOf(says.held);
    const by = says.saidBy;
    const other = by !== null && typeof by === "object" && "other" in by ? by.other : null;
    const stands = takenBack === null;
    return [
      ...of(document, "held", entry),
      ...of(stands && says.is === "sent" ? document : null, "sent", entry),
      ...of(documentOf(receipt?.value.held ?? null), "receipt", entry),
      ...of(stands && other !== null ? held.words(other.act, other.quoted) : null, "said_by", entry),
      ...arisen.flatMap(({ value }) => of(Object.values(value)[0] ?? null, "arisen", entry)),
    ];
  });
  return [...of(addressee, "to"), ...rests, ...seeks, ...entries];
}

/** Works out anew what stands of an action, and gives each of its acts that has none its place in the feed. Where it
 *  stood before, only its last act is new. */
export function derive(
  state: State,
  tx: Transaction,
  action: C.ActionId,
): { readonly held: HeldAction; readonly before: Standing | null; readonly now: Standing } {
  const held = heldAction(state, action);
  if (held === null) throw new TypeError("action-keeping: an action worked out that isn't held");
  const before = standingOf(state, action);
  const done = doneOn(held);
  let stands: { readonly state: C.ActionState; readonly stamp: string };
  if (before === null) stands = standsAfter(done);
  else {
    const now = stateAfter(done);
    stands = { state: now, stamp: stampAfter(before, done, now) };
  }
  const sent = lettersOf(held).some((one) => one.is === "sent");
  runIn(tx, sql`DELETE FROM ${STANDING} WHERE action = ${action}`);
  runIn(
    tx,
    sql`INSERT INTO ${STANDING} (action, n, project, kind, state, stamp, sent) SELECT action, write_order, project, kind, ${stands.state}, ${stands.stamp}, ${sent ? 1 : 0} FROM ${ACTION} WHERE action = ${action}`,
  );
  runIn(tx, sql`DELETE FROM ${NAMED} WHERE action = ${action}`);
  for (const [thing, how, entry] of namedBy(held))
    runIn(
      tx,
      sql`INSERT OR IGNORE INTO ${NAMED} (thing, how, action, entry) VALUES (${thing}, ${how}, ${action}, ${entry})`,
    );
  const to = addressedTo(held);
  runIn(tx, sql`DELETE FROM ${ADDRESSED} WHERE action = ${action}`);
  if (to !== null) runIn(tx, sql`INSERT INTO ${ADDRESSED} (entity, action) VALUES (${to}, ${action})`);
  runIn(tx, sql`DELETE FROM ${MARKED} WHERE action = ${action}`);
  for (const { entry, pressure, takenBack } of held.entries)
    if (pressure !== null && takenBack === null)
      runIn(tx, sql`INSERT INTO ${MARKED} (entry, action, kind) VALUES (${entry}, ${action}, ${pressure.value.kind})`);
  place(state, tx, action);
  const now = standingOf(state, action);
  if (now === null) throw new TypeError("action-keeping: an action worked out and not held");
  return { held, before, now };
}
/** Gives each act of an action that has none the next place in the feed, in the order done. */
function place(state: State, tx: Transaction, action: Id<string>): void {
  let last = Number(state.kept("position") ?? 0);
  const acts = state.rows(
    sql`SELECT d.act FROM ${DEED} d WHERE d.action = ${action} AND NOT EXISTS (SELECT 1 FROM ${FEED} f WHERE f.act = d.act) ORDER BY d.write_order`,
  );
  for (const { act } of acts) {
    last += 1;
    runIn(tx, sql`INSERT INTO ${FEED} (position, act, action) VALUES (${last}, ${act ?? null}, ${action})`);
  }
  if (acts.length > 0) keep(tx, "position", last);
}
