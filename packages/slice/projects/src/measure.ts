// How far the record has come toward a condition, and what is missing, worked out from the record at each asking under
// the sight of the call that asks. No member's word, no conclusion and no count of work enters it.
import { add, compareDecimals, decimalText, type Figure, figureReading, parseDecimal } from "@civicsmith/found-calc";
import { bounds, type DateTime } from "@civicsmith/found-civil-time";
import type { GradeLetter, Id } from "@civicsmith/kernel-grammar";
import { call } from "@civicsmith/kernel-ops";
import type { FrozenStrength } from "@civicsmith/slice-basis";
import { type EntityId, relationsOf } from "@civicsmith/substrate-entities";
import { type MoneyFact, moneyOf, summable } from "@civicsmith/substrate-money";
import { type Instance, instancesFor, type StageReading } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { edgesOf as edgesOfDay } from "./days.ts";
import { FACTS_MAX, GAPS_KEPT, INSTANCES_MAX } from "./limits.ts";
import { readingOf } from "./reading.ts";
import type { ReadOf } from "./runs.ts";
import type { Reading } from "./sight.ts";
import { nameOf } from "./values.ts";
import type { Work } from "./work.ts";

type NeedHeld = NonNullable<Work["condition"]>["needs"][number];
type Flow = Extract<NeedHeld, { readonly needs: "flow" }>;
type Evidence = Extract<NeedHeld, { readonly needs: "evidence" }>;

/** An instance as a need reads it, with the documents and events placed in it. */
export type Measured = C.InstanceRead & { readonly placed: readonly Id<string>[] };
export type FlowMeasured = {
  readonly need: Flow;
  readonly progress: Extract<C.NeedProgress, { readonly needs: "flow" }>;
  readonly instances: readonly Measured[];
};
export type EvidenceMeasured = {
  readonly need: Evidence;
  readonly progress: Extract<C.NeedProgress, { readonly needs: "evidence" }>;
  /** The documents its evidence rests on, of those the call may see. */
  readonly documents: readonly Id<string>[];
};
export type Measure = {
  readonly progress: C.Progress;
  readonly needs: readonly (FlowMeasured | EvidenceMeasured)[];
};
export const isFlow = (one: FlowMeasured | EvidenceMeasured): one is FlowMeasured => one.need.needs === "flow";

const LETTERS = "ABCD";
const isWeaker = (letter: GradeLetter, than: GradeLetter): boolean => LETTERS.indexOf(letter) > LETTERS.indexOf(than);

/** Works out a condition, or why it can't be. */
// canon:9543p5 — Progress toward the condition is computed from the record, never reported by a member
// canon:07h1b2 — The objective is the measure throughout, and the evidence decides it
// canon:f4mp44 — An objective with no condition shows that its progress cannot be computed, never that it is met
// canon:sjvtj7 — Showing that a rule was followed meets the objective as fully as showing it was broken
export async function measure(reading: Reading, work: Work): Promise<Measure> {
  const at = reading.state.instant();
  const { condition } = work;
  if (work.objective === null || condition === null) {
    const why = work.objective === null ? "no_objective" : "no_condition";
    return { progress: { state: "cannot_be_computed", why, needs: [], at }, needs: [] };
  }
  const seen = condition.needs.filter((need) => seesNeed(reading, need));
  const needs: (FlowMeasured | EvidenceMeasured)[] = [];
  for (const need of seen)
    needs.push(need.needs === "flow" ? await flowOf(reading, need) : await evidenceOf(reading, need));
  const parts = needs.map(({ progress }) => progress);
  return { progress: { ...stateOf(parts, seen.length < condition.needs.length), needs: parts, at }, needs };
}
/** Whether the call may see what a need names. */
export const seesNeed = ({ eyes }: Reading, need: C.Need): boolean =>
  need.needs === "flow" ? eyes.entity(need.of) !== null : eyes.question(need.question) !== null;

