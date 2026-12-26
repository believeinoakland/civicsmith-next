// Whether what was read says what a sentence says. One sentence of a source has to say it all: every word that tells
// anything, in the same order of who did what, with the same denials, the same leave or duty, and nothing left out that
// turns it. Words picked from here and there bear out nothing, since a sentence made of them may say what none says.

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

const unitOf = (token: Token): string => token.stem.split("|")[1] ?? "";

/** "From Acme" is not "to Acme". Where one of them has no such word, their order tells. */
const sameWay = (said: Token, read: Token): boolean => said.by === "" || read.by === "" || said.by === read.by;

/** Whether a number of a sentence is one of a source's sentence. */
const sameNumber = (said: Token, read: Token): boolean =>
  // "Up to $5,000" is no $5,000, and "before April 1" no April 1.
  (read.narrowed === "" || read.narrowed === said.narrowed) &&
  sameWay(said, read) &&
  (said.number?.is === "figure" || said.number === null
    ? said.number?.keys.every((key) => read.number?.keys.includes(key)) === true
    : read.number?.keys.includes(said.stem) === true);

const sameWord = (said: Token, read: Token): boolean =>
  said.is === read.is && read.inside && (said.is === "number" ? sameNumber(said, read) : said.stem === read.stem);

/** Whether the numbers beside the words are those that stand there: a date is the source's own, and so is a figure
 *  where the source gives another of its kind, or where it is the member's word. */
function numbersAgree(said: readonly Token[], read: Parsed, by: Source["by"]): boolean {
  const there = read.tokens.filter(({ is }) => is === "number");
  // "Phase 2" is no "phase 1", though a phase 1 is told of where the words are cited from.
  const named = ({ number }: Token): boolean => number?.is === "name";
  const lacks = (these: readonly Token[], those: readonly Token[]): boolean =>
    these.some((one) => named(one) && !those.some((other) => sameNumber(one, other)));
  if (lacks(said, there) && lacks(there, said)) return false;
  return said.every((one) => {
    if (one.is !== "number" || there.some((other) => sameNumber(one, other))) return true;
    if (by === "member" || one.number?.is === "date") return false;
    return !there.some(
      (other) => one.number?.is === "figure" && other.number?.is === "figure" && unitOf(other) === unitOf(one),
    );
  });
}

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
    if (token.more && lists.grammar.participle(token.word)) continue;
    // "Resigned as director and became mayor" is not "resigned as mayor".
    if (read.tokens.slice(from, n).some(({ more, clause }) => more && clause === token.clause)) return false;
    if (left.length === 0) continue;
    if (!read.asides.some(({ run }) => run === left[0]?.run)) return false;
  }
  return true;
}

/** Whether these places say what the sentence says, and take nothing out of its hold. */
function holds(
  said: readonly Token[],
  read: readonly Token[],
  at: readonly number[],
  how: How,
  measured: boolean,
  { grammar }: WordLists,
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
  // "The price is $5 and the term 540 days" gives no price of 540 days: a figure is of the name before it. And "$5 in
  // 2018 and $9 in 2019" gives no $5 in 2019.
  for (const [n, token] of words.entries()) {
    if (n === 0 || token.is !== "number" || measured) continue;
    const between = read.slice((at[n - 1] ?? 0) + 1, at[n]);
    if (words[n - 1]?.is === "number" && between.some(({ number }) => number?.is === token.number?.is)) return false;
    const other = between.findIndex(({ is }) => is === "number");
    if (token.number?.is === "figure" && other !== -1 && between.slice(other).some(({ is }) => is === "word"))
      return false;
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
  if (!numbersAgree(tokens, read, source.by)) return false;
  if (!how.asAsked) {
    const turned = [...read.turns].some((turn) => !said.turns.has(turn));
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
  for (const [n, token] of read.tokens.entries()) {
    if (!sameWord(first, token)) continue;
    const at = places(sought, read.tokens, n);
    if (at === null) return false;
    if (!holds(sought, read.tokens, at, how, measured, lists)) continue;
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
    const allowed = leave(read, denied, Math.min(...clauses), Math.max(...clauses));
    if ((how.asAsked || allowed === leave(said, denied)) && (!how.rule || allowed !== "")) return true;
  }
  return false;
}

/** A label names a thing and says nothing of it, so the words of one stand beside the names of the record's fields and
 *  of no other label. */
function labelled(tokens: readonly Token[], sources: Sources, lists: WordLists): boolean {
  const { places: beginning, measures } = lists.grammar;
  const figured = tokens.some(({ number }) => number?.is === "figure");
  const words = tokens.filter(
    ({ is, word }) => is !== "number" && !beginning.has(word) && !(figured && measures.has(word)),
  );
  if (words.some(({ is }) => is === "denies")) return false;
  const names = sources.named(lists);
  if (names.size === 0) return false;
  const others = words.filter(({ stem }) => !names.has(stem));
  if (others.length === 0) return true;
  const stems = others.map(({ stem }) => stem);
  return sources.holding(stems, lists).some((source) => {
    if (source.by !== "label") return false;
    const read = sources.parsed(source, lists);
    if (read.turns.size > 0 || read.tokens.some(({ is }) => is === "denies")) return false;
    const its = new Set(read.tokens.map(({ stem }) => stem));
    if (!stems.every((stem) => its.has(stem))) return false;
    return (
      places(
        words.filter(({ stem }) => its.has(stem)),
        read.tokens,
        0,
      ) !== null
    );
  });
}

/** What a part of a sentence tells: its words but those that only stand beside. */
const telling = (of: Parsed, beside: ReadonlySet<string>): Token[] =>
  of.tokens.filter(({ is, word }) => is !== "word" || !beside.has(word));

/** Whether one sentence of what was read says what these words say. Words that tell nothing need none. */
function partBorne(text: string, from: readonly Sources[], lists: WordLists, how: How): boolean {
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
    if (how.cause === null && !how.rule && said.modals.length === 0 && labelled(tokens, sources, lists)) return true;
    const by = (sought: readonly Token[], measured: boolean): boolean =>
      sources
        .holding(
          sought.filter(({ is }) => is === "word").map(({ stem }) => stem),
          lists,
        )
        .some((source) => {
          if (source.by === "label") return false;
          if (how.cause !== null) {
            const low = plainly(source.text);
            if (!source.states || !how.cause.every((cue) => low.includes(cue))) return false;
          }
          const read = sources.parsed(source, lists);
          if (measured) {
            const its = sought.filter(({ number }) => number?.is === "figure");
            if (!its.every((one) => read.tokens.some((other) => other.inside && sameNumber(one, other)))) return false;
          }
          return saysSo(said, sought, read, source, how, measured, lists);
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
 *  condition, that somebody only asked or tried. */
export function turnsIt(left: string, lists: WordLists): boolean {
  const { tokens, turns } = parsed(formed(left).text, lists);
  return tokens.some(({ is }) => is === "denies") || [...turns].some((turn) => turn !== "said");
}

/** Whether words left out of a quote are of one clause, and nothing that turns the rest. */
export function mayLeaveOut(left: string, lists: WordLists): boolean {
  if (/[.,;:?!()]/u.test(left) || turnsIt(left, lists)) return false;
  const { joints, modals } = lists.grammar;
  return wordsOf(plainly(left)).every(({ word }) => !joints.has(word) && !modals.has(word));
}
