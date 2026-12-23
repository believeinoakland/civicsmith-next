// What is stated of each AI and plan, and where each stands: Bob's decisions, the keeper's marks, and the standing rule
// applied to what the service holds.
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import {
  type AiId,
  type AiPlanId,
  type AiProviderId,
  type ListedAi,
  type ListedForm,
  type ListedPlan,
  type ListedStanding,
  readAiList,
} from "@civicsmith/slice-ai-accounts";
import type * as C from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { formsOf, inForm, isSame, ownTests, teamsTests } from "./results.ts";
import { byPart, bytesOf, isObject, misshapen, oneOf, type Reader, record, said } from "./shapes.ts";
import { HOUR_MS, json, type Maker, type Put, type ServiceState, type Told } from "./state.ts";
import { FACT, ISSUE, MOVE, SETTLED, UNTOLD } from "./tables.ts";
import { apartFromTeams, failedParts, isPass, NOT_TESTED, ownVerdicts } from "./verdicts.ts";

type Standing = ListedStanding["standing"];
type Of = C.Entry["of"];
const ORDER: readonly Standing[] = ["listed", "watch", "lapsed", "retired"];
const isNarrower = (next: Standing, held: Standing): boolean => ORDER.indexOf(next) > ORDER.indexOf(held);

// ---- the facts ----

const LISTED: ListedStanding = { standing: "listed", from: "2026-01-01T00:00:00Z" as Instant, because: null };
/** What the service adds to an entry's facts, so that a whole entry can be read by the list's one reader. */
const ADDED = { plans: ["standing"], ais: ["standing", "forms"] } as const;

/** What is found of an AI in each form its facts name, before any test; none where they don't read, which the reader
 *  tells of. */
function untested({ plans }: { readonly [name: string]: unknown }): readonly ListedForm[] {
  const names = itemsIn(plans)
    .flatMap((plan) => itemsIn(isObject(plan) ? plan.asked : null))
    .flatMap((asked) => (isObject(asked) && isObject(asked.adapter) ? [asked.adapter.name] : []))
    .filter((name) => typeof name === "string");
  return [...new Set(names)].map((adapter) => ({ adapter, parts: NOT_TESTED, typical: byPart(() => null) }));
}
const itemsIn = (value: unknown): readonly unknown[] => (Array.isArray(value) ? value : []);

/** Reads facts by filling in what the service adds and reading the whole as a list, so that facts are held to exactly
 *  what a list is. */
export const listFacts: Reader<C.ListFacts> = (value) => {
  const { providers, plans, ais } = record<{ providers: unknown; plans: unknown; ais: unknown }>({
    providers: (held) => held,
    plans: (held) => held,
    ais: (held) => held,
  })(value, "");
  const filled = (of: "plans" | "ais", entries: unknown) => {
    if (!Array.isArray(entries)) return misshapen(of);
    return entries.map((entry: unknown, index) => {
      if (!isObject(entry)) return misshapen(`${of}[${index}]`);
      const added = ADDED[of].find((name) => Object.hasOwn(entry, name));
      if (added !== undefined) return misshapen(`${of}[${index}].${added}`);
      return { ...entry, standing: LISTED, ...(of === "ais" && { forms: untested(entry) }) };
    });
  };
  const text = JSON.stringify({
    format: "civicsmith-ai-list/1",
    number: 1,
    issued: LISTED.from,
    providers,
    plans: filled("plans", plans),
    ais: filled("ais", ais),
    results: [],
  });
  const read = readAiList(text);
  if (!read.ok) return misshapen(read.at ?? "");
  const [unread] = read.value.unread;
  if (unread !== undefined) return misshapen(unread.at);
  return {
    providers: read.value.providers,
    plans: read.value.plans.map(({ standing: _, ...plan }) => plan),
    ais: read.value.ais.map(({ standing: _, forms: __, ...ai }) => ai),
  };
};