/** All the needs together: one that falls short settles it, and one that is withheld leaves it untold. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function stateOf(needs: readonly C.NeedProgress[], isWithheld: boolean): Pick<C.Progress, "state" | "why"> {
  const whyOf = (one: C.NeedProgress | undefined): C.ProgressWhy | null => (one?.needs === "flow" ? one.why : null);
  const short = needs.filter(({ state }) => state === "not_met");
  if (short.length > 0) return { state: "not_met", why: short.map(whyOf).find((why) => why !== null) ?? null };
  if (isWithheld) return { state: "undetermined", why: "withheld" };
  const open = needs.find(({ state }) => state === "undetermined");
  return open === undefined
    ? { state: "met", why: null }
    : { state: "undetermined", why: whyOf(open) ?? "some_undetermined" };
}

// ---- a flow ----

async function flowOf(reading: Reading, need: Flow): Promise<FlowMeasured> {
  const { matched, isCut } = await instancesOf(reading, need);
  const instances: Measured[] = [];
  for (const one of matched) {
    const read = await instanceOf(reading, need, one);
    if (read !== null) instances.push(read);
  }
  const count = (state: C.InstanceRead["state"]): number => instances.filter((one) => one.state === state).length;
  const counts = { matched: instances.length, meeting: count("meets"), short: count("short") };
  const undetermined = count("undetermined");
  const enough = (some: number): boolean => some * 100 >= need.share * counts.matched;
  const [state, why] = isCut
    ? (["undetermined", "cut_short"] as const)
    : counts.matched === 0
      ? (["not_met", "nothing_matched"] as const)
      : enough(counts.meeting)
        ? (["met", null] as const)
        : enough(counts.meeting + undetermined)
          ? (["undetermined", "some_undetermined"] as const)
          : (["not_met", null] as const);
  return {
    need,
    instances,
    progress: { key: need.key, needs: "flow", state, why, ...counts, undetermined, share: need.share },
  };
}

/** The instances of the flow held, of the entity itself or of those that stand in the relation to it. */
async function instancesOf(
  { state, ctx }: Reading,
  need: Flow,
): Promise<{ readonly matched: readonly Instance[]; readonly isCut: boolean }> {
  const { ops } = state.given;
  let over: readonly EntityId[] = [need.of];
  if (need.through !== null) {
    const read = await call(ops, ctx, relationsOf, { entity: need.of });
    const ends = (read.ok ? read.value : [])
      .filter(({ kind }) => kind === need.through)
      .flatMap(({ kind, from, to }) => (to === need.of ? [from] : kind === "overlaps" ? [to] : []));
    over = [...new Set(ends)].sort();
  }
  const matched: Instance[] = [];
  for (let at = 0; at < over.length; at += 500) {
    let after: string | null = null;
    do {
      const page: ReadOf<typeof instancesFor> = await call(ops, ctx, instancesFor, {
        over: over.slice(at, at + 500),
        after,
        limit: 500,
      });
      if (!page.ok) return { matched, isCut: true };
      matched.push(...page.value.items.filter(({ progression }) => progression === need.progression));
      if (matched.length > INSTANCES_MAX) return { matched: matched.slice(0, INSTANCES_MAX), isCut: true };
      after = page.value.next;
    } while (after !== null);
  }
  return { matched, isCut: false };
}

/** One instance as the need reads it, or `null` for one the need does not count. */
async function instanceOf(reading: Reading, need: Flow, instance: Instance): Promise<Measured | null> {
  const { state, ctx, eyes } = reading;
  const of = instance.entity;
  if (need.ofKind !== null && eyes.entity(of)?.kind !== need.ofKind) return null;
  const amount = need.amount === null ? null : await amountOf(reading, of, need.amount);
  if (amount?.within === false) return null;
  const noneExists: C.InstanceRead["noneExists"][number][] = [];
  const lacks: StageReading[] = [];
  for (const stage of need.stages) {
    const read = instance.stages.find((one) => one.stage === stage);
    if (read === undefined || read.state === "present") continue;
    // canon:jh2h1e — A gap closes when a records request for it was answered that no such record exists, and progress says so
    const [answered] = state.noneExists?.(ctx, { progression: need.progression, of, stage }) ?? [];
    if (answered === undefined) lacks.push(read);
    else noneExists.push({ stage, ...answered });
  }
  const letter = instance.grade?.letter ?? null;
  const isShort = lacks.length > 0 || (need.letter !== null && letter !== null && isWeaker(letter, need.letter));
  const isTold = amount?.within !== null && (need.letter === null || letter !== null);
  return {
    of,
    // What cannot be added up cannot be told to count at all, whatever stages it has.
    state: amount?.within === null ? "undetermined" : isShort ? "short" : isTold ? "meets" : "undetermined",
    lacks,
    noneExists,
    letter,
    weakest: null,
    amount: amount?.read ?? null,
    placed: instance.stages.flatMap(({ placed }) => placed),
  };
}

