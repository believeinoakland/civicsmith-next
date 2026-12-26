// What this package registers with the scheduler. Each asks afresh, from what is held, whether it is wanted; does a
// thing before it marks it done; and may be stopped at any instant, or run twice.
import { useChangesAfter } from "@civicsmith/intake-file-safety";
import { requestsEnded } from "@civicsmith/intake-gathering";
import { readingsAfter } from "@civicsmith/intake-text";
import { documentsGone } from "@civicsmith/intake-withholding";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { endUnsent, leftUnderWay, readDue } from "./asking.ts";
import { bodyNext } from "./bodies.ts";
import { type InterestDue, interestsRead, noteInterests, readInterest } from "./interests.ts";
import { judgeWaiting, outstanding, settlesAt } from "./judging.ts";
import { againDone, againDue, keep, kindOf, lookAgain, State, standingOf } from "./state.ts";
import { KEPT, LOOK, READING } from "./tables.ts";
import { cadenceOf, claimedUntil, dueNow, findMissed, mayAskFrom, missedWake, runningAs, turnWake } from "./turns.ts";
import { accept, must, refuse } from "./values.ts";

const phase = (value: number) => must(parsePhase(value), "a phase");
/** The earliest of several wakes, now at the earliest. */
function earliest(now: Instant, ...wakes: readonly (Instant | null)[]): Instant | null {
  const [first] = wakes.filter((wake): wake is Instant => wake !== null).sort();
  return first === undefined ? null : first > now ? first : now;
}
/** Due exactly when its wake has come, so that the two are one answer. */
const dueBy = (wake: (now: Instant) => Instant | null) => (now: Instant) => {
  const at = wake(now);
  return at !== null && at <= now ? ("every_firing" as const) : null;
};

/** How long one firing begins work here; what is left has the alarm at once. */
const WORKS_FOR = 60_000;

// ---- reading what is due ----

/** The most things read in one firing. */
const BATCH = 10;

/** What is under way of a kind and is read still, a body's reading or one that a call left, with when it goes on: once
 *  nobody has it in hand, and of a body once there is more to ask. */
const left = (state: State, of: C.DueAsked["of"]) =>
  leftUnderWay(state).flatMap(({ followed, reading: at }) => {
    if (kindOf(followed) !== of) return [];
    const one = standingOf(state, [followed])[0] ?? null;
    const from = one === null ? null : mayAskFrom(state, one);
    if (one === null || from === null) return [];
    const until = claimedUntil(state, followed, state.now()) ?? (from > state.now() ? from : null);
    if (until !== null || one.reads.of !== "body") return [{ one, until }];
    const next = bodyNext(state, one, at);
    return next.does !== "waits" ? [{ one, until }] : next.until === null ? [] : [{ one, until: next.until }];
  });

/** Something to be read: what is followed, or a stated interest. */
type ToRead = { readonly one: C.Followed } | { readonly interest: InterestDue };
const idOf = (each: ToRead): Id<string> => ("one" in each ? each.one.followed : each.interest.stated.interest);

/** What a reading serves, as the package that keeps objectives and aspirations says; that it can't say makes it wait like
 *  any other. */
function servedBy({ order }: State, each: ToRead): ReturnType<C.FollowOrder> {
  try {
    if ("interest" in each)
      return order?.({ followed: idOf(each), project: each.interest.stated.project, over: null }) ?? null;
    const { followed, project, reads } = each.one;
    return order?.({ followed, project, over: overOf(reads) }) ?? null;
  } catch {
    return null;
  }
}
/** The entry of the registry or the norms core that something followed is over. */
function overOf(reads: C.Followed["reads"]): Id<string> | null {
  switch (reads.of) {
    case "body":
      return reads.body as Id<string>;
    case "register":
      return (reads.about?.id ?? null) as Id<string> | null;
    case "register_query":
      return reads.entity as Id<string> | null;
    case "policy":
      return reads.policy;
    default:
      return null;
  }
}
const SERVED_FIRST: readonly ReturnType<C.FollowOrder>[] = ["objective_gap", "aspiration", null];

