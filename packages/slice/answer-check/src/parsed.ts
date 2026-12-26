// A sentence taken apart as far as it takes to tell whether another says the same: its words in the order of who does
// what to whom, what it denies, and what it allows, demands or leaves open.

import { type Numbered, numbersIn } from "./figures.ts";
import { plainly, wordsOf } from "./form.ts";
import type { WordLists } from "./lists/index.ts";
import type { Grammar } from "./lists/lists.ts";

/** A word that says something, that denies, or a figure or date, at its place in the order of the sentence. */
export type Token = {
  readonly is: "word" | "denies" | "number";
  readonly stem: string;
  readonly word: string;
  readonly number: Numbered | null;
  /** It has what follows for its own: "the mayor's aide". */
  readonly owns: boolean;
  /** It stands after "of", and says whose or what kind the word before that is: nothing is said of it alone. */
  readonly under: boolean;
  /** Words with nothing between them have one number here, and `ends` is the last of them. */
  readonly run: number;
  readonly ends: boolean;
  /** Which part of the sentence it is in, of those that say something each for itself. */
  readonly clause: number;
  readonly inside: boolean;
  /** What makes another of it, as "former" does of "mayor", or keeps a figure or a date from being the very one, as "up
   *  to" and "before" do; else "". */
  readonly narrowed: string;
  /** It names what is only to be done: "to approve", or "Approve the lease", as an agenda has it. */
  readonly todo: boolean;
  /** Its run only adds when, where, whose or with whom, so that the rest is said without it. */
  readonly placed: boolean;
  /** The word that says how it is added: "from", "to", "for"; one for those that only say when or where; else "". */
  readonly by: string;
  /** That word tells no more than the order does, so that it may be left out: "paid to Acme", "on March 3". */
  readonly slight: boolean;
  /** It says no more than where a thing stands: "appearing". */
  readonly stands: boolean;
  /** It is the first of a part of the sentence. */
  readonly starts: boolean;
  /** Which of the parts between commas and words such as "and" it is in, and whether one of those words begins that. */
  readonly chunk: number;
  /** It is one of those that "or" stands between. */
  readonly either: boolean;
  /** What stands before it is said to be this: "the mayor is a member". */
  readonly copula: boolean;
  /** Whether it tells of what was or of what is, as far as its clause says; `null` of what is only to be, or may. */
  readonly time: "past" | "present" | "plain" | null;
};
export type Parsed = {
  readonly tokens: readonly Token[];
  /** What is allowed, demanded or foretold, by clause. */
  readonly modals: readonly { readonly clause: number; readonly as: string }[];
  /** What keeps the whole of it from being said outright: a condition, who says it, that it was only tried. */
  readonly turns: ReadonlySet<string>;
  /** The first clause in which somebody is said to say something, `null` where none is: what stands in one before it is
   *  said by nobody else. */
  readonly saidFrom: number | null;
  /** It begins with what was done, and not with who did it. */
  readonly passive: boolean;
  /** Its parts between commas and words such as "and", in order: whether each begins with such a word, and whether it
   *  has a verb of its own, as far as words tell. */
  readonly chunks: readonly Chunk[];
};
export type Chunk = { readonly joined: boolean; readonly says: boolean };

type Item = {
  readonly at: "token" | "be" | "by" | "of" | "place" | "joint";
  readonly token: Token | null;
};

/** "The price of the contract" as "the contract's price", where nothing but the end or a word that is no verb of its own
 *  follows, so that it is plain how far the name goes. */
