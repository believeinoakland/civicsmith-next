// Turns askings into figures, joins the figures of several tests, and tells two measures apart.

import type {
  Ability,
  AiPart,
  AnswersOfAnotherSet,
  Figure,
  ItemSet,
  Measure,
  MeasuresDiffer,
  NothingToJoin,
  PartMeasure,
  Run,
  RunTwice,
  RunUnknown,
  SetAnswers,
  Span,
  VersionOther,
} from "../contract.ts";
import { AI_PARTS } from "./needs.ts";
import { scoreItem } from "./score.ts";
import { GATE_VERSION } from "./set.ts";
import { walk } from "./walk.ts";

/** The standard normal value that leaves 2.5% above it. */
const Z = 1.959963984540054;

/** Wilson's score interval, which stays within 0 and 1 and holds for few trials and for shares near either end. */
export function figure(met: number, of: number): Figure {
  if (of === 0) return { met, of, low: 0, high: 1 };
  const share = met / of;
  const square = (Z * Z) / of;
  const middle = share + square / 2;
  const half = Z * Math.sqrt((share * (1 - share)) / of + square / (4 * of));
  return {
    met,
    of,
    low: met === 0 ? 0 : (middle - half) / (1 + square),
    high: met === of ? 1 : (middle + half) / (1 + square),
  };
}

const widen = (span: Span | null, value: number): Span =>
  span === null ? { low: value, high: value } : { low: Math.min(span.low, value), high: Math.max(span.high, value) };

type Counts = Map<Ability, { met: number; of: number }>;
const figuresOf = (counts: Counts): PartMeasure["figures"] =>
  Object.fromEntries([...counts].map(([ability, { met, of }]) => [ability, figure(met, of)]));
const add = (counts: Counts, ability: Ability, met: number, of: number): void => {
  const sum = counts.get(ability) ?? { met: 0, of: 0 };
  counts.set(ability, { met: sum.met + met, of: sum.of + of });
};

/** The sum of what every reply stated, or `null` where one did not state it. */
const total = (values: readonly (number | null)[]): number | null =>
  values.some((value) => value === null) ? null : values.reduce<number>((sum, value) => sum + (value as number), 0);

export function measure(
  set: ItemSet,
  answers: SetAnswers | null,
  runs: readonly Run[],
  answersAs: readonly string[],
):
  | { readonly ok: true; readonly measure: Measure }
  | { readonly ok: false; readonly code: AnswersOfAnotherSet | RunUnknown | RunTwice | VersionOther } {
  if (set.version !== GATE_VERSION) return { ok: false, code: "version_other" };
  if (answers !== null && answers.name !== set.name) return { ok: false, code: "answers_of_another_set" };
  const items = new Map(set.items.map((item) => [item.id, item]));
  const asked = new Map<string, Run>();
  const tried = new Set<AiPart>();
  for (const run of runs) {
    const item = items.get(run.item);
    if (item === undefined || run.time >= item.times) return { ok: false, code: "run_unknown" };
    const key = `${run.item}\n${run.time}`;
    if (asked.has(key)) return { ok: false, code: "run_twice" };
    asked.set(key, run);
    tried.add(item.part);
  }
  const parts: { [P in AiPart]?: PartMeasure } = {};
  for (const part of AI_PARTS.filter((p) => tried.has(p))) {
    const counts: Counts = new Map();
    let made = 0;
    let unfinished = 0;
    let otherModel = 0;
    let handedBack = 0;
    let over = 0;
    let calls: Span | null = null;
    let tokens: Span | null = null;
    let ms: Span | null = null;
    for (const item of set.items.filter((i) => i.part === part)) {
      const own: Run[] = [];
      for (let time = 0; time < item.times; time++) {
        const run = asked.get(`${item.id}\n${time}`);
        const walked = run === undefined ? null : walk(item, run.replies);
        if (run !== undefined) made++;
        // An asking whose next turn was never sent did not run to its end, whatever its runner says.
        if (
          run === undefined ||
          walked === null ||
          run.cut === "unreached" ||
          (run.cut === null && walked.next !== null)
        ) {
          unfinished++;
          continue;
        }
        // canon:c14wnp — Each listed AI names an exact version, and Civicsmith watches for it changing or drifting
        if (answersAs.length > 0 && run.replies.some(({ model }) => model !== null && !answersAs.includes(model))) {
          otherModel++;
          continue;
        }
        own.push(run);
        if (walked.handedBack) handedBack++;
        if (run.replies.length === 0) continue;
        over++;
        calls = widen(calls, run.replies.length);
        const spent = total(run.replies.flatMap(({ input, output }) => [input, output]));
        if (spent !== null) tokens = widen(tokens, spent);
        const took = total(run.replies.map((reply) => reply.ms));
        if (took !== null) ms = widen(ms, took);
      }
      if (own.length < item.times) continue;
      for (const { ability, met, of } of scoreItem(item, answers?.expects[item.id] ?? null, own).shown)
        add(counts, ability, met, of);
    }
    parts[part] = {
      figures: figuresOf(counts),
      asked: made,
      unfinished,
      otherModel,
      handedBack,
      took: { over, calls, tokens, ms },
    };
  }
  return {
    ok: true,
    measure: {
      version: set.version,
      source: set.source,
      sets: [{ name: set.name, each: set.each }],
      partial: answers === null,
      parts,
    },
  };
}

