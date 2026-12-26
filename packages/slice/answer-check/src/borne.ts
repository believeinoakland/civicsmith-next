// Whether what was read says what a sentence says. One sentence of a source has to say it all: every word that tells
// anything, in the same order of who did what, with the same denials, the same leave or duty, and nothing left out that
// turns it. Words picked from here and there bear out nothing, since a sentence made of them may say what none says.

import { told } from "./cells.ts";
import { formed, plainly, wordsOf } from "./form.ts";
import type { WordLists } from "./lists/index.ts";
import { type Parsed, parsed, type Token } from "./parsed.ts";
import type { Source, Sources } from "./sources.ts";

export type How = {
  /** The words that a sentence may have beside what it tells, as one that ties others together has more of. */
  readonly beside: ReadonlySet<string>;
  /** Only a source that states a cause, and with these words. */
  readonly cause: readonly string[] | null;
  /** It is a rule's, so that it stands only where a rule is. */
  readonly rule: boolean;
  /** It only names what it speaks of, so that a name may stand there before a word that goes with it. */
  readonly names: boolean;
  /** It says back what was asked, and not that it is so. */
  readonly asAsked: boolean;
};

/** "From Acme" is not "to Acme". Where one of them has no such word, their order tells. */
const sameWay = (said: Token, read: Token): boolean => said.by === "" || read.by === "" || said.by === read.by;

/** Whether a number of a sentence is one of a source's sentence. */
const sameNumber = (said: Token, read: Token): boolean =>
  // "Up to $5,000" is no $5,000, and "before April 1" no April 1.
  read.narrowed === said.narrowed &&
  sameWay(said, read) &&
  (said.number?.is === "figure" || said.number === null
    ? said.number?.keys.every((key) => read.number?.keys.includes(key)) === true
    : read.number?.keys.includes(said.stem) === true);

const sameWord = (said: Token, read: Token): boolean =>
  said.is === read.is && read.inside && (said.is === "number" ? sameNumber(said, read) : said.stem === read.stem);

/** The places in a source's sentence where these words stand in their order, from one place on, or `null`. */
function places(said: readonly Token[], read: readonly Token[], from: number): number[] | null {
  const at: number[] = [];
  let next = from;
  for (const token of said) {
    while (next < read.length && !sameWord(token, read[next] as Token)) next += 1;
    if (next === read.length) return null;
    at.push(next);
    next += 1;
  }
  return at;
}

/** Whether a word is more than the last of its sentence, so that "to approve the lease" isn't read as "to Acme". */
const begun = (read: readonly Token[], n: number): boolean =>
  read[n + 1]?.is === "word" && read[n + 1]?.run !== read[n]?.run && read[n + 1]?.under === false;

/** Whether what is taken keeps each aside with the word it tells of: of "the contractor who paid the clerk left the
 *  city" neither that the clerk left nor that the contractor paid the city. */
function keepsAsides(words: readonly Token[], read: Parsed): boolean {
  const took = new Set(words.map(({ run }) => run));
  return read.asides.every(({ run: from, clause }) => {
    const runs = [...new Set(read.tokens.filter((one) => one.clause === clause).map(({ run }) => run))]
      .filter((run) => run >= from)
      .sort((a, b) => a - b);
    const taken = runs.flatMap((run, n) => (took.has(run) ? [n] : []));
    const [first, last] = [taken[0], taken.at(-1)];
    if (first === undefined || last === undefined) return true;
    if (last - first + 1 !== taken.length) return false;
    const before = [...took].some((run) => run < from);
    return before ? took.has(from - 1) : first === 0;
  });
}

/** Whether what is left out between what is taken only adds to it. Of "the appeal of the permit was denied" it may not
 *  be left out that it was the appeal, nor of "the mayor met the vendor and signed the lease" that it was the mayor. */
