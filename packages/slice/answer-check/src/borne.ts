// Whether what was read says what a sentence says. One sentence of a source has to say it all: every word that tells
// anything, in the same order of who did what, with the same denials, the same leave or duty, and nothing left out that
// turns it. Words picked from here and there bear out nothing, since a sentence made of them may say what none says.

import { told } from "./cells.ts";
import { isAmong, keysInWords } from "./figures.ts";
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
  /** It tells what somebody did, and that nobody is named for it is no fault of it. */
  readonly anybody?: boolean;
};

/** "From Acme" is not "to Acme", and "paid for Acme" not "paid Acme". Where one of them has no such word their order
 *  tells, but for a word that tells more than that does; and "rose to $5" is not "rose $5". */
const sameWay = (said: Token, read: Token, isAsked = false): boolean =>
  said.by === read.by || ((said.by === "" || read.by === "") && (isAsked || (said.slight && read.slight)));

/** Whether two numbers are one, however each is bounded. */
const sameKey = (said: Token, read: Token): boolean =>
  said.number?.keys.some((key) => read.number?.keys.includes(key) === true) === true;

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

/** Whether every word that a source's sentence has is taken, and each of its figures and dates told: what is left out may
 *  turn the rest, bound it or make another of it, so what a sentence says that is less is asked of its language
 *  (`less`), and never of what is left. */
