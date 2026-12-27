// Where words that a list asks for stand and don't say it: "not yet approved", "if approved", "$45,000 per year", "the
// request that it be withdrawn was denied". What is doubtful by them is never read as one thing: it comes to not known.
// They are this package's own, by language; of a language that has none here everything is doubtful, and nothing is read.
import type { Jurisdiction } from "@civicsmith/found-civil-time";
import { type Hit, hits } from "./phrases.ts";

/** A pattern of whole words. */
const any = (...words: readonly string[]) => String.raw`(?<![\p{L}\p{N}])(?:${words.join("|")})(?![\p{L}\p{N}])`;
const re = (source: string) => new RegExp(source, "iu");
/** One that stands at the end of what is before a place, or at the start of what is after it. */
const ending = (...words: readonly string[]) => re(`${any(...words)}[\\s:(]*$`);
const starting = (...words: readonly string[]) => re(`^[\\s,()]*${any(...words)}`);

const LINKS = ["was", "were", "is", "are", "has been", "have been", "had been", "has", "had", "have"];
const JOINERS = [
  ..."and but or nor while whereas whereupon then before after until when once if unless because since as so".split(
    " ",
  ),
  ..."that which who whose what instead except besides together".split(" "),
];
const NEGATORS = [
  "not",
  "never",
  "neither",
  "nor",
  "cannot",
  "without",
  String.raw`no(?!\.|\s+\p{N})`,
  String.raw`\p{L}+n['’]t`,
];

type Words = {
  readonly negator: RegExp;
  /** Words that part what is denied from what follows. */
  readonly parts: RegExp;
  /** Before a deed: that it is asked for, foreseen or a condition, and not told. */
  readonly unreal: RegExp;
  /** A motion that is another than to do the thing: to deny it, to continue it, to amend it. Up to the end of what is
   *  before a deed, or from the start of what is after it. */
  readonly otherMotion: string;
  readonly joiner: RegExp;
  /** A verb that ties what was before it to what follows, at the end or the start of a stretch. */
  readonly linked: RegExp;
  readonly link: RegExp;
  /** What may stand between an act's name and what was done with it, without a verb. */
  readonly bare: RegExp;
  /** In a sentence that names the act: something other than the act itself was put, asked for or taken up; or the act
   *  comes back the same day. */
  readonly aside: RegExp;
  /** The votes counted. */
  readonly tally: RegExp;
  /** Words by which any vote is told to have carried, whether or not the list has them. */
  readonly carrying: readonly string[];
  /** Directly before an amount: that the amount is not the one, but more, less or a part of it. */
  readonly besideAmount: RegExp;
  /** Directly after one: a rate, or something added. */
  readonly rate: RegExp;
  /** Between two amounts or days, directly before the second: that they belong together. */
  readonly together: RegExp;
  /** Directly before a day: that it bounds the day and isn't it. */
  readonly besideDay: RegExp;
};

const WORDS: { readonly [language: string]: Words } = {
  en: {
    negator: re(`^(?:${NEGATORS.join("|")})$`),
    parts: /^(?:and|but|then)$/iu,
    unreal: /(?<![\p{L}\p{N}])(?:be|if|when|once|unless|until|whether)(?:\s+\p{L}+ly)?\s+$/iu,
    otherMotion: String.raw`${any("motion", "moved", "voted?", "requests?", "proposal")}[^.;]{0,60}?${any("to")}\s+(?:\p{L}+ly\s+)?${any(
      ..."deny reject continue table postpone defer amend reconsider refer delay rescind withdraw substitute".split(
        " ",
      ),
      ..."waive extend close reopen hear repeal revoke".split(" "),
    )}`,
    joiner: re(any(...JOINERS, ...NEGATORS)),
    linked: ending(...LINKS),
    link: re(any(...LINKS)),
    bare: /^(?:[^\p{L}\p{N}]|(?<!\p{L})(?:the|a|an|with|by|to|for|of|no|number)(?!\p{L}))*$/iu,
    aside: re(
      any(
        ..."amend(?:ed|ing|ments?)? substitutes? table reconsider(?:ation|ed)? requests? requested appeals? protests?".split(
          " ",
        ),
        ..."continue postpone defer delay withdraw waive reopen close extend refer consent calendar later".split(" "),
        ..."recess today tonight reintroduced resumed returned".split(" "),
      ),
    ),
    tally: re(String.raw`[,(]?\s*${any("ayes?", "noes?", "nays?", "abstentions?", "absent", "excused")}\W{0,3}\d+\)?`),
    carrying: ["approved", "adopted", "passed", "carried", "awarded", "authorized", "ratified", "enacted", "prevailed"],
    besideAmount: ending(
      ..."by not than over above exceeds? exceeded exceeding under below from least minimum plus".split(" "),
      "excess of",
      "minimum of",
      "sum of",
      "total of",
    ),
    rate: starting(
      "(?:(?:in|for|during) )?(?:per|each|every|any|an?)",
      ..."annual annually yearly monthly weekly daily hourly quarterly plus less minus".split(" "),
      "in addition",
    ),
    together: ending("and", "or", "to", "plus", "through", "less", "minus", "another", "additional", "further"),
    besideDay: ending(..."by before after since until till than around about from".split(" ")),
  },
};