function leavesDetail(said: Parsed, at: readonly number[], read: Parsed, { beside }: How, lists: WordLists): boolean {
  const took = new Set(at.map((n) => read.tokens[n]?.run));
  const drops = (from: number, to: number): Token[] =>
    read.tokens
      .slice(from, to)
      .filter(({ is, run, placed, word }) => is === "word" && !placed && !took.has(run) && !beside.has(word));
  // "One of the vendors was paid", and "half of them", tell of no more.
  const some = read.tokens.some(
    (token) =>
      token.is === "number" &&
      token.number?.is === "figure" &&
      !took.has(token.run) &&
      read.tokens.some(({ run, under }) => under && run === token.run + 1 && took.has(run)),
  );
  if (some) return false;
  // Whoever a thing is closed to, or a rule is for, is no detail of it.
  const isRule = read.modals.length > 0;
  const words = at.map((n) => read.tokens[n] as Token);
  const limited = words.filter(({ word }) => lists.grammar.limited.has(word));
  for (const token of read.tokens) {
    if (took.has(token.run) || token.is === "denies") continue;
    const isOften = token.number?.is === "date" && /s$/u.test(token.word) && /^d:[a-z]+$/u.test(token.stem);
    const isPlace = token.is === "word" && lists.grammar.places.has(token.word);
    const near = (one: Token): boolean => one.clause === token.clause && one.run < token.run;
    if (isOften && words.some(near)) return false;
    if (isPlace || token.is !== "word") {
      if (isRule && token.is === "number" && !said.tokens.some((one) => sameWord(one, token))) return false;
      continue;
    }
    if (limited.some((one) => near(one) && one.chunk === token.chunk)) return false;
    if (isRule && token.placed && !token.stands && !said.passive && words.some(({ clause }) => clause === token.clause))
      return false;
  }
  for (const [k, n] of at.entries()) {
    const token = read.tokens[n] as Token;
    if (token.is !== "word") continue;
    if (k === 0) {
      // "The vendor was paid" needn't say by whom.
      const unsaid = said.passive && token.stem === said.tokens[0]?.stem;
      // "The vendor hid it", of "they sued the vendor who hid it".
      const headed = read.asides.some(({ run }) => run === token.run + 1 && took.has(run));
      if (!token.starts && !unsaid && !headed && drops(0, n).some(({ clause }) => clause === token.clause))
        return false;
      continue;
    }
    const from = (at[k - 1] ?? 0) + 1;
    const left = drops(from, n);
    // "12 parks and 5 pools": each of them is told by what comes before both.
    const counted = read.tokens[n - 1];
    if (counted?.is === "number" && counted.more && token.chunk === counted.chunk) continue;
    if (token.more && lists.grammar.participle(token.word)) continue;
    // "Resigned as director and became mayor" is not "resigned as mayor".
    if (read.tokens.slice(from, n).some(({ more, clause }) => more && clause === token.clause)) return false;
    if (left.length === 0) continue;
    if (!read.asides.some(({ run }) => run === left[0]?.run)) return false;
  }
  return true;
}

/** Whether each number that is taken is told of the very words it is taken with. "The rent and the fee are $900 and $50"
 *  gives no rent of $50, nor "approved in 2018 and signed in 2019" an approval in 2019: where a sentence has several, one
 *  is told of what stands in its own part of it, and of a part before that it goes on from. */
