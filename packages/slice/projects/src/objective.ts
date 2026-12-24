// What a project sets out to establish, and what the record must hold for that to be decided; its history; and how far
// the record has come.
import { parseDecimal } from "@civicsmith/found-calc";
import { isCalendarDate } from "@civicsmith/found-civil-time";
import type { Id } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import { personsNamedIn } from "@civicsmith/slice-inquiry";
import type { EntityId } from "@civicsmith/substrate-entities";
import { readProgression } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { keepAct } from "./books.ts";
import { OBJECTIVE_MAX, TEXT_MAX } from "./limits.ts";
import { gapsIn, isFlow, measure, seesNeed } from "./measure.ts";
import { type Answer, accept, refuse } from "./outcome.ts";
import { asItems, pageOf } from "./positions.ts";
import type { RunOf } from "./runs.ts";
import { actsAs, type Reading, readAs, whoAndWhen } from "./sight.ts";
import { fitWatches, sourcesOf } from "./watches.ts";
import type { Said } from "./words.ts";
import type { ActOf, Work } from "./work.ts";
import { reasonOf, stirred, textOf, writing } from "./write.ts";

// ---- as they are shown ----

export const objectiveShown = (said: Said, act: ActOf<"objective">): C.Objective => ({
  statement: said.must(act, "text"),
  scope: { about: act.about, from: act.from, to: act.to },
  ...whoAndWhen(act),
  why: said.of(act, "why"),
});
// canon:s801ga — An ancestor a member may not see is stated only as an incompleteness
export function conditionShown(reading: Reading, said: Said, act: ActOf<"condition">): C.Condition {
  const needs = act.needs.filter((need) => seesNeed(reading, need));
  return {
    needs,
    withheld: needs.length < act.needs.length,
    ...whoAndWhen(act),
    why: said.must(act, "why"),
  };
}

/** The persons in no public role that a text or its subjects name and the member has not said they mean to. */
// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
export async function unmeant(
  { state, ctx }: { readonly state: Reading["state"]; readonly ctx: CallContext },
  text: string,
  about: readonly string[],
  acknowledged: readonly string[],
): Promise<readonly Id<string>[]> {
  const subjects = about.map((entity) => ({ entity }));
  const { persons } = await personsNamedIn(state.given.inquiries, ctx, text, subjects);
  return persons.map(({ person }) => person).filter((person) => !acknowledged.includes(person));
}

const isDay = (day: string | null): boolean => day === null || isCalendarDate(day);
const isSpan = (from: string | null, to: string | null): boolean =>
  isDay(from) && isDay(to) && (from === null || to === null || from <= to);
/** Whether an act the caller names is the last there was. */
// canon:343836 — A write over a stale base is never silently applied
export const isLast = (last: { readonly act: string } | null, was: string | null): boolean =>
  (last?.act ?? null) === was;

// ---- the objective ----

// canon:v93nft — Members write the objective and its condition, and may revise them with a reason
// canon:jdbv4c — Officials are investigated in their official acts, and an investigation may concern anyone whose acts bear on a public body's act
export const stateRun: RunOf<typeof C.stateObjective> = async (state, ctx, args) => {
  const first = actsAs(state, ctx, args.project);
  if (!first.ok) return first;
  const { eyes } = first.value;
  const { about, from, to } = args.scope;
  if (about.length > OBJECTIVE_MAX.about || new Set(about).size < about.length) return refuse("too_many");
  if (!isSpan(from, to)) return refuse("day_malformed");
  const unknown = about.filter((id) => eyes.entity(id) === null);
  if (unknown.length > 0) return refuse("entity_unknown", { items: asItems(unknown) });
  const text = textOf(args.statement, TEXT_MAX.objective);
  const why = args.reason === null ? null : reasonOf(args.reason, TEXT_MAX.reason);
  if (text === null || (args.reason !== null && why === null)) return refuse("text_malformed");
  const persons = await unmeant(first.value, text.words, about, args.acknowledged);
  if (persons.length > 0) return refuse("person_unacknowledged", { items: persons });
  const now = actsAs(state, ctx, args.project);
  if (!now.ok) return now;
  const reading = now.value;
  const { book, work } = reading.work();
  if (!isLast(work.objective, args.was)) return refuse("moved");
  if (work.objective !== null && why === null) return refuse("reason_missing");
  const written = writing(reading, (tx) =>
    accept(
      keepAct(
        reading.shelf,
        tx,
        ctx,
        book ?? { kind: "work" },
        { did: "objective", about: about as readonly EntityId[], from, to },
        { text, why },
        { did: "objective_stated" },
      ),
    ),
  );
  if (!written.ok) return written;
  const again = reading.again();
  const { objective } = again.work().work;
  const shown = objectiveShown(again.said(written.value.book.id), objective as ActOf<"objective">);
  return accept({ objective: await stirred(reading, shown) });
};

// ---- the condition ----