export function heldFacts(state: ServiceState): C.ListFacts {
  const rows = state.rows(sql`SELECT of, fact FROM ${FACT} ORDER BY place`);
  const of = <T>(kind: string): readonly T[] => rows.filter((row) => row.of === kind).map((row) => json<T>(row.fact));
  return { providers: of("provider"), plans: of("plan"), ais: of("ai") };
}
const factOf = <T>(state: ServiceState, of: Of, id: string): T | null => {
  const row = state.row(sql`SELECT fact FROM ${FACT} WHERE of = ${of} AND id = ${id}`);
  return row === null ? null : json<T>(row.fact);
};

/** Replaces the facts, unless `fits` says that what is then held makes no list a copy takes. */
export function setFacts(
  state: ServiceState,
  maker: Maker,
  facts: C.ListFacts,
  fits: () => boolean,
): Outcome<null, C.AdmittedAiChanged | C.PublishedPlanLeftOut | C.ListTooLong, { readonly at?: string }> {
  if (bytesOf(JSON.stringify(facts)) > FACTS_MAX) return refuse("list_too_long");
  const held = heldFacts(state);
  const changed = held.ais.find((ai) => {
    const next = facts.ais.find((one) => one.ai === ai.ai);
    return standingOf(state, "ai", ai.ai) !== null && (next === undefined || !isSame(ai, next));
  });
  if (changed !== undefined) return refuse("admitted_ai_changed", { at: changed.ai });
  // canon:qwxs1r — The latest catalog is reachable at all times, whatever the software release schedule
  const isAnyMade = state.row(sql`SELECT 1 FROM ${ISSUE} LIMIT 1`) !== null;
  const leftOut = held.plans.find(({ plan }) => !facts.plans.some((next) => next.plan === plan));
  if (isAnyMade && leftOut !== undefined) return refuse("published_plan_left_out", { at: leftOut.plan });
  const entries = [
    ...facts.providers.map((fact) => ["provider", fact.provider as AiProviderId, fact] as const),
    ...facts.plans.map((fact) => ["plan", fact.plan, fact] as const),
    ...facts.ais.map((fact) => ["ai", fact.ai, fact] as const),
  ];
  const plans = facts.plans.filter(({ plan }) => standingOf(state, "plan", plan) === null);
  const listed = plans.map(({ plan }) => listing({ of: "plan", id: plan }));
  const first = nextMove(state);
  const replace = (put: Put) => {
    put(sql`DELETE FROM ${FACT}`);
    entries.forEach(([of, id, fact], place) => {
      put(sql`INSERT INTO ${FACT} (of, id, place, fact) VALUES (${of}, ${id}, ${place}, ${JSON.stringify(fact)})`);
    });
    listed.forEach((moved, index) => {
      putMove(state, put, maker, first + index, moved);
    });
  };
  return state.writeIf(maker, replace, fits) ? accept(null) : refuse("list_too_long");
}
/** The longest facts, in bytes: what is left of the longest list a copy takes once every AI's own results and
 *  standing are added is for what teams found. */
const FACTS_MAX = 800_000;

// ---- standings ----

export function standingOf(state: ServiceState, of: Of, id: string): ListedStanding | null {
  const row = state.row(
    sql`SELECT standing, because, at FROM ${MOVE} WHERE of = ${of} AND id = ${id} ORDER BY move DESC LIMIT 1`,
  );
  if (row === null) return null;
  return { standing: row.standing, from: row.at, because: row.because } as ListedStanding;
}

type Move = {
  readonly entry: C.Entry;
  readonly standing: Standing;
  readonly because: C.Trigger | null;
  readonly evidence: string | null;
};
const listing = (entry: C.Entry): Move => ({ entry, standing: "listed", because: null, evidence: null });

const nextMove = (state: ServiceState): number =>
  Number(state.row(sql`SELECT MAX(move) AS move FROM ${MOVE}`)?.move ?? 0) + 1;

function putMove(state: ServiceState, put: Put, maker: Maker, move: number, moved: Move): void {
  const { entry, standing, because, evidence } = moved;
  put.add(MOVE, { move, of: entry.of, id: entry.id, standing, because, evidence, made_by: maker, at: state.now() });
  // canon:8m2wfk — A listed AI is marked watch, lapsed or retired when a stated trigger fires
  if (standing !== "listed" && maker !== "bob") put(sql`INSERT INTO ${UNTOLD} (move) VALUES (${move})`);
}

