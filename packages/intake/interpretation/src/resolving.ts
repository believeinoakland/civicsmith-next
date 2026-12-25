// The names that members stated, given to `substrate/entities` as those of an interpreted part are: one run at
// those of a stated reading, under its claim.
import { type Id, type Instant, instantAt } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { resolve } from "@civicsmith/substrate-entities";
import { drawnName, type NameAt, nameMark, recordLookups, resolveNames } from "./drawing.ts";
import { orNull } from "./found.ts";
import { runIn, type State, textStands } from "./state.ts";
import { holdsOf, placeHeld, stillStands, unowe } from "./stated.ts";
import { DRAWN, STATED_OWED } from "./tables.ts";
import { accept } from "./values.ts";

const DAY = 24 * 60 * 60_000;

export type NamesOwed = {
  readonly stated: string;
  readonly document: Id<string>;
  readonly tries: number;
  readonly takenUntil: string | null;
};
type Trying = { readonly claim: number; readonly tries: number };

/** Gives the names of a stated reading to `substrate/entities`, and says whether they are owed no more, or wait for their
 *  document, as those do that stand where it has no words now. A try that failed is made again once its claim has run out, and after `tries` of them once a day: nobody
 *  opens a stated reading again to have it tried. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
export async function resolveStated(
  state: State,
  ctx: CallContext,
  { stated, document, tries, takenUntil }: NamesOwed,
  { claim, tries: most }: Trying,
): Promise<boolean> {
  /** Whether the document is in use and read to its end, before which no place in it can be cited. */
  const isRead = (): boolean => {
    const text = textStands(state, ctx, document);
    return text.ok && text.value.stands === "read";
  };
  const change = (work: (tx: Transaction) => void): void =>
    void state.transact(null, (tx) => {
      work(tx);
      return accept(true);
    });
  if (!isRead()) {
    // Whoever puts the document in use, or lands its text, has it looked at again.
    change((tx) => void runIn(tx, sql`UPDATE ${STATED_OWED} SET parked = 1 WHERE stated = ${stated}`));
    return true;
  }
  const lasts = tries + 1 < most ? claim : DAY;
  const until: Instant = instantAt(state.given.clock.now() + lasts, "millisecond");
  let isTaken = false;
  change((tx) => {
    const [row] = runIn(tx, sql`SELECT taken_until, tries FROM ${STATED_OWED} WHERE stated = ${stated}`);
    // Another run took it, or it was withdrawn, since what is due was looked up.
    isTaken = row !== undefined && orNull(row.taken_until) === takenUntil && Number(row.tries) === tries;
    if (isTaken)
      runIn(tx, sql`UPDATE ${STATED_OWED} SET taken_until = ${until}, tries = ${tries + 1} WHERE stated = ${stated}`);
  });
  if (!isTaken) return false;
  /** Whether the run may still give and write: the claim is its own, and nobody withdrew the reading meanwhile. */
  const isHeld = (): boolean => {
    const [row] = state.rows(sql`SELECT taken_until FROM ${STATED_OWED} WHERE stated = ${stated}`);
    return row?.taken_until === until && state.instant() < until;
  };

  const content = holdsOf(state, stated);
  const asserted = content.of === "names" ? content.names : [];
  const still = stillStands(state, ctx, document, content, null);
  const before = new Set(
    state.rows(sql`SELECT thing FROM ${DRAWN} WHERE stated = ${stated}`).map(({ thing }) => Number(thing)),
  );
  // A place with no words now can't be cited: a name there is owed until it has some.
  const isWanting = asserted.some((_, n) => still[n] === null && !before.has(n));
  const names = asserted.flatMap(({ key, label, place }, n) => {
    const name: NameAt = { key, label, place: placeHeld(place) };
    return still[n] === null || before.has(n) ? [] : [{ n, name }];
  });
  const only = names.map(({ name }) => name);
  let isRefused = false;
  const entities = await resolveNames(document, only, async (args) => {
    if (only.length === 0) return [];
    try {
      const given = await call(state.given.ops, ctx, resolve, args);
      if (given.ok) return given.value.written;
    } catch {
      // One reading's fault holds up nobody else's work: it is a try like any that failed.
    }
    isRefused = true;
    return [];
  });
  if (!isHeld()) return false;
  if (!isRead()) {
    // It went out of use meanwhile, which is no try of it; its wake is then the instant it was, and it is free again.
    change(
      (tx) =>
        void runIn(tx, sql`UPDATE ${STATED_OWED} SET taken_until = NULL, tries = ${tries} WHERE stated = ${stated}`),
    );
    return true;
  }
  if (isRefused) return false;
  state.transact(ctx, (tx) => {
    for (const { n, name } of names) {
      const { mark, given, place, held, thing } = drawnName(document, name, n, entities.get(nameMark(name)));
      runIn(
        tx,
        sql`INSERT INTO ${DRAWN} (document, part, stated, kind, mark, given, place, held, thing, gone) VALUES (${document}, NULL, ${stated}, 'names', ${mark}, ${JSON.stringify(given)}, ${JSON.stringify(place)}, ${held}, ${thing}, 0)`,
      );
    }
    recordLookups(state, tx, ctx, document, only, entities, new Set());
    // canon:18rb1g — The marker that says a piece of work is complete is written last
    if (isWanting)
      runIn(tx, sql`UPDATE ${STATED_OWED} SET parked = 1, taken_until = NULL, tries = 0 WHERE stated = ${stated}`);
    else unowe(tx, stated);
    return accept(true);
  });
  return true;
}