export const registerFollowOrder: typeof C.registerFollowOrder = (handle, order) => {
  const state = State.of(handle);
  if (state.order !== null) return refuse("slot_filled");
  state.order = order;
  return accept(true);
};

/** Since when a body's reading that goes on has waited, by the last look made in it. */
const goneOnSince = (state: State, { followed }: C.Followed): Instant => {
  const [row] = state.rows(
    sql`SELECT max(r.began, coalesce((SELECT max(at) FROM ${LOOK} l WHERE l.reading = r.reading), r.began)) AS since
        FROM ${READING} r WHERE r.followed = ${followed} AND r.settled IS NULL AND r.state = 'under_way' ORDER BY r.taken, r.n LIMIT 1`,
  );
  return (row === undefined ? state.now() : String(row.since)) as Instant;
};

/** What is to be read of a kind, in the order it is taken: what a call left; what has waited longer than one whole cadence
 *  of its own; then what serves a project's open gap, then an aspiration, then the rest, each by how long it has waited.
 *  What may go on for days, a body's reading or an interest's, keeps nothing else waiting, unless it was itself kept
 *  waiting that long since something was last asked in it. Interests stand among the follows. */
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
function toRead(state: State, of: C.DueAsked["of"]): readonly ToRead[] {
  const now = state.now();
  const interests = (of === "follows" ? interestsRead(state) : []).filter(
    ({ next, until }) => until === null && next <= now,
  );
  const going = left(state, of).filter(({ until }) => until === null);
  const isBody = ({ one }: { readonly one: C.Followed }): boolean => one.reads.of === "body";
  const bodies = going.filter(isBody).map(({ one }) => {
    const next = goneOnSince(state, one);
    return { is: { one }, next, overdue: Date.parse(next) + cadenceOf(one) < Date.parse(now) };
  });
  const interestsDue = interests.map((interest) => ({
    is: { interest },
    next: interest.next,
    overdue: interest.overdue,
    goesOn: interest.goesOn,
  }));
  const byNext = (a: { readonly next: Instant }, b: { readonly next: Instant }): number =>
    a.next < b.next ? -1 : a.next > b.next ? 1 : 0;
  const due = [
    ...dueNow(state, of).map(({ one, running: { next, overdue } }) => ({ is: { one }, next: next ?? now, overdue })),
    ...interestsDue.filter(({ goesOn }) => !goesOn),
  ].sort(byNext);
  const goesOn = [...bodies, ...interestsDue.filter((each) => each.goesOn)];
  const overdue = [...due, ...goesOn].filter((each) => each.overdue).sort(byNext);
  const waits = due.filter((each) => !each.overdue).map(({ is }) => is);
  // Only what a firing can't do whole is weighed by what it serves.
  const served = due.length <= BATCH ? [] : waits.map((is) => servedBy(state, is));
  const ordered: readonly ToRead[] = [
    ...going.filter((each) => !isBody(each)),
    ...overdue.map(({ is }) => is),
    ...(served.length === 0 ? waits : SERVED_FIRST.flatMap((what) => waits.filter((_, i) => served[i] === what))),
    ...goesOn.map(({ is }) => is),
  ];
  return [...new Map(ordered.map((each) => [idOf(each), each])).values()];
}

const reading = (state: State, name: C.FollowingConsumer, of: C.DueAsked["of"]): ConsumerSpec => {
  const wake = (now: Instant) =>
    earliest(
      now,
      turnWake(state, of),
      ...left(state, of).map(({ until }) => until ?? now),
      ...(of === "follows" ? interestsRead(state).map(({ next, until }) => until ?? next) : []),
    );
  return {
    name,
    // After the packages beneath, whose work it asks for.
    phase: phase(6),
    wake,
    due: dueBy(wake),
    holdsItself: false,
    async run(ctx, began) {
      let isAny = false;
      if (of === "follows") noteInterests(state);
      for (const each of toRead(state, of).slice(0, BATCH)) {
        if (state.given.clock.now() - Date.parse(began) > WORKS_FOR) break;
        const isRead = await ("one" in each
          ? readDue(state, ctx, each.one)
          : readInterest(state, ctx, each.interest.stated));
        isAny = isRead || isAny;
      }
      return { endedRows: isAny };
    },
  };
};