function takesAll(said: Parsed, at: readonly number[], read: Parsed, { beside }: How): boolean {
  const took = new Set(at);
  return read.tokens.every((token, n) => {
    // An item "appearing on the agenda" is one on it.
    const isWhere = token.stands && read.tokens.some(({ run, placed }) => placed && run === token.run + 1);
    if (took.has(n) || token.is === "denies" || isWhere) return true;
    const isSaid = said.tokens.some((one) => (one.is === "number" ? sameNumber(one, token) : one.stem === token.stem));
    // One that only stands beside what is told was not looked for.
    return isSaid && (token.is === "number" || beside.has(token.word));
  });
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

/** Whether one names several where the other names one: "the clerks" are not the clerk. A verb has such an end as well, so
 *  it is asked only of a word that begins its part, or stands beside a verb of what was. */
function isOtherNumber(
  said: Token,
  read: Token,
  all: readonly Token[],
  { isPast, now }: WordLists["grammar"],
): boolean {
  if (said.word === read.word || now.has(said.word) || now.has(read.word)) return false;
  if (`${said.word}s` !== read.word && said.word !== `${read.word}s`) return false;
  return read.starts || all.some((one) => one !== read && one.clause === read.clause && isPast(one.word));
}

/** Whether these places say what the sentence says, and take nothing out of its hold. */
function holds(
  said: readonly Token[],
  read: readonly Token[],
  at: readonly number[],
  how: How,
  { grammar }: WordLists,
  says: boolean,
): boolean {
  const took = new Set(at);
  const words = at.map((n) => read[n] as Token);
  const ended = new Set(words.filter(({ ends }) => ends).map(({ run }) => run));
  for (const [n, token] of words.entries()) {
    if (token.is !== "word") continue;
    const mine = said[n] as Token;
    if (!sameWay(mine, token, how.asAsked)) return false;
    if (!how.asAsked && isOtherNumber(mine, token, read, grammar)) return false;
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
  const denials = (tokens: readonly Token[]): string =>
    tokens
      .filter(({ is }) => is === "denies")
      .map(({ stem }) => (how.asAsked ? "" : stem))
      .sort()
      .join();
  return denials(read.filter(({ clause }) => clause >= first && clause <= last)) === denials(said);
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
  if (first === undefined) return how.names || how.asAsked || takesAll(said, [], read, how);
  const denied = tokens.some(({ is }) => is === "denies");
  const says = read.chunks.some((chunk) => chunk.says);
  for (const [n, token] of read.tokens.entries()) {
    if (!sameWord(first, token)) continue;
    const at = places(sought, read.tokens, n);
    if (at === null) return false;
    if (!holds(sought, read.tokens, at, how, lists, says)) continue;
    if (!how.names && !how.asAsked && !(numbersStand(tokens, read, at) && takesAll(said, at, read, how))) continue;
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

/** Whether one sentence of what was read says what these words say. Words that tell nothing need none. */
function partBorne(text: string, from: readonly Sources[], lists: WordLists, how: How): boolean {
  if (verbatim(text, from, lists, how)) return true;
  const as = (round: boolean): boolean => saidIn(parsed(text, lists, null, round), from, lists, how);
  return as(false) || (wordsOf(plainly(text)).some(({ word }) => lists.grammar.of.has(word)) && as(true));
}
function saidIn(said: Parsed, from: readonly Sources[], lists: WordLists, how: How): boolean {
  const tokens = telling(said, how.beside);
  const words = tokens.filter(({ is }) => is === "word");
  const dates = tokens.flatMap(({ number }) => (number?.is === "date" ? [number] : []));
  const isDenied = tokens.some(({ is }) => is === "denies");
  const has = (stretch: string, isWhole = false): boolean => {
    const its = parsed(stretch, lists).tokens;
    const isSaid = (read: Token): boolean =>
      said.tokens.some((one) =>
        read.is === "number"
          ? sameKey(one, read)
          : one.is === read.is && one.stem === read.stem && !lists.grammar.places.has(one.word),
      );
    return isWhole ? its.every((read) => lists.grammar.places.has(read.word) || isSaid(read)) : its.some(isSaid);
  };
  // "The lease was signed", "the payment": what was done, and not by whom.
  const isDone = how.anybody === true || said.passive || words.some(({ word }) => lists.grammar.acts.test(word));
  const isOutright = said.modals.length === 0 && !["if", "asks", "false", "part"].some((turn) => said.turns.has(turn));
  if (words.length === 0 && !isDenied) {
    const bare = tokens.length === 0 || from.every((sources) => sources.all.every(({ by }) => by !== "member"));
    if (bare && !how.rule && how.cause === null) return true;
  }
  return from.some((sources) => {
    if (how.cause === null && !how.rule && isOutright && told(tokens, sources.cells(lists), lists)) return true;
    const holding = sources.holding(
      words.map(({ stem }) => stem),
      lists,
    );
    return holding.some((source) => {
      if (how.cause !== null) {
        const low = plainly(source.text);
        // "Did not cause it" denies what "was not caused by" does; and of two causes set apart each is told in one form.
        const isStemmed = isDenied || lists.apart(source.text).length > 0;
        const stems = isStemmed ? new Set(wordsOf(low).map(({ word }) => lists.grammar.stem(word))) : null;
        const isCued = (cue: string): boolean => low.includes(cue) || stems?.has(lists.grammar.stem(cue)) === true;
        if (!source.states || !how.cause.every(isCued)) return false;
      }
      if (saysIt(source, sources.parsed(source, lists))) return true;
      // What a sentence says that is less than all of it, where nothing turns the whole.
      if (how.names || how.asAsked) return false;
      const isTurned = sources.parsed(source, lists).turns.size > 0;
      const isLess = lists.less(source.text, { has, isDone, isTurned }).some((text) => {
        const one = { ...source, text };
        return saysIt(one, parsed(text, lists, one.inside));
      });
      return isLess || saysApart(source);
    });
  });
  /** Whether a sentence says it of a cause that it sets apart from another. Only one that may state a cause does, and what
   *  the member said is theirs. */
  function saysApart(source: Source): boolean {
    const { inside } = source;
    if (!source.states && source.by !== "member") return false;
    return lists.apart(source.text).some(({ text, from, to }) => {
      if (
        inside !== null &&
        wordsOf(source.text.slice(from, to)).some((one) => from + one.from < inside.from || from + one.to > inside.to)
      )
        return false;
      return saysIt({ ...source, text, inside: null }, parsed(text, lists));
    });
  }
  /** Whether a sentence says it: as it stands, or with "the lease's term" for "the term of the lease". */
  function saysIt(source: Source, read: Parsed): boolean {
    const isSaid =
      saysSo(said, tokens, read, source, how, lists) ||
      (tokens.some(({ owns }) => owns) &&
        saysSo(said, tokens, parsed(source.text, lists, source.inside, true), source, how, lists));
    if (!isSaid || dates.length === 0) return isSaid;
    const stated = keysInWords(source.at);
    return dates.every((date) => isAmong(stated, date));
  }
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
    const colon = /[:;]\s*$/u.test(between);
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
  if ([text, ...lists.alike(text)].some((one) => partBorne(one, from, lists, how))) return true;
  // A cause joins what stands on either side of it, so its sentence has no parts.
  if (how.cause !== null) return false;
  const parts = partsOf(text, lists);
  if (parts.length < 2) return false;
  // "..., and it hid the deed": what "it" is of another part no source tells.
  const { before } = lists.grammar;
  const isOfAnother = (part: string): boolean =>
    !how.asAsked && parsed(part, lists).tokens.some(({ is, word }) => is === "word" && before.has(word));
  if (parts.slice(1).some(isOfAnother)) return false;
  // "The roof collapsed: rain flooded the site" says why, where a heading before a colon says nothing.
  const says = (part: string): boolean =>
    wordsOf(plainly(part))
      .slice(1)
      .some(({ word }) => lists.grammar.isFinite(word));
  if (!how.asAsked && parts.some((part, n) => /:\s*$/u.test(part) && says(part) && says(parts[n + 1] ?? "")))
    return false;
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
