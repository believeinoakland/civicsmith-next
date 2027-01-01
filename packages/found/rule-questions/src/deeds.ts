// How a question reads that asks whether something was done, or carried by a vote: from the passages that show it, the
// silence of the record that would, and what its keeper wrote (rules: a thing done, or voted; silence).
import type { AnswerGiven, Day, NotReadCode, ReadBy, RuleQuestion, Shown, Takes } from "../contract.ts";
import { type Possible, possible } from "./days.ts";
import { ownOf } from "./known.ts";
import { deedWords, type Read } from "./passages.ts";
import { silenceOf } from "./silence.ts";
import { standsAs, type Tally, type World } from "./values.ts";

type Role = "yes" | "no" | "undone" | "maybe" | "maybe_undone";
type Part = {
  readonly read: Read;
  readonly role: Role;
  readonly ways: readonly Shown[];
  readonly why: NotReadCode | null;
};
type TakesDeed = Extract<Takes, { kind: "done" | "vote" }>;

const usesAct = (from: NonNullable<TakesDeed["test"]>["than"]): boolean =>
  from.the === "act" ||
  (from.the === "either" && from.of.some(usesAct)) ||
  (from.the === "deadline" && from.from.the === "act") ||
  (from.the === "before" && from.of.the === "act");
/** Why a day that something is held against isn't known, where it may be several. */
export const spread = (test: TakesDeed["test"], by: ReadBy): NotReadCode =>
  (test === null || usesAct(test.than)) && by.act && by.act.first !== by.act.last ? "act_undated" : "against_unknown";

/** What a passage that shows a thing done or undone is to the question. */
function roleOf(takes: TakesDeed, r: Read, than: Possible | null, by: ReadBy): Part {
  const deed = r.deed as NonNullable<Read["deed"]>;
  const part = (role: Role, against: readonly (Day | null)[], why: NotReadCode | null = null): Part => ({
    read: r,
    role,
    why,
    ways: against.map((day) => ({
      reads: role === "yes" ? "yes" : "no",
      value: deed.value,
      day: r.byThen ? null : deed.day,
      against: day ? { day } : null,
      by: { laid: [r.laid.laid] },
    })),
  });
  const maybe = (why: NotReadCode) => part(deed.did ? "maybe" : "maybe_undone", [], why);
  if (!deed.did && takes.once) return part("no", [null]);
  if (!takes.test) return part(deed.did ? "yes" : "undone", [null]);
  if (deed.day === null) return maybe("day_missing");
  if (!than?.ok) return maybe(than?.why ?? "against_unknown");
  const { stands } = takes.test;
  const each = than.days.map((x) => standsAs(deed.day as Day, stands, x, r.byThen));
  if (each.every((s) => s === true)) return part(deed.did ? "yes" : "undone", than.days);
  const untold = each.find((s) => typeof s === "string");
  if (typeof untold === "string") return maybe(untold);
  if (each.includes(true)) return maybe(spread(takes.test, by));
  return deed.did && takes.once ? part("no", than.days) : maybe("other_day");
}

/** What the program itself passes over: it tells of another day than the one asked for, or not of which. */
const passes = (p: Part) => p.why === "other_day" || p.why === "only_by_then";
const dayOf = (p: Part): Day | null => p.read.deed?.day ?? null;
const lastOf = (parts: readonly Part[]): Day | null =>
  parts
    .flatMap((p) => dayOf(p) ?? [])
    .sort()
    .at(-1) ?? null;

/** Which of the passages that stand as asked count: by `last`, those of the latest day. `since` is that day where all of
 *  them show the thing undone; and `untold`, that which is the last can't be told and it would matter. */
function counting(q: RuleQuestion, once: boolean, yes: readonly Part[], undone: readonly Part[]) {
  const all = [...yes, ...undone];
  if (q.several === "each" || once) return { yes, undone, passed: [], since: null, untold: false };
  const split = yes.length > 0 && undone.length > 0;
  if (all.some((p) => dayOf(p) === null || p.read.byThen))
    return { yes, undone, passed: [], since: null, untold: split };
  const last = lastOf(all);
  const at = (parts: readonly Part[]) => parts.filter((p) => dayOf(p) === last);
  return {
    yes: at(yes),
    undone: at(undone),
    passed: all.filter((p) => dayOf(p) !== last),
    since: at(yes).length === 0 ? last : null,
    untold: at(yes).length > 0 && at(undone).length > 0,
  };
}

const idOf = (s: Shown): string => ("looked" in s.by ? s.by.looked : "keeper" in s.by ? s.by.keeper : "");

