// The two consumers: the one that makes each question's look at its turn and hands what is new to the assistant, and
// the upkeep.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { type ConsumerSpec, type Phase, parsePhase } from "@civicsmith/kernel-scheduler";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type { StandingConsumer } from "../contract.ts";
import { cadenceOf, daysBetween, daysOf } from "./days.ts";
import { lookOn } from "./looking.ts";
import { must } from "./outcome.ts";
import { handNews, nextHanding } from "./reading.ts";
import { runIn, type StandingState } from "./state.ts";
import { QUESTION } from "./tables.ts";
import { nextUpkeep, upkeep } from "./upkeep.ts";
import { at, CLAIM, parsed, QUESTION_STEPS, RUN_STEPS } from "./values.ts";

/** After the index took in what the firing brought. */
const SEARCHING: Phase = must(parsePhase(7), "the phase of the looks");
const UPKEEP: Phase = must(parsePhase(8), "the phase of the upkeep");

// ---- which question is looked for next ----

/** The questions that run and whose members are active, with the day from which each has waited. */
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
function questionsRunning(state: StandingState): readonly Row[] {
  const active = new Map<string, boolean>();
  const isActive = (member: string): boolean => {
    const known = active.get(member) ?? state.given.activeMember(member as Actor);
    active.set(member, known);
    return known;
  };
  return state
    .rows(
      sql`SELECT question, member, asked, asked_over, every, turn, coalesce(turn, next) AS day, claimed FROM ${QUESTION} WHERE ended IS NULL AND until >= ${state.today()} AND (turn IS NOT NULL OR next <= until)`,
    )
    .filter(({ member }) => isActive(String(member)));
}

/** When a look is next to be made or gone on with, or news handed over; `null` for neither. */
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
// canon:hbms06 — An idle consumer contributes nothing and cannot hold the alarm open
export function nextWork(state: StandingState): number | null {
  const [now, today] = [state.now(), state.today()];
  const when: number[] = [];
  let later: string | null = null;
  for (const { turn, day, claimed } of questionsRunning(state)) {
    if (turn !== null || String(day) <= today) when.push(Math.max(now, Number(claimed)));
    else if (later === null || String(day) < later) later = String(day);
  }
  const start = later === null ? null : state.startOf(later);
  if (start !== null) when.push(start);
  const handing = nextHanding(state);
  if (handing !== null) when.push(handing);
  return when.length === 0 ? null : Math.min(...when);
}

const RANK = { objective_gap: 0, aspiration: 1 } as const;

/** What a question serves, as an order: a project's open gap, an aspiration in force, or neither. */
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
function rankOf(state: StandingState, over: unknown): number {
  const asked = parsed<{ readonly kind: string; readonly item?: Id<string> }>(over);
  if (asked.item === undefined) return 2;
  const serves = state.given.serves(asked.item, asked.kind === "project" ? asked.item : null);
  return serves === null ? 2 : RANK[serves];
}

/** The questions due a look now, in the order they are taken. */
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
function dueNow(state: StandingState): readonly { readonly id: string; readonly member: Actor }[] {
  const [now, today] = [state.now(), state.today()];
  return questionsRunning(state)
    .filter(({ turn, day, claimed }) => Number(claimed) <= now && (turn !== null || String(day) <= today))
    .map((row) => ({
      id: String(row.question),
      member: String(row.member) as Actor,
      order: [
        daysBetween(String(row.day), today) > daysOf(cadenceOf(row.every)) ? 0 : 1,
        rankOf(state, row.asked_over),
        daysBetween(today, String(row.day)),
        Number(row.asked),
      ],
    }))
    .sort((a, b) => a.order.reduce((by, n, i) => by || n - (b.order[i] ?? 0), 0));
}

/** Goes on with the looks that are due, some pages of each and so many in all; and answers whether any was. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
async function look(state: StandingState): Promise<boolean> {
  let left = RUN_STEPS;
  let any = false;
  for (const { id, member } of dueNow(state)) {
    if (left <= 0) break;
    const [now, until] = [state.now(), state.now() + CLAIM];
    const claimed = state.write((tx) =>
      runIn(
        tx,
        sql`UPDATE ${QUESTION} SET claimed = ${until} WHERE question = ${id} AND claimed <= ${now} RETURNING question`,
      ),
    );
    if (claimed.length === 0) continue;
    any = true;
    const ctx = await state.away(member);
    if (ctx !== null) left -= lookOn(state, ctx, id, Math.min(left, QUESTION_STEPS));
    // One that threw keeps its claim, and holds up no other meanwhile.
    state.write((tx) =>
      runIn(tx, sql`UPDATE ${QUESTION} SET claimed = 0 WHERE question = ${id} AND claimed = ${until}`),
    );
  }
  return any;
}

// ---- the consumers ----

const consumer = (
  state: StandingState,
  name: StandingConsumer,
  phase: Phase,
  next: (state: StandingState) => number | null,
  run: () => Promise<boolean>,
): ConsumerSpec => {
  const wake = (): Instant | null => {
    const ms = next(state);
    return ms === null ? null : at(ms);
  };
  return { name, phase, holdsItself: false, wake, due: wake, run: async () => ({ endedRows: await run() }) };
};

// canon:m7q03v — What hangs on the alarm
export const consumersOf = (state: StandingState): readonly ConsumerSpec[] => [
  consumer(state, "standing-search", SEARCHING, nextWork, async () => {
    const looked = await look(state);
    return (await handNews(state)) || looked;
  }),
  consumer(state, "standing-upkeep", UPKEEP, nextUpkeep, () => upkeep(state)),
];