/** Moves an entry, and settles the evidence that marks an AI no more. */
function move(state: ServiceState, maker: Maker, moved: Move, settled: readonly Finding[] = []): void {
  const next = nextMove(state);
  state.write(maker, (put) => {
    putMove(state, put, maker, next, moved);
    for (const { evidence } of settled)
      put(sql`INSERT OR IGNORE INTO ${SETTLED} (ai, evidence) VALUES (${moved.entry.id}, ${evidence})`);
  });
}

// canon:89h4n5 — Civicsmith keeps the list of AIs, and adding an AI to it or bringing one back is Bob's decision
export function admitAi(
  state: ServiceState,
  maker: Maker,
  { ai, model }: { readonly ai: AiId; readonly model: string },
): Outcome<null, C.EntryUnknown | C.VersionDiffers> {
  const fact = factOf<C.AiFacts>(state, "ai", ai);
  if (fact === null) return refuse("entry_unknown");
  if (fact.model !== model) return refuse("version_differs");
  const held = standingOf(state, "ai", ai);
  if (held?.standing === "listed") return accept(null);
  // Bringing an AI back is decided over all that stands against it then.
  move(state, maker, listing({ of: "ai", id: ai }), held === null ? [] : findingsOn(state, fact));
  return accept(null);
}

export function restorePlan(
  state: ServiceState,
  maker: Maker,
  { plan }: { readonly plan: AiPlanId },
): Outcome<null, C.EntryUnknown> {
  if (factOf(state, "plan", plan) === null) return refuse("entry_unknown");
  if (standingOf(state, "plan", plan)?.standing !== "listed") move(state, maker, listing({ of: "plan", id: plan }));
  return accept(null);
}

type Marked = Parameters<C.ListActs["mark"]>[0];
export const marked: Reader<Marked> = record<Marked>({
  entry: (value, at) => record<{ of: Of; id: string }>({ of: oneOf("ai", "plan"), id: said })(value, at) as C.Entry,
  standing: oneOf("watch", "lapsed", "retired"),
  because: oneOf<C.Trigger>(
    "provider_retires_it",
    "answers_changed",
    "another_model_answered",
    "team_results_differ",
    "errors_reported",
    "failed_retest",
  ),
});

export function mark(
  state: ServiceState,
  maker: Maker,
  { entry, standing, because }: Marked,
): Outcome<null, C.EntryUnknown | C.NotNarrower> {
  const held = factOf(state, entry.of, entry.id) === null ? null : standingOf(state, entry.of, entry.id);
  if (held === null) return refuse("entry_unknown");
  if (!isNarrower(standing, held.standing)) return refuse("not_narrower");
  move(state, maker, { entry, standing, because, evidence: null });
  return accept(null);
}

// ---- the standing rule ----

type Finding = { readonly standing: Standing; readonly because: C.Trigger; readonly evidence: string };

/** What the service holds that marks an AI: each finding with the evidence it rests on. */
// canon:c14wnp — Each listed AI names an exact version, and Civicsmith watches for it changing or drifting
function findingsOn(state: ServiceState, ai: C.AiFacts): readonly Finding[] {
  const found: Finding[] = [];
  if (ai.endsOn.known) {
    const isOver = state.today() >= ai.endsOn.value;
    found.push({
      standing: isOver ? "retired" : "watch",
      because: "provider_retires_it",
      evidence: `${isOver ? "ended" : "ends"}:${ai.endsOn.value}`,
    });
  }
  const asked = formsOf(ai);
  // One made through an adapter none of its plans uses says nothing of the AI as it is asked.
  const tests = ownTests(state, ai).filter(({ adapter }) => asked.includes(adapter));
  const names = [ai.model, ...ai.answersAs];
  for (const { answeredAs, source } of tests)
    if (answeredAs.some((name) => !names.includes(name)))
      found.push({ standing: "watch", because: "another_model_answered", evidence: `answered:${source}` });

  const { marks } = state.given;
  const teams = teamsTests(state, ai);
  const forms = asked.map((adapter) => ({ own: inForm(tests, adapter), teams: inForm(teams, adapter) }));
  const isAnyPassed = forms.some(({ own }) => Object.values(ownVerdicts(own, marks)).some(isPass));
  for (const form of forms) {
    for (const { part, by } of failedParts(form.own, marks))
      found.push({
        standing: isAnyPassed ? "watch" : "lapsed",
        because: "failed_retest",
        evidence: `retest:${by.source}:${part}`,
      });
    for (const { part, by } of apartFromTeams(form.own, form.teams, marks))
      found.push({ standing: "watch", because: "team_results_differ", evidence: `differ:${by.source}:${part}` });
  }
  return found;
}

