// The interests that projects have stated: the turns of each, one a week; whether it is read, or why not; who sees one;
// and having one read by the package that keeps it. None is a follow, and what one is, is asked of that package each time.
import type { Mandate } from "@civicsmith/intake-fetch";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { addressClosed } from "@civicsmith/slice-standing-acts";
import type * as C from "../contract.ts";
import { pauseNow, runIn, State } from "./state.ts";
import { INTEREST, SETTLED } from "./tables.ts";
import { claim, claimedUntil, endOf, holds, lastsFor, letGo, placeOf, restedUntil, restUntil } from "./turns.ts";
import { accept, atOf, msOf, refuse } from "./values.ts";

export const registerInterestSource: typeof C.registerInterestSource = (handle, source) => {
  const state = State.of(handle);
  if (state.interests !== null) return refuse("slot_filled");
  state.interests = source;
  return accept(true);
};

// ---- which are stated ----

const SOME = 100;
/** The interests stated now, after an id, in the order of their ids. Where the package that keeps them throws, none more
 *  counts as stated until it is asked again, so that everything else is still read. */
function* stated(state: State, from: Id<string> | null = null): Generator<C.StatedInterest> {
  for (let after = from; ; ) {
    let page: readonly C.StatedInterest[];
    try {
      page = state.interests?.standing(after, SOME) ?? [];
    } catch {
      return;
    }
    yield* page;
    const last = page.at(-1);
    if (last === undefined) return;
    after = last.interest;
  }
}
/** The interest stated under an id, or `null`. The reading begins at the last one known before it, so that it costs a
 *  page however many there are. */
function statedAs(state: State, interest: string): C.StatedInterest | null {
  const [known] = state.rows(sql`SELECT max(interest) AS last FROM ${INTEREST} WHERE interest < ${interest}`);
  for (const one of stated(state, (known?.last ?? null) as Id<string> | null)) {
    if (one.interest === interest) return one;
    if (one.interest > interest) return null;
  }
  return null;
}

// ---- its turns ----

type Kept = { readonly found: Instant; readonly began: Instant | null; readonly readAt: Instant | null };
function keptOf(state: State, interest: string): Kept | null {
  const [row] = state.rows(sql`SELECT found, began, read_at FROM ${INTEREST} WHERE interest = ${interest}`);
  if (row === undefined) return null;
  const instant = (value: unknown) => (value === null ? null : (String(value) as Instant));
  return { found: String(row.found) as Instant, began: instant(row.began), readAt: instant(row.read_at) };
}

/** Every reason why an interest that is stated isn't read now. That the browser of the member behind was never read, only
 *  its reading meets. */
// canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
function reasonsOf(state: State, one: C.StatedInterest): readonly C.InterestNotRead[] {
  const pause = pauseNow(state);
  const why: readonly (C.InterestNotRead | null)[] = [
    pause === null ? null : pause === "pause_unread" ? pause : "fetching_paused",
    one.behind.active === true ? null : "member_gone",
    state.given.activeProject(one.project) ? null : "project_deactivated",
    isClosed(state, one) ? "address_closed" : null,
  ];
  return why.filter((each): each is C.InterestNotRead => each !== null);
}
/** Whether each address that an interest is told to be read at is closed. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
const isClosed = (state: State, { addresses = [] }: C.StatedInterest): boolean =>
  addresses.length > 0 && addresses.every((address) => addressClosed(state.given.acts, address));
/** When an interest is next read: a week after its last reading began; at once where it has none; and never on or after
 *  the end of its last day. */
function nextOf(state: State, one: C.StatedInterest, kept: Kept | null): Instant | null {
  const last = kept?.readAt ?? null;
  const next = last === null ? (kept?.found ?? state.now()) : atOf(msOf(last) + cadenceOf(one));
  return placeOf(next, endOf(state, one.until));
}
const cadenceOf = ({ every }: C.StatedInterest): number => lastsFor(every);

/** Notes each interest found that has no row yet, so that its waiting counts from then. */
export function noteInterests(state: State): void {
  const found = [...stated(state)].filter(({ interest }) => keptOf(state, interest) === null);
  if (found.length === 0) return;
  state.transact(null, (tx) => {
    for (const { interest, project } of found)
      runIn(
        tx,
        sql`INSERT INTO ${INTEREST} (interest, project, found) VALUES (${interest}, ${project}, ${state.now()})`,
      );
    return accept(true);
  });
}

export const interestRowsOf: typeof C.interestRowsOf = (handle) => State.of(handle).interests?.rowsOf ?? null;

export const interestTurns: typeof C.interestTurns = (handle) => {
  const state = State.of(handle);
  return (interest) => {
    const one = statedAs(state, interest);
    if (one === null) return { next: null, runs: false, why: ["ended"] };
    const next = nextOf(state, one, keptOf(state, interest));
    const [first, ...others] = reasonsOf(state, one);
    return first === undefined ? { next, runs: true } : { next, runs: false, why: [first, ...others] };
  };
};

/** An interest that is read, with its turn, or when one whose reading goes on was to be asked of again; whether it has
 *  waited longer than its cadence since; whether its reading goes on already; and until when it is left alone. */
