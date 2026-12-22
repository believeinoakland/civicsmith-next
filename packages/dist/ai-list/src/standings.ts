// What is stated of each AI and plan, and where each stands: Bob's decisions, the keeper's marks, and the standing rule
// applied to what the service holds.
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import {
  type AiId,
  type AiPlanId,
  type AiProviderId,
  type ListedAi,
  type ListedPlan,
  type ListedStanding,
  readAiList,
} from "@civicsmith/slice-ai-accounts";
import type * as C from "../contract.ts";
import { areApart, isPass } from "./figures.ts";
import { accept, refuse } from "./outcome.ts";
import { ownTests, teamsFigures } from "./results.ts";
import { byPart, isObject, misshapen, oneOf, PARTS, type Reader, record, said } from "./shapes.ts";
import { json, type Maker, type Put, type ServiceState } from "./state.ts";
import { FACT, MOVE, UNTOLD } from "./tables.ts";

type Standing = ListedStanding["standing"];
type Of = C.Entry["of"];
const ORDER: readonly Standing[] = ["listed", "watch", "lapsed", "retired"];
const isNarrower = (next: Standing, held: Standing): boolean => ORDER.indexOf(next) > ORDER.indexOf(held);

// ---- the facts ----

const LISTED: ListedStanding = { standing: "listed", from: "2026-01-01T00:00:00Z" as Instant, because: null };
/** What the service adds to an entry's facts, so that a whole entry can be read by the list's one reader. */
const UNTESTED = {
  standing: LISTED,
  parts: byPart(() => ({ verdict: "not_tested", limits: [], tested: null })),
  typical: byPart(() => null),
} as const;
const ADDED = { plans: ["standing"], ais: Object.keys(UNTESTED) } as const;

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
      return { ...entry, ...(of === "plans" ? { standing: LISTED } : UNTESTED) };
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
    ais: read.value.ais.map(({ standing: _, parts: __, typical: ___, ...ai }) => ai),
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

/** An AI is the same one while its provider, its host and its exact version are. */
// canon:c14wnp — Each listed AI names an exact version, and Civicsmith watches for it changing or drifting
const isSame = (one: C.AiFacts, other: C.AiFacts | undefined): boolean =>
  other !== undefined && one.provider === other.provider && one.host === other.host && one.model === other.model;

export function setFacts(
  state: ServiceState,
  maker: Maker,
  facts: C.ListFacts,
): Outcome<null, C.AdmittedAiChanged | C.ListTooLong, { readonly at?: string }> {
  if (JSON.stringify(facts).length > FACTS_MAX) return refuse("list_too_long");
  const held = heldFacts(state);
  const changed = held.ais.find(
    (ai) =>
      standingOf(state, "ai", ai.ai) !== null &&
      !isSame(
        ai,
        facts.ais.find((next) => next.ai === ai.ai),
      ),
  );
  if (changed !== undefined) return refuse("admitted_ai_changed", { at: changed.ai });
  const entries = [
    ...facts.providers.map((fact) => ["provider", fact.provider as AiProviderId, fact] as const),
    ...facts.plans.map((fact) => ["plan", fact.plan, fact] as const),
    ...facts.ais.map((fact) => ["ai", fact.ai, fact] as const),
  ];
  const plans = facts.plans.filter(({ plan }) => standingOf(state, "plan", plan) === null);
  const listed = plans.map(({ plan }) => listing({ of: "plan", id: plan }));
  const first = nextMove(state);
  state.write(maker, (put) => {
    put(sql`DELETE FROM ${FACT}`);
    entries.forEach(([of, id, fact], place) => {
      put(sql`INSERT INTO ${FACT} (of, id, place, fact) VALUES (${of}, ${id}, ${place}, ${JSON.stringify(fact)})`);
    });
    listed.forEach((moved, index) => {
      putMove(state, put, maker, first + index, moved);
    });
  });
  return accept(null);
}
/** The longest facts, in characters: what is left of the longest list a copy takes once every AI's own results and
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

function move(state: ServiceState, maker: Maker, moved: Move): void {
  const next = nextMove(state);
  state.write(maker, (put) => {
    putMove(state, put, maker, next, moved);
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
  if (standingOf(state, "ai", ai)?.standing !== "listed") move(state, maker, listing({ of: "ai", id: ai }));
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
  const tests = ownTests(state, ai.ai);
  const [newest] = tests;
  if (newest === undefined) return found;
  const names = [ai.model, ...ai.answersAs];
  if (newest.answeredAs.some((name) => !names.includes(name)))
    found.push({ standing: "watch", because: "another_model_answered", evidence: `answered:${newest.source}` });

  const { judge } = state.given;
  const passes = PARTS.map((part) => {
    const [now, before] = tests.flatMap((test) => (test.parts[part] === null ? [] : [test.parts[part]]));
    const passed = (figures: C.PartFigures | undefined) => figures !== undefined && isPass(judge(part, figures));
    return { isPassed: passed(now), failsAnew: newest.parts[part] !== null && !passed(now) && passed(before) };
  });
  if (passes.some((part) => part.failsAnew))
    found.push({
      standing: passes.some((part) => part.isPassed) ? "watch" : "lapsed",
      because: "failed_retest",
      evidence: `retest:${newest.source}`,
    });

  const teams = teamsFigures(state, ai.ai);
  for (const part of PARTS) {
    const own = tests.find((test) => test.parts[part] !== null);
    if (own === undefined) continue;
    const [mine, theirs] = [own.parts[part], teams(part, own.version)];
    if (mine !== null && theirs !== null && areApart(mine, theirs))
      found.push({ standing: "watch", because: "team_results_differ", evidence: `differ:${own.source}:${part}` });
  }
  return found;
}

/** Marks every AI that what the service holds calls to be marked, by evidence not acted on before. */
// canon:8m2wfk — A listed AI is marked watch, lapsed or retired when a stated trigger fires
export function applyRule(state: ServiceState): void {
  for (const fact of heldFacts(state).ais) {
    const entry: C.Entry = { of: "ai", id: fact.ai };
    for (const { standing, because, evidence } of findingsOn(state, fact)) {
      const held = standingOf(state, "ai", fact.ai);
      if (held === null || !isNarrower(standing, held.standing)) continue;
      const acted = sql`SELECT 1 FROM ${MOVE} WHERE of = ${"ai"} AND id = ${fact.ai} AND evidence = ${evidence}`;
      if (state.row(acted) === null) move(state, "rule", { entry, standing, because, evidence });
    }
  }
}

/** Tells Bob of every mark he did not make and was not told of, the oldest first, until one cannot be told. */
// canon:8m2wfk — A listed AI is marked watch, lapsed or retired when a stated trigger fires
export async function tellBob(state: ServiceState): Promise<void> {
  const rows = state.rows(
    sql`SELECT m.move, m.of, m.id, m.standing, m.because, m.at FROM ${UNTOLD} u JOIN ${MOVE} m ON m.move = u.move ORDER BY m.move`,
  );
  for (const { move: told, of, id, standing, because, at } of rows) {
    const isTold = await state.given
      .tellBob({
        of: of as Of,
        id: String(id),
        standing: String(standing),
        because: String(because),
        at: at as Instant,
      })
      .catch(() => false);
    if (!isTold) return;
    state.write("rule", (put) => put(sql`DELETE FROM ${UNTOLD} WHERE move = ${told ?? null}`));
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
