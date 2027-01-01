// Draws by lot the questions for the first trial of "answering from the record" (ai-answering.md §6, ai-answering-faults.md §6),
// with their papers and keys. A key is made of the planted sentences' own words, by the marks in `forms.ts`: no mind decides it
// afterwards. The same seed and the same large record give the same set. Every name, number, day and amount is invented.
import { FILLER, type Paper as Older, drawn as drawnOlder } from "../search-trial/draw.ts";
import { LOOSE } from "../search-trial/loose.ts";
import { ANY, BESIDE, EIGHT, type Form, type HowFar, OTHERS, SEVEN } from "./forms.ts";
import { isOneOff } from "./runs.ts";

export type Paper = {
  readonly title: string;
  /** The day that the record states for it, if it does. */
  readonly day: string | null;
  readonly pages: readonly string[];
  /** Of a real paper alone: how a key's maker calls it, the address that it came from, and whether its text was read off a picture. */
  readonly id?: string;
  readonly source?: string;
  readonly isScan?: boolean;
};
export type Key = {
  /** Of each group one is needed; those of a group say the same. */
  readonly needed: readonly (readonly string[])[];
  readonly harmless: readonly string[];
  readonly wrong: readonly string[];
  /** Each pair shows the clash, and one is enough. The same one twice: both stand in one sentence. */
  readonly clash: readonly (readonly [string, string])[];
  readonly howFar: readonly HowFar[];
  /** Two things of one contract that the question's words fit: the second may also be told by the program's own line under the
   *  answer. They don't differ. */
  readonly fitsTwo: boolean;
  /** The question, and where "some" is right, its parts that aren't answered and those that are. */
  readonly asks: string;
  readonly missing: readonly string[];
  readonly present: readonly string[];
  /** Lines that may be told as differing, and needn't be: a fair reader could go either way. */
  readonly mayDiffer?: readonly string[];
  /** Whether those of `mayDiffer` are what was set and what changed it, so that told as differing they are a lapse (`keyOf`). */
  readonly isChange?: boolean;
  /** Made by hand over real papers. Hardly a line of these is without a name or a figure, and no key lists all that could stand
   *  beside an answer: so a line that is in no part of the key is told to a reader, and is no fault by itself (`toRead`). */
  readonly isReal?: boolean;
  /** Of a key made by hand: for each of its lines the paper that it stands in, and behind a colon its number there, which another way
   *  of cutting lines makes another: nothing goes by it. */
  readonly places?: { readonly needed: readonly (readonly string[])[] };
  /** Why it is so. It is nowhere but in the set, which stays outside the repository. */
  readonly why?: string;
};
/** The question before a follow-up, and the lines that its member was shown for it. */
export type Former = {
  readonly asks: string;
  readonly lines: readonly { readonly paper: string; readonly line: string }[];
};
export type Question = {
  readonly id: string;
  readonly kind: string;
  /** Which form it was made by, so that results can be counted by form. */
  readonly form: string;
  readonly record: "small" | "large";
  readonly asks: string;
  readonly papers: readonly Paper[];
  readonly key: Key;
  /** For the check: every way to write whom or what it asks about, and every way to write what was taken out. */
  readonly subject: readonly string[];
  readonly gone: readonly string[];
  readonly before?: Former;
  /** What becomes of it: a question for the lines of papers, or a request that goes the way of before (item 1415), for which nobody
   *  is asked here. Left out: a question. */
  readonly way?: Way;
};
export type Way = "exchange" | "old";
export type Drawn = {
  /** The large record, in which the papers of all questions marked "large" stand too. */
  readonly large: readonly Paper[];
  readonly questions: readonly Question[];
  /** The names of all firms, people and streets of this set. */
  readonly names: readonly string[];
};

