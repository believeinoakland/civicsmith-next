// Whether the norm or the order that an obligation rests on has ended, and the last day it was in force. One that was
// amended, renumbered, recodified, renewed or superseded has not ended. Practice, a dependency and a recommendation hold no
// end; and a contract's period, past its end, takes nothing back either: what a clause asks may be due after the term, and a
// renewal or a termination is an event that the period is read beside. It stands in the derivation.
import { portionRelation } from "@civicsmith/found-passages";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  inForce,
  type Norm,
  type NormId,
  normOf,
  normsOfKinds,
  type Relation,
  relationsAt,
  roleKinds,
} from "@civicsmith/substrate-norms";
import { eventOf } from "@civicsmith/substrate-time";
import type { InForceRead, ObligationFields, SourceEnded } from "../contract.ts";
import { turnsOf } from "./held.ts";
import { addDays, canonical, dayBand, LIST_MAX } from "./shapes.ts";
import type { ObligationsState } from "./state.ts";

type NormSource = Extract<ObligationFields["source"], { readonly kind: "norm" | "court" }>;
type Answer = Extract<InForceRead, { readonly source: "norm" | "court" }>["answer"];

const FIRST_DAY = "0001-01-01";

/** The norms that say whether a source has ended, as the call sees them: itself, the versions of its instrument, and those
 *  that supersede any of these. `listed` keeps the norms of a kind as the call sees them, for one who asks of many. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function endingNorms(
  state: ObligationsState,
  ctx: CallContext,
  source: NormId,
  listed = new Map<string, readonly Norm[]>(),
): ReadonlyMap<NormId, Norm> {
  const found = new Map<NormId, Norm>();
  const take = (id: NormId | null): void => {
    const norm = id === null || found.has(id) ? null : normOf(state.norms, ctx, id);
    if (norm === null || !norm.ok) return;
    found.set(norm.value.id, norm.value);
    take(norm.value.supersededBy);
  };
  take(source);
  const own = found.get(source);
  if (own === undefined || !("key" in own.instrument)) return found;
  const key = canonical(own.instrument.key);
  const all = listed.get(own.kind) ?? normsOfKind(state, ctx, own.kind);
  listed.set(own.kind, all);
  for (const { id, instrument } of all) if ("key" in instrument && canonical(instrument.key) === key) take(id);
  return found;
}

/** The same, and beside each of another instrument the versions of that, by which it is told whether it had ended. */
export function endedBy(
  state: ObligationsState,
  ctx: CallContext,
  source: NormId,
  listed: Map<string, readonly Norm[]>,
): readonly NormId[] {
  const keyOf = ({ instrument }: Norm): string | null => ("key" in instrument ? canonical(instrument.key) : null);
  const found = endingNorms(state, ctx, source, listed);
  const own = found.get(source);
  const others = [...found.values()].filter((one) => keyOf(one) !== null && (!own || keyOf(one) !== keyOf(own)));
  const versions = others.flatMap((one) =>
    [...endingNorms(state, ctx, one.id, listed).values()].filter((other) => keyOf(other) === keyOf(one)),
  );
  return [...new Set([...found.keys(), ...versions.map(({ id }) => id)])];
}

function normsOfKind(state: ObligationsState, ctx: CallContext, kind: Norm["kind"]): readonly Norm[] {
  const all: Norm[] = [];
  for (let after: NormId | null = null; ; ) {
    const page = normsOfKinds(state.norms, ctx, { kinds: [kind], after, limit: LIST_MAX });
    if (!page.ok) return all;
    all.push(...page.value.items);
    if (page.value.next === null) return all;
    after = page.value.next as NormId;
  }
}

/** The kinds of norm whose sections are numbered apart, so that "5.1" isn't in "5". */
const LAWS: readonly Norm["kind"][] = ["statute", "regulation", "ordinance"];

/** Whether a relation ends or changes the norm, or a portion of it that has a part in what is named, or may (`null` for the
 *  whole). */
export const actsOn = ({ to }: Relation, { id, kind }: Norm, path: NormSource["path"]): boolean =>
  to.norm === id &&
  (to.path === null || path === null || portionRelation(to.path, path, LAWS.includes(kind)) !== "apart");

/** Whether the answer is that the end came before the day. An override by another norm is no end. */
const isPast = ({ answer, reason }: Answer): boolean =>
  answer === "not_in_force" && "excludedBy" in reason && reason.excludedBy === "end";