export type Doubts = Words | null;
export function doubtsOf(place: Jurisdiction): Doubts {
  const language = (place.view.language as { readonly value?: unknown } | undefined)?.value;
  return typeof language === "string" && Object.hasOwn(WORDS, language) ? (WORDS[language] as Words) : null;
}

/** Whether what stands at a place is denied, or said of another motion, or only asked for or foreseen; and from where the
 *  words say so. */
export type Said = { readonly how: "so" | "denied" | "unreal"; readonly start: number };
export function saidAt(text: string, at: number, w: Doubts): Said {
  if (!w) return { how: "denied", start: at };
  const from = Math.max(0, at - 100);
  const before = text
    .slice(from, at)
    .replace(/^.*(?:[.!?;:](?=\s)|[\r\n]\s*(?=[\p{Lu}\p{N}]))/su, (cut) => " ".repeat(cut.length));
  const unreal = w.unreal.exec(before);
  const other = re(w.otherMotion).exec(before);
  if (other && !unreal) return { how: "denied", start: from + other.index };
  let comma = false;
  const all = [...before.matchAll(/[\p{L}\p{N}'’-]+|,/gu)].reverse();
  for (let i = 0, seen = 0; i < all.length && seen < 4; i++) {
    const m = all[i] as RegExpMatchArray & { index: number };
    if (m[0] === ",") {
      comma = true;
      continue;
    }
    const no = /^no$/iu.test(m[0]);
    const denies = no ? !comma && !/^\s*\p{N}/u.test(before.slice(m.index + 2)) : w.negator.test(m[0]);
    if (denies) return { how: "denied", start: from + m.index };
    if (w.parts.test(m[0])) break;
    seen++;
  }
  return unreal ? { how: "unreal", start: from + unreal.index } : { how: "so", start: at };
}

/** A phrase found, with whether it is said to be so; one that isn't begins with the words that say that. */
export type SaidHit<S extends string> = Hit<S> & { readonly how: Said["how"] };
export const saidHits = <S extends string>(
  text: string,
  sets: Readonly<Record<S, readonly string[]>>,
  w: Doubts,
): SaidHit<S>[] =>
  hits(text, sets).map((h) => {
    const said = { ...h, ...saidAt(text, h.start, w) };
    const other = w && re(String.raw`^\s+(?:the|an?)\s+${w.otherMotion}`).exec(text.slice(h.end, h.end + 100));
    return other && said.how === "so" ? { ...said, how: "denied", end: h.end + other[0].length } : said;
  });

/** An item's own number, at the start of what is said of it. */
const ITEM = /^[^\p{L}\p{N}]*(?:\p{L}+\s+)?\p{N}{1,3}(?:\.\p{N}+)*[.,):]/u;
type Stretch = { readonly start: number; readonly end: number };
/** Whether, in one sentence, what `x` says is said of what `n` names and of nothing else, and the sentence says no more
 *  than that. `others` are the days in it and the act's other names, which part nothing. A sentence that has any other
 *  matter in it, or could have, isn't one. */
export function saysOf(text: string, n: Stretch, x: Stretch, others: readonly Stretch[], w: Doubts): boolean {
  if (!w) return false;
  const bare = others.reduce(
    (t, o) =>
      o.start >= x.end || o.end <= x.start ? t.slice(0, o.start) + " ".repeat(o.end - o.start) + t.slice(o.end) : t,
    text,
  );
  const busy = (s: string) => w.joiner.test(s) || w.link.test(s) || w.aside.test(s) || /,[^\p{L}]*\p{L}/u.test(s);
  if (x.end <= n.start)
    // "Withdrawn: 24-118", "The motion failed on 24-118".
    return w.bare.test(bare.slice(0, x.start).replace(ITEM, "")) && !busy(bare.slice(x.end));
  if (x.start < n.end) return false;
  const rest = bare.slice(x.end).replace(new RegExp(w.tally.source, "giu"), " ");
  if (busy(bare.slice(0, n.start).replace(ITEM, "")) || busy(rest)) return false;
  const between = bare.slice(n.end, x.start);
  if (w.bare.test(between)) return true;
  const own = w.link.exec(text.slice(x.start, x.end))?.index === 0;
  const linked = w.linked.exec(between);
  if (!own && !linked) return false;
  // What is told of the act in passing, between two commas, is not what is said of it.
  const body = between.slice(0, linked?.index ?? between.length).replace(/^\s*,[^,]*,\s*$/u, "");
  return !busy(body);
}
