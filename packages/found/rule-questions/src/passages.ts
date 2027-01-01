// What one passage laid before one question reads as, by itself: whether it counts as evidence at all, and the amounts,
// the days, the names, or the thing done or undone that stand in it.
import type { Figure } from "@civicsmith/found-calc";
import type {
  Day,
  DocumentLaid,
  Laid,
  NotReadCode,
  ReadThrough,
  RuleQuestion,
  SampleRead,
  Settling,
  SettlingInTurn,
  Takes,
  ValueRead,
  WordsRead,
} from "../contract.ts";
import { countDenies, countsIn, mayTell, type Own, ownOf, type Purpose, partOf, telling, tellsCount } from "./known.ts";
import { hits, termStands } from "./phrases.ts";
import { figureKey, type Reader, type Value } from "./reader.ts";

/** What a passage shows of a thing done or voted. */
export type Deed = { readonly did: boolean; readonly value: ValueRead; readonly day: Day | null };
/** One thing laid, as it was read. `rank` is the place of its kind in the question's order, -1 for one that the question
 *  doesn't name. `why` is told where it gives no reading, or not every one that stands there; `aside` that the program
 *  itself passes it over. */
export type Read = {
  readonly laid: Laid;
  readonly rank: number;
  readonly byThen: boolean;
  readonly why: NotReadCode | null;
  readonly aside: boolean;
  /** The sentences for which that is so, where words in them aren't known. */
  readonly sentences: readonly string[];
  readonly figures: readonly Figure[];
  readonly days: readonly Day[];
  readonly names: readonly { readonly yes: boolean; readonly words: string }[];
  readonly deed: Deed | null;
};

/** Why a document can't count as one of a kind, and whether the program itself passes it over. */
export function documentCode(of: DocumentLaid, as: Settling): { why: NotReadCode; aside: boolean } | null {
  if (of.copy === null) return { why: "no_copy", aside: true };
  if (of.as !== as.document) return { why: "not_that_document", aside: false };
  if (as.fromBody && of.had !== "from_body") return { why: "not_from_body", aside: true };
  if (as.holds.length > 0 && of.marks.length === 0) return { why: "kind_not_shown", aside: false };
  let unchecked = false;
  for (const words of as.holds) {
    const marks = of.marks.filter((m) => termStands(m.words, words));
    if (marks.length === 0) return { why: "not_that_document", aside: false };
    unchecked ||= marks.every((m) => m.text === "machine");
  }
  return unchecked ? { why: "text_unchecked", aside: false } : null;
}

/** The sets of phrases by which a thing was done or carried, and undone or lost. */
export const deedWords = (takes: Extract<Takes, { kind: "done" | "vote" }>) =>
  takes.kind === "done" ? { did: takes.words, undid: takes.undoneBy } : { did: takes.carried, undid: takes.lost };

const none = { figures: [], days: [], names: [], deed: null, sentences: [] } as const;
type Found = Pick<Read, "figures" | "days" | "names" | "deed" | "sentences"> & { readonly why: NotReadCode | null };

/** The different values among those found, and whether one of them makes no one value. */
function different<T>(all: readonly Value<T>[], key: (v: T) => string): { values: T[]; unsettled: boolean } {
  const values = new Map<string, T>();
  for (const v of all) if (v.value !== null && !values.has(key(v.value))) values.set(key(v.value), v.value);
  return { values: [...values.values()], unsettled: all.some((v) => v.value === null) };
}

/** The sentences of a passage that hold a word that isn't known (rule: known words). */
export function unknownIn(
  text: string,
  purpose: Purpose,
  own: Own,
  reader: Reader,
  did: readonly string[] = own.phrases,
): readonly string[] {
  const covers = purpose === "told" || purpose === "undone" ? telling(text, { did, undid: [] }).covers : [];
  return reader.sentences(text, own).flatMap((s) => {
    const inside = covers
      .filter((c) => c.start < s.end && s.start < c.end)
      .map((c) => ({ start: Math.max(0, c.start - s.start), end: Math.min(c.end, s.end) - s.start }));
    const words = text.slice(s.start, s.end);
    return reader.known(words, purpose, own, inside) ? [] : [words];
  });
}

