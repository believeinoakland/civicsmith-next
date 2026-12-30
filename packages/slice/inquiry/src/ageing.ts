// The consumer that defers what the machine surfaced and nobody acted on. What is due is worked out from the questions as
// they are held, at every asking, and the state it writes is the mark that one is done, so it may be stopped at any
// instant or run twice.
import type { Instant } from "@civicsmith/kernel-grammar";
import { instantAt } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type ConsumerSpec, DUE_GRACE_MILLISECONDS, parsePhase } from "@civicsmith/kernel-scheduler";
import { sql } from "@civicsmith/kernel-store";
import {
  actsHeld,
  type HeldQuestion,
  heldQuestion,
  type QuestionId,
  questionsFrom,
  type SuggestionActed,
  seenByAll,
  writeHeld,
} from "@civicsmith/slice-question-keeping";
import type * as C from "../contract.ts";
import { SURFACED_WAITS_DAYS } from "./declare.ts";
import { drawnBeforeAll, isUntold } from "./drawings.ts";
import { runIn, type State } from "./state.ts";
import { PASSED_OVER } from "./tables.ts";
import { accept, must } from "./values.ts";

/** Its wait, which is its cadence too. */
const WAITS = SURFACED_WAITS_DAYS * 24 * 60 * 60 * 1000;
const BATCH = 20;
const AT_ONCE = 200;
const WHY: C.NobodyActed = "no_member_acted";

/** Every question surfaced and not taken up, the longest surfaced first, but for those passed over. */
function surfaced(state: State): readonly QuestionId[] {
  const which = {
    states: ["surfaced"],
    about: null,
    askedIn: null,
    norm: null,
    opened: null,
    awaitedBy: null,
  } as const;
  const passed = new Set(state.rows(sql`SELECT question FROM ${PASSED_OVER}`).map(({ question }) => String(question)));
  const found: QuestionId[] = [];
  for (let after: number | null = null; ; ) {
    const page: ReturnType<typeof questionsFrom> = questionsFrom(state.given.held, which, after, AT_ONCE);
    found.push(...page.questions.filter((question) => !passed.has(question)));
    if (page.next === null) return found.reverse();
    after = page.next;
  }
}

/** Since when nobody has acted on a question: the last act of a member's on it, or its surfacing. An act on a suggestion
 *  that some of its readers may not see moves nothing, since when a question is deferred is seen by them all; nor does
 *  the removal of an AI's words, which some of them may not be told of. */
// canon:m3nb22 — A count is a disclosure
function waitingSince(state: State, { id, at, limitedTo }: HeldQuestion): number {
  const isTold = (one: SuggestionActed | null) =>
    one === null || (one.over === null && one.limited.every((limit) => seenByAll(limitedTo, limit)));
  for (let after: number | null = null; ; ) {
    const acts: ReturnType<typeof actsHeld> = actsHeld(state.given.held, id, after, AT_ONCE);
    const last = acts.find(
      ({ did, by, suggestion, made }) =>
        did !== "surfaced" && by !== null && isTold(suggestion) && !(did === "expunged" && made !== null),
    );
    if (last !== undefined) return Date.parse(last.at);
    const oldest = acts.at(-1);
    if (oldest === undefined || acts.length < AT_ONCE) return Date.parse(at);
    after = oldest.place;
  }
}

/** When a question's wait is over, or `null` while a project draws on it that all its readers may learn of. That one
 *  came to draw on it, or stopped, is a member's act too. */
// canon:hn6nna — A machine-surfaced question nobody acts on is deferred with its reason, and never vanishes
function overAt(state: State, question: HeldQuestion): number | null {
  const drawn = drawnBeforeAll(state, question);
  return drawn.now ? null : Math.max(waitingSince(state, question), drawn.last) + WAITS;
}

/** The questions, each with when its wait is over, the longest surfaced first. No wait is over sooner than one from the
 *  surfacing, so whoever wants none later than an instant reads on only until one was surfaced too late for it. While it
 *  can't be told which are drawn on there is none, and the firing that tells it asks again. */
function* waits(state: State, ctx: CallContext) {
  if (isUntold(state)) return;
  for (const id of surfaced(state)) {
    const question = heldQuestion(state.given.held, ctx, id);
    const over = question.ok ? overAt(state, question.value) : null;
    if (question.ok && over !== null) yield { id, soonest: Date.parse(question.value.at) + WAITS, over };
  }
}

function nextOver(state: State): Instant | null {
  let next: number | null = null;
  for (const { soonest, over } of waits(state, state.given.whole())) {
    if (next !== null && soonest >= next) break;
    if (next === null || over < next) next = over;
  }
  return next === null ? null : instantAt(next, "millisecond");
}

const RANK = { objective_gap: 0, aspiration: 1, nothing: 2 } as const;
/** What is over by an instant, in the order it is done: what has waited a whole cadence more, the longest first; then by
 *  what each serves; and of those alike the longest waiting. */
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
function overBy(state: State, ctx: CallContext, by: number): readonly QuestionId[] {
  const found: { readonly id: QuestionId; readonly over: number; readonly rank: number }[] = [];
  for (const { id, soonest, over } of waits(state, ctx)) {
    if (soonest > by) break;
    if (over > by) continue;
    const isLate = over + WAITS <= by;
    found.push({ id, over, rank: isLate ? -1 : RANK[state.order?.(id) ?? "nothing"] });
  }
  return found.sort((a, b) => a.rank - b.rank || a.over - b.over).map(({ id }) => id);
}

/** Defers one, as it stands within its own transaction, and answers whether it did. */
// canon:hn6nna — A machine-surfaced question nobody acts on is deferred with its reason, and never vanishes
const defer = (state: State, ctx: CallContext, id: QuestionId, by: number): boolean =>
  must(
    state.transact(ctx, (tx) => {
      const found = heldQuestion(state.given.held, ctx, id);
      if (!found.ok || found.value.state !== "surfaced") return accept(false);
      const over = overAt(state, found.value);
      if (over === null || over > by) return accept(false);
      const act = { did: "set_aside", said: { reason: WHY }, acknowledged: [] } as const;
      const done = writeHeld(state.given.writing, tx, ctx, found.value, { state: "deferred" }, act);
      // What refuses it, such as that it is a finding of a published case, doesn't pass.
      if (!done.ok) runIn(tx, sql`INSERT INTO ${PASSED_OVER} (question, why) VALUES (${id}, ${done.code})`);
      return accept(done.ok);
    }),
    "a deferral",
  );

// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export const ageingConsumer = (state: State): ConsumerSpec => ({
  name: "inquiry-ageing",
  phase: must(parsePhase(6), "the phase"),
  wake: () => nextOver(state),
  due: () => nextOver(state),
  holdsItself: false,
  async run(ctx, began) {
    const by = Date.parse(began) + DUE_GRACE_MILLISECONDS;
    let endedRows = false;
    for (const id of overBy(state, ctx, by).slice(0, BATCH)) endedRows = defer(state, ctx, id, by) || endedRows;
    return { endedRows };
  },
});
