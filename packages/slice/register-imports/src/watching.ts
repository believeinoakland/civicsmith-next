// Whether an import is watched, and why not: what forbids it, judged afresh each time; and what the upkeep writes of one
// whose watching has ended.
import { localDay } from "@civicsmith/found-civil-time";
import { type Instant, instantAt } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { InterestTurn } from "@civicsmith/slice-follow-readings";
import { registerRead } from "@civicsmith/slice-register-list";
import type { RegisterRead, RowFilter } from "@civicsmith/slice-registers";
import type * as C from "../contract.ts";
import { asksByName } from "./asking.ts";
import { changedIn } from "./bundles.ts";
import { ALERT_MOVES } from "./moves.ts";
import { lastRunOf, workOf } from "./runs.ts";
import { keepIn, runIn, type Standing, type State, standingFrom } from "./state.ts";
import { ALERT, IMPORT, READING } from "./tables.ts";
import { accept, orNothing, parsed } from "./values.ts";

/** Today in the team's zone, or in UTC where it stated none. */
export function today(state: State): string {
  const day = localDay(instantAt(state.given.clock.now(), "second"), state.given.zone() ?? "UTC");
  if (typeof day !== "string") throw new TypeError("register imports: the team's zone is none");
  return day;
}
export const isOver = (state: State, { until }: Pick<Standing, "until">): boolean =>
  until !== null && until.day < today(state);

/** What forbids that something be watched, `null` for nothing. With no call, as when what is watched is only listed, the
 *  names a filter asks by aren't judged: each reading judges them before it begins. */
// canon:r449qm — A register behind a member's account or a fee is read only at that member's act
// canon:008bcy — There is never an unattended crawl of, or search for, a person
export function forbids(
  state: State,
  ctx: CallContext | null,
  asked: {
    readonly read: RegisterRead | null;
    readonly filter: RowFilter;
    readonly project: string | null;
    readonly isFromDocument: boolean;
    readonly isWholeAndLarge: boolean;
  },
): C.NotWatched | null {
  const { read } = asked;
  if (asked.project === null) return "no_project";
  if (read === null) return "no_longer_listed";
  if (read.access !== "open" || asked.isFromDocument) return "act_required";
  if (ctx !== null && asksByName(state, ctx, asked.filter, read)) return "asks_by_name";
  return asked.isWholeAndLarge ? "source_whole" : null;
}
/** What forbids that an import be watched, `null` for nothing. Its rows came from a document where it never was read at
 *  its source; and its file is too large where the last reading there that ended says so. */
export function forbidden(state: State, ctx: CallContext | null, held: Standing): C.NotWatched | null {
  const read = registerRead(state.given.list, held.register);
  const [last] = state.rows(
    sql`SELECT cut FROM ${READING} WHERE owner = ${held.import} AND document IS NULL AND ended IS NOT NULL ORDER BY began DESC, run DESC LIMIT 1`,
  );
  const [atSource] = state.rows(
    sql`SELECT 1 FROM ${READING} WHERE owner = ${held.import} AND document IS NULL LIMIT 1`,
  );
  const cut = last === undefined || last.cut === null ? null : parsed<C.ReadingCut>(last.cut);
  return forbids(state, ctx, {
    read: read.ok ? read.value : null,
    filter: held.filter,
    project: held.project,
    isFromDocument: atSource === undefined,
    isWholeAndLarge: cut?.why === "source_whole",
  });
}
/** Why an import isn't watched now, `null` where it is. */
// canon:7mrdfh — A follow may carry an end date, after which it ends by itself
export function watchedNow(state: State, ctx: CallContext | null, held: Standing): C.NotWatched | null {
  if (!held.watched) return held.whyNot ?? "member_chose";
  return isOver(state, held) ? "ended" : forbidden(state, ctx, held);
}

/** How the turns of a watched import stand; none is to come while nothing reads what is watched. */
// canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
export function turnOf(state: State, held: Standing): InterestTurn {
  const turn: InterestTurn = state.turns?.(held.import) ?? { next: null, runs: true };
  const last = lastRunOf(state, "reading", held.import);
  const isUnread = last !== null && last.ended === null && workOf(state, last.run)?.waits === "browser";
  if (!isUnread) return turn;
  const why = turn.runs ? [] : turn.why.filter((one) => one !== "browser_unread");
  return { next: turn.next, runs: false, why: ["browser_unread", ...why] };
}

// ---- its end ----

/** Writes that an import is watched no longer, and why. */
export function unwatchedIn(state: State, tx: Transaction, ctx: CallContext, held: Standing, why: C.NotWatched): void {
  runIn(tx, sql`UPDATE ${IMPORT} SET watched = 0, why_not = ${why} WHERE import = ${held.import}`);
  changedIn(state, tx, ctx, held.import, { to: "kept", reason: why });
}
const LOOKED = "watched looked at";
const DAY_MS = 24 * 60 * 60_000;
/** When what is watched, and each alert that has a last day, is next looked at, `null` while nothing is: once a day. */
export function nextToEnd(state: State): Instant | null {
  const stands = [
    sql`SELECT 1 FROM ${IMPORT} WHERE watched = 1 LIMIT 1`,
    sql`SELECT 1 FROM ${ALERT} WHERE state = 'standing' AND until IS NOT NULL LIMIT 1`,
  ].some((asked) => state.rows(asked).length > 0);
  if (!stands) return null;
  const last = state.kept(LOOKED);
  return (last === null ? state.instant() : new Date(Date.parse(last) + DAY_MS).toISOString()) as Instant;
}
/** Ends the watching of each import whose last day passed, or that can be watched no more, so that no cause that goes
 *  again has it read without a member's act; and each alert whose last day passed. */
// canon:c7fqcp — Standing intent takes two forms, both recorded state written by a member
export function endWatching(state: State, ctx: CallContext): number {
  const due = nextToEnd(state);
  if (due === null || due > state.instant()) return 0;
  let ended = 0;
  for (const row of state.rows(sql`SELECT * FROM ${IMPORT} WHERE watched = 1`)) {
    const held = standingFrom(row);
    const why = watchedNow(state, ctx, held);
    if (why === null) continue;
    state.transact(ctx, (tx) => {
      unwatchedIn(state, tx, ctx, held, why);
      return accept(true);
    });
    ended += 1;
  }
  for (const row of state.rows(sql`SELECT alert, until FROM ${ALERT} WHERE state = 'standing' AND until IS NOT NULL`)) {
    if (!isOver(state, { until: orNothing(row.until) })) continue;
    state.transact(ctx, (tx) => {
      const id = String(row.alert);
      runIn(
        tx,
        sql`UPDATE ${ALERT} SET state = ${ALERT_MOVES.standing.day_passed ?? null}, counting = NULL WHERE alert = ${id}`,
      );
      changedIn(state, tx, ctx, id, { to: "stopped", reason: "ended" });
      return accept(true);
    });
    ended += 1;
  }
  state.transact(ctx, (tx) => accept(keepIn(tx, LOOKED, state.instant())));
  return ended;
}