/** What answers, for one source and one call, whether it had ended before a due date's earliest day as of a day, and its
 *  last day; `null` where it had not, or that can't be told, so that a doubt takes no duty away. `on` is what it reads on a
 *  day. */
// canon:xpbt1b — What would fall due after its source ended is no longer owed
// canon:8ghvb1 — Undetermined is a first-class answer
export function endReader(
  state: ObligationsState,
  ctx: CallContext,
  source: ObligationFields["source"],
  on: (day: string) => InForceRead,
): (due: string, today: string) => SourceEnded | null {
  if (source.kind !== "norm" && source.kind !== "court") return () => null;
  const { norm, path } = source;
  let beside: ReadonlyMap<NormId, Norm> | null = null;
  const all = () => (beside ??= endingNorms(state, ctx, norm));
  /** The norms outside its instrument that superseded it. */
  const others = () =>
    [...all().values()].filter((one) => one.id !== norm && !("key" in one.instrument && isSame(one)));
  /** The source's answer on the day, and that of each of those. */
  const answersOn = (day: string): readonly Answer[] => {
    const own = on(day);
    if (!("answer" in own)) return [];
    if (!isPast(own.answer)) return [own.answer];
    return [own.answer, ...others().map((one) => answerOf(one.id, day))];
  };
  const isSame = (one: Norm): boolean => canonical(one.instrument) === canonical(all().get(norm)?.instrument);
  const answerOf = (id: NormId, date: string): Answer => {
    const part = inForce(state.norms, ctx, { norm: id, path, date, asRule: true });
    const read = part.ok ? part : inForce(state.norms, ctx, { norm: id, path: null, date, asRule: true });
    return read.ok ? read.value : { answer: "undetermined", reason: { noVersionDecides: [id] }, version: null };
  };
  const isOver = (day: string): boolean => {
    const answers = answersOn(day);
    return answers.length > 0 && answers.every(isPast);
  };
  /** The last day before the one given, on which it is over, that it wasn't: the eve of the latest day on which what one
   *  of these answers may have turned so. What is recorded in another order than it was in force may be over for a while,
   *  stand again and be over again, so no day is passed over. */
  const lastBefore = (day: string): string | null => {
    // Another that holds no such portion is asked of the whole (`answerOf`), so of each the days of both.
    const beside = others().flatMap(({ id }) => [path, null].map((part) => ({ norm: id, path: part })));
    const turns = new Set([source, ...beside].flatMap((one) => turnsOf(state, ctx, one)));
    for (const turn of [...turns]
      .filter((one) => one > FIRST_DAY && one <= day)
      .toSorted()
      .reverse()) {
      const eve = addDays(turn, -1);
      if (!isOver(eve)) return eve;
    }
    return null;
  };
  const latestOf = (at: { readonly event: string } | { readonly date: Parameters<typeof dayBand>[0] }) => {
    if ("date" in at) return dayBand(at.date).latest;
    const event = eventOf(state.time, ctx, at.event);
    return event.ok && event.value.when !== null ? dayBand(event.value.when).latest : null;
  };
  /** Whether it went on after the last day, otherwise or later: by a version that starts after it, or by an amendment, a
   *  renumbering or a recodification that takes effect after it, or on no day known. */
  const wentOn = (last: string): boolean => {
    const { repeals } = roleKinds(state.norms);
    const isAfter = (day: string | null): boolean => day === null || day > last;
    return [...all().values()].some((norm) => {
      const { id, period } = norm;
      const { start } = period;
      if (start.stated && isAfter(latestOf(start))) return true;
      const relations = relationsAt(state.norms, ctx, id, "temporal");
      return (relations.ok ? relations.value : []).some((one) => {
        if (one.kind === repeals || !actsOn(one, norm, path)) return false;
        const { effective } = one;
        if (effective === null) return true;
        return isAfter("date" in effective ? effective.date : latestOf(effective));
      });
    });
  };
  const known = new Map<string, SourceEnded | null>();
  return (due, today) => {
    if (!isOver(today) || !isOver(due)) return null;
    const from = due < today ? due : today;
    const before = known.get(from);
    if (before !== undefined) return before;
    const lastDay = lastBefore(from);
    const ended =
      lastDay === null || wentOn(lastDay)
        ? null
        : { lastDay, exact: answersOn(lastDay).every(({ answer }) => answer !== "undetermined") };
    known.set(from, ended);
    return ended;
  };
}