/** Reads a question that asks whether something was done, or carried. */
// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
export function readDeed(q: RuleQuestion, given: AnswerGiven, reads: readonly Read[], w: World, t: Tally): void {
  const takes = q.takes as TakesDeed;
  const than = takes.test ? possible(takes.test.than, w.by, w.daysOf) : null;
  const parts = reads.filter((r) => r.deed).map((r) => roleOf(takes, r, than, w.by));
  for (const p of parts) if (p.why) t.gave.set(p.read.laid.laid, p.why);
  const stand = parts.filter((p) => !passes(p));
  const rank = stand.length > 0 ? Math.min(...stand.map((p) => p.read.rank)) : null;
  const of = (role: Role) => stand.filter((p) => p.read.rank === rank && p.role === role);
  const { yes, undone, passed, since, untold } = counting(q, takes.once, of("yes"), of("undone"));
  const no = of("no");

  // What the passages of the kind that governs leave open. One of which it isn't known whether it stands as asked
  // matters only where it could change the answer.
  const open = new Set<NotReadCode>(untold ? ["last_untold"] : []);
  if (yes.length === 0 || takes.once) for (const p of of("maybe")) open.add(p.why as NotReadCode);
  const last = lastOf(yes);
  if (yes.length > 0)
    for (const p of of("maybe_undone"))
      if (q.several === "each" || !last || (dayOf(p) ?? last) >= last) open.add(p.why as NotReadCode);

  const { absence } = takes;
  const silence = absence
    ? silenceOf({
        absence,
        own: ownOf(q),
        test: takes.test,
        words: deedWords(takes),
        lost: takes.kind === "vote",
        since,
        looks: given.looks,
        keeper: given.keeper,
        undid: reads.filter((r) => r.deed && !r.deed.did),
        by: w.by,
        reader: w.reader,
        daysOf: w.daysOf,
      })
    : null;
  // The place of the record in the question's order: that of what is held for each day.
  const record = absence
    ? Math.max(
        0,
        q.settledBy.findIndex((k) => k.document === absence.each.document),
      )
    : null;
  if (!silence)
    for (const id of [...given.looks.map((l) => l.looked), ...given.keeper.map((k) => k.laid)]) {
      t.gave.set(id, "not_that_document");
      t.why.add("not_that_document");
    }
  for (const g of silence?.gave ?? []) {
    t.gave.set(g.by, g.why);
    t.sentences.set(g.by, g.sentences);
    if (g.lacks !== undefined) t.lacks.set(g.by, g.lacks);
  }
  const quiet = [...(silence?.silent ?? []), ...(silence?.kept ?? [])];

  // Whether the passages count for more than the record's silence and its keeper, or for less.
  const tells = yes.length + no.length + of("maybe").length > 0;
  const passagesFirst = record === null || (rank !== null && rank < record && tells);
  const recordFirst = !passagesFirst && rank !== null && rank > (record as number) && quiet.length > 0;
  if (recordFirst) {
    t.ways.push(...quiet);
    for (const p of stand) if (!p.why) t.outranked.add(p.read.laid.laid);
  } else {
    for (const c of open) t.why.add(c);
    for (const p of passed) t.outranked.add(p.read.laid.laid);
    if (passagesFirst) for (const x of quiet) t.outranked.add(idOf(x));
    else t.ways.push(...(yes.length > 0 ? (silence?.kept ?? []) : quiet));
    t.ways.push(...[...yes, ...no].flatMap((p) => p.ways));
    if (t.ways.length > 0) t.ways.push(...undone.flatMap((p) => p.ways));
    else if (undone.length > 0) {
      t.why.add("other_day");
      for (const p of undone) t.gave.set(p.read.laid.laid, "other_day");
    }
    const byRecord = !passagesFirst && quiet.length > 0 && yes.length === 0;
    if (rank && !byRecord && !q.settledBy[rank]?.alone) t.why.add("better_wanted");
    for (const p of stand) if (p.read.rank !== rank) t.outranked.add(p.read.laid.laid);
  }
  if (silence && !passagesFirst) {
    const kept = new Set(given.keeper.map((k) => k.laid));
    for (const g of silence.gave) if (!g.aside && kept.has(g.by)) t.why.add(g.why);
    if (yes.length > 0 && !recordFirst) {
      // An item that says it was lost undoes a yes as a passage of it would: by `last`, one of an earlier day doesn't.
      const each = q.several === "each" || takes.once;
      const undoes = silence.lost.some(({ day, sure }) => (sure && each) || !last || !day || day >= last);
      if (silence.undone || undoes) t.why.add("named_unread");
      for (const c of silence.unread) t.why.add(c);
    } else if (t.ways.length > 0) {
      // Nor does a no by the keeper, or by a passage, pass over what a paper of the record may say otherwise.
      const own = new Set(no.map((p) => p.read.laid.of.document));
      if ([...silence.named].some((document) => !own.has(document))) t.why.add("named_unread");
      for (const c of silence.unread) t.why.add(c);
    }
    if (t.ways.length === 0) {
      for (const c of silence.why) t.why.add(c);
      t.missing = silence.missing;
    }
  }

  // What was laid and gives no reading, of a kind that counts no less than the one that governs.
  const governs = recordFirst ? record : (rank ?? record);
  const bound = t.ways.length === 0 ? Number.POSITIVE_INFINITY : (governs as number);
  for (const r of reads)
    if (!r.deed) {
      t.gave.set(r.laid.laid, r.why as NotReadCode);
      if (!r.aside && r.rank <= bound) t.why.add(r.why as NotReadCode);
    }
}
