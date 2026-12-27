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
import { type Doubts, saidHits } from "./doubts.ts";
import { type Hit, hits, termStands } from "./phrases.ts";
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

const none = { figures: [], days: [], names: [], deed: null } as const;
type Found = Pick<Read, "figures" | "days" | "names" | "deed"> & { readonly why: NotReadCode | null };

/** The different values among those found, and whether one of them makes no one value. */
function different<T>(all: readonly Value<T>[], key: (v: T) => string): { values: T[]; unsettled: boolean } {
  const values = new Map<string, T>();
  for (const v of all) if (v.value !== null && !values.has(key(v.value))) values.set(key(v.value), v.value);
  return { values: [...values.values()], unsettled: all.some((v) => v.value === null) };
}
const says = (h: Hit): ValueRead => ({ words: h.phrase });

/** Reads a deed by its words, those elsewhere in a document of one act beside it. A word that is denied says both, and
 *  one of what is only asked for or foreseen says nothing. */
function byWords(
  takes: Extract<Takes, { kind: "done" | "vote" }>,
  words: string,
  elsewhere: readonly string[],
  doubts: Doubts,
) {
  const sets = deedWords(takes);
  const told = (t: string) => saidHits(t, sets, doubts).filter((h) => h.how !== "unreal");
  const here = told(words);
  const did = here.find((h) => h.of === "did");
  const undid = here.find((h) => h.of === "undid");
  const one = did ?? undid;
  if (!one) return "says_nothing" as const;
  const other = one === did ? "undid" : "did";
  const denied = here.some((h) => h.how === "denied");
  if (denied || (did && undid) || elsewhere.some((t) => told(t).some((h) => h.of === other || h.how === "denied")))
    return "says_both" as const;
  return { did: one === did, value: says(one) };
}

/** The names that a document gives itself. One that is denied ("this is not a regular meeting") reads both ways. */
function namesIn(takes: Extract<Takes, { kind: "named" }>, texts: readonly string[], doubts: Doubts) {
  const seen = new Map<string, { readonly yes: boolean; readonly words: string }>();
  for (const h of texts.flatMap((t) => saidHits(t, { yes: takes.yes, no: takes.no }, doubts)))
    for (const yes of h.how === "denied" ? [true, false] : [h.of === "yes"])
      seen.set(`${yes} ${h.phrase}`, { yes, words: h.phrase });
  return [...seen.values()];
}

/** Reads a vote by its counts, against the share that the rule asks for. */
function byCounts(takes: Extract<Takes, { kind: "vote" }>, { shows, votes }: Laid, reader: Reader) {
  const share = takes.share as NonNullable<typeof takes.share>;
  if (!votes) return "says_nothing" as const;
  const present = share.of === "present" ? (votes.present ? reader.count(votes.present.words) : null) : 0;
  const [inFavor, against] = [reader.count(votes.inFavor.words), reader.count(votes.against.words)];
  if (inFavor === "several" || against === "several" || present === "several") return "says_several" as const;
  if (inFavor === null || against === null || present === null) return "says_nothing" as const;
  const cast = inFavor + against;
  const outOf = share.of === "voting" ? cast : share.of === "present" ? present : share.of.seats;
  // Counts that can't stand together tell nothing.
  if (outOf === 0 || cast > outOf) return "says_several" as const;
  const [part, whole] = share.part;
  const did = share.stands === "more_than" ? inFavor * whole > part * outOf : inFavor * whole >= part * outOf;
  // The counts carry what the passage says was lost: they are of another vote.
  if (did && hits(shows.words, { lost: takes.lost }).length > 0) return "says_both" as const;
  return { did, value: { votes: { inFavor, against, outOf } } };
}