/** Marks every AI that what the service holds calls to be marked, by evidence not settled before. */
// canon:8m2wfk — A listed AI is marked watch, lapsed or retired when a stated trigger fires
export function applyRule(state: ServiceState): void {
  for (const fact of heldFacts(state).ais) {
    const entry: C.Entry = { of: "ai", id: fact.ai };
    for (const finding of findingsOn(state, fact)) {
      const { standing, because, evidence } = finding;
      const held = standingOf(state, "ai", fact.ai);
      if (held === null || !isNarrower(standing, held.standing)) continue;
      const settled = sql`SELECT 1 FROM ${SETTLED} WHERE ai = ${fact.ai} AND evidence = ${evidence}`;
      if (state.row(settled) === null) move(state, "rule", { entry, standing, because, evidence }, [finding]);
    }
  }
}

/** How long a message may be on its way before it is taken as cut short and sent again. */
const SENDING_MS = HOUR_MS;

/** Tells Bob of every mark he did not make and was not told of, the oldest first. Each is taken before it is sent, so
 *  that of two runs at once only one sends it; one that cannot be sent is left for the next run and holds up no other. */
// canon:8m2wfk — A listed AI is marked watch, lapsed or retired when a stated trigger fires
export async function tellBob(state: ServiceState): Promise<void> {
  for (let last = 0; ; ) {
    const row = state.row(
      sql`SELECT m.move, m.of, m.id, m.standing, m.because, m.at FROM ${UNTOLD} u JOIN ${MOVE} m ON m.move = u.move
        WHERE u.move > ${last} AND (u.sending_ms IS NULL OR u.sending_ms <= ${state.nowMs() - SENDING_MS}) ORDER BY u.move LIMIT 1`,
    );
    if (row === null) return;
    const { move: next, ...told } = row;
    last = Number(next);
    const isSending = (since: number | null): void =>
      state.write("rule", (put) => put(sql`UPDATE ${UNTOLD} SET sending_ms = ${since} WHERE move = ${last}`));
    isSending(state.nowMs());
    if (await state.given.tellBob(told as Told).catch(() => false))
      state.write("rule", (put) => put(sql`DELETE FROM ${UNTOLD} WHERE move = ${last}`));
    else isSending(null);
  }
}

/** Every entry the facts hold with its standing; an AI not admitted has none. */
export function entries(state: ServiceState): {
  readonly plans: readonly ListedPlan[];
  readonly ais: readonly (C.AiFacts & Pick<ListedAi, "standing">)[];
  readonly candidates: readonly C.AiFacts[];
} {
  const { plans, ais } = heldFacts(state);
  const stands = <T>(of: Of, id: string, fact: T): readonly (T & { readonly standing: ListedStanding })[] => {
    const standing = standingOf(state, of, id);
    return standing === null ? [] : [{ ...fact, standing }];
  };
  return {
    plans: plans.flatMap((fact) => stands("plan", fact.plan, fact)),
    ais: ais.flatMap((fact) => stands("ai", fact.ai, fact)),
    candidates: ais.filter((fact) => standingOf(state, "ai", fact.ai) === null),
  };
}
