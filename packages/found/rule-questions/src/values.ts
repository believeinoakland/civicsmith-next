// How a question that takes an amount, a day or a name reads, from the passages laid before it.
import { type Figure, relate } from "@civicsmith/found-calc";
import type { Day, DayTest, NotReadCode, QuestionRead, ReadBy, RuleQuestion, Shown, Takes } from "../contract.ts";
import { type Possible, possible, stands } from "./days.ts";
import type { Read } from "./passages.ts";
import type { Reader } from "./reader.ts";
import { inOrder } from "./told.ts";

/** What a question comes to while it is read. */
export type Tally = {
  readonly ways: Shown[];
  readonly why: Set<NotReadCode>;
  readonly gave: Map<string, NotReadCode>;
  /** The days at one end that a keeper's writing surely doesn't speak of, by its id. */
  readonly lacks: Map<string, NonNullable<QuestionRead["gave"][number]["lacks"]>>;
  /** The sentences that couldn't be read, by what was laid. */
  readonly sentences: Map<string, readonly string[]>;
  readonly outranked: Set<string>;
  missing: readonly Day[];
};
/** By what a question is read: the place and the act; the words' reader; and the days read for another question. */
export type World = {
  readonly by: ReadBy;
  readonly reader: Reader;
  readonly daysOf: (question: string) => readonly Day[] | null;
};

/** Which documents of one kind count, by `several`: those that do or may; those that a later one stands before; those
 *  dated after the act; and whether it isn't known that any of them counts. */
function ofKind(reads: readonly Read[], several: RuleQuestion["several"], by: ReadBy) {
  if (several === "each") return { counts: reads, passed: [], late: [], untold: false };
  const act = by.act;
  const late = reads.filter((r) => act && r.laid.of.dated && r.laid.of.dated > act.last);
  const rest = reads.filter((r) => !late.includes(r));
  const sure = rest.filter((r) => act && r.laid.of.dated && r.laid.of.dated <= act.first);
  const last = sure
    .map((r) => r.laid.of.dated as Day)
    .sort()
    .at(-1);
  const counts = rest.filter((r) => !sure.includes(r) || r.laid.of.dated === last);
  const passed = rest.filter((r) => !counts.includes(r));
  return { counts, passed, late, untold: rest.length > 0 && sure.length === 0 };
}

/** The limits that may hold on the act's day, or `null` where that can't be told. */
function limitsOf(takes: Extract<Takes, { kind: "figure" }>, by: ReadBy): readonly Figure[] | null {
  const { limits } = takes;
  if (limits.length === 1 && limits[0]?.from === null) return [limits[0].limit];
  if (!by.act) return null;
  const { first, last } = by.act;
  const rows = [
    limits.findLast((l) => l.from === null || l.from <= first),
    ...limits.filter((l) => l.from !== null && l.from > first && l.from <= last),
  ];
  return rows.every((r) => r !== undefined) ? rows.map((r) => r.limit) : null;
}

type Stand = Extract<Takes, { kind: "figure" }>["stands"];
function toLimit(figure: Figure, stand: Stand, limit: Figure): boolean | NotReadCode {
  const how = relate(figure, limit);
  if (typeof how !== "string") return "undetermined" in how ? "figure_unsettled" : "unit_differs";
  if (stand === "over") return how === "higher";
  if (stand === "under") return how === "lower";
  return how === "equal" || how === (stand === "at_least" ? "higher" : "lower");
}

/** Whether a day read stands as asked; or why it doesn't tell. Shown only by then, the true day is this one or an
 *  earlier one (rule: shown by then). */
export function standsAs(day: Day, how: DayTest["stands"], than: Day, byThen: boolean): boolean | NotReadCode {
  const so = stands(day, how, than);
  if (!byThen) return so ?? "same_day";
  const early = how === "before" || how === "on_or_before";
  if (early ? so === true : day < than) return early;
  return "only_by_then";
}

/** The ways in which one passage answers, and why what else stands there doesn't. */
function waysOf(takes: Takes, r: Read, w: World, than: Possible | null, limits: readonly Figure[] | null) {
  const ways: Shown[] = [];
  const why = new Set<NotReadCode>(r.why ? [r.why] : []);
  const by = { laid: [r.laid.laid] };
  if (takes.kind === "figure" && limits === null) why.add(w.by.act ? "against_unknown" : "act_undated");
  if (takes.kind === "figure")
    for (const figure of r.figures)
      for (const limit of limits ?? []) {
        const yes = toLimit(figure, takes.stands, limit);
        if (typeof yes === "string") why.add(yes);
        else ways.push({ reads: yes ? "yes" : "no", value: { figure }, day: null, against: { limit }, by });
      }
  if (takes.kind === "named")
    for (const n of r.names)
      ways.push({ reads: n.yes ? "yes" : "no", value: { words: n.words }, day: null, against: null, by });
  if (takes.kind === "day")
    for (const day of r.days) {
      if (takes.test === null) {
        if (r.byThen) why.add("only_by_then");
        else ways.push({ reads: "day_only", value: { day }, day, against: null, by });
      } else if (!than?.ok) why.add(than?.why ?? "against_unknown");
      else
        for (const x of than.days) {
          const yes = standsAs(day, takes.test.stands, x, r.byThen);
          if (typeof yes === "string") why.add(yes);
          else ways.push({ reads: yes ? "yes" : "no", value: { day }, day, against: { day: x }, by });
        }
    }
  return { ways, why };
}

/** Reads a question that takes an amount, a day or a name (rules: what was laid and gives no reading; several
 *  documents). */
// canon:1c4vfe — Where two documents disagree and neither ranks first, an outcome is stated only if both lead to it
export function readValue(q: RuleQuestion, reads: readonly Read[], w: World, t: Tally): void {
  const { takes } = q;
  const than = takes.kind === "day" && takes.test ? possible(takes.test.than, w.by, w.daysOf) : null;
  const limits = takes.kind === "figure" ? limitsOf(takes, w.by) : null;
  for (const r of reads)
    if (r.aside || r.rank < 0) {
      t.gave.set(r.laid.laid, r.why as NotReadCode);
      if (!r.aside) t.why.add(r.why as NotReadCode);
    }
  let governs = false;
  for (const [rank, kind] of q.settledBy.entries()) {
    const own = reads.filter((r) => r.rank === rank && !r.aside);
    const { counts, passed, late, untold } = ofKind(own, q.several, w.by);
    for (const r of late) t.gave.set(r.laid.laid, "other_day");
    for (const r of passed) {
      if (r.why) t.gave.set(r.laid.laid, r.why);
      else t.outranked.add(r.laid.laid);
    }
    const ways: Shown[] = [];
    for (const r of counts) {
      const one = waysOf(takes, r, w, than, limits);
      const why = inOrder(one.why);
      if (why[0]) t.gave.set(r.laid.laid, why[0]);
      if (governs) {
        if (!why[0]) t.outranked.add(r.laid.laid);
        continue;
      }
      ways.push(...one.ways);
      for (const c of why) if (c !== "only_by_then") t.why.add(c);
    }
    if (governs) continue;
    if (untold) t.why.add("last_untold");
    if (ways.length === 0) continue;
    governs = true;
    t.ways.push(...ways);
    if (rank > 0 && !kind.alone) t.why.add("better_wanted");
    const several = new Set(counts.map((r) => r.laid.of.document)).size > 1;
    if (q.several === "last" && several && new Set(ways.map((x) => x.reads)).size > 1) t.why.add("last_untold");
  }
}
