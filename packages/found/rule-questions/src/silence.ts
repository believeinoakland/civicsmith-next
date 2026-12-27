// Whether a record is silent on the act (rule: silence), and what its keeper wrote.
import type { AbsenceFrom, Day, DayTest, Laid, NotReadCode, ReadBy, RecordLooked, Shown } from "../contract.ts";
import { nextDay, possible } from "./days.ts";
import { CARRYING, type Own } from "./known.ts";
import { documentCode, type Read, unknownIn } from "./passages.ts";
import { folded, type Hit, hits, othersAlike, termStands } from "./phrases.ts";
import type { Reader } from "./reader.ts";

type Gave = {
  readonly by: string;
  readonly why: NotReadCode;
  readonly aside: boolean;
  /** The sentences that couldn't be read. */
  readonly sentences: readonly string[];
};
/** What the looks and the keeper's writings come to: the ways they show a no; why each other gives none; and `undone`,
 *  that an item found, not accounted for, says that the thing was undone or lost. */
export type Silence = {
  readonly silent: readonly Shown[];
  readonly kept: readonly Shown[];
  readonly gave: readonly Gave[];
  readonly why: ReadonlySet<NotReadCode>;
  readonly missing: readonly Day[];
  readonly undone: boolean;
};

type Asked = {
  readonly absence: AbsenceFrom;
  readonly own: Own;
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

/** The one year that a calendar's words name; `null` for none, or for two ("2025-26"). */
function yearIn(words: string): string | null {
  const named = new Set(words.match(/(?<![\p{L}\p{N}])(?:19|20)\d\d(?![\p{L}\p{N}])/gu));
  const [year] = named;
  return year && named.size === 1 && !/\d\s*[-–—/]\s*\d/u.test(words) ? year : null;
}

/** Where a new item begins on a page of several. */
const ITEMS = /(?:\r\n|\r|\n)(?=[^\S\r\n]*(?:\(?\p{N}{1,3}(?:\.\p{N}{1,3})*[.):]?\s+\p{L}|[•·*]\s))/u;

/** What an item that names the act says of it. An item can be a whole page, with other matters on it, each beginning
 *  with a number of its own; a matter that names the act is accounted for only where every sentence of it is known, no
 *  other act's number stands in it, and each sentence that names the act, or the one after it, says that it wasn't
 *  decided there. Nothing in the item, in whichever matter, may hold a word by which the thing was done, nor for a vote
 *  any by which one is told to have carried. */
function itemOf(text: string, terms: readonly string[], laid: readonly string[], a: Asked) {
  const { did, undid } = a.words;
  const { elsewise } = a.absence;
  const own: Own = { phrases: [...undid, ...elsewise], terms, who: a.own.who, answers: true };
  const found = hits(text, { did: a.lost ? [...did, ...CARRYING] : did, undid, elsewise });
  const shown = hits(text, { laid });
  const inShown = (x: Hit) => shown.some((s) => s.start <= x.start && x.end <= s.end);
  const done = found.some((x) => x.of === "did" && !inShown(x));
  let names = 0;
  let unaccounted = 0;
  const sentences: string[] = [];
  let undone = false;
  const matters = text.split(ITEMS);
  const ofAct = matters.filter((m) => hits(m, { terms, laid }).length > 0);
  // Another matter that takes the act's own item up again, by its number or as a reconsideration, speaks of it.
  const numbers = ofAct.flatMap((m) => /^\s*(?:items?\s+)?\(?(\p{N}{1,3}(?:\.\p{N}{1,3})*)/iu.exec(m)?.[1] ?? []);
  const again = matters
    .filter((m) => !ofAct.includes(m))
    .filter(
      (m) => /reconsider/iu.test(m) || numbers.some((n) => hits(m, { n: [`item ${n}`, `items ${n}`] }).length > 0),
    );
  if (again.length > 0) {
    unaccounted++;
    sentences.push(...again.map((m) => m.trim()));
  }
  for (const matter of matters) {
    const said = hits(matter, { terms });
    const ofShown = hits(matter, { laid });
    if (said.length === 0 && ofShown.length === 0) continue;
    names++;
    if (hits(matter, { undid }).length > 0) undone = true;
    const unknown = unknownIn(matter, "undone", own, a.reader, did);
    const parts = a.reader.sentences(matter, own).map((s) => {
      const words = matter.slice(s.start, s.end);
      const at = (x: Hit) => x.start < s.end && s.start < x.end;
      const accounts =
        (hits(words, { elsewise }).length > 0 && !/motion(?!\s+(?:was\s+)?(?:made\s+)?by\s)/iu.test(words)) ||
        ofShown.some(at) ||
        (a.lost && hits(words, { undid }).length > 0);
      return { words, names: said.some(at) || ofShown.some(at), accounts };
    });
    const open = parts.filter((p, k) => p.names && !p.accounts && !(parts[k + 1]?.accounts && !parts[k + 1]?.names));
    const alike = said.some((n) => othersAlike(matter, n.phrase));
    sentences.push(...unknown, ...open.map((p) => p.words));
    if (unknown.length > 0 || open.length > 0 || alike) unaccounted++;
    // The number that begins a matter is its own; any other is another item's.
    else if (/(?<!\p{L})items?\s+\p{N}/iu.test(matter.replace(/^\s*items?\s+\p{N}+/iu, ""))) unaccounted++;
  }
  const accounted = names > 0 && unaccounted === 0 && !done;
  return { accounted, undone: !accounted && undone, sentences: accounted ? [] : sentences };
}

export function silenceOf(a: Asked): Silence {
  const { absence } = a;
  const gave: Gave[] = [];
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
    let sentences: readonly string[] = [];
    if (!off && by) {
      const own: Own = { phrases: by.words, who: a.own.who, answers: true };
      sentences = unknownIn(k.shows.words, "kept", own, a.reader);
      if (k.shows.text === "machine") off = "text_unchecked";
      else if (!by.words.some((w) => termStands(k.shows.words, w))) off = "says_nothing";
      else if (hits(k.shows.words, { ...a.words, by: by.words }).some((h) => h.of === "did")) off = "says_both";
      else if (sentences.length > 0) off = "words_unknown";
      else if (last === null) off = until.ok ? "against_unknown" : until.why;
      else if (k.of.dated === null) off = "day_missing";
      else if (k.of.dated < last) {
        off = "other_day";
        aside = true;
      }
      // "At its meeting of 24 February the council took no vote on it": of that meeting, and not of the others.
      else {
        const days = a.reader.dates(k.shows.words).map((d) => d.value);
        if (days.includes(null)) off = "day_unsettled";
        else if (until.ok && days.some((d) => (d as Day) < (until.days[0] as Day))) off = "other_day";
      }
    }
    if (off) gave.push({ by: k.laid, why: off, aside, sentences: off === "words_unknown" ? sentences : [] });
    else kept.push({ reads: "no", value: null, day: k.of.dated, against, by: { keeper: k.laid } });
  }

  const silent: Shown[] = [];
  if (a.looks.length === 0 || first === null || last === null) {
    const off = !until.ok ? until.why : !from.ok && a.since === null ? from.why : null;
    if (off) for (const l of a.looks) gave.push({ by: l.looked, why: off, aside: false, sentences: [] });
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
    const year = absence.yearly && l.year && l.year.text !== "machine" ? yearIn(l.year.words) : null;
    const [from, to] = year ? [`${year}-01-01`, `${year}-12-31`] : [l.begins, l.reaches];
    stretches.push({ from, to: l.of.dated && l.of.dated < to ? l.of.dated : to });
  }
  const covered = reach(stretches, first, last);

  let named: "named_unread" | null = null;
  let undone = false;
  const unchecked = new Set<NotReadCode>();
  // The list's own phrases are looked for in every item, whatever a look says of them (rule: silence).
  const ofList = absence.terms.flatMap((t) => ("words" in t ? t.words : []));
  const asked = new Set(absence.terms.flatMap((t) => ("words" in t ? [] : [t.term])));
  const terms = [
    ...ofList,
    ...a.looks.flatMap((x) => x.terms.filter((t) => asked.has(t.term)).map((t) => t.read.words)),
  ];
  const sentences = new Set<string>();
  for (const h of a.looks.flatMap((x) => x.held)) {
    const code = documentCode(h.of, absence.each);
    if (code?.aside || !(oneFile || within(h.day))) continue;
    const laid = a.undid.filter((r) => r.laid.of.document === h.of.document).map((r) => r.laid.shows.words);
    for (const item of h.named) {
      const read = itemOf(item.words, terms, laid, a);
      if (read.undone) undone = true;
      if (item.text === "machine") unchecked.add("text_unchecked");
      if (!read.accounted || item.text === "machine") named = "named_unread";
      for (const x of read.sentences) sentences.add(x);
    }
  }

  for (const l of a.looks) {
    const codes = new Set<NotReadCode>();
    if (!covered) {
      codes.add("record_incomplete");
      for (const c of lists) codes.add(c);
    }
    const words: string[] = [];
    for (const t of absence.terms) {
      if ("words" in t) continue;
      const given = l.terms.filter((x) => x.term === t.term);
      const good = given.filter((x) => {
        const count = folded(x.read.words).split(" ").filter(Boolean).length;
        return count > 0 && count <= t.most;
      });
      const sure = good.filter((x) => x.read.text !== "machine").map((x) => folded(x.read.words));
      if (sure.length > 0) words.push(...sure);
      else if (t.needed) codes.add(good.length > 0 ? "text_unchecked" : "term_missing");
      if (good.length < given.length) codes.add("term_missing");
    }
    // Without a phrase of the list's own, silence doesn't rest on one word that somebody chose.
    const apart = words.some((x, i) => words.some((y, k) => k > i && !x.includes(y) && !y.includes(x)));
    if (ofList.length === 0 && !apart && codes.size === 0) codes.add("term_missing");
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
    gave.push({ by: l.looked, why: [...codes][0] as NotReadCode, aside: false, sentences: [...sentences] });
  }
  return { silent, kept, gave, why, missing: [...missing].sort(), undone };
}