const alike = (a: Measure, b: Measure): boolean =>
  a.version === b.version && a.source === b.source && a.partial === b.partial;

const spanOver = (spans: readonly (Span | null)[]): Span | null =>
  spans.reduce<Span | null>((all, span) => (span === null ? all : widen(widen(all, span.low), span.high)), null);

export function joinMeasures(
  measures: readonly Measure[],
):
  | { readonly ok: true; readonly measure: Measure }
  | { readonly ok: false; readonly code: NothingToJoin | MeasuresDiffer } {
  const [first] = measures;
  if (first === undefined) return { ok: false, code: "nothing_to_join" };
  if (!measures.every((m) => alike(first, m))) return { ok: false, code: "measures_differ" };
  const parts: { [P in AiPart]?: PartMeasure } = {};
  for (const part of AI_PARTS) {
    const own = measures.flatMap((m) => m.parts[part] ?? []);
    if (own.length === 0) continue;
    const counts: Counts = new Map();
    for (const { figures } of own)
      for (const [ability, { met, of }] of Object.entries(figures)) add(counts, ability as Ability, met, of);
    const sum = (of: (m: PartMeasure) => number): number => own.reduce((n, m) => n + of(m), 0);
    parts[part] = {
      figures: figuresOf(counts),
      asked: sum((m) => m.asked),
      unfinished: sum((m) => m.unfinished),
      otherModel: sum((m) => m.otherModel),
      handedBack: sum((m) => m.handedBack),
      took: {
        over: sum((m) => m.took.over),
        calls: spanOver(own.map((m) => m.took.calls)),
        tokens: spanOver(own.map((m) => m.took.tokens)),
        ms: spanOver(own.map((m) => m.took.ms)),
      },
    };
  }
  const sets = new Map(measures.flatMap((m) => m.sets).map((s) => [s.name, s]));
  return { ok: true, measure: { ...first, sets: [...sets.values()], parts } };
}

type Moved = { readonly part: AiPart; readonly ability: Ability; readonly way: "better" | "worse" };

export function movedApart(
  before: Measure,
  now: Measure,
): { readonly ok: true; readonly moved: readonly Moved[] } | { readonly ok: false; readonly code: MeasuresDiffer } {
  if (!alike(before, now)) return { ok: false, code: "measures_differ" };
  const moved = AI_PARTS.flatMap((part) =>
    Object.entries(now.parts[part]?.figures ?? {}).flatMap(([name, after]): Moved[] => {
      const ability = name as Ability;
      const was = before.parts[part]?.figures[ability];
      if (was === undefined) return [];
      if (after.high < was.low) return [{ part, ability, way: "worse" }];
      if (after.low > was.high) return [{ part, ability, way: "better" }];
      return [];
    }),
  );
  return { ok: true, moved };
}
