// When the log was opened, and how a subject with no recorded look is read.
import type { Instant } from "@civicsmith/kernel-grammar";
import { lastWholePurge, parseActor, sql, type Transaction } from "@civicsmith/kernel-store";
import type { EarlierTrace, LogOpened, Looks, MissingCause, MissingLook } from "../contract.ts";
import { PACKAGE_NAME } from "./declare.ts";
import { accept, must } from "./outcome.ts";
import { msOf } from "./shapes.ts";
import { add, LooksState, runIn } from "./state.ts";
import { OPENING, STARTED } from "./tables.ts";

const openedFirst = (state: LooksState): Instant | null => {
  const [row] = state.rows(
    sql`SELECT first FROM (SELECT first, 0 AS n FROM ${OPENING} UNION ALL SELECT first, 1 FROM ${STARTED}) ORDER BY n LIMIT 1`,
  );
  return row === undefined ? null : (String(row.first) as Instant);
};

/** Opens the log, the first time looks starts on a store. */
// canon:kj10z9 — A hidden project's run never moves the earliest-look date
export function openLog(state: LooksState): void {
  if (openedFirst(state) !== null) return;
  const system = must(parseActor(PACKAGE_NAME), "the system's name");
  state.act(system, (tx) => {
    add(tx, STARTED, { first: state.now() });
    return accept(true);
  });
}

/** Writes when the log was opened where an export takes it, with the first row that leaves; a private lead or a look on
 *  one brings nothing to it. */
export function keepOpening(state: LooksState, tx: Transaction): void {
  if (runIn(tx, sql`SELECT 1 FROM ${OPENING} LIMIT 1`).length === 0) add(tx, OPENING, { first: openedOf(state).first });
}

// canon:jxz31e — The date of the first recorded look at a level is the same for every viewer
// canon:t3e882 — A subject with no recorded look has three possible causes, read in order
export function openedOf(state: LooksState): LogOpened {
  const first = openedFirst(state);
  if (first === null) throw new TypeError("looks: the log was not opened");
  // A purge made before the log was opened cleared nothing of it.
  const purged = lastWholePurge(state.store);
  return { first, since: purged !== null && msOf(purged) > msOf(first) ? purged : first };
}

export const logOpened = (looks: Looks): LogOpened => openedOf(LooksState.of(looks));

/** How finely an instant is written, in milliseconds. */
const precisionOf = (at: Instant): number => (at.includes(".") ? 1 : 1000);

/** Which side of a moment a subject came in on; `near` where the two are within the coarser precision, and `unsaid`
 *  where its instant is not known. */
// canon:ms7dgg — A subject entering within the stored precision of the first recorded look is undetermined, by name
function sideOf(entered: Instant | null, moment: Instant): "before" | "near" | "after" | "unsaid" {
  if (entered === null) return "unsaid";
  const apart = msOf(entered) - msOf(moment);
  if (Math.abs(apart) <= Math.max(precisionOf(entered), precisionOf(moment))) return "near";
  return apart > 0 ? "after" : "before";
}

// canon:t3e882 — A subject with no recorded look has three possible causes, read in order
// canon:ny4mmn — Where the causes cannot be excluded, the answer is undetermined and names them on the row
// canon:b59qa5 — Where an earlier look would have left only a positive trace, the earlier period is undetermined
export function readMissing(opened: LogOpened, entered: Instant | null, trace: EarlierTrace): MissingLook {
  const atFirst = sideOf(entered, opened.first);
  const atSince = sideOf(entered, opened.since);
  const neverPurged = opened.first === opened.since;
  const ruledOut: Readonly<Record<MissingCause, boolean>> = {
    before_log: atFirst === "after" || (trace === "none" && neverPurged && atFirst !== "near"),
    purged: atSince === "after" || (trace !== "positive_only" && neverPurged),
    nobody_looked: trace === "held" && (atSince === "before" || atSince === "unsaid"),
  };
  const notRuledOut = (["before_log", "purged", "nobody_looked"] as const).filter((cause) => !ruledOut[cause]);
  const [only] = notRuledOut;
  return {
    missing: notRuledOut.length === 1 && only !== undefined ? only : "undetermined",
    notRuledOut,
    atOpening: atFirst === "near" || atSince === "near",
  };
}
