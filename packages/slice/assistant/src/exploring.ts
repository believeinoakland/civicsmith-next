// Exploring: a question that something new bears on is looked into on each account whose owner switched that on, by a
// run opened with no session. Nothing else makes a run explore, and none is explored on one account twice in a day.
// canon:bg3m67 — Each account’s owner sets exploring on it to No, Ask every day or Yes
// canon:fxg4qc — Every AI run starts at a member's act, with two exceptions
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
import { INSTRUCTIONS_VERSION, PART_BOUNDS } from "@civicsmith/fleet-agent";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { instantAt } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { sql } from "@civicsmith/kernel-store";
import { stampLens } from "@civicsmith/slice-bias";
import { questionOf, questionsChangedAfter } from "@civicsmith/slice-inquiry";
import { begin, credentialed, openedAs } from "./begin.ts";
import { choosesToExplore, explorerOf } from "./choosing.ts";
import { ASSISTANT_LIMITS } from "./declare.ts";
import { move } from "./moves.ts";
import { inOrder } from "./order.ts";
import { carryOn } from "./owed.ts";
import { unavailable } from "./quote.ts";
import { type Run, runAt } from "./runs.ts";
import { keep, runIn, type State } from "./state.ts";
import { EXPLORE } from "./tables.ts";
import { accept, asText, must, orNothing, refuse } from "./values.ts";

const HOUR = 60 * 60_000;
const DAY = 24 * HOUR;
/** How many questions are tried in one firing, and how many changes of them are taken in. */
const BATCH = 3;
const CHANGES = 200;
const FEED = "questions changed";
type Position = Parameters<typeof questionsChangedAfter>[1];
const after = (state: State): Position => {
  const kept = state.kept(FEED);
  return kept === null ? null : (Number(kept) as NonNullable<Position>);
};
/** The changes of a question by which something new bears on it: what the team decided of it, waits for or concluded is
 *  its own doing. */
const BEARS: readonly string[] = ["words", "basis", "subjects", "flagged"];

/** Takes in what changed of questions, and notes each to be explored on every account that explores it. */
function takesChanges(state: State): number {
  const { changes } = questionsChangedAfter(state.given.inquiries, after(state), CHANGES);
  const last = changes.at(-1);
  if (last === undefined) return 0;
  const questions = new Set(changes.filter(({ what }) => BEARS.includes(what)).map(({ question }) => question));
  const explorers = [...questions].flatMap((question) =>
    state.given.explorers(question).map(({ account }) => ({ question, account })),
  );
  const now = state.instant();
  state.transact(null, (tx) => {
    for (const { question, account } of explorers)
      runIn(
        tx,
        sql`INSERT INTO ${EXPLORE} (account, question, since, act) VALUES (${account}, ${question}, ${now}, ${state.drawn()}) ON CONFLICT (account, question) DO UPDATE SET act = excluded.act, since = excluded.since WHERE since IS NULL`,
      );
    keep(tx, FEED, last.position);
    return accept(true);
  });
  return changes.length;
}

type Waiting = { readonly account: string; readonly question: string; readonly act: string } & {
  readonly since: number;
  readonly from: number;
};
/** What waits to be explored, with the instant from which it may be: a day after it last was on that account, and an hour after it was last tried. */
const waiting = (state: State): readonly Waiting[] =>
  state
    .rows(
      sql`SELECT account, question, since, tried, act, explored FROM ${EXPLORE} WHERE since IS NOT NULL ORDER BY since`,
    )
    .map((row) => {
      const [account, question] = [asText(row.account), asText(row.question)];
      const explored = orNothing(row.explored, asText);
      const tried = orNothing(row.tried, asText);
      const since = Date.parse(asText(row.since));
      const from = Math.max(
        since,
        explored === null ? 0 : Date.parse(explored) + DAY,
        tried === null ? 0 : Date.parse(tried) + HOUR,
      );
      return { account, question, act: asText(row.act), since, from };
    });

const drops = (state: State, { account, question }: Waiting): void =>
  void state.transact(null, (tx) => {
    runIn(
      tx,
      sql`UPDATE ${EXPLORE} SET since = NULL, tried = NULL WHERE account = ${account} AND question = ${question}`,
    );
    return accept(true);
  });
/** What keeps a question from being explored for now, and is tried again. Whatever else refuses it ends its waiting:
 *  something new has it wait again. */