function numbersStand(said: readonly Token[], read: Parsed, at: readonly number[]): boolean {
  const words = new Set(at.map((n) => read.tokens[n] as Token).filter(({ is }) => is === "word"));
  const pairs = said
    .filter(({ is }) => is === "number")
    .map((one) => ({
      one,
      other:
        read.tokens[at.find((n) => sameWord(one, read.tokens[n] as Token)) ?? -1] ??
        read.tokens.find((token) => sameNumber(one, token)),
    }));
  if (pairs.length === 0) return true;
  const taken = new Set<Token>([...words, ...pairs.flatMap(({ other }) => other ?? [])]);
  const isIn = (token: Token, chunk: number): boolean => token.is !== "denies" && token.chunk === chunk;
  const numbers = read.tokens.filter(({ is }) => is === "number");
  const kindOf = (token: Token): string => token.number?.is ?? "";
  const inOrder = [...read.tokens].sort((a, b) => a.run - b.run);
  // Who or what is told of together is told of alone by nobody: "the rent and the fee were $900".
  const isListed = (chunk: number): boolean =>
    read.chunks[chunk]?.says === false &&
    read.chunks[chunk + 1]?.joined === true &&
    !numbers.some((one) => isIn(one, chunk));
  const listed = read.chunks.flatMap((_, chunk) => (isListed(chunk) ? [chunk] : []));
  for (const { other } of pairs) {
    if (other === undefined) return false;
    if (listed.some((chunk) => chunk < other.chunk && !read.tokens.some((one) => isIn(one, chunk) && taken.has(one))))
      return false;
    const its = inOrder.filter((one) => isIn(one, other.chunk));
    const isListEnd = listed.includes(other.chunk - 1);
    const [head] = its.filter(({ is }) => is === "word");
    if (isListEnd && head !== undefined && head.run < other.run && !taken.has(head)) return false;
    // "$5,000 to $9,000" is neither.
    const next = inOrder[inOrder.indexOf(other) + 1];
    const isRange = next !== undefined && next.by === "to" && kindOf(next) === kindOf(other) && other.by !== "from";
    if (next?.is === "number" && isRange && !taken.has(next)) return false;
    const alike = numbers.filter((one) => kindOf(one) === kindOf(other) && !taken.has(one));
    if (alike.length === 0) continue;
    if (listed.some((chunk) => [...words].some((word) => word.chunk === chunk))) return false;
    if (alike.some((one) => one.chunk === other.chunk)) {
      const before = inOrder[inOrder.indexOf(other) - 1];
      const { one } = pairs.find((pair) => pair.other === other) as { one: Token };
      const isAlone = other.by !== "" && !alike.some((next) => next.chunk === other.chunk && next.by === other.by);
      const isBeside = before !== undefined && before.is === "word" && words.has(before);
      if (one.by !== other.by || !(isAlone ? isBeside || before?.is === "number" : isBeside)) return false;
    } else if (its.some((one) => one.is === "word" && !one.placed && !taken.has(one))) return false;
    // Each part with a number of its own tells of that alone.
    const apart = pairs.some((pair) => pair.other !== undefined && pair.other.chunk !== other.chunk);
    if (apart) return false;
  }
  return true;
}

/** Whether a verb, or what somebody or something is said to be, is told of the same time: "expires" is not "expired", nor
 *  is who was a member one. What a source says is so was so when it said it. */
function sameTime(said: Token, read: Token, grammar: WordLists["grammar"]): boolean {
  if (said.time === null || read.time === null) return true;
  if (said.copula && read.copula) return !(said.time === "present" && read.time === "past");
  if (!grammar.isPast(said.word) && !grammar.isPast(read.word)) return true;
  // "The payment" names what "was paid" tells.
  if (!grammar.isPast(said.word) && said.time === "plain" && grammar.acts.test(said.word)) return true;
  const past = (token: Token): boolean => token.time === "past";
  return past(said) === past(read) || (past(said) && read.time === "present" && grammar.isPast(read.word));
}

/** Whether these places say what the sentence says, and take nothing out of its hold. */
function holds(
  said: readonly Token[],
  read: readonly Token[],
  at: readonly number[],
  how: How,
  measured: boolean,
  { grammar }: WordLists,
  says: boolean,
): boolean {
  const took = new Set(at);
  const words = at.map((n) => read[n] as Token);
  const ended = new Set(words.filter(({ ends }) => ends).map(({ run }) => run));
  for (const [n, token] of words.entries()) {
    if (token.is !== "word") continue;
    const mine = said[n] as Token;
    if (!sameWay(mine, token)) return false;
    // The former mayor, or a draft contract, is not the mayor or the contract.
    if (token.narrowed !== mine.narrowed) return false;
    // "Smith or Jones" is neither of them, and no more is it both.
    if (!how.names && !how.asAsked && token.either !== mine.either) return false;
    if (!how.names && !how.asAsked && !sameTime(mine, token, grammar)) return false;
    // "The mayor is the clerk" is not told by a sentence that has them beside each other.
    if (!how.names && mine.copula && !token.copula && says) return false;
    // Nor is what is to be done done: "voted to approve the lease".
    if (token.todo && !mine.todo && (token.word !== mine.word || begun(read, at[n] ?? 0))) return false;
    if (token.word !== mine.word && grammar.acts.test(token.word) && grammar.participle(mine.word)) return false;
    const next = words[n + 1];
    // "The mayor's aide" is not the mayor, and "the contract amendment" is not the contract.
    const joined = took.has((at[n] ?? 0) + 1) && next?.is === "word";
    if (token.owns && !mine.owns && !joined) return false;
    // "The aide of the mayor" is not the mayor either.
    if (token.under && !mine.under && !how.names) {
      const head = read.slice(0, at[n]).findLastIndex((one) => one.is === "word" && one.run !== token.run);
      if (head !== -1 && !took.has(head)) return false;
    }
    if (mine.owns && !token.owns && !(joined && next.run === token.run)) return false;
    if (said.length > 1 && !token.ends) {
      if (!how.names && !ended.has(token.run)) return false;
      const follows = said[n + 1];
      if (follows?.run === mine.run && next?.run === token.run && !joined) return false;
    }
  }
  const clauses = words.map(({ clause }) => clause);
  const [first, last] = [Math.min(...clauses), Math.max(...clauses)];
  // "Approved only the first part" is not "approved the first part".
  if (read.some(({ word, clause }, n) => word === "only" && !took.has(n) && clause >= first && clause <= last))
    return false;
  const denied = read.filter(({ is, clause }) => is === "denies" && clause >= first && clause <= last).length;
  return denied === said.filter(({ is }) => is === "denies").length;
}