type Amount = {
  readonly read: NonNullable<C.InstanceRead["amount"]>;
  /** Whether it lies within the bounds; `null` where that cannot be told. */
  readonly within: boolean | null;
};

/** What the facts of an entity come to, added up exactly. None held is never read as nothing. */
// canon:hjgryg — A total is given only within one kind, phase or stage, basis, currency and period
// canon:hbn2e5 — A total across axes is refused, and the refusal names the axis
// canon:8ghvb1 — Undetermined is a first-class answer
async function amountOf(reading: Reading, entity: EntityId, wanted: C.AmountWanted): Promise<Amount> {
  const { state, ctx } = reading;
  const { ops } = state.given;
  type Why = Extract<Amount["read"], { readonly total: null }>["why"];
  const untold = (why: Why): Amount => ({ read: { total: null, why }, within: null });
  const page = await call(ops, ctx, moneyOf, {
    entity,
    period: null,
    kinds: wanted.kind === null ? null : [wanted.kind],
    phases: wanted.phase === null ? null : [wanted.phase],
    withdrawn: false,
    after: null,
    limit: FACTS_MAX,
  });
  if (!page.ok) return untold("not_addable");
  if (page.value.next !== null) return untold("too_many");
  const facts: MoneyFact[] = [];
  for (const fact of page.value.items) {
    const lies = liesWithin(reading, fact, wanted);
    if (lies === null) return untold("period_undetermined");
    if (lies) facts.push(fact);
  }
  if (facts.length === 0) return untold("not_addable");
  const may = await call(ops, ctx, summable, { facts: facts.map(({ id }) => id) });
  if (!may.ok || may.value.summable !== true)
    return untold(may.ok && may.value.summable === "undetermined" ? "period_undetermined" : "not_addable");
  let total = facts[0]?.figure as unknown as Figure;
  for (const { figure } of facts.slice(1)) {
    const sum = add(total, figure as unknown as Figure);
    if ("ok" in sum) return untold("not_addable");
    total = sum;
  }
  const read = figureReading(total);
  if (!read.ok || read.approximate || read.currency !== wanted.currency) return untold("not_addable");
  const { lo, hi } = read;
  const from = wanted.min === null ? null : parseDecimal(wanted.min);
  const to = wanted.max === null ? null : parseDecimal(wanted.max);
  const isOut = (from !== null && compareDecimals(hi, from) < 0) || (to !== null && compareDecimals(lo, to) > 0);
  const isIn = (from === null || compareDecimals(lo, from) >= 0) && (to === null || compareDecimals(hi, to) <= 0);
  if ((!isOut && !isIn) || "low" in total) return untold("not_addable");
  const value = parseDecimal(`${total.sign === "-" ? "-" : ""}${total.value}`);
  if (value === null) return untold("not_addable");
  return { read: { total: decimalText(value), from: facts.map(({ id }) => id) }, within: isIn };
}