function turnedRound(items: readonly Item[]): Item[] {
  const own: Item[] = [];
  for (let n = 0; n < items.length; n++) {
    const item = items[n] as Item;
    const head = own.at(-1);
    let to = n + 1;
    while (items[to]?.token?.is === "word" && items[to]?.token?.run === items[n + 1]?.token?.run) to += 1;
    const held = items.slice(n + 1, to);
    const last = held.at(-1)?.token;
    const follows = items[to];
    if (item.at !== "of" || head?.token?.is !== "word" || !last || (follows !== undefined && follows.at === "token")) {
      own.push(item);
      continue;
    }
    own.splice(-1, 1, ...held.slice(0, -1), { at: "token", token: { ...last, owns: true, under: false } }, head);
    n = to - 1;
  }
  return own;
}

/** Puts a clause in the order of one who does, what is done, and to what: "the site was flooded by rain" and "rain
 *  flooded the site" are one. */
function ordered(items: readonly Item[], participle: (word: string) => boolean): Item[] {
  const own = items;
  const be = own.findIndex(({ at }, n) => {
    if (at !== "be") return false;
    const next = own.slice(n + 1).find((one) => one.token !== null && one.token.is !== "denies");
    return next?.token?.is === "word" && participle(next.token.word);
  });
  // A question puts it first: "was the grant spent".
  const asked = be === -1 && own[0]?.at === "be";
  const done = asked ? own.findLastIndex(({ token }) => token?.is === "word" && participle(token.word)) : -1;
  if (done !== -1)
    return [own[done] as Item, ...own.slice(1, done), ...own.slice(done + 1)].filter(({ token }) => token !== null);
  if (be === -1) return own.filter(({ token }) => token !== null);
  const verb = own.findIndex(({ token }, n) => n > be && token?.is === "word");
  const by = own.findIndex(({ at }, n) => n > verb && at === "by");
  let to = by === -1 ? own.length : by + 1;
  while (by !== -1 && to < own.length && own[to]?.at !== "place") to += 1;
  // "Must not be disclosed" denies what is done, as "shall not disclose" does.
  const isDenied = own[be - 1]?.token?.is === "denies";
  const named = own.slice(0, isDenied ? be - 1 : be);
  const doing = [...(isDenied ? own.slice(be - 1, be) : []), ...own.slice(be + 1, verb + 1)];
  const doer = by === -1 || own[by + 1]?.token?.is === "number" ? [] : own.slice(by + 1, to);
  const rest = doer.length > 0 ? [...own.slice(verb + 1, by), ...own.slice(to)] : own.slice(verb + 1);
  return [...doer, ...doing, ...named, ...rest].filter(({ token }) => token !== null);
}

/** Whether a word that may allow something names it here: "the building permit", where "the law permits" allows. */
function names(all: readonly { readonly word: string }[], n: number, grammar: Grammar): boolean {
  const word = all[n]?.word ?? "";
  if (!grammar.named.has(word)) return false;
  const before = all[n - 1]?.word ?? "";
  const next = all[n + 1]?.word ?? "";
  if (grammar.begins.has(before) || grammar.be.has(next)) return true;
  return !word.endsWith("s") && before !== "to" && !grammar.has.has(before) && !grammar.denies.has(before);
}

/** What keeps a figure or a date from being the very one: "up to", "before", "a month", "or more". */
function boundOf(low: string, { from, to }: Numbered, { bounds, rates }: Grammar): string {
  const before = bounds.exec(low.slice(0, from))?.[1]?.replace(/\s+/gu, " ") ?? "";
  const rate =
    rates
      .exec(low.slice(to))
      ?.slice(1)
      .find((one) => one !== undefined) ?? "";
  return `${before}${rate === "" ? "" : ` per ${rate}`}`.trim();
}

/** Where the words before a figure or a date are that keep it from being the very one. */
function boundAt(low: string, { from }: Numbered, { bounds }: Grammar): number {
  return bounds.exec(low.slice(0, from))?.index ?? from;
}

/** Whether a word at its place is a verb of what is only to be done. */
function todo(
  all: readonly { readonly word: string }[],
  n: number,
  { participle, begins, be, places }: Grammar,
): boolean {
  const word = all[n]?.word ?? "";
  const before = all[n - 1]?.word;
  if (before === "to") return true;
  if (before !== undefined && be.has(before) && all[n - 2]?.word === "to") return true;
  return n === 0 && !participle(word) && !places.has(word) && begins.has(all[1]?.word ?? "");
}