/** Reads the amounts or the days that a question's words call so, in every text. A passage whose other sentences aren't
 *  known may say there that it isn't the one ("Total price: $45,000. That is for each year."). */
function valued<T>(
  texts: readonly string[],
  of: (text: string) => readonly Value<T>[],
  unknown: (text: string) => readonly string[],
  key: (v: T) => string,
) {
  const read = texts.map((t) => ({ values: of(t), t })).filter((r) => r.values.length > 0);
  const { values, unsettled } = different(
    read.flatMap((r) => r.values),
    key,
  );
  const sentences = read.flatMap((r) => unknown(r.t));
  return { values, unsettled: unsettled || sentences.length > 0, sentences };
}
function figuresIn(texts: readonly string[], own: Own, reader: Reader) {
  const read = valued(
    texts,
    (t) => reader.figures(t, own),
    (t) => unknownIn(t, "paid", own, reader),
    figureKey,
  );
  // One price for goods and another for services are parts of what is asked, and neither is the whole.
  const parts = new Set(texts.flatMap((t) => reader.figures(t, own).map((v) => partOf(t.slice(v.start, v.end)))));
  return { ...read, unsettled: read.unsettled || (parts.has("goods") && parts.has("services")) };
}
const daysIn = (texts: readonly string[], own: Own, reader: Reader) =>
  valued(
    texts,
    (t) => reader.days(t, own),
    (t) => unknownIn(t, "filed", own, reader),
    (d) => d,
  );

type NotRead = { readonly why: NotReadCode; readonly sentences: readonly string[] };
const not = (why: NotReadCode, sentences: readonly string[] = []): NotRead => ({ why, sentences });
type DeedRead = Omit<Deed, "day">;

/** The sentences elsewhere in a document of one act that hold none of the list's words, and may yet tell the opposite
 *  of what was read: "the contract was rescinded", where the list has no such word. */
const unreadBeside = (elsewhere: readonly string[], sets: ReturnType<typeof deedWords>, vote: boolean, did: boolean) =>
  elsewhere.filter((t) => {
    const may = mayTell(t, vote);
    return !telling(t, sets).any && (did ? may.undid : may.did);
  });

/** Reads a deed by its words, those elsewhere in a document of one act beside it. */
function byWords(
  takes: Extract<Takes, { kind: "done" | "vote" }>,
  own: Own,
  words: string,
  elsewhere: readonly string[],
  reader: Reader,
): DeedRead | NotRead {
  const sets = deedWords(takes);
  const here = { t: words, ...telling(words, sets) };
  const told = [here, ...elsewhere.map((t) => ({ t, ...telling(t, sets) }))].filter((x) => x.any);
  if (!here.any) return not("says_nothing");
  // That a vote was lost is held to fewer words: what was taken off the consent calendar may have been decided apart.
  const purpose = takes.kind === "vote" && told.some((x) => x.ways.some((w) => !w.did)) ? "undone" : "told";
  const sentences = told.flatMap((x) => unknownIn(x.t, purpose, own, reader));
  if (sentences.length > 0) return not("words_unknown", sentences);
  const [way] = here.ways;
  if (!way) return not("says_nothing");
  const unsaid = unreadBeside(elsewhere, sets, takes.kind === "vote", way.did);
  if (unsaid.length > 0) return not("words_unknown", unsaid);
  if (takes.kind === "vote" && way.did && elsewhere.some((t) => tellsCount(t) && countDenies(t, true)))
    return not("says_both");
  if (told.some((x) => (way.did && x.loose) || x.ways.some((w) => w.did !== way.did))) return not("says_both");
  if (takes.kind === "vote" && told.some((x) => countDenies(x.t, way.did))) return not("says_both");
  return { did: way.did, value: { words: way.phrase } };
}

