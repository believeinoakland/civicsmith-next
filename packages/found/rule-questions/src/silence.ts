// Whether a record is silent on the act (rule: silence), and what its keeper wrote.
import type {
  AbsenceFrom,
  Day,
  DayTest,
  DocumentLaid,
  Laid,
  NotReadCode,
  ReadBy,
  ReadThrough,
  RecordLooked,
  Settling,
  Shown,
} from "../contract.ts";
import { nextDay, possible } from "./days.ts";
import {
  boundOf,
  CARRYING,
  countDenies,
  DAY_BARE,
  hourNext,
  hourStands,
  mayTell,
  type Own,
  type Stretch,
  spansOf,
} from "./known.ts";
import { documentCode, type Read, unknownIn } from "./passages.ts";
import { folded, type Hit, hits, othersAlike, termStands } from "./phrases.ts";
import type { Reader, Value } from "./reader.ts";

type Lost = { readonly day: Day | null; readonly sure: boolean };
type Gave = {
  readonly by: string;
  readonly why: NotReadCode;
  readonly aside: boolean;
  /** The sentences that couldn't be read. */
  readonly sentences: readonly string[];
};
/** What the looks and the keeper's writings come to: the ways they show a no; why each other gives none; `undone`, that
 *  an item found, not accounted for, says that the thing was undone or lost; `lost`, each other that does, with its day,
 *  `null` in a record that is one file, one accounted for by the list's own words (`sure`), and one not, by words that
 *  say so of anything (`mayTell`); and `named`, the documents of the items not accounted for. */