const LETTERS = ["A", "B", "C", "D"];
/** Whether a need is of its shape: what it names is judged apart. */
function isWhole(need: C.Need): boolean {
  if (need.needs === "evidence") {
    const { capture, connection } = need;
    const isLetter = (letter: string | null, among: readonly string[]): boolean =>
      letter === null || among.includes(letter);
    return (
      (capture !== null || connection !== null) && isLetter(capture, ["A", "B", "C"]) && isLetter(connection, LETTERS)
    );
  }
  const { amount, letter, share, stages } = need;
  const isShare = Number.isInteger(share) && share >= 1 && share <= 100;
  const isLetter = letter === null || LETTERS.includes(letter);
  return stages.length > 0 && new Set(stages).size === stages.length && isShare && isLetter && isAmount(amount);
}
function isAmount(amount: C.AmountWanted | null): boolean {
  if (amount === null) return true;
  const { min, max, currency, from, to } = amount;
  if (min === null && max === null) return false;
  const isDecimal = (text: string | null): boolean => text === null || parseDecimal(text) !== null;
  return isDecimal(min) && isDecimal(max) && /^[A-Z]{3}$/.test(currency) && isSpan(from, to);
}

type NeedCodes =
  C.NeedMalformed | C.TooMany | "progression_unknown" | "stage_unknown" | "entity_unknown" | "question_unknown";

/** Whether every need given is one the record can be read by; or which are not, by their places or what they name. */
// canon:gxsbf8 — An objective states what would satisfy it in the record's own vocabulary
async function judgeNeeds({ state, ctx, eyes }: Reading, needs: readonly C.Need[]): Answer<true, NeedCodes> {
  if (needs.length > OBJECTIVE_MAX.needs) return refuse("too_many");
  const wrong = needs.flatMap((need, at) => (isWhole(need) ? [] : [String(at)]));
  if (wrong.length > 0) return refuse("need_malformed", { items: asItems(wrong) });
  for (const need of needs) {
    if (need.needs === "evidence") {
      if (eyes.question(need.question) === null) return refuse("question_unknown", { items: [need.question] });
      continue;
    }
    if (eyes.entity(need.of) === null) return refuse("entity_unknown", { items: [need.of] });
    const read = await call(state.given.ops, ctx, readProgression, { key: need.progression, version: null });
    if (!read.ok) return refuse("progression_unknown", { items: asItems([need.progression]) });
    const known = read.value.stages.map(({ key }) => key);
    const absent = need.stages.filter((stage) => !known.includes(stage));
    if (absent.length > 0) return refuse("stage_unknown", { items: asItems(absent) });
  }
  return accept(true);
}

const bareNeed = (need: C.Need & { readonly key?: C.NeedKey }): string => {
  const { key: _key, ...bare } = need;
  return JSON.stringify(Object.entries(bare).sort());
};
/** The needs with their names: one that is as it was keeps its own. */
function keyed(state: Reading["state"], needs: readonly C.Need[], had: Work["condition"]) {
  const known = new Map((had?.needs ?? []).map((need) => [bareNeed(need), need.key]));
  return needs.map((need) => {
    const { key: _given, ...bare } = need as C.Need & { readonly key?: unknown };
    const key = known.get(bareNeed(need)) ?? (`need-${state.draw(8)}` as C.NeedKey);
    return { ...(bare as C.Need), key };
  });
}

// canon:v93nft — Members write the objective and its condition, and may revise them with a reason
// canon:9543p5 — Progress toward the condition is computed from the record, never reported by a member
export const conditionRun: RunOf<typeof C.setCondition> = async (state, ctx, args) => {
  const first = actsAs(state, ctx, args.project);
  if (!first.ok) return first;
  const why = reasonOf(args.reason, TEXT_MAX.reason);
  if (why === null) return refuse("text_malformed");
  if (first.value.work().work.objective === null) return refuse("objective_missing");
  const given = args.needs as readonly C.Need[];
  const judged = await judgeNeeds(first.value, given);
  if (!judged.ok) return judged;
  const about = given.flatMap((need) => (need.needs === "flow" ? [need.of] : []));
  const persons = about.length === 0 ? [] : await unmeant(first.value, "", about, args.acknowledged);
  if (persons.length > 0) return refuse("person_unacknowledged", { items: persons });

  /** The condition as it would stand: what is withheld from the member stays as it was. */
  const nextOf = (reading: Reading) => {
    const { condition } = reading.work().work;
    const kept = (condition?.needs ?? []).filter((need) => !seesNeed(reading, need));
    return [...keyed(state, given, condition), ...kept];
  };
  // The sources are read before the write, since the record is asked for them at length.
  const foreseen = nextOf(first.value);
  const { work } = first.value.work();
  const measured =
    work.watched === null || foreseen.length === 0
      ? null
      : await measure(first.value, {
          ...work,
          condition: { ...(work.condition as ActOf<"condition">), needs: foreseen },
        });

  const now = actsAs(state, ctx, args.project);
  if (!now.ok) return now;
  const reading = now.value;
  const { book, work: standing } = reading.work();
  if (standing.objective === null || book === null) return refuse("objective_missing");
  if (!isLast(standing.last.condition, args.was)) return refuse("moved");
  const isWatched = standing.watched !== null;
  const sources = isWatched ? fitWatches(reading, measured === null ? [] : sourcesOf(reading, measured)) : null;
  const written = writing(reading, (tx) => {
    const kept = keepAct(
      reading.shelf,
      tx,
      ctx,
      book,
      { did: "condition", needs: foreseen },
      { why },
      { did: "condition_set" },
    );
    if (sources !== null && foreseen.length > 0)
      keepAct(reading.shelf, tx, ctx, kept.book, { did: "watches_fitted", sources });
    return accept(kept.act);
  });
  if (!written.ok) return written;
  const again = reading.again();
  const { condition, watched } = again.work().work;
  return accept(
    await stirred(reading, {
      condition: condition === null ? null : conditionShown(again, again.said(book.id), condition),
      act: written.value,
      watched: watched === null ? null : sourcesShown(again, watched.sources),
    }),
  );
};

