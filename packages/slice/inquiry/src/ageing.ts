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
  writeHeld,
} from "@civicsmith/slice-question-keeping";
import { SURFACED_WAITS_DAYS } from "./declare.ts";
import { runIn, type State } from "./state.ts";
import { PASSED_OVER } from "./tables.ts";
import { accept, must } from "./values.ts";

/** Its wait, which is its cadence too. */
const WAITS = SURFACED_WAITS_DAYS * 24 * 60 * 60 * 1000;
const BATCH = 20;
const AT_ONCE = 200;
/** Why the system defers a question, as a code: with no member as its author, it is no member's words. */
const WHY = "no_member_acted";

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

/** Since when nobody has acted on a question: the last act of a member's on it, or its surfacing. An act that one
 *  project alone may read of moves nothing, since when a question is deferred is seen by everybody. */
// canon:m3nb22 — A count is a disclosure
function waitingSince(state: State, { id, at }: HeldQuestion): number {
  for (let after: number | null = null; ; ) {
    const acts: ReturnType<typeof actsHeld> = actsHeld(state.given.held, id, after, AT_ONCE);
    const last = acts.find(({ did, by, over }) => did !== "surfaced" && by !== null && over === null);
    if (last !== undefined) return Date.parse(last.at);
    const oldest = acts.at(-1);
    if (oldest === undefined || acts.length < AT_ONCE) return Date.parse(at);
    after = oldest.place;
  }
}

/** The questions, each with when its wait is over, the longest surfaced first. No wait is over sooner than one from the
 *  surfacing, so whoever wants none later than an instant reads on only until one was surfaced too late for it. */
function* waits(state: State, ctx: CallContext) {
  for (const id of surfaced(state)) {
    const question = heldQuestion(state.given.held, ctx, id);
    if (question.ok)
      yield {
        id,
        soonest: Date.parse(question.value.at) + WAITS,
        over: waitingSince(state, question.value) + WAITS,
      };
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
      if (!found.ok || found.value.state !== "surfaced" || waitingSince(state, found.value) + WAITS > by)
        return accept(false);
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