const PASSES: readonly string[] = [
  "not_answered",
  "provider_down",
  "limit_reached",
  "free_amount_used",
  "no_credit",
  "room_taken",
  "keep_away_unreadable",
  "questions_unready",
];

async function explores(state: State, ctx: CallContext, one: Waiting): Promise<void> {
  const { account, question, act } = one;
  const { given } = state;
  const waits = () =>
    state.transact(null, (tx) => {
      runIn(
        tx,
        sql`UPDATE ${EXPLORE} SET tried = ${state.instant()} WHERE account = ${account} AND question = ${question}`,
      );
      return accept(true);
    });
  const kept = questionOf(given.inquiries, ctx, question);
  const explorer = explorerOf(state, question, account);
  // A question kept to a project is explored by none: no run over it could read it, and none is opened over a project.
  if (!kept.ok || kept.value.limitedTo !== null || explorer === null) return drops(state, one);
  const away = given.materialForAi([]);
  if (!away.ok) return void (PASSES.includes(away.code) ? waits() : drops(state, one));
  if ((await unavailable(state)) !== null) return void waits();
  const bounds = PART_BOUNDS.explore.usual;
  const choice = await choosesToExplore(state, ctx, { question, account, act, room: bounds });
  if (!choice.ok) return void (PASSES.includes(choice.code) ? waits() : drops(state, one));
  given.accounts.end(choice.chosen.hold);
  const lens = stampLens(given.bias, ctx, null);
  let begun: Run | null = null;
  state.transact(null, (tx) => {
    begun = begin(state, tx, {
      openedBy: "exploring",
      part: "explore",
      member: "member" in explorer.for ? explorer.for.member : null,
      mintedBy: "member" in explorer.for ? explorer.for.member : explorer.for.switchedOnBy,
      over: { kind: "question", item: question as Id<string> } as Run["over"],
      shown: null,
      request: null,
      workKind: null,
      step: null,
      remakes: null,
      instructions: [INSTRUCTIONS_VERSION],
      told: null,
      lens,
      bar: null,
      question: kept.value.words,
      allowed: bounds,
      agreed: [],
      replyIn: null,
      words: { asked: null, given: null },
      job: null,
      on: { account, act },
    });
    runIn(
      tx,
      sql`UPDATE ${EXPLORE} SET since = NULL, tried = NULL, explored = ${state.instant()} WHERE account = ${account} AND question = ${question}`,
    );
    return accept(true);
  });
  const { n } = must<Run>(begun === null ? refuse("absent") : accept(begun), "a run just begun");
  state.opening.add(n);
  try {
    const opened = await given.exploring.open({
      for: explorer.for,
      question: question as Id<string>,
      days: ASSISTANT_LIMITS.days,
    });
    state.transact(null, (tx) => {
      const run = must(runAt(state, n) === null ? refuse("absent") : accept(runAt(state, n) as Run), "the run");
      if (opened.ok) {
        credentialed(tx, run, opened.value.credential);
        openedAs(tx, run, opened.value.id);
      }
      must(move(state, tx, n, { event: opened.ok ? "opened" : "cut_short" }), "a run that is opening");
      return accept(true);
    });
  } finally {
    state.opening.delete(n);
    await carryOn(state, n, ctx);
  }
}

export const exploringConsumer = (state: State): ConsumerSpec => {
  const wanted = (now: Instant): Instant | null => {
    if (questionsChangedAfter(state.given.inquiries, after(state), 1).changes.length > 0) return now;
    const from = waiting(state).map((one) => one.from);
    return from.length === 0 ? null : instantAt(Math.min(...from), "millisecond");
  };
  return {
    name: "assistant-explore",
    // After what brings something new.
    phase: must(parsePhase(8), "the phase"),
    wake: wanted,
    due: wanted,
    holdsItself: false,
    async run(ctx) {
      const taken = takesChanges(state);
      const due = waiting(state)
        .filter(({ from }) => from <= state.now())
        .map((one) => ({ ...one, over: { kind: "question", item: one.question as Id<string> } as Run["over"] }));
      const batch = inOrder(state, due, DAY).slice(0, BATCH);
      for (const one of batch) await explores(state, ctx, one);
      return { endedRows: taken + batch.length > 0 };
    },
  };
};