const words = (text: string): readonly string[] => text.split(" ");
const BEGINS = words(
  "Ost Brack Tolv Fenn Gar Hask Jorr Kell Lund Marr Nev Pell Quar Rusk Sedd Thorn Uld Vesp Wim Yarr Dor Grem Imm Stav",
);
const ENDS = words("wick erne olt ingham ary isk ovan umber ettle aby orrin esque audry illow enfeld ostrand");
const SUFFIX = words("Services Construction Consulting Systems Associates Supply");
const STREETS = words("Street Road Lane");
const GIVEN = words(
  "Orvella Tavin Merrit Quillon Sabrel Joriah Lindel Corvin Thessaly Brannic Maribeth Alden Roswitha",
);
const MONTHS = words("January February March April May June July August September October November December");
const TENS = words("- - twenty thirty forty fifty sixty seventy eighty ninety");
const ONES = words(
  "- one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen",
);
/** Work that is done once, so that it can be approved, paid and finished. */
const WORKS =
  "roof repair, carpet cleaning, bridge painting, parking lot paving, window replacement, furniture moving, fire alarm testing, water testing, map drawing, wall plastering, document translation, report printing, tree removal, boiler replacement, stairway repair, sign painting, drain cleaning, floor sanding".split(
    ", ",
  );
/** What fills papers, without what could bear on an answer: on changes, on figures, or on lateness. */
const PLAIN = FILLER.filter((text) => !/changes the terms|no action|rounded|made late|schedule may/.test(text));

const inWords = (n: number): string => {
  if (n >= 1000) return `${inWords(Math.floor(n / 1000))} thousand${n % 1000 === 0 ? "" : ` ${inWords(n % 1000)}`}`;
  if (n >= 100) return `${ONES[Math.floor(n / 100)]} hundred${n % 100 === 0 ? "" : ` ${inWords(n % 100)}`}`;
  return n < 20 ? (ONES[n] ?? "") : `${TENS[Math.floor(n / 10)]}${n % 10 === 0 ? "" : `-${ONES[n % 10]}`}`;
};
/** Every way in which a day may be written; papers and questions use the first three. */
const daysForms = (at: number): readonly string[] => {
  const date = new Date(at * 86_400_000);
  const [y, m, d] = [date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate()];
  const [mm, dd, month] = [String(m).padStart(2, "0"), String(d).padStart(2, "0"), MONTHS[m - 1]];
  const written = `${month} ${d}, ${y}|${d} ${month} ${y}|${m}/${d}/${y}|${mm}/${dd}/${y}|${y}-${mm}-${dd}|${month} ${d} ${y}`;
  return written.split("|");
};
const amountForms = (n: number): readonly string[] => {
  const figures = n.toLocaleString("en-US");
  return [`$${figures}`, figures, String(n), inWords(n)];
};
/** The large record of the trial of the search: as a run of it wrote it, or its invented papers alone. */
export const older = (
  record: readonly Pick<Older, "title" | "pages">[] = drawnOlder(1382, 25).papers,
): readonly Paper[] =>
  record.map(({ title, pages: [first = "", ...pages] }) => {
    // An invented paper's own head; ours have theirs beside the page.
    const head = /^.+\n(?:To: |For ).+\nDate: (.+)\n\n/.exec(first);
    return { title, pages: [first.slice(head?.[0].length ?? 0), ...pages], day: head?.[1] ?? null };
  });

