// Whether a record is silent on the act (rule: silence), and what its keeper wrote.
import type { AbsenceFrom, Day, DayTest, Laid, NotReadCode, ReadBy, RecordLooked, Shown } from "../contract.ts";
import { nextDay, possible } from "./days.ts";
import { saidHits, saysOf } from "./doubts.ts";
import { documentCode, type Read } from "./passages.ts";
import { folded, type Hit, hits, othersAlike, termStands } from "./phrases.ts";
import type { Reader } from "./reader.ts";

/** What the looks and the keeper's writings come to: the ways they show a no; why each other gives none; and `undone`,
 *  that an item found, not accounted for, says that the thing was undone or lost. */
export type Silence = {
  readonly silent: readonly Shown[];
  readonly kept: readonly Shown[];
  readonly gave: readonly { readonly by: string; readonly why: NotReadCode; readonly aside: boolean }[];
  readonly why: ReadonlySet<NotReadCode>;
  readonly missing: readonly Day[];
  readonly undone: boolean;
};

type Asked = {
  readonly absence: AbsenceFrom;
  readonly test: DayTest | null;
  readonly words: { readonly did: readonly string[]; readonly undid: readonly string[] };
  /** Whether a word of losing by itself accounts for an item: of a vote alone. */
  readonly lost: boolean;
  /** The first day looked at, where it is a later one than the list's own: the day it was undone. */
  readonly since: Day | null;
  readonly looks: readonly RecordLooked[];
  readonly keeper: readonly Laid[];
  /** The passages laid that show it undone or lost. */
  readonly undid: readonly Read[];
  readonly by: ReadBy;
  readonly reader: Reader;
  readonly daysOf: (question: string) => readonly Day[] | null;
};

/** Whether stretches of days, joined, hold every day from one to another. */
function reach(stretches: readonly { from: Day; to: Day }[], first: Day, last: Day): boolean {
  let next = first;
  for (const s of [...stretches].sort((a, b) => (a.from < b.from ? -1 : a.from > b.from ? 1 : 0))) {
    if (s.from > next) return false;
    if (s.to >= last) return true;
    if (s.to >= next) next = nextDay(s.to);
  }
  return false;
}

/** What an item that names the act says of it. An item can be a whole page, with other matters on it: so what accounts for
 *  it is said of the act alone, in a sentence that names it and says nothing else (`saysOf`), and at each place that
 *  does; while a word by which the thing was done, or for a vote any by which one is told to have carried, counts
 *  wherever in the item it stands. */
function itemOf(text: string, terms: readonly string[], laid: readonly string[], a: Asked) {
  const breaks = a.reader.breaks(text);
  const { doubts } = a.reader;
  const did_ = a.lost ? [...a.words.did, ...(doubts?.carrying ?? [])] : a.words.did;
  const found = saidHits(text, { ...a.words, did: did_, elsewise: a.absence.elsewise }, doubts);
  const shown = hits(text, { laid });
  const inShown = (x: Hit) => shown.some((s) => s.start <= x.start && x.end <= s.end);
  const did = found.some((x) => x.of === "did" && !inShown(x));
  const undid = found.filter((x) => x.of === "undid" && !inShown(x));
  const accounts = found.filter((x) => x.how === "so" && (x.of === "elsewise" || (a.lost && x.of === "undid")));
  const names = terms.flatMap((term) => hits(text, { term: [term] }));
  const days = a.reader.days(text, []);
  const accounted = names.every((n) => {
    const from = breaks.findLast((at) => at < n.start) ?? 0;
    const to = breaks.find((at) => at >= n.end) ?? text.length;
    if (othersAlike(text.slice(from, to), n.phrase)) return false;
    if (inShown(n)) return doubts !== null && !doubts.aside.test(text.slice(from, to));
    const at = (x: { start: number; end: number }) => ({ start: x.start - from, end: x.end - from });
    const others = [...days, ...names.filter((o) => o.end <= n.start || o.start >= n.end)];
    const inside = others.filter((o) => o.start >= from && o.end <= to).map(at);
    return accounts.some(
      (x) => x.start >= from && x.end <= to && saysOf(text.slice(from, to), at(n), at(x), inside, doubts),
    );
  });
  // Undone in the paragraph that names the act: it ends at a blank line, or where a line begins with an item's number.
  const near = (x: Hit) =>
    names.some((n) => {
      const between = x.start > n.end ? text.slice(n.end, x.start) : text.slice(x.end, n.start);
      return !/(?:\r\n|\r|\n)\s*(?:(?:\r\n|\r|\n)|\(?[\p{N}\p{L}]{1,3}[.)]\s|[•·*])/u.test(between);
    });
  const whole = accounted && !did && (names.length > 0 || shown.length > 0);
  return { accounted: whole, undone: !whole && undid.some((x) => names.length === 0 || near(x)) };
}