export type Silence = {
  readonly silent: readonly Shown[];
  readonly kept: readonly Shown[];
  readonly gave: readonly Gave[];
  readonly why: ReadonlySet<NotReadCode>;
  readonly missing: readonly Day[];
  readonly undone: boolean;
  readonly lost: readonly Lost[];
  readonly named: ReadonlySet<string>;
  /** Why a paper held in a look can't be told to say nothing: not every page of it was read, or a machine alone read it. */
  readonly unread: ReadonlySet<NotReadCode>;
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

/** Words by which a calendar is of a part of a year, of one that isn't the calendar's, or not yet settled. */
const PART_OF_YEAR =
  /(?<!\p{L})(?:fiscal|fy|jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?|spring|summer|fall|autumn|winter|quarter(?:ly)?|half|semester|term|first|second|third|fourth|last|early|late|mid|part|rest|remain\p{L}*|through|until|till|from|since|after|before|beginning|starting|ending|draft|tentative|proposed|preliminary|[qh]\d)(?!\p{L})/iu;
/** The one year that a calendar's words name; `null` for none, for two ("2025-26"), or where they name a part of it. */
function yearIn(words: string): string | null {
  const named = new Set(words.match(/(?<![\p{L}\p{N}])(?:19|20)\d\d(?![\p{L}\p{N}])/gu));
  const [year] = named;
  return year && named.size === 1 && !/\d\s*[-–—/]\s*\d/u.test(words) && !PART_OF_YEAR.test(words) ? year : null;
}

/** Where a new item begins on a page of several. */
const ITEMS = /(?:\r\n|\r|\n)(?=[^\S\r\n]*(?:\(?\p{N}{1,3}(?:\.\p{N}{1,3})*[.):]?\s+\p{L}|[•·*]\s))/u;

/** Several items named together, the act's own among them or not ("items 3 through 7"). */
const ITEMS_NAMED = /(?<!\p{L})items\s+\p{N}/iu;
const MOVED_AGAIN = /(?<!\p{L})(?:motion|moved|seconded)(?!\p{L})/iu;

/** Whether a sentence that puts the act off tells of what was before: "continued to this meeting", or to the day of the
 *  meeting that the record is of, or of anything on an earlier one, after which it may have been taken up here. */
function broughtHere(words: string, elsewise: readonly string[], day: Day | null, reader: Reader): boolean {
  const said = hits(words, { elsewise });
  if (said.some((h) => /^\s*(?:to\s+)?(?:this|the\s+(?:present|current))(?!\p{L})/iu.test(words.slice(h.end))))
    return true;
  if (day === null || said.length === 0) return false;
  const year = day.slice(0, 4);
  const to = said.find((h) => /(?<!\p{L})(?:to|until)$/iu.test(words.slice(0, h.end)))?.end ?? words.length;
  const past = (from: string, till: "before" | "by", next: boolean) =>
    reader.dates(from).some((d) => {
      if (d.value === null || (next && Number(day.slice(5, 7)) - Number(d.value.slice(5, 7)) > 6)) return false;
      return till === "by" ? d.value <= day : d.value < day;
    });
  // A day without its year is of the record's own, or, half a year back or more, of the next.
  if (reader.dates(words.replace(DAY_BARE, (d) => " ".repeat(d.length))).some((d) => d.value === null)) return true;
  const bare = (text: string) =>
    (text.match(DAY_BARE) ?? []).map((d) => (/^\p{N}/u.test(d) ? `${d} ${year}` : `${d}, ${year}`)).join("; ");
  return [[words.slice(0, to), "before"] as const, [words.slice(to), "by"] as const].some(
    ([text, till]) => past(text, till, false) || past(bare(text), till, true),
  );
}

/** What an item that names the act says of it. An item can be a whole page, with other matters on it, each beginning
 *  with a number of its own; a matter that names the act is accounted for only where every sentence of it is known, no
 *  other act's number stands in it, and each sentence that names the act, or the one after it, says that it wasn't
 *  decided there. Nothing in the item, in whichever matter, may hold a word by which the thing was done, nor for a vote
 *  any by which one is told to have carried. */
function itemOf(text: string, terms: readonly string[], laid: readonly string[], a: Asked, day: Day | null) {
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
  let mayBe = false;
  const matters = text.split(ITEMS);
  const ofAct = matters.filter((m) => hits(m, { terms, laid }).length > 0);
  // Another matter that takes the act's own item up again, by its number or as a reconsideration, speaks of it.
  const numbers = ofAct.flatMap((m) => /^\s*(?:items?\s+)?\(?(\p{N}{1,3}(?:\.\p{N}{1,3})*)/iu.exec(m)?.[1] ?? []);
  const again = matters
    .filter((m) => !ofAct.includes(m))
    .filter(
      (m) =>
        /reconsider/iu.test(m) || numbers.some((n) => hits(m, { n: [`item ${n}`] }).length > 0) || ITEMS_NAMED.test(m),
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
    else if (mayTell(matter, a.lost).undid) mayBe = true;
    const unknown = unknownIn(matter, "undone", own, a.reader, did);
    let [lostAt, movedAt] = [-1, -1];
    const parts = a.reader.sentences(matter, own).map((s, k) => {
      const words = matter.slice(s.start, s.end);
      const at = (x: Hit) => x.start < s.end && s.start < x.end;
      const accounts =
        (hits(words, { elsewise }).length > 0 && !/motion(?!\s+(?:was\s+)?(?:made\s+)?by\s)/iu.test(words)) ||
        ofShown.some(at) ||
        (a.lost && hits(words, { undid }).length > 0);
      if (a.lost && hits(words, { undid }).length > 0) lostAt = k;
      else if (MOVED_AGAIN.test(words)) movedAt = k;
      const here = broughtHere(words, elsewise, day, a.reader);
      return { words, names: said.some(at) || ofShown.some(at), accounts: accounts && !here, here };
    });
    // After a motion that was lost another was made, of which nothing is told.
    const more = parts.filter(
      (p, k) =>
        p.here ||
        (lostAt !== -1 && k === lostAt && countDenies(matter, false)) ||
        (lostAt !== -1 && k === movedAt && movedAt > lostAt),
    );
    const open = parts.filter((p, k) => p.names && !p.accounts && !(parts[k + 1]?.accounts && !parts[k + 1]?.names));
    const alike = said.some((n) => othersAlike(matter, n.phrase));
    sentences.push(...new Set([...unknown, ...open.map((p) => p.words), ...more.map((p) => p.words)]));
    if (unknown.length > 0 || open.length > 0 || more.length > 0 || alike) unaccounted++;
    // The number that begins a matter is its own; any other is another item's.
    else if (/(?<!\p{L})items?\s+\p{N}/iu.test(matter.replace(/^\s*items?\s+\p{N}+/iu, ""))) unaccounted++;
  }
  const accounted = names > 0 && unaccounted === 0 && !done;
  return { accounted, undone, mayBe, sentences: accounted ? [] : sentences };
}

const WEEKDAY = String.raw`(?:mon|tues|wednes|thurs|fri|satur|sun)day`;
/** Whether a keeper's words speak of one day or hour alone: "on 3 March 2026 the council took no vote", "on Tuesday", or "at 9
 *  a.m." Only words that bound a day (`boundOf`) reach over the days before. Any other day is taken as a meeting's, as in
 *  "took no vote on it (3 March 2026)", but for the writing's own, set apart as a letter's date is. */
function ofOneDay(text: string, days: readonly Value<Day>[], dated: Day): boolean {
  let rest = text;
  for (const d of days) {
    const bound = boundOf(text, d);
    const before = text.slice(0, d.start).replace(new RegExp(String.raw`${WEEKDAY}[,\s]*$`, "iu"), "");
    const after = text.slice(d.end);
    if (bound === null) {
      if (d.value !== dated || !/(?:^|[\r\n,.;:()–—-])[^\S\r\n]*$/u.test(before)) return true;
      if (/^(?:\s*[:,]\s*|[^\S\r\n]+)\p{L}/u.test(after)) return true;
    }
    const [start, end] = [bound?.start ?? before.length, d.end + hourNext(after).length];
    rest = rest.slice(0, start) + " ".repeat(end - start) + rest.slice(end);
  }
  return new RegExp(String.raw`(?<!\p{L})${WEEKDAY}`, "iu").test(rest) || hourStands(rest);
}

/** Whether what is said with a day holds for the last day looked at: "before 3 March" says nothing of the 3rd itself. */
const reaches = (text: string, day: Value<Day>, last: Day): boolean =>
  day.value !== null && (day.value > last || (day.value === last && boundOf(text, day)?.withDay !== false));

/** Whether a keeper's writing, each of whose days can be told, says what it says of every day from the first looked at
 *  (`null` where that isn't known) to the last. By a day alone it says so of all before it; by spans, only where these
 *  together leave none of them out, and each stands in a sentence that says itself that the thing wasn't done (`says`),
 *  since another may be of something else, as a contract's term. Several spans are taken together only where they stand
 *  beside each other, or in sentences that are the same but for them: others may speak of two acts, and then the days of
 *  this one can't be told (`day_unsettled`). */
// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
function coversAll(
  text: string,
  days: readonly Value<Day>[],
  { dated, first, last }: { readonly dated: Day; readonly first: Day | null; readonly last: Day },
  sentences: readonly Stretch[],
  says: (sentence: string) => boolean,
): "every_day" | "first_unknown" | "other_day" | "day_unsettled" {
  const spans = spansOf(text, days).map((s) => ({ ...s, to: s.to ?? dated, is: "span" as const }));
  const within = (s: Stretch) => (x: Stretch) => s.start <= x.start && x.end <= s.end;
  const alone = days.filter((d) => !spans.some((s) => within(s)(d)));
  const rest = spans.reduce((t, { start, end }) => t.slice(0, start) + " ".repeat(end - start) + t.slice(end), text);
  if (ofOneDay(rest, alone, dated) || alone.some((d) => !reaches(text, d, last))) return "other_day";
  const bounds = alone.flatMap((d) => {
    const bound = boundOf(text, d);
    return bound ? [{ start: bound.start, end: d.end, is: bound.asOf ? ("as_of" as const) : ("bound" as const) }] : [];
  });
  const ofSpans = new Set<string>();
  for (const s of sentences) {
    const mine = spans.filter(within(s));
    const gaps = mine.slice(1).map((x, i) => text.slice(mine[i]?.end, x.start));
    if (gaps.some((gap) => !/^[\s,;]*(?:(?:and|or)\s+)?$/iu.test(gap))) return "day_unsettled";
    // Two that only a mark parts ("from 1 May 2017 to 11 March 2026, by 1 April 2026") make nothing that can be told surely.
    const all = [...mine, ...bounds.filter(within(s))].sort((a, b) => a.start - b.start);
    const isLoose = all.some((x, i) => {
      const before = all[i - 1];
      if (!before || before.is === "as_of" || x.is === "as_of" || (before.is === "span" && x.is === "span"))
        return false;
      return !/\p{L}/u.test(text.slice(before.end, x.start));
    });
    if (isLoose) return "day_unsettled";
    const words = rest.slice(s.start, s.end).toLowerCase();
    if (mine.length > 0) ofSpans.add(words.replace(/[^\p{L}\p{N}]+/gu, " ").trim());
  }
  if (spans.length === 0) return "every_day";
  const isSaid = (span: Stretch) => sentences.some((s) => within(s)(span) && says(text.slice(s.start, s.end)));
  if (ofSpans.size > 1 || !spans.every(isSaid)) return "day_unsettled";
  if (first === null) return "first_unknown";
  return reach(spans, first, last) ? "every_day" : "other_day";
}

/** What a writing of the keeper's says by itself, whatever its days: why it tells nothing, `null` where it says in the
 *  list's words that the thing wasn't done. */
// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
export function keptSays(
  { of, shows }: Pick<Laid, "of" | "shows">,
  by: NonNullable<AbsenceFrom["keeper"]>,
  { own, words }: { readonly own: Own; readonly words: Asked["words"] },
  reader: Reader,
): Omit<Gave, "by" | "why"> & { readonly why: NotReadCode | null } {
  // Here alone does a paper count that the body handed to the team, once a second member agrees.
  const handed = typeof of.had === "string" ? null : of.had.handed;
  const code = documentCode(handed?.agreed === true ? { ...of, had: "from_body" } : of, by.by);
  if (code?.why === "not_from_body")
    return { ...code, why: handed === null ? "handing_unsaid" : "handing_unagreed", sentences: [] };
  if (code) return { ...code, sentences: [] };
  const sentences = unknownIn(shows.words, "kept", own, reader);
  const not = (why: NotReadCode | null) => ({ why, aside: false, sentences });
  if (shows.text === "machine") return not("text_unchecked");
  if (!by.words.some((w) => termStands(shows.words, w))) return not("says_nothing");
  if (hits(shows.words, { ...words, by: by.words }).some((h) => h.of === "did")) return not("says_both");
  return not(sentences.length > 0 ? "words_unknown" : null);
}
/** What the words of a question's own are in its keeper's writing: those by which it says so. */
export const ownKept = (own: Own, by: NonNullable<AbsenceFrom["keeper"]>): Own => ({
  phrases: by.words,
  who: own.who,
  answers: true,
});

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
    const own = by ? ownKept(a.own, by) : a.own;
    const says = by ? keptSays(k, by, { own, words: a.words }, a.reader) : null;
    let off: NotReadCode | null = says ? says.why : "not_that_document";
    let aside = says?.aside ?? false;
    const sentences = says?.sentences ?? [];
    if (!off) {
      if (last === null) off = until.ok ? "against_unknown" : until.why;
      else if (k.of.dated === null) off = "day_missing";
      else if (k.of.dated < last) {
        off = "other_day";
        aside = true;
      }
      // "At its meeting of 24 February the council took no vote on it": of that meeting, and not of the others. Of a last
      // day that may be several, it is held against the latest, since the thing may have been done in time after an
      // earlier one, and of a first, against the earliest.
      else {
        const words = k.shows.words;
        const days = a.reader.daysSeen(words);
        const asked = { dated: k.of.dated, first, last };
        const says = (sentence: string) => by?.words.some((w) => termStands(sentence, w)) === true;
        if (days.some((d) => d.value === null)) off = "day_unsettled";
        else {
          const all = coversAll(words, days, asked, a.reader.sentences(words, own), says);
          if (all === "first_unknown") off = from.ok ? "against_unknown" : from.why;
          else if (all !== "every_day") off = all;
        }
      }
    }
    if (off) gave.push({ by: k.laid, why: off, aside, sentences: off === "words_unknown" ? sentences : [] });
    else kept.push({ reads: "no", value: null, day: k.of.dated, against, by: { keeper: k.laid } });
  }

  const silent: Shown[] = [];
  const oneFile = absence.listed === null;
  // A paper laid that couldn't be read whole may name the act, whatever another of the same day says (rule: silence).
  const notWhole = (of: DocumentLaid, through: ReadThrough, as: Settling): readonly NotReadCode[] => {
    const code = documentCode(of, as);
    if (code?.aside) return [];
    if (through === "unchecked" || code?.why === "text_unchecked") return ["text_unchecked", "record_incomplete"];
    return through === "part" ? ["record_incomplete"] : [];
  };
  const looked = a.looks.flatMap((x) => x.held);
  const unread = new Set(looked.flatMap((h) => notWhole(h.of, h.through, absence.each)));
  if (a.looks.length === 0 || first === null || last === null) {
    const off = !until.ok ? until.why : !from.ok && a.since === null ? from.why : null;
    if (off) for (const l of a.looks) gave.push({ by: l.looked, why: off, aside: false, sentences: [] });
    if (off && a.looks.length > 0) why.add(off);
    return { silent, kept, gave, why, missing: [], undone: false, lost: [], named: new Set(), unread };
  }

  // The days of the record are those that any look lists, and an item that any look found is every look's.
  const listing = absence.listed ?? absence.each;
  const within = (d: Day) => d >= first && d <= last;
  const listed = new Map<Day, number>();
  const stretches: { from: Day; to: Day }[] = [];
  const files = new Set<string>();
  const lists = new Set<NotReadCode>();
  const untold = new Set(unread);
  for (const l of a.looks.flatMap((x) => x.listed)) {
    const code = documentCode(l.of, listing);
    for (const c of notWhole(l.of, l.through, listing)) untold.add(c);
    if (code) lists.add(code.why);
    if (code?.aside) continue;
    // A day on which one list has two meetings needs the minutes of two.
    const own = new Map<Day, number>();
    for (const d of l.days) if (within(d.day)) own.set(d.day, (own.get(d.day) ?? 0) + 1);
    for (const [day, count] of own) listed.set(day, Math.max(count, listed.get(day) ?? 0));
    // One that isn't shown to be such a list covers no day; a sitting that it tells of may have been one all the same.
    if (code) continue;
    if (l.through !== "whole" || l.days.some((d) => d.read.text === "machine")) {
      if (l.through !== "part") lists.add("text_unchecked");
      continue;
    }
    if (oneFile) files.add(l.of.document);
    // A list of days in which none was found wasn't read: it doesn't tell of a year without a meeting.
    else if (l.days.length === 0) continue;
    const year = absence.yearly && l.year && l.year.text !== "machine" ? yearIn(l.year.words) : null;
    const [from, to] = year ? [`${year}-01-01`, `${year}-12-31`] : [l.begins, l.reaches];
    // One that gives no day of its own was made by the day its copy was had, past which it never reaches.
    const made = l.of.dated ?? l.reaches;
    stretches.push({ from, to: made < to ? made : to });
  }
  const covered = reach(stretches, first, last);

  const named = new Set<string>();
  const lost: Lost[] = [];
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
  for (const h of looked) {
    const code = documentCode(h.of, absence.each);
    if (code?.aside || !(oneFile || within(h.day))) continue;
    const laid = a.undid.filter((r) => r.laid.of.document === h.of.document).map((r) => r.laid.shows.words);
    for (const item of h.named) {
      const read = itemOf(item.words, terms, laid, a, oneFile ? null : h.day);
      if (read.undone && !read.accounted) undone = true;
      else if (read.undone || (read.mayBe && !read.accounted))
        lost.push({ day: oneFile ? null : h.day, sure: read.undone });
      if (item.text === "machine") unchecked.add("text_unchecked");
      if (!read.accounted || item.text === "machine") named.add(h.of.document);
      for (const x of read.sentences) sentences.add(x);
    }
  }

  for (const l of a.looks) {
    const codes = new Set(untold);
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
    if (named.size > 0) for (const c of [...unchecked, "named_unread" as const]) codes.add(c);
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
  return { silent, kept, gave, why, missing: [...missing].sort(), undone, lost, named, unread };
}