/** The names that a document gives itself, and the sentences in which one stands among words that aren't known. */
function namesIn(takes: Extract<Takes, { kind: "named" }>, own: Own, texts: readonly string[], reader: Reader) {
  const seen = new Map<string, { readonly yes: boolean; readonly words: string }>();
  const sentences: string[] = [];
  for (const t of texts) {
    const found = hits(t, { yes: takes.yes, no: takes.no });
    if (found.length > 0) sentences.push(...unknownIn(t, "headed", own, reader));
    for (const h of found) seen.set(`${h.of} ${h.phrase}`, { yes: h.of === "yes", words: h.phrase });
  }
  return { names: sentences.length > 0 ? [] : [...seen.values()], sentences };
}

/** Reads a vote by its counts, against the share that the rule asks for. The counts are of what the passage says was
 *  voted on, carried or lost: without that they tell nothing. */
function byCounts(
  takes: Extract<Takes, { kind: "vote" }>,
  own: Own,
  { shows, votes }: Laid,
  elsewhere: readonly string[],
  reader: Reader,
): DeedRead | NotRead {
  const share = takes.share as NonNullable<typeof takes.share>;
  const { any, ways } = telling(shows.words, deedWords(takes));
  if (!votes || !any) return not("says_nothing");
  const sentences = unknownIn(shows.words, "told", own, reader);
  if (sentences.length > 0) return not("words_unknown", sentences);
  const present = share.of === "present" ? (votes.present ? reader.count(votes.present.words) : null) : 0;
  const [inFavor, against] = [reader.count(votes.inFavor.words), reader.count(votes.against.words)];
  if (inFavor === "several" || against === "several" || present === "several") return not("says_several");
  if (inFavor === null || against === null || present === null) return not("says_nothing");
  const cast = inFavor + against;
  const outOf = share.of === "voting" ? cast : share.of === "present" ? present : share.of.seats;
  // Counts that can't stand together tell nothing.
  if (outOf === 0 || cast > outOf) return not("says_several");
  const [part, whole] = share.part;
  const did = share.stands === "more_than" ? inFavor * whole > part * outOf : inFavor * whole >= part * outOf;
  // The counts carry what the passage says was lost: they are of another vote.
  if (did && ways.some((w) => !w.did)) return not("says_both");
  // Nor was a thing carried by no more than were against it, whatever share is asked for.
  if (ways.some((w) => (w.did && inFavor <= against) || countDenies(shows.words, w.did))) return not("says_both");
  // Elsewhere in a document of one act: another count, or words that tell otherwise or can't be read.
  const sets = deedWords(takes);
  const told = elsewhere.filter((t) => telling(t, sets).any);
  const unread = [
    ...told.flatMap((t) => unknownIn(t, "told", own, reader)),
    ...unreadBeside(elsewhere, sets, true, did),
  ];
  if (unread.length > 0) return not("words_unknown", unread);
  const other = (t: string) =>
    tellsCount(t) && countsIn(t).some(([a, n]) => a !== inFavor || (n ?? against) !== against);
  if (elsewhere.some(other) || told.some((t) => did && telling(t, sets).ways.some((w) => !w.did)))
    return not("says_both");
  return { did, value: { votes: { inFavor, against, outOf } } };
}