/** What became of each source, of those the call may see. */
export const sourcesShown = <S extends { readonly document: Id<string> }>(
  { eyes }: Reading,
  sources: readonly S[],
): readonly S[] => sources.filter(({ document }) => eyes.thing(document));

type HistoryItem =
  | { readonly was: "objective"; readonly objective: C.Objective }
  | { readonly was: "condition"; readonly condition: C.Condition }
  | ({ readonly was: "no_condition"; readonly why: C.Written } & Pick<C.Objective, "by" | "at">);

export const historyRun: RunOf<typeof C.objectiveHistory> = async (state, ctx, args) => {
  const read = readAs(state, ctx, args.project);
  if (!read.ok) return read;
  const reading = read.value;
  const { book } = reading.work();
  const said = reading.said(book?.id ?? "");
  const all: { readonly act: string; readonly item: HistoryItem }[] = [];
  for (const act of book?.acts ?? []) {
    if (act.did === "objective")
      all.push({ act: act.act, item: { was: "objective", objective: objectiveShown(said, act) } });
    if (act.did === "condition") {
      const condition = conditionShown(reading, said, act);
      all.push({
        act: act.act,
        item:
          act.needs.length === 0
            ? { was: "no_condition", ...whoAndWhen(act), why: condition.why }
            : { was: "condition", condition },
      });
    }
  }
  all.reverse();
  const page = pageOf(["objectives", args.project], all, ({ act }) => act, args.after, args.limit);
  if (!page.ok) return page;
  const items = page.value.items.map(({ item }) => item);
  const withheld = all.some(({ item }) => item.was === "condition" && item.condition.withheld);
  return accept({ items, next: page.value.next, withheld, sourceWithheld: false });
};

// ---- progress and the gaps ----

export const progressRun: RunOf<typeof C.progressOf> = async (state, ctx, args) => {
  const read = readAs(state, ctx, args.project);
  if (!read.ok) return read;
  return accept((await measure(read.value, read.value.work().work)).progress);
};

const FIRST: readonly C.InstanceRead["state"][] = ["short", "undetermined", "meets"];
export const instancesRun: RunOf<typeof C.instancesOf> = async (state, ctx, args) => {
  const read = readAs(state, ctx, args.project);
  if (!read.ok) return read;
  const reading = read.value;
  const { work } = reading.work();
  const one = work.condition?.needs.find(({ key }) => key === args.need);
  if (one === undefined || one.needs !== "flow" || !seesNeed(reading, one)) return refuse("need_unknown");
  const { needs } = await measure(reading, {
    ...work,
    condition: { ...(work.condition as ActOf<"condition">), needs: [one] },
  });
  const [measured] = needs;
  const instances = measured !== undefined && isFlow(measured) ? measured.instances : [];
  const asked = instances
    .filter((instance) => args.state === null || instance.state === args.state)
    .sort((a, b) => FIRST.indexOf(a.state) - FIRST.indexOf(b.state) || (a.of < b.of ? -1 : 1));
  const page = pageOf(
    ["instances", args.project, args.need, args.state ?? ""],
    asked,
    ({ of }) => of,
    args.after,
    args.limit,
  );
  if (!page.ok) return page;
  const items = page.value.items.map(({ placed: _placed, ...instance }) => instance);
  return accept({ items, next: page.value.next, withheld: false, sourceWithheld: false });
};

// canon:erj0js — Gap
export const gapsRun: RunOf<typeof C.gapsOf> = async (state, ctx, args) => {
  const read = readAs(state, ctx, args.project);
  if (!read.ok) return read;
  const measured = await measure(read.value, read.value.work().work);
  const page = pageOf(["gaps", args.project], gapsIn(measured), ({ gap }) => gap, args.after, args.limit);
  if (!page.ok) return page;
  const withheld = isNeedWithheld(read.value);
  return accept({
    progress: measured.progress.state,
    gaps: { ...page.value, withheld, sourceWithheld: false },
  });
};
/** Whether the condition has a need that is withheld from the call. */
export const isNeedWithheld = (reading: Reading): boolean =>
  (reading.work().work.condition?.needs ?? []).some((need) => !seesNeed(reading, need));