/** What is allowed or demanded in these clauses. Where it is denied leave and duty are one: "may not", "shall not". */
function leave(of: Parsed, denied: boolean, from = 0, to = Number.POSITIVE_INFINITY): string {
  const as = of.modals.filter(({ clause }) => clause >= from && clause <= to).map((modal) => modal.as);
  return [...new Set(as.map((one) => (denied && (one === "may" || one === "must") ? "must not" : one)))].sort().join();
}

function saysSo(
  said: Parsed,
  tokens: readonly Token[],
  read: Parsed,
  source: Source,
  how: How,
  measured: boolean,
  lists: WordLists,
): boolean {
  // "Acme was paid" gives no $9,000, wherever else that stands.
  if (!tokens.every((one) => one.is !== "number" || read.tokens.some((other) => sameNumber(one, other)))) return false;
  if (!how.asAsked) {
    const turned = [...read.turns].some((turn) => turn !== "said" && !said.turns.has(turn));
    if (turned || (source.supposed && !said.turns.has("if") && !said.turns.has("asks"))) return false;
  }
  const numbered = (all: readonly Token[]) => all.filter(({ is }) => is === "number");
  const kindOf = (token: Token): string => token.number?.is ?? "";
  const kinds = [...numbered(tokens), ...numbered(read.tokens)].map(kindOf);
  // One date or sum among the words is wherever it stands; of two alike each has its own place.
  const placed = new Set(
    kinds.filter(
      (kind) =>
        numbered(tokens).filter((one) => kindOf(one) === kind).length > 1 ||
        numbered(read.tokens).filter((one) => kindOf(one) === kind).length > 1,
    ),
  );
  const sought = tokens.filter(
    (one) => one.is !== "number" || (placed.has(kindOf(one)) && read.tokens.some((other) => sameNumber(one, other))),
  );
  const first = sought[0];
  if (first === undefined) return true;
  const denied = tokens.some(({ is }) => is === "denies");
  const says = read.chunks.some((chunk) => chunk.says);
  for (const [n, token] of read.tokens.entries()) {
    if (!sameWord(first, token)) continue;
    const at = places(sought, read.tokens, n);
    if (at === null) return false;
    if (!holds(sought, read.tokens, at, how, measured, lists, says)) continue;
    if (!how.names && !how.asAsked && !numbersStand(tokens, read, at)) continue;
    if (
      !how.names &&
      !how.asAsked &&
      !keepsAsides(
        at.map((m) => read.tokens[m] as Token),
        read,
      )
    )
      continue;
    if (!how.names && !how.asAsked && !measured && !leavesDetail(said, at, read, how, lists)) continue;
    const clauses = at.map((m) => read.tokens[m]?.clause ?? 0);
    const isTold = read.saidFrom !== null && read.saidFrom <= Math.max(...clauses);
    if (isTold && !said.turns.has("said") && !how.asAsked) continue;
    const allowed = leave(read, denied, Math.min(...clauses), Math.max(...clauses));
    if ((how.asAsked || allowed === leave(said, denied)) && (!how.rule || allowed !== "")) return true;
  }
  return false;
}

/** What a part of a sentence tells: its words but those that only stand beside. */
const telling = (of: Parsed, beside: ReadonlySet<string>): Token[] =>
  of.tokens.filter(({ is, word }) => is !== "word" || !beside.has(word));