function found(q: RuleQuestion, kind: SettlingInTurn, laid: Laid, reader: Reader): Found {
  const { takes } = q;
  const own = ownOf(q);
  const elsewhere = kind.ofOneAct ? laid.elsewhere.map((e) => e.words) : [];
  const texts = [laid.shows.words, ...elsewhere];
  switch (takes.kind) {
    case "figure": {
      const { values, unsettled, sentences } = figuresIn(texts, own, reader);
      const why = unsettled ? "figure_unsettled" : values.length === 0 ? "says_nothing" : null;
      return { ...none, figures: values, why, sentences };
    }
    case "day": {
      const { values, unsettled, sentences } = daysIn(texts, own, reader);
      const { dated } = laid.of;
      if (values.length === 0 && !unsettled && kind.gives === "by_then" && dated)
        return { ...none, days: [dated], why: null };
      const why = unsettled ? "day_unsettled" : values.length === 0 ? "says_nothing" : null;
      return { ...none, days: values, why, sentences };
    }
    case "named": {
      const { names, sentences } = namesIn(takes, own, texts, reader);
      const why = sentences.length > 0 ? "words_unknown" : names.length === 0 ? "says_nothing" : null;
      return { ...none, names, why, sentences };
    }
    case "done":
    case "vote": {
      const read =
        takes.kind === "vote" && takes.share
          ? byCounts(takes, own, laid, elsewhere, reader)
          : byWords(takes, own, laid.shows.words, elsewhere, reader);
      if ("why" in read) return { ...none, ...read };
      const apart = laid.day ? unknownIn(laid.day.words, "dayOf", own, reader) : [];
      const given = [laid.shows, ...(laid.day ? [laid.day] : [])].flatMap((w) => reader.daysOfDeed(w.words, own));
      const all = different(given, (d) => d);
      const unsettled = all.unsettled || apart.length > 0;
      // The day matters only where the question holds it against another, or it orders several of them.
      const asked = takes.test !== null;
      if (asked && unsettled) return { ...none, why: "day_unsettled", sentences: apart };
      if (asked && all.values.length > 1) return { ...none, why: "says_several" };
      const its = !unsettled && all.values.length === 1 ? (all.values[0] as Day) : null;
      const day = its ?? (kind.gives === "by_then" && given.length === 0 ? laid.of.dated : null);
      return { ...none, deed: { ...read, day }, why: null };
    }
    default:
      return { ...none, why: "not_that_document" };
  }
}

export const unread: Readonly<Record<ReadThrough, NotReadCode | null>> = {
  whole: null,
  unchecked: "text_unchecked",
  part: "read_in_part",
};

/** Reads one thing laid before a question. */
export function readOne(q: RuleQuestion, laid: Laid, reader: Reader): Read {
  const rank = q.settledBy.findIndex((s) => s.document === laid.of.as);
  const kind = q.settledBy[rank];
  const off = (why: NotReadCode, aside = false, at = rank): Read => ({
    ...{ ...none, laid, rank: at },
    ...{ byThen: false, why, aside },
  });
  if (laid.of.copy === null) return off("no_copy", true);
  if (!kind) return off("not_that_document");
  const code = documentCode(laid.of, kind);
  // One without the words of its kind isn't of that kind, whoever says so: it is passed over by no kind that counts more.
  const isNone = code?.why === "not_that_document" || code?.why === "kind_not_shown";
  if (code) return off(code.why, code.aside, isNone ? -1 : rank);
  if (kind.ofOneAct && unread[laid.through ?? "part"]) return off(unread[laid.through ?? "part"] as NotReadCode);
  const rests: (WordsRead | null)[] = [laid.shows, laid.day, ...(kind.ofOneAct ? laid.elsewhere : [])];
  if (laid.votes) rests.push(laid.votes.inFavor, laid.votes.against, laid.votes.present);
  if (rests.some((w) => w?.text === "machine")) return off("text_unchecked");
  return { laid, rank, byThen: kind.gives === "by_then", aside: false, ...found(q, kind, laid, reader) };
}

/** What a sample of a list reads as, by its words alone. */
export function readSample(q: RuleQuestion, words: string, reader: Reader): SampleRead {
  const { takes } = q;
  const own = ownOf(q);
  switch (takes.kind) {
    case "figure": {
      const { values, unsettled } = figuresIn([words], own, reader);
      return !unsettled && values.length === 1 ? { figure: values[0] as Figure } : null;
    }
    case "day": {
      const { values, unsettled } = daysIn([words], own, reader);
      return !unsettled && values.length === 1 ? { day: values[0] as Day } : null;
    }
    case "named": {
      const of = new Set(namesIn(takes, own, [words], reader).names.map((n) => n.yes));
      return of.size === 1 ? (of.has(true) ? "yes" : "no") : null;
    }
    case "done":
    case "vote": {
      if (takes.kind === "vote" && takes.share) return null;
      const read = byWords(takes, own, words, [], reader);
      return "why" in read ? null : read.did ? "yes" : "no";
    }
    default:
      return null;
  }
}
