// What projects have stated an interest in, as `slice/follow-readings` has it read: the imports that are watched, and one
// turn of each. That package keeps the turns; which reading a turn is, this one keeps with the reading (`counted`), so
// that a call stopped before its answer was kept is answered alike when it is made again.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { InterestRead, StatedInterest } from "@civicsmith/slice-follow-readings";
import { registerRead } from "@civicsmith/slice-register-list";
import { keptOf, type ReadingId } from "@civicsmith/slice-registers";
import type * as C from "../contract.ts";
import { filesFor } from "./asking.ts";
import { dueOf, takesUp } from "./consumers.ts";
import { readingRows } from "./declare.ts";
import { confirmedFor, readingIn } from "./imports.ts";
import { isUnderWay, lastRunOf, type Run, readsAt, runOf, summed } from "./runs.ts";
import { importHeld, runIn, type Standing, State, standingFrom } from "./state.ts";
import { IMPORT, READING } from "./tables.ts";
import { accept, refuse } from "./values.ts";
import { unwatchedIn, watchedNow } from "./watching.ts";

export const registerInterestTurns: typeof C.registerInterestTurns = (importing, turns) => {
  const state = State.of(importing);
  if (state.turns !== null) return refuse("slot_filled");
  state.turns = turns;
  return accept(true);
};

/** The page `standing` answers: nobody calls, so the names a filter asks by are judged as each is read. */
function standing(state: State, after: Id<string> | null, limit: number): readonly StatedInterest[] {
  const found: StatedInterest[] = [];
  const rows = state.rows(sql`SELECT * FROM ${IMPORT} WHERE watched = 1 AND import > ${after ?? ""} ORDER BY import`);
  for (const row of rows) {
    if (found.length >= limit) break;
    const held = standingFrom(row);
    if (held.project === null || watchedNow(state, null, held) !== null) continue;
    const read = registerRead(state.given.list, held.register);
    if (!read.ok) continue;
    const { behind: member, since, until } = held;
    const files = filesFor(read.value, held.parts, held.filter, { at: "source" });
    found.push({
      interest: held.import as Id<string>,
      project: held.project as Id<string>,
      behind: { member, since, active: state.given.activeMember(member) },
      every: "weekly",
      until: until?.day ?? null,
      addresses: files.flatMap(({ address }) => (address === null ? [] : [address])),
    });
  }
  return found;
}

/** The reading that a turn is, `null` where it is none yet. */
function countedAs(state: State, held: Standing, counted: Instant): Run | null {
  const [row] = state.rows(
    sql`SELECT run FROM ${READING} WHERE owner = ${held.import} AND counted = ${counted} ORDER BY began DESC LIMIT 1`,
  );
  return row === undefined ? null : runOf(state, "reading", String(row.run));
}
/** Has a turn be a reading, in one commit: one under way at the source, whoever asked for it, so that the source isn't
 *  asked twice; else one begun now. Answers whether the turn goes on, or `null` where the import is watched no more. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
function takesTurn(state: State, ctx: CallContext, asked: Standing, counted: Instant): "counted" | "busy" | null {
  const done = state.transact(ctx, (tx) => {
    const held = importHeld(state, asked.import);
    if (held === null) return accept(null);
    if (countedAs(state, held, counted) !== null) return accept("counted" as const);
    const last = lastRunOf(state, "reading", held.import);
    if (last !== null && isUnderWay(last)) {
      // A document that a member has read says nothing of the source: this turn begins once that is over.
      if (last.from.at === "document") return accept("busy" as const);
      runIn(tx, sql`UPDATE ${READING} SET counted = ${counted} WHERE run = ${last.run}`);
      return accept("counted" as const);
    }
    const why = watchedNow(state, ctx, held);
    const read = registerRead(state.given.list, held.register);
    if (why !== null || !read.ok) {
      if (held.watched && why !== null) unwatchedIn(state, tx, ctx, held, why);
      return accept(null);
    }
    readingIn(state, tx, ctx, held, {
      read: read.value,
      from: { at: "source" },
      by: held.behind,
      because: "watched",
      counted,
      confirmed: confirmedFor(state, ctx, held),
      stated: new Map(),
      reasons: new Map(),
    });
    return accept("counted" as const);
  });
  return done.ok ? done.value : null;
}
/** What a reading that has ended came to, as a turn is told it: the same however often it is asked. */
function cameTo(state: State, run: Run): InterestRead {
  if (run.state === "cut") return { came: "cut" };
  if (run.files.every(({ unchanged }) => unchanged !== null)) return { came: "unchanged" };
  const { added, changed } = keptOf(state.given.registers, run.run as ReadingId);
  const { gone, notFound } = summed(run);
  const [before] = state.rows(
    sql`SELECT 1 FROM ${READING} WHERE owner = ${run.owner} AND state = 'done' AND began < ${run.began} LIMIT 1`,
  ) as readonly (Row | undefined)[];
  // The first that ended whole has none to differ from: what it brought in is what was asked for, and no change.
  const rows =
    before === undefined ? { added: 0, changed: 0, gone: 0, notFound: 0 } : { added, changed, gone, notFound };
  return { came: "read", reading: run.run, rows };
}

/** So little that a turn ends with the one stretch it asks its source for. */
const ONE_STRETCH = 1;
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
export const interestSource: typeof C.interestSource = (importing) => {
  const state = State.of(importing);
  return {
    standing: (after, limit) => standing(state, after, limit),
    async read(ctx, interest, counted) {
      const held = importHeld(state, interest);
      if (held === null) return { came: "cut" };
      const before = countedAs(state, held, counted);
      if (before !== null && !isUnderWay(before)) return cameTo(state, before);
      const taken = before === null ? takesTurn(state, ctx, held, counted) : "counted";
      if (taken === null) return { came: "cut" };
      const run = countedAs(state, held, counted);
      if (taken === "busy" || run === null) return { came: "going_on" };
      const now = state.instant();
      const due = isUnderWay(run) ? dueOf(state, run, now) : null;
      if (due !== null && due <= now) await takesUp(state, ctx, run, { bytes: ONE_STRETCH });
      const after = runOf(state, "reading", run.run);
      return after === null || isUnderWay(after) ? { came: "going_on" } : cameTo(state, after);
    },
    covers(interest, address, reached) {
      const run = lastRunOf(state, "reading", interest);
      return run !== null && isUnderWay(run) && run.because === "watched" && readsAt(state, run)(address, reached);
    },
    rowsOf: readingRows,
  };
};