/** Whether a sentence is a source's own, word for word, but for what may stand before it and say nothing ("also"). */
function verbatim(text: string, from: readonly Sources[], lists: WordLists, how: How): boolean {
  const all = wordsOf(plainly(text)).map(({ word }) => word);
  const start = all.findIndex((word) => !lists.grammar.leads.has(word));
  if (start === -1 || how.names || how.asAsked) return false;
  const isAsked = /\?["')\s]*$/u.test(text);
  const wanted = [all, all.slice(start)].map((words) => words.join(" "));
  const stems = [...new Set(all.slice(start).map((word) => lists.grammar.stem(word)))];
  return from.some((sources) =>
    sources.holding(stems, lists).some((source) => {
      if (source.supposed || (how.cause !== null && !source.states) || isAsked !== /\?["')\s]*$/u.test(source.text))
        return false;
      const { inside } = source;
      const its = wordsOf(plainly(source.text));
      if (inside !== null && its.some((one) => one.from < inside.from || one.to > inside.to)) return false;
      if (!wanted.includes(its.map(({ word }) => word).join(" "))) return false;
      return !how.rule || sources.parsed(source, lists).modals.length > 0;
    }),
  );
}

/** A sentence without what stands between two commas after who or what it is of, and only tells of that: "the clerk, Jane
 *  Brown, signed the lease". */
function withoutAside(source: Source, lists: WordLists): Source | null {
  const { grammar } = lists;
  const m = /^([^,;:()]+?)(, [^,;:()]+,)(?= )/u.exec(source.text);
  const { inside } = source;
  const isWhole =
    inside === null || (inside.from === 0 && inside.to >= source.text.trimEnd().replace(/[.!]$/u, "").length);
  if (m === null || !isWhole) return null;
  const [all, before = "", aside = ""] = m;
  const inner = wordsOf(plainly(aside)).map(({ word }) => word);
  const head = wordsOf(plainly(before)).map(({ word }) => word);
  const next = wordsOf(plainly(source.text.slice(all.length)))[0]?.word ?? "";
  const { turns, tokens } = parsed(aside, lists);
  const isTurned =
    turns.size > 0 || tokens.some(({ is }) => is === "denies") || grammar.conditions.test(plainly(aside));
  // "Smith, Jones, and Brown" is a list, "in 2018, the city, ..." begins with when.
  const joins = (word: string): boolean => grammar.adds.has(word) || grammar.alternatives.has(word);
  if (isTurned || head.some(grammar.isFinite) || grammar.places.has(head[0] ?? "") || joins(next)) return null;
  if (inner.some((word) => grammar.alternatives.has(word) || grammar.joints.has(word))) return null;
  return { ...source, inside: null, text: `${before}${source.text.slice(all.length)}` };
}

/** Whether one sentence of what was read says what these words say. Words that tell nothing need none. */
function partBorne(text: string, from: readonly Sources[], lists: WordLists, how: How): boolean {
  if (verbatim(text, from, lists, how)) return true;
  const as = (round: boolean): boolean => saidIn(parsed(text, lists, null, round), from, lists, how);
  return as(false) || (wordsOf(plainly(text)).some(({ word }) => lists.grammar.of.has(word)) && as(true));
}
function saidIn(said: Parsed, from: readonly Sources[], lists: WordLists, how: How): boolean {
  const tokens = telling(said, how.beside);
  const words = tokens.filter(({ is }) => is === "word");
  if (words.length === 0 && !tokens.some(({ is }) => is === "denies")) {
    const bare = tokens.length === 0 || from.every((sources) => sources.all.every(({ by }) => by !== "member"));
    if (bare && !how.rule && how.cause === null) return true;
  }
  // A look at what was measured: "contract time 540 days" where the term of the contract is 540 days.
  const measures = words.filter(({ word }) => !lists.grammar.measures.has(word));
  const figured = tokens.some(({ number }) => number?.is === "figure");
  return from.some((sources) => {
    if (how.cause === null && !how.rule && said.modals.length === 0 && told(tokens, sources.cells(lists), lists))
      return true;
    const by = (sought: readonly Token[], measured: boolean): boolean =>
      sources
        .holding(
          sought.filter(({ is }) => is === "word").map(({ stem }) => stem),
          lists,
        )
        .some((source) => {
          if (how.cause !== null) {
            const low = plainly(source.text);
            if (!source.states || !how.cause.every((cue) => low.includes(cue))) return false;
          }
          const isSaid = (one: Source, isRound = false): boolean => {
            const read = isRound ? parsed(one.text, lists, one.inside, true) : sources.parsed(one, lists);
            const its = measured ? sought.filter(({ number }) => number?.is === "figure") : [];
            if (!its.every((number) => read.tokens.some((other) => other.inside && sameNumber(number, other))))
              return false;
            return saysSo(said, sought, read, one, how, measured, lists);
          };
          // "The lease's term" is "the term of the lease", whichever of them has it which way.
          if (isSaid(source) || (sought.some(({ owns }) => owns) && isSaid(source, true))) return true;
          const plain = withoutAside(source, lists);
          return plain !== null && isSaid(plain);
        });
    if (by(tokens, false)) return true;
    return (
      figured &&
      measures.length > 0 &&
      measures.length < words.length &&
      by(
        tokens.filter((one) => one.is !== "word" || measures.includes(one)),
        true,
      )
    );
  });
}

/** The parts of a sentence that each tell something for themselves: "the Council approved it, and the price is ...".
 *  A list of who or what is no such part, so that nobody is added to those who did a thing. */
export function partsOf(text: string, lists: WordLists): string[] {
  const { adds, begins, be, has, places: beginning } = lists.grammar;
  const low = plainly(text);
  const words = wordsOf(low);
  // How many words before each tell something, are one of `be`, and are one that makes a stretch of words say something.
  const tell: number[] = [0];
  const are: number[] = [0];
  const have: number[] = [0];
  for (const [n, { word }] of words.entries()) {
    tell.push((tell[n] ?? 0) + (lists.joining.has(word) || beginning.has(word) ? 0 : 1));
    are.push((are[n] ?? 0) + (be.has(word) ? 1 : 0));
    have.push((have[n] ?? 0) + (be.has(word) || has.has(word) ? 1 : 0));
  }
  const within = (of: readonly number[], from: number, to = words.length): number => (of[to] ?? 0) - (of[from] ?? 0);
  const tells = (from: number, to?: number): boolean => within(tell, from, to) > 1 || within(are, from, to) > 0;
  const parts: string[] = [];
  let from = 0;
  let first = 0;
  for (const [n, { word, from: at, to }] of words.entries()) {
    if (n === 0) continue;
    const between = low.slice(words[n - 1]?.to, at);
    const colon = /:\s*$/u.test(between);
    if (!colon && !(adds.has(word) && begins.has(words[n + 1]?.word ?? ""))) continue;
    const next = colon ? n : n + 1;
    if (!colon && !(tells(first, n) && tells(next) && (between.includes(",") || within(have, next) > 0))) continue;
    parts.push(text.slice(from, at));
    from = colon ? at : to;
    first = next;
  }
  parts.push(text.slice(from));
  return parts.filter((part) => wordsOf(part).length > 0);
}

/** Takes a sentence in the one form, and returns whether what was read says it: one sentence there all of it, or one for
 *  each of the parts it has. */
export function borne(text: string, from: readonly Sources[], lists: WordLists, how: How): boolean {
  if (partBorne(text, from, lists, how)) return true;
  // A cause joins what stands on either side of it, so its sentence has no parts.
  if (how.cause !== null) return false;
  const parts = partsOf(text, lists);
  if (parts.length < 2) return false;
  const rules = (part: string): boolean => plainly(part).search(lists.rule) !== -1;
  return parts.every((part) => partBorne(part, from, lists, { ...how, rule: how.rule && rules(part) }));
}

/** Whether what a quote leaves out, or what stands before it in its sentence, turns what is quoted: a denial, a
 *  condition, that somebody only said, asked or tried it. */
export function turnsIt(left: string, lists: WordLists): boolean {
  const { tokens, turns } = parsed(formed(left).text, lists);
  return tokens.some(({ is }) => is === "denies") || turns.size > 0;
}

/** Whether words left out of a quote are of one clause, and nothing that turns the rest. */
export function mayLeaveOut(left: string, lists: WordLists): boolean {
  if (/[.,;:?!()]/u.test(left) || turnsIt(left, lists)) return false;
  const { joints, modals, isFinite } = lists.grammar;
  // What says something of its own has its own doer: "the Council heard Smith had approved the lease".
  return wordsOf(plainly(left)).every(({ word }) => !joints.has(word) && !modals.has(word) && !isFinite(word));
}