/** Whether a word stands for somebody or something here, and tells of nothing right after it: "this was signed", where
 *  "this lease" names the lease. */
function standsAlone(
  all: readonly { readonly word: string; readonly from: number; readonly to: number }[],
  n: number,
  low: string,
  grammar: Grammar,
): boolean {
  const { word = "", to = 0 } = all[n] ?? {};
  if (!grammar.standing.has(word)) return false;
  const next = all[n + 1];
  if (next === undefined || /[^\s"'\uE000]/u.test(low.slice(to, next.from))) return true;
  // "The money that was taken", "the lease which names Acme": there it is of the word before it.
  if (grammar.asides.has(word) || grammar.clauses.has(word)) {
    if (low.trimEnd().endsWith("?")) return false;
    // "The question is who signed the lease" tells of no question that signed it.
    return n === 0 ? word !== "that" : grammar.be.has(all[n - 1]?.word ?? "") && word !== "that";
  }
  return (
    !grammar.determines.has(word) ||
    grammar.isAux(next.word) ||
    grammar.isFinite(next.word) ||
    grammar.places.has(next.word)
  );
}

/** Takes a sentence in the one form, what of it counts, all where `null`, and whether "the price of the contract" is to
 *  be read as "the contract's price". */
export function parsed(
  text: string,
  lists: WordLists,
  inside: { readonly from: number; readonly to: number } | null = null,
  round = false,
): Parsed {
  const { grammar, joining } = lists;
  const low = plainly(text);
  const numbers = numbersIn(text);
  const modals: { clause: number; as: string }[] = [];
  const turns = new Set<string>();
  let saidFrom: number | null = null;
  const segments: Item[][] = [[]];
  let clause = 0;
  let run = 0;
  let last = 0;
  let beside = false;
  /** An "of" was read, and the run of words that follows one. */
  let after = false;
  let ofRun = -1;
  let counted = -1;
  /** What makes another of the next word. */
  let narrowed = "";
  let some = "";
  /** The run of words that follows one that says when, where or whose. */
  let placing = false;
  let adds = "";
  let placedRun = -1;
  /** The words before one that say of how many of its kind it tells. */
  let count = "";
  let tense: "past" | "present" | "perfect" | "open" | null = null;
  let isCopula = false;
  const chunks: { joined: boolean; says: boolean; runs: Set<number> }[] = [
    { joined: false, says: false, runs: new Set() },
  ];
  const either = new Set<number>();
  /** The clause or segment that the last word was in. */
  let started = -1;
  let parts = 0;
  const add = (item: Item): void => {
    segments.at(-1)?.push(item);
  };
  const cut = (): void => {
    beside = false;
    tense = null;
    isCopula = false;
    parts += 1;
    if ((segments.at(-1)?.length ?? 0) > 0) segments.push([]);
  };
  /** Whether the first of the segments, up to a comma, only says when or where. */
  let opening: number | null = null;
  if (/\?["')\s]*$/u.test(low)) turns.add("asks");
  if (grammar.conditions.test(low)) turns.add("if");

  const all = wordsOf(low);
  const named = [...low.matchAll(grammar.tellsWhich)].map((m) => ({ from: m.index, to: m.index + m[0].length }));
  for (const [n, { word, from, to }] of all.entries()) {
    const between = low.slice(last, from);
    last = to;
    // The comma within "$5,000" parts nothing.
    const isWithin = numbers.some((one) => one.from < from && one.to > from);
    if (!isWithin && /[,;:()|]| - /u.test(between)) {
      const next = all[n + 1]?.word ?? "";
      // "..., and $5 million was paid by the state" adds a statement as well.
      const counted = numbers.find((one) => one.from <= (all[n + 1]?.from ?? 0) && one.to > (all[n + 1]?.from ?? 0));
      const tells = counted !== undefined && grammar.isFinite(all.find((one) => one.from >= counted.to)?.word ?? "");
      if (/[;:]/u.test(between) || (grammar.adds.has(word) && (grammar.begins.has(next) || tells))) clause += 1;
      const first = segments[0]?.[0];
      if (segments.length === 1 && first?.at === "place") opening = 1;
      cut();
    } else if (!/^[\s"'\uE000]*$/u.test(between)) beside = false;

    const number = numbers.findIndex((one) => one.from <= from && one.to > from);
    const isJoined = grammar.adds.has(word) || grammar.alternatives.has(word);
    if (number === -1 || number !== counted) {
      if ((isJoined || /[,;:()|]| - /u.test(between)) && run > 0)
        chunks.push({ joined: isJoined, says: false, runs: new Set() });
      if (isJoined && chunks.length > 1) (chunks.at(-1) as { joined: boolean }).joined = true;
    }
    const chunk = chunks.length - 1;
    const its = chunks[chunk] as { joined: boolean; says: boolean; runs: Set<number> };
    if (grammar.isFinite(word)) its.says = true;
    if (grammar.alternatives.has(word)) {
      // "Smith, Jones, or Brown": each of them is one of several, back to where something is said.
      for (let k = chunk - 1; k >= 0; k -= 1) {
        for (const one of chunks[k]?.runs ?? []) either.add(one);
        if (chunks[k]?.says || chunks[k]?.joined) break;
      }
      either.add(run + 1);
    }
    const at = { chunk, either: false, clause, inside: inside === null || (from >= inside.from && to <= inside.to) };
    if (number !== -1) {
      const of = numbers[number] as Numbered;
      // "Contract 2019-044" names a contract as well.
      const label = of.is === "name" && /^\p{L}+$/u.test(word) && from === of.from;
      if (!label) {
        if (counted !== number) {
          const token = {
            is: "number",
            stem: of.keys[0] ?? "",
            word,
            number: of,
            owns: false,
            under: false,
            run: ++run,
            narrowed: boundOf(low, of, grammar),
            todo: false,
            placed: placing,
            by: placing ? adds : "",
            slight: !placing || (grammar.slight.has(adds) && !(of.is === "figure" && grammar.reaching.has(adds))),
            starts: started !== parts,
            copula: isCopula,
            time: null,
            stands: false,
          } as const;
          its.runs.add(run);
          isCopula = false;
          add({ at: "token", token: { ...token, ends: true, ...at } });
          started = parts;
          placing = false;
        }
        counted = number;
        count = of.is === "figure" && /\|$|^w:/u.test(of.keys[0] ?? "") ? "#" : "";
        beside = false;
        continue;
      }
    }

    const denied = grammar.denies.has(word) || (word.endsWith("n't") && word.length > 3);
    if (denied) {
      // "Wasn't approved" is "was not approved".
      if (grammar.be.has(word)) add({ at: "be", token: null });
      tense = grammar.tenses.get(word) ?? tense;
      isCopula ||= grammar.be.has(word);
      const modal = grammar.modals.get(word.replace(/n't$/u, "").replace(/^cannot$/u, "can"));
      if (modal !== undefined) modals.push({ clause, as: modal === "must" && /^need/u.test(word) ? "need" : modal });
      add({
        at: "token",
        token: {
          is: "denies",
          // "Never" and "nobody" deny more than "not" does.
          stem: word.endsWith("n't") || word === "cannot" ? "not" : word,
          word,
          number: null,
          owns: false,
          under: false,
          run: ++run,
          ends: true,
          narrowed: "",
          todo: false,
          placed: false,
          by: "",
          slight: true,
          starts: started !== parts,
          copula: false,
          time: null,
          stands: false,
          ...at,
        },
      });
      started = parts;
      beside = false;
      continue;
    }
    const modal = names(all, n, grammar) ? undefined : grammar.modals.get(word);
    if (modal !== undefined) {
      // What isn't required may still be done, and what must not be done may not.
      const denies = segments.at(-1)?.at(-1)?.token?.is === "denies";
      const free = grammar.demands.has(word) && (denies || grammar.denies.has(all[n + 1]?.word ?? ""));
      // "Was required to" tells of no duty that there is.
      const isOver = tense === "past" || (tense === null && word.endsWith("ed"));
      modals.push({ clause, as: `${free ? "need" : modal}${isOver ? " once" : ""}` });
      tense = "open";
      isCopula = false;
      beside = false;
      continue;
    }
    // "All but Smith voted": what follows and begins no statement is left out of the rest.
    const before = all[n - 1]?.word ?? "";
    const leaves =
      grammar.excepts.has(word) &&
      (!grammar.begins.has(all[n + 1]?.word ?? "") || grammar.denies.has(before) || grammar.whole.has(before));
    const isNamed = named.some((one) => one.from <= from && one.to > from);
    const turn = leaves ? "pending" : isNamed ? undefined : grammar.turns.get(word);
    if (turn !== undefined) turns.add(turn);
    if (turn === "said") saidFrom ??= clause;

    if (grammar.some.has(word) && grammar.of.has(all[n + 1]?.word ?? "")) some = word;
    // "Not every member voted" is not "no member voted".
    if (grammar.whole.has(word) && grammar.denies.has(all[n - 1]?.word ?? "")) turns.add("part");
    // "At least 72 hours": how it is bounded is told with the figure.
    const isBound = numbers.some((one) => one.from >= to && one.from - to < 12 && boundAt(low, one, grammar) <= from);
    if (isBound && grammar.bounding.has(word)) continue;
    const joint = grammar.joints.has(word);
    if (joint) cut();
    // "A man posing as the mayor signed" begins nothing at "the mayor".
    if (joint && grammar.places.has(word)) started = parts;
    // "The city was to pay" tells of no payment.
    if (grammar.be.has(word) && all[n + 1]?.word === "to" && !grammar.begins.has(all[n + 2]?.word ?? ""))
      turns.add("tried");
    // "Acme did the work", "the city had a permit": there it is the verb itself.
    const next = all[n + 1];
    const isFollowed =
      next !== undefined &&
      (grammar.begins.has(next.word) || numbers.some((one) => one.from <= next.from && one.to > next.from));
    const does = n > 0 && grammar.does.has(word) && isFollowed && !turns.has("asks");
    if (!does) tense = grammar.tenses.get(word) ?? tense;
    if (grammar.underway.has(word) && grammar.be.has(all[n - 1]?.word ?? "")) turns.add("underway");
    if (grammar.be.has(word)) {
      // "That the agenda be posted" is of no time.
      if (word === "be") tense ??= "open";
      add({ at: "be", token: null });
      isCopula = true;
    } else if (grammar.by.has(word)) add({ at: "by", token: null });
    else if (grammar.of.has(word)) {
      add({ at: "of", token: null });
      after = true;
    } else if (grammar.places.has(word)) add({ at: "place", token: null });
    if (grammar.of.has(word) || grammar.by.has(word) || grammar.places.has(word)) {
      placing = true;
      // What is told after "of" or "with" has no more of the verb before.
      if (!grammar.by.has(word)) tense = tense === "open" ? tense : null;
      count = "";
      adds = grammar.where.has(word) ? "in" : word;
    }
    // "Paid Acme most": there it says how much, and of how many of a kind nothing.
    const isLast = all[n + 1] === undefined || /[.,;:)]/u.test(low.slice(to, all[n + 1]?.from));
    if (!isLast && grammar.counts.has(word) && !grammar.of.has(all[n + 1]?.word ?? "")) {
      count = word;
      beside = false;
      continue;
    }
    const isAlone = standsAlone(all, n, low, grammar);
    if (
      (joining.has(word) && !does && !grammar.telling.has(word) && !grammar.persons.has(word) && !isAlone) ||
      (turn !== undefined && joint)
    ) {
      beside = false;
      continue;
    }
    // "Resigned after the audit" tells of the resigning without it.
    if (!beside || grammar.places.has(word)) {
      run += 1;
      narrowed = after ? some : "";
      some = "";
    }
    // "The former mayor signed": it is the mayor that is former, and not the signing.
    if (grammar.participle(word)) narrowed = "";
    if (after) ofRun = run;
    after = false;
    if (placing && !grammar.places.has(word)) {
      placedRun = run;
      placing = false;
    }
    const isDone = grammar.participle(word);
    if (count !== "" && !isDone) {
      narrowed = `${narrowed} ${count}`.trim();
      count = "";
    }
    its.runs.add(run);
    const isTodo = todo(all, n, grammar);
    const form = does ? grammar.tenses.get(word) : tense;
    const time =
      isTodo || form === "open"
        ? null
        : form === "perfect"
          ? isDone
            ? "past"
            : "present"
          : (form ?? (grammar.isPast(word) ? "past" : "plain"));
    const owns = low.slice(from, to).endsWith("'s") || low[to] === "'";
    add({
      at: "token",
      token: {
        is: "word",
        stem: grammar.stem(word),
        word,
        number: null,
        owns,
        under: ofRun === run,
        run,
        ends: false,
        narrowed,
        todo: isTodo,
        copula: isCopula && !isDone,
        time,
        stands: grammar.stands.has(word),
        by: placedRun === run ? adds : "",
        slight: placedRun !== run || grammar.slight.has(adds),
        placed: placedRun === run || grammar.places.has(word) || grammar.stands.has(word),
        starts: started !== parts,
        ...at,
      },
    });
    started = parts;
    isCopula = false;
    if (grammar.others.has(word)) narrowed = `${narrowed} ${word}`.trim();
    beside = !grammar.places.has(word) && !grammar.persons.has(word) && !isAlone && !word.endsWith("ly");
    if (turn === "said") cut();
  }
  if (opening !== null) {
    // What only says when or where goes last, whichever end it stands at.
    const [first = []] = segments.splice(0, 1);
    segments.push(first);
  }
  const led = grammar.ledLast.exec(low)?.[1];
  const firstWord = all.find(({ word }) => !grammar.begins.has(word))?.word;
  const tokens = segments
    .flatMap((items) => ordered(round ? turnedRound(items) : items, grammar.participle))
    .flatMap(({ token }) => (token === null ? [] : [token]));
  const ends = new Map<number, Token>();
  for (const items of segments) for (const { token } of items) if (token !== null) ends.set(token.run, token);
  // Which word ends its run was decided by how they stood, before any was moved.
  const lastOf = new Set([...ends.values()].map((token) => `${token.run} ${token.word}`));
  // What a rule demands "at least" is what it demands.
  const floor = modals.some((modal) => modal.as === "must");
  return {
    tokens: tokens.map((token) => {
      if (token.is === "number") return floor && token.narrowed === "at least" ? { ...token, narrowed: "" } : token;
      const isEither = either.has(token.run);
      // "The roof was paid for" tells of the roof what "paid for the roof" does.
      if (led !== undefined && token.word === firstWord)
        return { ...token, ends: true, either: isEither, by: led, slight: grammar.slight.has(led), placed: true };
      return token.is === "word" && lastOf.has(`${token.run} ${token.word}`)
        ? { ...token, ends: true, either: isEither }
        : { ...token, either: isEither };
    }),
    modals,
    turns,
    saidFrom,
    chunks,
    passive: segments[0]?.some(({ at }) => at === "be") === true && grammar.participle(tokens[0]?.word ?? ""),
  };
}