/** Whether a fact's period lies in the days wanted; `null` where part of it does, or where it is not known. */
function liesWithin({ state }: Reading, { period }: MoneyFact, { from, to }: C.AmountWanted): boolean | null {
  if (from === null && to === null) return true;
  if ("undetermined" in period || period.period === null) return null;
  const span = bounds(period.period as unknown as DateTime);
  if (!("earliest" in span) || span.earliest === null || span.latest === null) return null;
  const [first, last] = [Date.parse(span.earliest), Date.parse(span.latest)];
  const start = from === null ? Number.NEGATIVE_INFINITY : Date.parse(edgesOfDay(state, from).from);
  const end = to === null ? Number.POSITIVE_INFINITY : Date.parse(edgesOfDay(state, to).to);
  if (last <= start || first >= end) return false;
  return first >= start && last <= end ? true : null;
}

// ---- evidence on a question ----

async function evidenceOf(reading: Reading, need: Evidence): Promise<EvidenceMeasured> {
  const read = await readingOf(reading, need.question);
  const strength: FrozenStrength = read?.reading.strength ?? UNREAD;
  const shortOn: ("capture" | "connection")[] = [];
  let isTold = true;
  for (const axis of ["capture", "connection"] as const) {
    const wanted = need[axis];
    if (wanted === null) continue;
    const { state, letter } = strength[axis];
    if (state === "undetermined") isTold = false;
    else if (letter === null || isWeaker(letter, wanted)) shortOn.push(axis);
  }
  const state = shortOn.length > 0 ? "not_met" : isTold ? "met" : "undetermined";
  const withheld = read?.reading.withheld ?? false;
  return {
    need,
    documents: read?.documents ?? [],
    progress: { key: need.key, needs: "evidence", state, question: need.question, strength, shortOn, withheld },
  };
}
const unread = { state: "undetermined", letter: null } as const;
const UNREAD: FrozenStrength = { capture: unread, connection: unread, testimony: unread };

// ---- the gaps ----

const named = (gap: Record<string, unknown>): C.GapKey => `gap-${nameOf(gap)}` as C.GapKey;

/** What is missing, in the order of the needs. What cannot be told is no gap. */
// canon:erj0js — Gap
export function gapsIn({ needs }: Measure): readonly C.Gap[] {
  return needs.flatMap((one): readonly C.Gap[] => {
    const { key } = one.need;
    if (!isFlow(one)) {
      const { question, shortOn } = one.progress;
      const gap = named({ need: key, lacks: "evidence", question });
      return shortOn.length === 0 ? [] : [{ gap, need: key, lacks: "evidence", question, on: shortOn }];
    }
    const { progression, of: whose, letter: wanted } = one.need;
    if (one.progress.why === "nothing_matched")
      return [{ gap: named({ need: key, lacks: "any" }), need: key, lacks: "any_instance", progression, of: whose }];
    // Where the share asked for is reached, an instance that falls short is needed no more.
    if (one.progress.state === "met") return [];
    return one.instances
      .filter(({ state }) => state === "short")
      .flatMap(({ of, lacks, letter, weakest }): readonly C.Gap[] => {
        const stages = lacks.map(
          (stage): C.Gap => ({
            gap: named({ need: key, lacks: "stage", of, stage: stage.stage }),
            need: key,
            lacks: "stage",
            progression,
            of,
            stage,
          }),
        );
        const isWeak = wanted !== null && letter !== null && isWeaker(letter, wanted);
        if (!isWeak) return stages;
        const gap = named({ need: key, lacks: "connection", of });
        return [...stages, { gap, need: key, lacks: "connection", progression, of, has: letter, wanted, weakest }];
      });
  });
}

/** What a gap names, of which a reader is told it only where they may see it all. */
export const seesGap = ({ eyes }: Reading, gap: C.Gap): boolean =>
  gap.lacks === "evidence" ? eyes.question(gap.question) !== null : eyes.entity(gap.of) !== null;

/** What was left unknown, as it is kept when a project is closed. */
// canon:wqpag1 — With the condition unmet and nothing left to try, the members choose to watch, close or revise
export function leftIn(measured: Measure, isWithheld: boolean): C.LeftUnknown {
  const gaps = gapsIn(measured);
  return {
    state: measured.progress.state,
    gaps: gaps.slice(0, GAPS_KEPT),
    more: gaps.length > GAPS_KEPT,
    withheld: isWithheld,
  };
}
