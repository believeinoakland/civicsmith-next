// Turns askings into figures, joins the figures of several tests, and tells two measures apart.

import type {
  Ability,
  AiPart,
  AnswersOfAnotherSet,
  Expect,
  Figure,
  Item,
  ItemSet,
  Measure,
  MeasuresDiffer,
  NothingToJoin,
  PartMeasure,
  Reply,
  Run,
  RunTwice,
  RunUnknown,
  SetAnswers,
  SetTwice,
  Span,
  VersionOther,
} from "../contract.ts";
import { FORMS } from "./forms.ts";
import { AI_PARTS } from "./needs.ts";
import { scoreItem } from "./score.ts";
import { GATE_VERSION, SETS_SCORED } from "./set.ts";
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

/** How many items of every form of a part a set really holds, never more than it says. */
function eachHeld(set: ItemSet, part: AiPart, items: readonly Item[]): number {
  const count = new Map<string, number>();
  if (set.source === "invented")
    for (const { name, part: of, job } of FORMS)
      if (of === part && (job === undefined || set.through?.includes(job) === true)) count.set(name, 0);
  for (const { form } of items) count.set(form, (count.get(form) ?? 0) + 1);
  return Math.min(set.each, ...count.values());
}

/** What is expected of an item, or `null` where it is not held. */
function expectsOf(answers: SetAnswers | null, item: Item): readonly Expect[] | null {
  const held = answers !== null && Object.hasOwn(answers.expects, item.id) ? answers.expects[item.id] : undefined;
  return held === undefined || held.length === 0 ? null : held;
}

/** Whether a reply is a provider's word in an answer's place, which says nothing of who answered: its own filter's, or
 *  that the AI's answer was cut before it said a word, or that a call the AI wrote could not be taken. */
const isProviders = ({ stopped, text, calls, model, input, output }: Reply): boolean =>
  text === "" &&
  model === null &&
  input === null &&
  output === null &&
  (calls.length === 0
    ? stopped === "refused" || stopped === "length"
    : calls.every(({ tool, takes }) => tool === "" && takes === null));

/** Whether an asking was answered by one of the models named: no reply names another, and at least one names it. One
 *  of the provider's words alone is no other model's, and counts as the refusal, the cut or the slip it is. */
// canon:c14wnp — Each listed AI names an exact version, and Civicsmith watches for it changing or drifting
const answeredAs = ({ replies }: Run, names: readonly string[]): boolean => {
  const answered = replies.filter((reply) => !isProviders(reply));
  const stated = answered.flatMap(({ model }) => model ?? []);
  return names.length === 0 || answered.length === 0 || (stated.length > 0 && stated.every((m) => names.includes(m)));
};