export type InterestDue = {
  readonly stated: C.StatedInterest;
  readonly next: Instant;
  readonly overdue: boolean;
  readonly goesOn: boolean;
  readonly until: Instant | null;
};
/** The interests that are read and have a turn to come. */
export function interestsRead(state: State): readonly InterestDue[] {
  const now = state.now();
  return [...stated(state)].flatMap((one) => {
    const kept = keptOf(state, one.interest);
    const turn = nextOf(state, one, kept);
    if (turn === null || reasonsOf(state, one).length > 0) return [];
    const began = kept?.began ?? null;
    const next = began === null ? turn : (restedUntil(state, one.interest) ?? began);
    const overdue = msOf(next) + cadenceOf(one) < msOf(now);
    const until = claimedUntil(state, one.interest, now);
    return [{ stated: one, next, overdue, goesOn: began !== null, until }];
  });
}

// ---- who sees it, and what it may fetch ----

/** Whether a call sees an interest, one that has ended included: whether it sees its project. */
export function interestSeen(state: State, ctx: CallContext, interest: string): boolean {
  const project = projectOf(state, interest);
  return project !== null && (ctx.sight.projects === "all" || ctx.sight.projects.includes(project));
}
/** The project of an interest, by its row here once it was found; `null` for an id that is none. */
export function projectOf(state: State, interest: string): Id<string> | null {
  const [row] = state.rows(sql`SELECT project FROM ${INTEREST} WHERE interest = ${interest}`);
  return row === undefined ? (statedAs(state, interest)?.project ?? null) : (String(row.project) as Id<string>);
}
/** Who stands behind an interest that is stated, every reason why it isn't read, and which addresses it may be read at,
 *  a closed one never being asked. */
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export function interestMandate(
  state: State,
  interest: Id<string>,
): {
  readonly member: C.StatedInterest["behind"]["member"];
  readonly why: readonly C.InterestNotRead[];
  readonly covers: Mandate["covers"];
} | null {
  const one = statedAs(state, interest);
  if (one === null) return null;
  return {
    member: one.behind.member,
    why: reasonsOf(state, one),
    covers: (...asked) =>
      !addressClosed(state.given.acts, asked[0]) && state.interests?.covers(interest, ...asked) === true,
  };
}

// ---- its reading ----

/** When a reading that goes on is asked of again, whose own package says nothing of when there is more to do; and when
 *  one is tried again that threw. */
const GOES_ON_AFTER = 60_000;
const TRIED_AFTER = 10 * 60_000;

/** Has an interest read whose turn has come, or its reading gone on with, by the package that keeps it, and answers
 *  whether it was. What the reading found stands in the feed in the transaction that marks it read. */
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
// canon:18rb1g — The marker that says a piece of work is complete is written last
export async function readInterest(state: State, ctx: CallContext, one: C.StatedInterest): Promise<boolean> {
  const { interest, project } = one;
  // Kept from before the reading is asked for until what it came to stands here, so that a call that was stopped between
  // the two has the same reading answered again.
  let began = state.now();
  const taken = state.transact(ctx.caller, (tx) => {
    const mark = claim(state, tx, interest);
    if (mark === null) return refuse("in_hand");
    const [row] = runIn(
      tx,
      sql`INSERT INTO ${INTEREST} (interest, project, found, began) VALUES (${interest}, ${project}, ${began}, ${began})
          ON CONFLICT (interest) DO UPDATE SET project = excluded.project, began = coalesce(began, excluded.began) RETURNING began`,
    );
    began = String(row?.began) as Instant;
    return accept(mark);
  });
  if (!taken.ok || state.interests === null) return false;
  const mark = taken.value;
  let came: C.InterestRead | null;
  try {
    came = await state.interests.read(ctx, interest, began);
  } catch {
    // What it had begun is its own to go on with; everything else is read meanwhile.
    came = null;
  }
  state.transact(ctx.caller, (tx) => {
    if (!holds(tx, interest, mark)) return accept(false);
    if (came === null || came.came === "going_on") {
      restUntil(tx, interest, mark, atOf(state.given.clock.now() + (came === null ? TRIED_AFTER : GOES_ON_AFTER)));
      return accept(true);
    }
    if (came.came === "read" && Object.values(came.rows).some((count) => count > 0)) {
      const { added, changed, gone, notFound } = came.rows;
      const rows: C.RowCounts = { added, removed: gone, changed, undetermined: notFound };
      runIn(
        tx,
        sql`INSERT INTO ${SETTLED} (of, reading, at, rows) VALUES (${interest}, ${came.reading}, ${state.now()}, ${JSON.stringify(rows)})`,
      );
    }
    // Counted from when it began; but one that began longer ago than its cadence, as before a stop, is no turn missed.
    const now = state.now();
    const since = atOf(msOf(now) - cadenceOf(one));
    runIn(
      tx,
      sql`UPDATE ${INTEREST} SET read_at = CASE WHEN began > ${since} THEN began ELSE ${now} END, began = NULL WHERE interest = ${interest}`,
    );
    letGo(tx, interest, mark);
    return accept(true);
  });
  return true;
}