// ---- settling what waits ----

/** The feeds by which what a look waits for is known to have come: that a capture ended, a file came into use, a text
 *  was read, a document was removed. */
const FEEDS: Readonly<Record<string, (state: State, after: number | null, limit: number) => number | null>> = {
  captures: ({ given }, after, limit) => requestsEnded(given.gathering, after as never, limit).next,
  uses: ({ given }, after, limit) => useChangesAfter(given.safety, after as never, limit).next,
  texts: ({ given }, after, limit) => readingsAfter(given.text, after as never, limit).next,
  removals: ({ given }, after, limit) => documentsGone(given.withholding, after as never, limit).next,
};
const keptAt = (state: State, feed: string): number | null => {
  const [row] = state.rows(sql`SELECT value FROM ${KEPT} WHERE name = ${feed}`);
  return row === undefined ? null : Number(row.value);
};
const hasNews = (state: State): boolean =>
  Object.entries(FEEDS).some(([feed, next]) => {
    const after = keptAt(state, feed);
    return next(state, after, 1) !== after;
  });
/** Reads each feed on to its end, or as far as one firing does, and answers where it came to. What it tells of isn't
 *  looked at: whether a look may be judged is asked of what stands. */
function readOn(state: State): readonly (readonly [string, number])[] {
  return Object.entries(FEEDS).flatMap(([feed, next]) => {
    let at = keptAt(state, feed);
    for (let i = 0; i < 50; i += 1) {
      const to = next(state, at, 200);
      if (to === at) break;
      at = to;
    }
    return at === null ? [] : [[feed, at] as const];
  });
}

/** The readings left under way of what is read no longer, but a body's, which goes on once it is read again. */
const unsent = (state: State) =>
  leftUnderWay(state).flatMap(({ followed, reading: of }) => {
    const one = standingOf(state, [followed])[0] ?? null;
    if (one === null || one.reads.of === "body") return [];
    if (runningAs(state, [followed], [one])[0]?.runs !== false) return [];
    return [{ one, reading: of, until: claimedUntil(state, followed, state.now()) }];
  });

const findings = (state: State): ConsumerSpec => {
  const wake = (now: Instant) => {
    const again = againDue(state);
    const isWanted = outstanding(state).length > 0 && (hasNews(state) || (again !== null && again.from === null));
    return isWanted
      ? now
      : earliest(
          now,
          settlesAt(state, now),
          again?.from ?? null,
          missedWake(state),
          ...unsent(state).map(({ until }) => until ?? now),
        );
  };
  return {
    name: "following-findings" satisfies C.FollowingConsumer,
    phase: phase(7),
    wake,
    due: dueBy(wake),
    holdsItself: false,
    async run(ctx, began) {
      findMissed(state);
      const over = unsent(state).filter(({ until }) => until === null);
      for (const { one, reading: of } of over) endUnsent(state, ctx, one, of);
      const again = againDue(state);
      const ends = readOn(state);
      const things = outstanding(state);
      let later: Instant | null = null;
      for (const followed of things) {
        // What is left is found again: how far the feeds were read is kept only once everything was looked at.
        if (state.given.clock.now() - Date.parse(began) > WORKS_FOR) return { endedRows: true };
        const at = await judgeWaiting(state, ctx, followed, true);
        if (at !== null && (later === null || at < later)) later = at;
      }
      state.transact(null, (tx) => {
        keepRead(tx, ends);
        if (again !== null) againDone(tx, again.written);
        // Where another look began to wait meanwhile, what is left is found as that one is looked at.
        if (later !== null && againDue(state) === null) lookAgain(tx, later);
        return accept(true);
      });
      return { endedRows: things.length > 0 || over.length > 0 };
    },
  };
};
const keepRead = (tx: Transaction, ends: readonly (readonly [string, number])[]): void => {
  for (const [feed, at] of ends) keep(tx, feed, at);
};

export const consumers = (state: State): readonly ConsumerSpec[] => [
  reading(state, "following", "follows"),
  reading(state, "policy-watch", "policies"),
  findings(state),
];
