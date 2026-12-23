// Tests of the AIs the list states, by the tester on Civicsmith's own account.
import type { ListFacts, ResultGiven } from "@civicsmith/dist-ai-list";
import { type PriceLine, TEST_ADAPTERS, type TestFound, type TestResults } from "@civicsmith/fleet-ai-tester";
import { FULL_SET, GATE_VERSION } from "@civicsmith/found-ai-gate";
import type { Outcome } from "@civicsmith/kernel-grammar";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { Day } from "@civicsmith/slice-ai-accounts";
import type * as C from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { namesOf, nowKnownAs } from "./results.ts";
import { scored } from "./score.ts";
import { instantOf, json, type ScorerState } from "./state.ts";
import { RUN } from "./tables.ts";
import { usesOf } from "./uses.ts";

const TOLD_MOST = 100;
/** Longer than a tester takes to be asked for a test and to have it, the keyholder being asked first. */
const START_MS = 60 * 60_000;

/** What a test was started with: what was asked, and what the list stated of the AI then. */
type Given = {
  readonly asked: C.RunAsked;
  readonly ai: Pick<ListFacts["ais"][number], "name" | "provider" | "host" | "answersAs">;
  readonly prices: readonly PriceLine[] | null;
};
type Held = {
  readonly run: string;
  readonly started: number;
  readonly at: string;
  readonly model: string;
  readonly given: Given;
  readonly how: C.RunState;
  readonly isBegun: boolean;
  readonly isOver: boolean;
};
const heldOf = (row: Row): Held => ({
  run: String(row.run),
  started: Number(row.started_ms),
  at: String(row.host),
  model: String(row.model),
  given: json(row.given),
  how: json(row.how),
  isBegun: Number(row.is_begun) === 1,
  isOver: Number(row.is_over) === 1,
});
const toldOf = ({ run, given: { asked }, model, started, how }: Held): C.OwnTest => ({
  run,
  asked,
  model,
  started: instantOf(started),
  how,
});

function setHow(state: ScorerState, held: Held, how: C.RunState, isGivenUp = false): Held {
  const isRecorded = how.state === "recorded";
  const isOver = isGivenUp || (how.state !== "running" && how.state !== "unrecorded");
  const { run, at, model, given } = held;
  const name = "found" in how ? (how.found.set?.name ?? null) : null;
  // Another look may have ended it meanwhile, and what that found stands.
  const set = sql`UPDATE ${RUN} SET how = ${JSON.stringify(how)}, is_over = ${isOver ? 1 : 0}, recorded = ${isRecorded ? 1 : 0}, set_name = COALESCE(${name}, set_name) WHERE run = ${run} AND is_over = 0`;
  state.write(set, ...(isRecorded ? [nowKnownAs(at, model, given.asked.ai)] : []));
  return runOf(state, run) ?? { ...held, how, isOver };
}

type StartCode =
  | C.ListUnavailable
  | C.AiUnknown
  | C.PlanUnknown
  | C.AdapterNotAsked
  | C.AdapterTooOld
  | Extract<Awaited<ReturnType<ScorerState["given"]["tester"]["start"]>>, { readonly ok: false }>["code"];

/** The address calls go to, or `null` for one that could hold a key: the scorer keeps and tells it. */
// canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
function addressOf(given: string): URL | null {
  const url = URL.canParse(given) ? new URL(given) : null;
  return url !== null && [url.username, url.password, url.search, url.hash].every((part) => part === "") ? url : null;
}

export async function startRun(
  state: ScorerState,
  asked: C.RunAsked,
): Promise<
  Outcome<
    {
      readonly run: string;
      readonly key: Extract<Awaited<ReturnType<C.ScorerActs["startRun"]>>, { ok: true }>["value"]["key"];
    },
    StartCode,
    { readonly service?: string; readonly run?: string }
  >
> {
  const { list, tester, randomness } = state.given;
  const facts = await list.statedFacts();
  if (!facts.ok) return refuse("list_unavailable", { service: facts.code });
  const ai = facts.value.ais.find((fact) => fact.ai === asked.ai);
  if (ai === undefined) return refuse("ai_unknown");
  const plan = ai.plans.find((one) => one.plan === asked.plan);
  if (plan === undefined) return refuse("plan_unknown");
  const by = plan.asked.find((one) => one.adapter.name === asked.adapter)?.adapter;
  if (by === undefined) return refuse("adapter_not_asked");
  const adapter = TEST_ADAPTERS.find(({ name }) => name === by.name);
  if (adapter === undefined) return refuse("adapter_unknown");
  if (adapter.version < by.atLeast) return refuse("adapter_too_old");
  const address = addressOf(asked.address);
  if (address === null) return refuse("address_refused");
  // Whether the AI searches by itself is told to the adapter, and is no field of a request; a test has no such search.
  const { search: _, ...settings } = by.settings;

  const drawn = new Uint8Array(16);
  randomness.fill(drawn);
  const run = `own-${[...drawn].map((byte) => byte.toString(16).padStart(2, "0")).join("")}`;
  const prices = plan.prices.known ? plan.prices.value : null;
  const { name, provider, host, model, answersAs } = ai;
  const given: Given = { asked, ai: { name, provider, host, answersAs }, prices };
  const how: C.RunState = { state: "running", partsDone: [], spent: null, disclosure: null };
  // Kept before the tester is asked, so that a test it began is never one nobody knows of.
  state.write(
    sql`INSERT INTO ${RUN} (run, started_ms, ai, host, model, given, how, is_begun, is_over, recorded) VALUES (${run}, ${state.nowMs()}, ${asked.ai}, ${address.host}, ${model}, ${JSON.stringify(given)}, ${JSON.stringify(how)}, 0, 0, 0)`,
  );
  const started = await tester.start({
    test: run,
    ai: {
      name,
      address: asked.address,
      model,
      adapter: adapter.name,
      host,
      prices: prices === null ? { known: false } : { known: true, value: prices },
    },
    withKey: asked.withKey,
    parts: asked.parts,
    ceiling: asked.ceiling,
    // canon:17dm6j — The first test gate's method is published; only the current challenge items' answers stay private
    // No set is used twice, so one can be given out as soon as its test has ended.
    own: {
      secret: null,
      each: FULL_SET,
      answersAs: namesOf(ai),
      settings,
    },
  });
  if (started.ok) {
    state.write(sql`UPDATE ${RUN} SET is_begun = 1 WHERE run = ${run}`);
    return accept({ run, key: started.value });
  }
  if (started.code === "start_unknown") return refuse("start_unknown", { run });
  state.write(sql`DELETE FROM ${RUN} WHERE run = ${run}`);
  return refuse(started.code);
}