/** `sets` stands in for the versions scored, as in `redrawSet`. */
export function measure(
  set: ItemSet,
  answers: SetAnswers | null,
  runs: readonly Run[],
  answersAs: readonly string[],
  sets: readonly string[] = SETS_SCORED,
):
  | { readonly ok: true; readonly measure: Measure }
  | { readonly ok: false; readonly code: AnswersOfAnotherSet | RunUnknown | RunTwice | VersionOther } {
  if (!sets.includes(set.version)) return { ok: false, code: "version_other" };
  if (answers !== null && answers.name !== set.name) return { ok: false, code: "answers_of_another_set" };
  const items = new Map(set.items.map((item) => [item.id, item]));
  const asked = new Map<string, Run>();
  const tried = new Set<AiPart>();
  for (const run of runs) {
    const item = items.get(run.item);
    if (item === undefined || !Number.isSafeInteger(run.time) || run.time < 0 || run.time >= item.times)
      return { ok: false, code: "run_unknown" };
    const key = `${run.item}\n${run.time}`;
    if (asked.has(key)) return { ok: false, code: "run_twice" };
    asked.set(key, run);
    tried.add(item.part);
  }
  const parts: { [P in AiPart]?: PartMeasure } = {};
  let partial = answers === null;
  for (const part of AI_PARTS.filter((p) => tried.has(p))) {
    const own = [...items.values()].filter((item) => item.part === part);
    const counts: Counts = new Map();
    let made = 0;
    let unfinished = 0;
    let otherModel = 0;
    let handedBack = 0;
    let over = 0;
    let calls: Span | null = null;
    let tokens: Span | null = null;
    let ms: Span | null = null;
    const through = { of: 0, form: 0, source: 0 };
    for (const item of own) {
      const expects = expectsOf(answers, item);
      if (expects === null) partial = true;
      const ran: Run[] = [];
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
        if (!answeredAs(run, answersAs)) {
          otherModel++;
          continue;
        }
        ran.push(run);
        if (walked.handedBack.length > 0) handedBack++;
        if (run.replies.length === 0) continue;
        over++;
        calls = widen(calls, run.replies.length);
        const spent = total(run.replies.flatMap(({ input, output }) => [input, output]));
        if (spent !== null) tokens = widen(tokens, spent);
        const took = total(run.replies.map((reply) => reply.ms));
        if (took !== null) ms = widen(ms, took);
      }
      if (ran.length < item.times) continue;
      for (const { replies } of item.through === undefined ? [] : ran) {
        const { putRight } = walk(item, replies);
        if (putRight === null) continue;
        through.of++;
        if (putRight.form) through.form++;
        if (putRight.source) through.source++;
      }
      for (const { ability, met, of } of scoreItem(item, expects, ran).shown) add(counts, ability, met, of);
    }
    parts[part] = {
      sets: [{ name: set.name, each: eachHeld(set, part, own) }],
      figures: figuresOf(counts),
      asked: made,
      unfinished,
      otherModel,
      handedBack,
      took: { over, calls, tokens, ms },
      ...(own.some((item) => item.through !== undefined) ? { throughExchange: through } : {}),
    };
  }
  return {
    ok: true,
    measure: {
      version: GATE_VERSION,
      source: set.source,
      partial,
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
  | { readonly ok: false; readonly code: NothingToJoin | MeasuresDiffer | SetTwice } {
  const [first] = measures;
  if (first === undefined) return { ok: false, code: "nothing_to_join" };
  if (!measures.every((m) => alike(first, m))) return { ok: false, code: "measures_differ" };
  const parts: { [P in AiPart]?: PartMeasure } = {};
  for (const part of AI_PARTS) {
    const own = measures.flatMap((m) => m.parts[part] ?? []);
    if (own.length === 0) continue;
    const sets = own.flatMap((m) => m.sets);
    if (new Set(sets.map(({ name }) => name)).size < sets.length) return { ok: false, code: "set_twice" };
    const through = own.flatMap(({ throughExchange }) => throughExchange ?? []);
    if (through.length > 0 && through.length < own.length) return { ok: false, code: "measures_differ" };
    const counts: Counts = new Map();
    for (const { figures } of own)
      for (const [ability, { met, of }] of Object.entries(figures)) add(counts, ability as Ability, met, of);
    const sum = (of: (m: PartMeasure) => number): number => own.reduce((n, m) => n + of(m), 0);
    parts[part] = {
      sets,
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
      ...(through.length === 0
        ? {}
        : {
            throughExchange: {
              of: through.reduce((n, one) => n + one.of, 0),
              form: through.reduce((n, one) => n + one.form, 0),
              source: through.reduce((n, one) => n + one.source, 0),
            },
          }),
    };
  }
  return { ok: true, measure: { ...first, parts } };
}

type Moved = { readonly part: AiPart; readonly ability: Ability; readonly way: "better" | "worse" };

export function movedApart(
  before: Measure,
  now: Measure,
): { readonly ok: true; readonly moved: readonly Moved[] } | { readonly ok: false; readonly code: MeasuresDiffer } {
  const isApart = AI_PARTS.some((part) => {
    const [was, is] = [before.parts[part], now.parts[part]];
    return (
      was !== undefined &&
      is !== undefined &&
      (was.throughExchange === undefined) !== (is.throughExchange === undefined)
    );
  });
  if (!alike(before, now) || isApart) return { ok: false, code: "measures_differ" };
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