export function silenceOf(a: Asked): Silence {
  const { absence } = a;
  const gave: { by: string; why: NotReadCode; aside: boolean }[] = [];
  const why = new Set<NotReadCode>();
  const missing = new Set<Day>();
  const from = possible(absence.from, a.by, a.daysOf);
  const until = possible(a.test?.than ?? { the: "act" }, a.by, a.daysOf);
  const last = until.ok ? (until.days.at(-1) as Day) : null;
  const first = a.since ?? (from.ok ? (from.days[0] as Day) : null);
  const against = a.test && last ? { day: last } : null;

  const kept: Shown[] = [];
  for (const k of a.keeper) {
    const by = absence.keeper;
    const code = by ? documentCode(k.of, by.by) : ({ why: "not_that_document", aside: false } as const);
    let off: NotReadCode | null = code?.why ?? null;
    let aside = code?.aside ?? false;
    if (!off && by) {
      if (k.shows.text === "machine") off = "text_unchecked";
      else if (!by.words.some((w) => termStands(k.shows.words, w))) off = "says_nothing";
      else if (hits(k.shows.words, { ...a.words, by: by.words }).some((h) => h.of === "did")) off = "says_both";
      else if (saidHits(k.shows.words, { by: by.words }, a.reader.doubts).some((h) => h.how !== "so"))
        off = "says_both";
      else if (last === null) off = until.ok ? "against_unknown" : until.why;
      else if (k.of.dated === null) off = "day_missing";
      else if (k.of.dated < last) {
        off = "other_day";
        aside = true;
      }
      // "At its meeting of 24 February the council took no vote on it": of that meeting, and not of the others.
      else {
        const days = a.reader.days(k.shows.words, []).map((d) => d.value);
        if (days.includes(null)) off = "day_unsettled";
        else if (until.ok && days.some((d) => (d as Day) < (until.days[0] as Day))) off = "other_day";
      }
    }
    if (off) gave.push({ by: k.laid, why: off, aside });
    else kept.push({ reads: "no", value: null, day: k.of.dated, against, by: { keeper: k.laid } });
  }

  const silent: Shown[] = [];
  if (a.looks.length === 0 || first === null || last === null) {
    const off = !until.ok ? until.why : !from.ok && a.since === null ? from.why : null;
    if (off) for (const l of a.looks) gave.push({ by: l.looked, why: off, aside: false });
    if (off && a.looks.length > 0) why.add(off);
    return { silent, kept, gave, why, missing: [], undone: false };
  }

  // The days of the record are those that any look lists, and an item that any look found is every look's.
  const oneFile = absence.listed === null;
  const listing = absence.listed ?? absence.each;
  const within = (d: Day) => d >= first && d <= last;
  const listed = new Map<Day, number>();
  const stretches: { from: Day; to: Day }[] = [];
  const files = new Set<string>();
  const lists = new Set<NotReadCode>();
  for (const l of a.looks.flatMap((x) => x.listed)) {
    const code = documentCode(l.of, listing);
    if (code) {
      lists.add(code.why);
      continue;
    }
    // A day on which one list has two meetings needs the minutes of two.
    const own = new Map<Day, number>();
    for (const d of l.days) if (within(d.day)) own.set(d.day, (own.get(d.day) ?? 0) + 1);
    for (const [day, count] of own) listed.set(day, Math.max(count, listed.get(day) ?? 0));
    if (l.through !== "whole" || l.days.some((d) => d.read.text === "machine")) {
      if (l.through !== "part") lists.add("text_unchecked");
      continue;
    }
    if (oneFile) files.add(l.of.document);
    stretches.push({ from: l.begins, to: l.of.dated && l.of.dated < l.reaches ? l.of.dated : l.reaches });
  }
  const covered = reach(stretches, first, last);

  let named: "named_unread" | null = null;
  let undone = false;
  const unchecked = new Set<NotReadCode>();
  const terms = a.looks.flatMap((x) => x.terms.map((t) => t.read.words));
  for (const h of a.looks.flatMap((x) => x.held)) {
    const code = documentCode(h.of, absence.each);
    if (code?.aside || !(oneFile || within(h.day))) continue;
    const laid = a.undid.filter((r) => r.laid.of.document === h.of.document).map((r) => r.laid.shows.words);
    for (const item of h.named) {
      const read = itemOf(item.words, terms, laid, a);
      if (read.undone) undone = true;
      if (item.text === "machine") unchecked.add("text_unchecked");
      if (!read.accounted || item.text === "machine") named = "named_unread";
    }
  }

  for (const l of a.looks) {
    const codes = new Set<NotReadCode>();
    if (!covered) {
      codes.add("record_incomplete");
      for (const c of lists) codes.add(c);
    }
    let terms = 0;
    for (const t of absence.terms) {
      const given = l.terms.filter((x) => x.term === t.term);
      const good = given.filter((x) => {
        const count = folded(x.read.words).split(" ").filter(Boolean).length;
        return count > 0 && count <= t.most;
      });
      if (good.some((x) => x.read.text !== "machine")) terms++;
      else if (t.needed) codes.add(good.length > 0 ? "text_unchecked" : "term_missing");
      if (good.length < given.length) codes.add("term_missing");
    }
    if (terms === 0 && codes.size === 0) codes.add("term_missing");
    const whole = l.held.filter((h) => {
      const code = documentCode(h.of, absence.each);
      if (!code && h.through === "whole") return true;
      if (code?.why === "text_unchecked" || h.through === "unchecked") unchecked.add("text_unchecked");
      return false;
    });
    if (oneFile) {
      for (const f of files) if (!whole.some((h) => h.of.document === f)) codes.add("record_incomplete");
    } else {
      for (const [d, count] of listed)
        if (new Set(whole.filter((h) => h.day === d).map((h) => h.of.document)).size < count) {
          missing.add(d);
          codes.add("record_incomplete");
          for (const c of unchecked) codes.add(c);
        }
    }
    if (named) for (const c of [...unchecked, named]) codes.add(c);
    if (codes.size === 0) {
      const held = oneFile ? files.size : listed.size;
      silent.push({
        reads: "no",
        value: null,
        day: null,
        against,
        by: { looked: l.looked, from: first, to: last, held },
      });
      continue;
    }
    for (const c of codes) why.add(c);
    gave.push({ by: l.looked, why: [...codes][0] as NotReadCode, aside: false });
  }
  return { silent, kept, gave, why, missing: [...missing].sort(), undone };
}