type Unrecorded = Extract<C.RunState, { readonly state: "unrecorded" }>;

/** What a test found, as the service takes it, once its answers bore it out. */
function resultOf(
  { run, model, given }: Held,
  found: TestFound,
  today: string,
): { readonly result: ResultGiven; readonly set: C.SetUsed | null } | { readonly because: Unrecorded["because"] } {
  const { asked, ai, prices } = given;
  const { name, provider, host } = ai;
  const day = found.day as Day;
  const common = {
    source: { kind: "civicsmith", run },
    ...{ ai: asked.ai, name, provider, host, model, adapter: asked.adapter, day, team: null },
  } as const;
  if (found.holds === null) {
    // Too long to be handed on, so the tester's own figures are taken: it is Civicsmith's, on Civicsmith's account.
    const { measure } = found;
    if (measure.version !== GATE_VERSION) return { because: "other_version" };
    return { result: { ...common, answeredAs: [], measure, ...usesOf(measure, null, null) }, set: null };
  }
  const read = scored(found.holds, namesOf({ model, answersAs: ai.answersAs }), today);
  if (!read.ok) return { because: read.code };
  const { answeredAs, measure, set } = read.scoring;
  // A test started before its adapter was kept is of the one its results name.
  const adapter = common.adapter === "" ? read.scoring.adapter : common.adapter;
  return { result: { ...common, adapter, answeredAs, measure, ...usesOf(measure, read.scoring, prices) }, set };
}

// canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
async function recorded(state: ScorerState, held: Held, found: TestFound): Promise<C.RunState> {
  const { parts, endedEarly, spent, disclosure } = found;
  const made = resultOf(held, found, state.today());
  const set = "set" in made ? made.set : null;
  const told: C.RunFound = { parts, day: found.day as Day, endedEarly, spent, disclosure, set };
  if ("because" in made) return { state: "unrecorded", found: told, because: made.because, service: null };
  const done = await state.given.list.recordResult(made.result);
  return done.ok
    ? { state: "recorded", found: told }
    : { state: "unrecorded", found: told, because: "not_taken", service: done.code };
}

/** Asks the tester how a test stands, and records what it found where that is still to do. */
async function follow(
  state: ScorerState,
  held: Held,
): Promise<{ readonly held: Held; readonly holds: TestResults | null }> {
  const said = await state.given.tester.read(held.run);
  const holds = said?.state === "found" ? said.found.holds : null;
  if (held.isOver || said?.state === "unreachable") return { held, holds };
  // One the tester has not yet said it has may still be on its way there.
  if (said === null && !held.isBegun && state.nowMs() - held.started < START_MS) return { held, holds };
  // What was found and never taken by the service stays told, though the tester has it no more.
  if (said === null && held.how.state === "unrecorded") return { held: setHow(state, held, held.how, true), holds };
  const next = async (): Promise<C.RunState> => {
    if (said === null) return { state: "lost" };
    if (said.state === "found") return recorded(state, held, said.found);
    return said;
  };
  return { held: setHow(state, held, await next()), holds };
}

const runOf = (state: ScorerState, run: string): Held | null => {
  const row = state.row(sql`SELECT * FROM ${RUN} WHERE run = ${run}`);
  return row === null ? null : heldOf(row);
};

/** Follows every test that is not over. */
export async function followAll(state: ScorerState): Promise<void> {
  for (const row of state.rows(sql`SELECT * FROM ${RUN} WHERE is_over = 0 ORDER BY started_ms`))
    await follow(state, heldOf(row));
}

export const runs = (state: ScorerState): readonly C.OwnTest[] =>
  state
    .rows(sql`SELECT * FROM ${RUN} ORDER BY started_ms DESC, run LIMIT ${TOLD_MOST}`)
    .map((row) => toldOf(heldOf(row)));

export async function readRun(
  state: ScorerState,
  { run }: { readonly run: string },
): Promise<Outcome<{ readonly test: C.OwnTest; readonly holds: TestResults | null }, C.RunUnknown>> {
  const held = runOf(state, run);
  if (held === null) return refuse("run_unknown");
  const now = await follow(state, held);
  return accept({ test: toldOf(now.held), holds: now.holds });
}

export async function stopRun(
  state: ScorerState,
  { run }: { readonly run: string },
): Promise<Outcome<C.OwnTest, C.RunUnknown | C.TesterUnreachable>> {
  const held = runOf(state, run);
  if (held === null) return refuse("run_unknown");
  if (held.isOver) return accept(toldOf(held));
  if (!(await state.given.tester.stop(run))) return refuse("tester_unreachable");
  return accept(toldOf((await follow(state, held)).held));
}