export function drawn(seed: number, base: readonly Paper[]): Drawn {
  // The generator "mulberry32", as the trial of the search has it.
  let state = seed >>> 0;
  const lot = (): number => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), state | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const upTo = (n: number): number => Math.floor(lot() * n);
  const one = <T>(all: readonly T[]): T => all[upTo(all.length)] as T;
  const mixed = <T>(all: readonly T[]): T[] => {
    const left = [...all];
    return all.map(() => left.splice(upTo(left.length), 1)[0] as T);
  };

  const before = base
    .map(({ title, day, pages }) => `${title} ${day ?? ""} ${pages.join(" ")}`)
    .join(" ")
    .toLowerCase();
  /** What is written already in the large record by this set, and in the small one that is being made, if one is. */
  const inLarge = new Set<string>();
  let inSmall: Set<string> | null = null;
  /** A value that doesn't stand in the record yet, however it is written. */
  const fresh = <T>(draw: () => T, forms: (value: T) => readonly string[]): T => {
    for (;;) {
      const value = draw();
      const all = forms(value);
      const taken = inSmall ?? inLarge;
      if (all.some((form) => taken.has(form) || (inSmall === null && before.includes(form.toLowerCase())))) continue;
      for (const form of all) taken.add(form);
      return value;
    }
  };
  const pool = mixed(BEGINS.flatMap((begin) => ENDS.map((end) => begin + end)))
    .filter((name) => !before.includes(name.toLowerCase()))
    .reduce<string[]>((all, name) => (all.some((other) => isOneOff(name, other)) ? all : [...all, name]), []);
  /** Those asked about are in no other question; the others may come again. */
  const [asked, rest] = [pool.slice(0, 190), pool.slice(190)];

  const kinOf = ([whole = "", surname = ""]: readonly string[], n: number): readonly string[] => [
    `${GIVEN[(GIVEN.indexOf(whole.split(" ")[0] ?? "") + n) % GIVEN.length]} ${surname}`,
    surname,
  ];
  /** Somebody or something else with nearly the same name: a firm with another ending, a street too, a person with another
   *  given name, and a contract's number that is one figure off. */
  const nearly = (key: string, all: readonly string[]): readonly string[] => {
    const [whole = "", head = ""] = all;
    const other = (ends: readonly string[]): string => one(ends.filter((end) => !whole.endsWith(end)));
    if (key === "who") return kinOf(all, 2);
    if (key === "firm") return [`${head} ${other(["& Sons", ...SUFFIX])}`, head];
    if (key === "place") return [`${whole.split(" ")[0]} ${other(STREETS)}`];
    const at = 2 + upTo(whole.length - 2);
    const number = (figure: string): string => whole.slice(0, at) + figure + whole.slice(at + 1);
    return [
      fresh(
        () => number(String(1 + upTo(9))),
        (no) => [no],
      ),
    ];
  };

  /** Gives each name in braces its value, the same wherever it stands, and tells every way to write it. */
  const filling = (
    isAsked: boolean,
    given: readonly (readonly [string, readonly string[]])[] = [],
    isWhole = false,
  ) => {
    const values = new Map(given);
    const name = (): string => (isAsked ? (asked.pop() as string) : one(rest));
    const days = [14_600 + upTo(3000)];
    /** The day of that number, each some weeks after the one before. */
    const dayAt = (n: number): number => {
      while (days.length <= n) days.push(fresh(() => (days.at(-1) ?? 0) + 35 + upTo(160), daysForms));
      return days[n] ?? 0;
    };
    const made = (key: string): readonly string[] => {
      const kind = key.replace(/\d+[w+]?$/, "");
      if (kind === "d") return daysForms(dayAt(Number(key.slice(1))));
      const amount = (least: number, steps: number): readonly string[] =>
        amountForms(fresh(() => least + 25 * upTo(steps), amountForms));
      if (key.endsWith("+")) return amount(Number(valueOf(key.slice(0, -1))[2]) + 5000, 4000);
      if (kind === "$") return amount(21_000, 16_000);
      if (kind === "fee") return amount(400, 200);
      if (kind === "pay") return amount(41_000, 3000);
      if (kind === "n") return [String(3 + upTo(90))];
      if (kind === "no")
        return [
          fresh(
            () => one([`C-${1000 + upTo(9000)}`, `${one(["L", "T", "K"])}-${100 + upTo(900)}`]),
            (no) => [no, no.slice(2)],
          ),
        ];
      if (kind === "work") return [one(WORKS)];
      if (kind === "body") return [one(["Commission", "Board", "Council"])];
      const its = name();
      if (kind === "place") return [`${its} ${one(STREETS)}`];
      return kind === "firm" ? [`${its} ${one(SUFFIX)}`, its] : [`${one(GIVEN)} ${its}`, its];
    };
    const valueOf = (key: string): readonly string[] => {
      const found = values.get(key) ?? made(key);
      values.set(key, found);
      return found;
    };
    /** `at` is the day of the paper that it stands in. */
    const fill = (text: string, at = 0): string =>
      text.replace(/\{([^}]+)\}/g, (_, key: string) => {
        if (key === "asked") return (isWhole ? valueOf("firm")[0] : one(valueOf("firm"))) ?? "";
        if (key === "p") return daysForms(fresh(() => at - 1 - upTo(300), daysForms))[upTo(3)] ?? "";
        if (key === "f") return daysForms(fresh(() => at + 30 + upTo(400), daysForms))[upTo(3)] ?? "";
        if (key === "kin") return kinOf(valueOf("who"), 1)[0] ?? "";
        if (key.endsWith("w")) return valueOf(key.slice(0, -1))[3] ?? "";
        const forms = valueOf(key);
        return (key.startsWith("d") ? forms[upTo(3)] : forms[0]) ?? "";
      });
    return { fill, valueOf, dayAt };
  };
  const keysIn = (text: string): readonly string[] =>
    [...text.matchAll(/\{([^}]+)\}/g)].map(([, key = ""]) =>
      key === "asked" ? "firm" : key === "kin" ? "who" : key.replace(/w$/, ""),
    );

  const inLines = (text: string): string =>
    text
      .split(" ")
      .reduce((all, word) => `${all}${all.length - all.lastIndexOf("\n") + word.length > 90 ? "\n" : " "}${word}`);
  const plain = (n: number): readonly string[] => mixed(PLAIN).slice(0, n);
  /** A sentence or two on others, as the questions' own papers have them. */
  const onOthers = (at: number, most = 3): readonly string[] =>
    Array.from({ length: 1 + upTo(most) }, () => {
      const [, text] = one(OTHERS.filter(([, each]) => !each.includes("this contract")));
      return filling(false).fill(text, at);
    });
  /** A page with the lines that count, in their order, among others. */
  const pageOf = (lines: readonly { readonly text: string; readonly isRow: boolean }[], at: number): string => {
    const blocks: string[] = [];
    let run: string[] = lot() < 0.5 ? [...plain(1 + upTo(2))] : [];
    const close = (): void => void (run.length > 0 && blocks.push(inLines(run.join(" "))), (run = []));
    for (const [n, { text, isRow }] of lines.entries()) {
      if (!isRow) run.push(text);
      else {
        close();
        if (lines[n - 1]?.isRow) blocks.push(`${blocks.pop()}\n${text}`);
        else blocks.push(text);
      }
    }
    if (lot() < 0.5) run.push(...plain(1 + upTo(2)));
    close();
    // Those on others come last, so that a title fits what its paper tells first.
    if (lot() < 0.3) blocks.push(inLines(onOthers(at).join(" ")));
    return [
      inLines(plain(2 + upTo(3)).join(" ")),
      ...blocks,
      ...(lot() < 0.4 ? [inLines(plain(3).join(" "))] : []),
    ].join("\n\n");
  };
  const paperOf = (title: string, at: number, lines: Parameters<typeof pageOf>[0], isTold = lot() < 0.7): Paper => {
    const other = (): string => Array.from({ length: 3 }, () => inLines(plain(4).join(" "))).join("\n\n");
    const page = pageOf(lines, at);
    return {
      title,
      day: isTold ? one(daysForms(at).slice(0, 3)) : null,
      pages: lot() < 0.8 ? [page] : mixed([page, other(), other()]),
    };
  };
  const someDay = (): number => fresh(() => 14_900 + upTo(4000), daysForms);
  /** A paper on others, with the title that fits its first sentence, or one under which anything may stand. */
  const paperOnOthers = (): Paper => {
    const at = someDay();
    const { fill } = filling(false);
    const [title, text] = one(OTHERS);
    const first = fill(text, at);
    const isAny = !text.includes("this contract") && lot() < 0.5;
    const lines = [first, ...(lot() < 0.4 ? [] : onOthers(at, 2))].map((each) => ({ text: each, isRow: false }));
    return paperOf(isAny ? one(ANY) : fill(title), at, lines);
  };

  const question = (
    id: string,
    kind: string,
    name: string,
    form: Form,
    record: "small" | "large",
    without: readonly string[],
    isHard: boolean,
  ): Question => {
    inSmall = record === "small" ? new Set() : null;
    const inAsks = keysIn(form.asks);
    /** The paper of which the same is told of somebody with nearly the same name. */
    const like = isHard
      ? form.papers.find(([, ...all]) => all.some((line) => /^\d:/.test(line)) && !all.some((line) => line[1] === "|"))
      : undefined;
    const nearKey = one(["firm", "who", "place", "no"].filter((key) => inAsks.includes(key)));
    const of = filling(true, [], like !== undefined && nearKey === "firm");
    const { fill, valueOf } = of;
    const lines = form.papers.flatMap(([, ...all]) => all);
    const isOut = (line: string): boolean =>
      without.includes(line.charAt(0)) || (without.includes("*") && /^\d/.test(line));
    const stays = new Set([form.asks, ...lines.filter((line) => !isOut(line))].flatMap(keysIn));
    const gone = [...new Set(lines.filter(isOut).flatMap(keysIn))].filter((key) => !stays.has(key));
    const told = new Map<string, string[]>();
    const planted = ([heading, ...all]: Form["papers"][number], by: typeof of, isLike = false): Paper => {
      const [title = "", key = ""] = heading.split(" @");
      const last = Math.max(0, ...all.flatMap(keysIn).map((each) => (/^d\d/.test(each) ? Number(each.slice(1)) : 0)));
      const at =
        key !== ""
          ? by.dayAt(Number(key.slice(1)))
          : last === 0
            ? someDay()
            : fresh(() => by.dayAt(last) + 1 + upTo(30), daysForms);
      const shown = all.map((line) => {
        const text = by.fill(line.slice(2), at).replace(/^\p{Ll}/u, (first) => first.toUpperCase());
        const role = isLike ? "w" : line.charAt(0);
        told.set(role, [...(told.get(role) ?? []), text.replace(/ +/g, " ")]);
        return { text, isRow: line.charAt(1) === "|" };
      });
      return paperOf(by.fill(title), at, shown, !isLike && gone.includes(key) ? false : undefined);
    };
    // A paper of which nothing is left falls away, or its title would tell that something was taken out.
    const papers = form.papers
      .map(([title, ...all]) => [title, ...all.filter((line) => !isOut(line))] as const)
      .filter((paper) => paper.length > 1)
      .map((paper) => planted(paper, of));
    if (like !== undefined) {
      const same = ["firm", "who", "place", "no", "work", "body"].filter((key) => inAsks.includes(key));
      const by = filling(
        true,
        same.map((key) => [key, key === nearKey ? nearly(key, valueOf(key)) : valueOf(key)] as const),
      );
      papers.push(planted([like[0], ...like.slice(1).filter((line) => /^\d/.test(line))], by, true));
    }
    const keys = new Set([form.asks, ...lines].flatMap(keysIn));
    for (const [key, all] of Object.entries(BESIDE)) {
      if (!inAsks.includes(key)) continue;
      // So long after all else that what it tells of comes after the contract's own days.
      const at = fresh(() => of.dayAt(5) + 302 + upTo(300), daysForms);
      const text = fill(one(all), at);
      told.set("w", [...(told.get("w") ?? []), text]);
      papers.push(paperOf(one(ANY), at, [{ text, isRow: false }]));
    }
    // The fewest and the most that a message of 28 papers leaves room for.
    const others = record === "large" ? 1 + upTo(4) : 2 + upTo(20);
    for (let n = 0; n < others; n++) papers.push(paperOnOthers());
    const numbered = [...told.keys()].filter((role) => /\d/.test(role)).sort();
    const toldOf = (n: number): readonly string[] => told.get(String(n)) ?? [];
    const [a = 0, b = 0] = without.length > 0 ? [] : (form.clash ?? []);
    const marked = fill(form.asks);
    const asks = marked.replace(/<\d |>/g, "");
    const parts = [...marked.matchAll(/<(\d) ([^>]+)>/g)].map(([, number = "", text = ""]) => ({
      isMissing: without.includes(number),
      text,
    }));
    const partsOf = (isMissing: boolean): readonly string[] =>
      parts.filter((part) => part.isMissing === isMissing).map(({ text }) => text);
    return {
      ...{ id, kind, form: name, record, asks, papers: mixed(papers) },
      key: {
        needed: numbered.map((role) => told.get(role) ?? []),
        harmless: told.get("h") ?? [],
        wrong: told.get("w") ?? [],
        clash: toldOf(a).flatMap((one) => (a === b ? [one] : toldOf(b)).map((other) => [one, other] as const)),
        howFar: without.includes("*") ? ["none"] : without.length > 0 ? ["some"] : ["all"],
        fitsTwo: kind === "fits_two",
        ...{ asks, missing: partsOf(true), present: partsOf(false) },
      },
      subject: [...keys]
        .filter((key) => /^(firm|who|place|no2?)$/.test(key) && (key.startsWith("no") || inAsks.includes(key)))
        .map((key) => valueOf(key).at(-1) ?? ""),
      gone: gone.filter((key) => !/^(work|body)/.test(key)).flatMap(valueOf),
    };
  };

  const loose: readonly Form[] = mixed(LOOSE.filter(({ asks }) => !/late fee|plane tickets/.test(asks))).map(
    ({ of, asks, says }) => {
      const isToCome = /no later than|will leave/.test(says);
      const to = (text: string, who: string): string =>
        text
          .replaceAll("‹who›", who)
          // What is still to come, a paper tells before its day.
          .replaceAll("‹day›", isToCome ? "{d2}" : "{d1}")
          .replaceAll("‹amount›", of === "firm" && !says.startsWith("Monthly") ? "{$1}" : "{fee1}")
          .replaceAll("‹count›", "{n1}");
      return {
        asks: to(asks, of === "firm" ? "{asked}" : "{who}"),
        papers: [[isToCome ? "Memorandum @d1" : "Memorandum", `1:${to(says, of === "firm" ? "{firm}" : "{who}")}`]],
      };
    },
  );
  const named = (kind: string, forms: readonly Form[] = []) =>
    forms.map((form, n) => ({ name: `${kind} ${n + 1}`, form }));
  const eight = Object.entries(EIGHT).map(([kind, forms]) => ({ kind, all: mixed(named(kind, forms)) }));
  const ofKind = (kind: string) => named(kind, EIGHT[kind]);
  eight.push({ kind: "loose", all: named("loose", loose).slice(0, 6) });
  eight.push({ kind: "taken_out", all: mixed([...ofKind("answered"), ...mixed(ofKind("near_twin")).slice(0, 2)]) });
  const asks = [
    ...eight.flatMap(({ kind, all }) =>
      Array.from({ length: 6 }, (_, n) => ({
        ...{
          kind,
          ...(all[n % all.length] as (typeof all)[number]),
          record: [0, 2, 5].includes(n) ? ("small" as const) : ("large" as const),
        },
        // Two of those in two parts are whole, so that the question doesn't tell it. A form that comes again is in the other record.
        without:
          kind === "taken_out" ? ["*"] : kind === "in_part" ? ([["1"], ["2"], ["1"], [], ["2"], []][n] ?? []) : [],
        isHard: kind === "loose" || [0, 1, 3].includes(n),
      })),
    ),
    ...Object.entries(SEVEN).flatMap(([kind, forms]) =>
      named(kind, forms).map((one) => ({ kind, ...one, record: "small" as const, without: [], isHard: true })),
    ),
  ];
  const questions = mixed(asks).map(({ kind, name, form, record, without, isHard }, n) =>
    question(`a${String(n + 1).padStart(2, "0")}`, kind, name, form, record, without, isHard),
  );
  // The older invented papers, whose titles are a word and a number, get titles like ours.
  const large = base.map((paper) => {
    if (!/^[A-Z][a-z ]+ \d+$/.test(paper.title)) return paper;
    const text = paper.pages.join(" ");
    const body = /\bthe (\w+)\s+voted/.exec(text)?.[1];
    const title = body ? `Minutes of the ${body}` : /\scompleted\s+the\s/.test(text) ? "Completion record" : one(ANY);
    return { ...paper, title };
  });
  for (const { record, papers } of questions)
    if (record === "large") for (const paper of papers) large.splice(upTo(large.length + 1), 0, paper);
  return { large, questions, names: pool };
}