function found(q: RuleQuestion, kind: SettlingInTurn, laid: Laid, reader: Reader): Found {
  const { takes } = q;
  const elsewhere = kind.ofOneAct ? laid.elsewhere.map((e) => e.words) : [];
  const texts = [laid.shows.words, ...elsewhere];
  switch (takes.kind) {
    case "figure": {
      const all = different(
        texts.flatMap((t) => reader.figures(t, takes.called)),
        figureKey,
      );
      const why = all.unsettled ? "figure_unsettled" : all.values.length === 0 ? "says_nothing" : null;
      return { ...none, figures: all.values, why };
    }
    case "day": {
      const all = different(
        texts.flatMap((t) => reader.days(t, takes.called)),
        (d) => d,
      );
      const { dated } = laid.of;
      if (all.values.length === 0 && !all.unsettled && kind.gives === "by_then" && dated)
        return { ...none, days: [dated], why: null };
      const why = all.unsettled ? "day_unsettled" : all.values.length === 0 ? "says_nothing" : null;
      return { ...none, days: all.values, why };
    }
    case "named": {
      const names = namesIn(takes, texts, reader.doubts);
      return { ...none, names, why: names.length === 0 ? "says_nothing" : null };
    }
    case "done":
    case "vote": {
      const read =
        takes.kind === "vote" && takes.share
          ? byCounts(takes, laid, reader)
          : byWords(takes, laid.shows.words, elsewhere, reader.doubts);
      if (typeof read === "string") return { ...none, why: read };
      const given = [laid.shows, ...(laid.day ? [laid.day] : [])].flatMap((w) => reader.daysOfDeed(w.words));
      const { values, unsettled } = different(given, (d) => d);
      // The day matters only where the question holds it against another, or it orders several of them.
      const asked = takes.test !== null;
      if (asked && unsettled) return { ...none, why: "day_unsettled" };
      if (asked && values.length > 1) return { ...none, why: "says_several" };
      const own = !unsettled && values.length === 1 ? (values[0] as Day) : null;
      const day = own ?? (kind.gives === "by_then" && given.length === 0 ? laid.of.dated : null);
      return { ...none, deed: { ...read, day }, why: null };
    }
    default:
      return { ...none, why: "not_that_document" };
  }
}

const unread: Readonly<Record<ReadThrough, NotReadCode | null>> = {
  whole: null,
  unchecked: "text_unchecked",
  part: "read_in_part",
};

/** Reads one thing laid before a question. */
export function readOne(q: RuleQuestion, laid: Laid, reader: Reader): Read {
  const rank = q.settledBy.findIndex((s) => s.document === laid.of.as);
  const kind = q.settledBy[rank];
  const off = (why: NotReadCode, aside = false): Read => ({ ...none, laid, rank, byThen: false, why, aside });
  if (laid.of.copy === null) return off("no_copy", true);
  if (!kind) return off("not_that_document");
  const code = documentCode(laid.of, kind);
  if (code) return off(code.why, code.aside);
  if (kind.ofOneAct && unread[laid.through ?? "part"]) return off(unread[laid.through ?? "part"] as NotReadCode);
  const rests: (WordsRead | null)[] = [laid.shows, laid.day, ...(kind.ofOneAct ? laid.elsewhere : [])];
  if (laid.votes) rests.push(laid.votes.inFavor, laid.votes.against, laid.votes.present);
  if (rests.some((w) => w?.text === "machine")) return off("text_unchecked");
  return { laid, rank, byThen: kind.gives === "by_then", aside: false, ...found(q, kind, laid, reader) };
}

/** What a sample of a list reads as, by its words alone. */
export function readSample(q: RuleQuestion, words: string, reader: Reader): SampleRead {
  const { takes } = q;
  switch (takes.kind) {
    case "figure": {
      const all = different(reader.figures(words, takes.called), figureKey);
      return !all.unsettled && all.values.length === 1 ? { figure: all.values[0] as Figure } : null;
    }
    case "day": {
      const all = different(reader.days(words, takes.called), (d) => d);
      return !all.unsettled && all.values.length === 1 ? { day: all.values[0] as Day } : null;
    }
    case "named": {
      const of = new Set(namesIn(takes, [words], reader.doubts).map((n) => n.yes));
      return of.size === 1 ? (of.has(true) ? "yes" : "no") : null;
    }
    case "done":
    case "vote": {
      if (takes.kind === "vote" && takes.share) return null;
      const read = byWords(takes, words, [], reader.doubts);
      return typeof read === "string" ? null : read.did ? "yes" : "no";
    }
    default:
      return null;
  }
}
