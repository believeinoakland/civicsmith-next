// What an English sentence says that is less than all of it: "the committee met in June and approved the lease" says
// that the committee approved the lease. Everything a sentence has may turn or bound the rest ("in part", "by mistake",
// "once Acme pays"), so what may be left out is what is listed here, and nothing else ever is.

import { type Numbered, numbersIn } from "../figures.ts";
import { blank, wordsOf } from "../form.ts";
import { apartAlike, causesApart } from "./english-causes.ts";
import { ENGLISH_GRAMMAR } from "./english-grammar.ts";
import type { Less, WordLists } from "./lists.ts";

const words = (text: string): string[] => text.split(/\s+/u).filter((word) => word !== "");
const set = (text: string): ReadonlySet<string> => new Set(words(text));
const one = (text: string): string => `(?:${words(text).join("|")})`;

/** How a thing was done, where it was done all the same. */
const MANNER = new RegExp(
  `(?<![\\p{L}\\p{N}-])${one(`
  unanimously quickly slowly promptly swiftly formally officially publicly openly quietly personally immediately also
  finally recently subsequently duly`)}(?![\\p{L}\\p{N}-])`,
  "giu",
);
/** What happened, by which it is said when or why another thing did. */
const EVENTS = one(`
  audit vote votes election hearing hearings meeting meetings session review inspection flood fire storm earthquake strike
  sale trial lawsuit holiday holidays ceremony`);
const REPAIRS = one("repairs maintenance renovation renovations cleaning");
const LONG = one("hour hours day days week weeks month months year years");
const MANY = "(?:an?|one|two|three|four|five|six|seven|eight|nine|ten|\\d+)";
/** Verbs that give: to whom, or how much, is told beside them. */
const GIVEN = one("paid gave sold sent awarded leased mailed transferred donated granted lent");
/** A name, which has its capital within a sentence. */
const NAME = "\\p{Lu}[\\p{L}'-]*(?: \\p{Lu}[\\p{L}'-]*)*";
const PAPERS = one("lease leases contract contracts agreement agreements deal deals settlement");
/** What a paper is about, before the word for it: a paving contract is a contract, as a draft one is not. */
const ABOUT = one(`
  paving repair repairs construction maintenance street road roof bridge park sewer water building land cleaning
  consulting software staffing security roofing painting plumbing engineering`);
const ENDS = "(?=\\s*(?:[.,;!]|$)| (?:on|in|at|after|before|during|for|with|to|and|because|while|although) )";

const LIMITED = new RegExp(
  `(?<!\\p{L})(?:is|are|was|were|be|been|being|stays|stayed) (?:\\p{L}+ly )?${one([...ENGLISH_GRAMMAR.limited].join(" "))}(?!\\p{L})`,
  "u",
);

/** What no part of may be left out: a rule is as wide as it says, and "only" is of whatever stands with it. */
const BOUND =
  /(?<![\p{L}\p{N}])(?:must|shall|may|can|could|might|should|need|needs|requires?|required|entitled|allowed|allows?|permitted|permits|prohibits?|prohibited|only|solely|merely|than|or|either)(?![\p{L}\p{N}])/u;
const DENIES =
  /(?<![\p{L}\p{N}])(?:not|no|never|nor|none|neither|without|cannot|nobody|nothing|nowhere)(?![\p{L}\p{N}])|n't(?!\p{L})/iu;
/** Words at which another clause begins, so that what is denied or told in one is nothing of the other. */
const CLAUSE =
  /(?<![\p{L}\p{N}])(?:because|although|though|while|who|whom|which|that|when|if|where|whose)(?![\p{L}\p{N}])/iu;
const CLAUSES = new RegExp(CLAUSE.source, "giu");
/** Verbs after which what was done before them stays done. */
const GOES_ON = set(`
  met heard took read opened rejected adjourned left approved adopted signed sent mailed paid published posted voted hired
  bought built received discussed asked moved filed returned spent closed kept leased sold became named elected appointed
  began held gave wrote recorded repaired fired reviewed praised criticized resigned retired died arrived spoke`);
/** What may take back what was said before it. */
const UNDOES =
  /(?<![\p{L}\p{N}])(?:it|its|this|that|these|those|them|then|later|since|again|void\p{L}*|waive\p{L}*|revers\p{L}*|overturn\p{L}*|annul\p{L}*|undo\p{L}*|undid|struck|reopen\p{L}*|restor\p{L}*|refund\p{L}*|reconsider\p{L}*|vacat\p{L}*|nullif\p{L}*|terminat\p{L}*|end\p{L}*|expir\p{L}*|lost|lapsed|correct\p{L}*|chang\p{L}*|amend\p{L}*)(?![\p{L}\p{N}])/iu;
const HEADINGS = `(?:${[...ENGLISH_GRAMMAR.headings].join("|")}|report|record|records)`;

const SHOWN = new RegExp(
  `^\\W*(?:(?:the|an?|its|their) )?(?:${one(`
  city county state independent external internal annual final official financial`)} ){0,2}(?:audit|auditor|report|review|inspection|study|minutes) (\\p{L}+) that (?=\\p{L})`,
  "iu",
);

/** How long a sentence is taken apart, and into how many. */
const LONGEST = 1500;
const MOST = 24;

type Said = Parameters<Less>[1];
const { isPast, isFinite, begins, be, has } = ENGLISH_GRAMMAR;
const lead = (text: string): string => /^\W*(?:the |an? )?(\p{L}+)/iu.exec(text)?.[1] ?? "";
/** Whether a stretch says something of its own: it has a verb after who or what does it. */
const tells = (text: string): boolean =>
  wordsOf(text)
    .slice(1)
    .some(({ word }) => isFinite(word));

/** What only frames a statement, or sets another thing apart from it: "item 5: ...", "it was the clerk who ...", "...,
 *  not by the vendor". */
function unframed(text: string): string {
  let left = text;
  const without = (like: RegExp): void => {
    left = left.replace(like, (found) => " ".repeat(found.length));
  };
  without(HEADING);
  without(
    new RegExp(
      `,(?: and)? not (?:(?:by|on|in|at|from|to|with|for) |(?:the|an?) |(?=\\p{Lu}))[^,;:()]*(?=[.,]|$)`,
      "gu",
    ),
  );
  const cleft = /^\W*it (?:was|is) (?=(?:the |an? )?[\p{L}' -]+?(,? (?:who|that|which)) )/iu.exec(left);
  if (cleft !== null) {
    const joint = cleft[1] ?? "";
    const at = left.indexOf(joint, cleft[0].length);
    left = blank(blank(left, 0, cleft[0].length, " "), at, at + joint.length, " ");
  }
  return withoutShown(left);
}
/** "The audit found that ...": what a paper or an audit shows is told by it. No other word may stand before it: of "no
 *  audit", "a fake audit" and "the retracted study" that is not so. */
function withoutShown(text: string): string {
  const shown = SHOWN.exec(text);
  return shown !== null && ENGLISH_GRAMMAR.shows.has(shown[1] ?? "") ? blank(text, 0, shown[0].length, " ") : text;
}
const HEADING = new RegExp(`^\\W*(?:the )?(?:${HEADINGS} ?)+\\d*:(?= )`, "iu");

/** What stands between two commas, or in brackets, and only says who somebody is: "Smith (Jones's lawyer)", "Smith, the
 *  clerk,", "the mayor, Jane Brown,". Any other may turn the rest or make another of it: "the lease (forged)", "the mayor
 *  (acting)", "the city, on paper,". */
function withoutAside(text: string, said: Said): string {
  const m = /^([^,;:()]+?)(, [^,;:()]+,| \([^()]+\))(?= )/u.exec(text);
  if (m === null) return text;
  const [all, before = "", aside = ""] = m;
  const next = wordsOf(text.slice(all.length))[0]?.word ?? "";
  const isWho =
    (NAMED.test(before) && WHO.test(aside)) || (OFFICE.test(before) && NAMED_ASIDE.test(aside)) || SINCE.test(aside);
  // "Smith, Jones, and Brown" is a list.
  if (!isWho || /^(?:and|or|but)$/u.test(next)) return text;
  const turns = wordsOf(aside).some(({ word }) => ENGLISH_GRAMMAR.turns.has(word));
  if (turns || DENIES.test(aside) || said.has(aside)) return text;
  return blank(text, before.length, all.length, " ");
}
const NAMED = new RegExp(`^\\W*(?!(?:The|An?|No|One|If|When|In|On|At|By|For)(?!\\p{L}))${NAME}$`, "u");
/** What somebody may be said to be. No other word may end such an aside: "Smith, the story goes," and "Smith, the mayor
 *  joked," say whose word it is, and not who Smith is. */
const ROLE = one(`
  mayor clerk treasurer auditor manager attorney lawyer director chair chairman chairwoman secretary vendor contractor owner
  landlord tenant engineer inspector architect consultant accountant administrator commissioner councilmember supervisor
  superintendent officer chief captain judge sheriff aide deputy assistant spokesman spokeswoman spokesperson member
  president founder developer plaintiff defendant brother sister son daughter father mother husband wife partner neighbor`);
const WHO = new RegExp(`^(?:, | \\()(?:the|an?|its|their|${NAME}'s) (?:[\\p{L}'-]+ )?${ROLE}(?:,|\\))$`, "u");
const OFFICE =
  /^\W*[Tt]he (?:city |county |town )?(?:mayor|clerk|treasurer|auditor|manager|attorney|director|chair|secretary)$/u;
const NAMED_ASIDE = new RegExp(`^, ${NAME},$`, "u");
/** Since when a thing or somebody is there: "the bridge, built in 1935,". */
const SINCE =
  /^, (?:built|founded|completed|elected|appointed|hired) (?:in|on) (?:(?:January|February|March|April|May|June|July|August|September|October|November|December) )?\d{1,4},$/u;

type Stretch = { readonly from: number; readonly to: number };
/** The statements of a sentence, each with the rest of it taken out. */
function statements(text: string): string[] {
  const only = ({ from, to }: Stretch): string => blank(blank(text, 0, from, " "), to, text.length, " ");
  const found: string[] = [];
  let from = 0;
  for (const m of text.matchAll(/(,)? (?:and|while|whereas) /gu)) {
    if (found.length > MOST) break;
    const after = m.index + m[0].length;
    const [left, right] = [text.slice(from, m.index), text.slice(after)];
    if (CLAUSE.test(left)) break;
    const first = wordsOf(right)[0]?.word ?? "";
    const isNext = (begins.has(first) || /^(?:\p{Lu}|[$\d])/u.test(right) || m[1] !== undefined) && tells(right);
    if (!tells(left) || !(isNext || m[1] !== undefined)) continue;
    if (!UNDOES.test(right)) found.push(only({ from, to: m.index }));
    // "..., and staff moved": who does it is told there.
    if (isNext && !isPast(first)) {
      found.push(only({ from: after, to: text.length }));
      from = after;
    }
  }
  return found;
}

/** What one who does several things did, each by itself: "met on June 3 and approved the lease". */
function acts(text: string): string[] {
  const all = wordsOf(text);
  const at = all.findIndex(({ word }, n) => n > 0 && isFinite(word));
  const verb = all[at];
  if (verb === undefined || /[,;:()]/u.test(text.slice(0, verb.from).replace(/^[^,]*\d[^,]*,/u, ""))) return [];
  const isDone = be.has(verb.word);
  if (!isDone && (!isPast(verb.word) || has.has(verb.word))) return [];
  const start = isDone ? (all[at + 1]?.from ?? verb.to) : verb.from;
  const cuts: { readonly from: number; readonly to: number; readonly verb: string }[] = [];
  for (const m of text.slice(start).matchAll(/(?:, and|,| and) (?=(\p{L}+))/gu)) {
    const word = (m[1] ?? "").toLowerCase();
    if (!isPast(word) && !GOES_ON.has(word)) continue;
    cuts.push({ from: start + m.index, to: start + m.index + m[0].length, verb: word });
  }
  if (cuts.length === 0 || cuts.length > MOST) return [];
  if (text.slice(start, cuts.at(-1)?.from).search(CLAUSE) !== -1) return [];
  const ends = [...cuts.map(({ from }) => from), text.length];
  const starts = [start, ...cuts.map(({ to }) => to)];
  const isPlain = (upTo: number): boolean =>
    starts.slice(0, upTo + 1).every(
      (from, n) =>
        !wordsOf(text.slice(from, ends[n]))
          .slice(1)
          .some(({ word }) => isFinite(word)),
    );
  return starts.flatMap((from, n) => {
    if (!cuts.slice(n).every((cut) => GOES_ON.has(cut.verb))) return [];
    // "Smith claimed the city paid Acme and sold the park": there it isn't told who sold it.
    if (!isPlain(n)) return [];
    return [blank(blank(text, start, from, " "), ends[n] ?? text.length, text.length, " ")];
  });
}

const DONE_TO = set(`
  sued hired fired paid arrested met elected appointed praised criticized charged fined replaced promoted dismissed suspended
  removed bought sold signed repaired closed opened`);
/** "The city sued the vendor who hid the invoice": that it sued the vendor, and that the vendor hid it. */
function related(text: string): string[] {
  const m = /^(.*\p{L} )((?:the|an?) [\p{L}'-]+)( (?:who|which|that)) (?=(\p{L}+))/u.exec(text);
  if (m === null || !isFinite(m[4] ?? "")) return [];
  const [, before = "", head = "", joint = ""] = m;
  const last = wordsOf(before).at(-1)?.word ?? "";
  // Of "the son of the mayor who" it isn't told which of the two it is, and "the members who" are not all.
  if (ENGLISH_GRAMMAR.places.has(last) || last === "of" || /(?<!s)s$/u.test(head) || !tells(before)) return [];
  if (/[,;:]| (?:and|or|but) /u.test(text.slice(m[0].length))) return [];
  const end = before.length + head.length;
  const met = blank(text, end, text.length, " ");
  // "Smith imagined the clerk who took the money": whether there was one is told only by what is done to somebody.
  const verb = wordsOf(before).find(({ word }, n) => n > 0 && isFinite(word))?.word ?? "";
  if (!DONE_TO.has(verb) || DENIES.test(before)) return [met];
  return [met, blank(blank(text, 0, before.length, " "), end, end + joint.length, " ")];
}

/** Takes out what only adds when, where, how or to whom, and isn't said. */
function trimmed(given: string, said: Said): string {
  let text = given;
  if (BOUND.test(text)) return text;
  const drop = (from: number, to: number, isAnywhere = false): void => {
    const stretch = text.slice(from, to);
    // Of a name some of the words may be of another thing: "the paving contract with Acme Paving".
    if (stretch.trim() === "" || said.has(stretch, new RegExp(`^ (?:with|to) ${NAME}$`, "u").test(stretch))) return;
    const joints = [...text.matchAll(CLAUSES)].map(({ index }) => index);
    const start = Math.max(0, ...joints.filter((at) => at < from));
    const end = Math.min(text.length, ...joints.filter((at) => at >= to));
    // What is denied is denied of all that stands with it: "not closed in 2019" may have been closed in 2020.
    if (DENIES.test(text.slice(start, end))) return;
    const verb = wordsOf(text).find(({ word }, n) => n > 0 && isFinite(word));
    const isOpening = text.slice(0, from).trim() === "" && /,\s*$/u.test(stretch);
    if (!isAnywhere && !isOpening && (verb === undefined || verb.from > from)) return;
    text = blank(text, from, to, " ");
  };
  const all = (like: RegExp, isAnywhere = false): void => {
    for (const m of [...text.matchAll(like)]) drop(m.index, m.index + m[0].length, isAnywhere);
  };
  all(MANNER, true);
  all(new RegExp(`(?<=(?:^|\\s)(?:the|an?|this|that|its|their) )${ABOUT} (?=${PAPERS}(?![\\p{L}-]))`, "giu"), true);
  all(/(?<=(?:^|\s)the )city (?=council(?![\p{L}-]))/giu, true);

  const numbers = numbersIn(text);
  for (const [n, number] of numbers.entries()) {
    const next = numbers[n + 1];
    const between = next === undefined ? "" : text.slice(number.to, next.from);
    const before = text.slice(0, number.from);
    if (number.is === "date") when(text, numbers, n, drop);
    if (next === undefined || number.is !== "figure" || next.is !== "figure") continue;
    // "Cut from $900 to $700": to what it was cut.
    const from = /\bfrom $/u.exec(before);
    if (from !== null && between === " to ") drop(from.index, number.to + 1);
    // "12 parks and 5 pools", "Acme $5,000 and Beta $9,000": each is told of by itself.
    const isCounted = /^ [\p{L}' -]+ and $/u.test(between) && !wordsOf(between).some(({ word }) => isFinite(word));
    const name = new RegExp(`${NAME} $`, "u").exec(before);
    const isNamed = name !== null && new RegExp(`^ and ${NAME} $`, "u").test(between);
    if (isNamed) {
      drop(number.to, next.to);
      drop(name.index, number.to + " and ".length);
    } else if (isCounted) {
      const rest = /^[^,.;]*/u.exec(text.slice(next.to))?.[0].length ?? 0;
      drop(text.lastIndexOf(" and ", next.from), next.to + rest);
      drop(number.from, next.from);
    }
  }
  // "Paid the vendor $5,000": that the vendor was paid.
  for (const number of numbers) {
    if (number.is !== "figure" || !/^\s*(?:[.,;!]|$| (?:on|in|by) )/u.test(text.slice(number.to))) continue;
    if (new RegExp(`(?<!\\p{L})${GIVEN} (?:the |an? |its |their )?[\\p{L}'-]+ $`, "u").test(text.slice(0, number.from)))
      drop(number.from, number.to);
  }
  all(new RegExp(` for ${REPAIRS}${ENDS}`, "gu"));
  all(new RegExp(`,? ${MANY} ${LONG} ago${ENDS}`, "gu"));
  // "Closed during the holidays", "open to members": for whom or when it is so is no detail of that.
  if (LIMITED.test(text)) return text;
  all(new RegExp(`,? ?(?:after|before|during|following|at) (?:the |an? |its |their )?${EVENTS}${ENDS},?`, "giu"));
  all(new RegExp(` for (?:the )?sale${ENDS}`, "gu"));
  all(new RegExp(`(?<=(?<!\\p{L})(?:closed|waited|stayed|served|worked|lived)) for ${MANY} ${LONG}${ENDS}`, "gu"));
  all(new RegExp(` on time${ENDS}`, "gu"));
  all(new RegExp(`(?<=${PAPERS}) with ${NAME}${ENDS}`, "gu"));
  if (new RegExp(`(?<!\\p{L})${GIVEN} `, "u").test(text)) all(new RegExp(` to ${NAME}${ENDS}`, "gu"));
  // "After the mayor left, the clerk signed": what was, was so whatever was before it.
  const opening = /^\W*(?:after|before|while|although|though) [^,]+,/iu.exec(text);
  if (opening !== null && isOver(text.slice(opening[0].length))) drop(0, opening[0].length);
  const closing = /,? (?:after|before|while|although|though|because) [^,;:]+(?=[.!]?\s*$)/u.exec(text);
  if (closing !== null && isOver(text.slice(0, closing.index))) drop(closing.index, closing.index + closing[0].length);
  return text;
}
/** Whether all that a stretch tells is of what was. */
const isOver = (text: string): boolean => {
  const verbs = wordsOf(text).filter(({ word }, n) => n > 0 && isFinite(word));
  return verbs.length > 0 && verbs.every(({ word }) => isPast(word) || /^(?:was|were|had|did)$/u.test(word));
};

/** "After the mayor left, the clerk signed the lease": that the mayor left. It is told only where all it tells is of what
 *  was, and what follows is one statement of what was done then, by a verb that leaves it done; so that neither "after
 *  the lease was signed, the court voided it" nor "after the mayor left, supposedly, ..." gives it. "Before" tells of
 *  what may never have come. */
function opening(text: string): string[] {
  const start = /^\W*after (?=\p{L})/iu.exec(text)?.[0].length;
  if (start === undefined) return [];
  const numbers = numbersIn(text);
  // The comma of "June 3, 2019" parts nothing.
  const cuts = [...text.matchAll(/[,;:()]/gu)].filter(
    ({ index }) => !numbers.some((n) => n.from < index && n.to > index),
  );
  const [cut, ...others] = cuts;
  // What a further comma sets apart may turn it: "..., Smith joked".
  if (cut?.[0] !== "," || others.length > 0) return [];
  const [told, rest] = [text.slice(start, cut.index), text.slice(cut.index + 1)];
  const isBegun = begins.has(wordsOf(rest)[0]?.word ?? "") || /^\s*\p{Lu}/u.test(rest);
  const isLeft = wordsOf(rest)
    .slice(1)
    .filter(({ word }) => isFinite(word))
    .every(({ word }) => GOES_ON.has(word) || /^(?:was|were|had)$/u.test(word));
  const isDone = wordsOf(rest)
    .slice(1)
    .some(({ word }) => GOES_ON.has(word));
  if (!isBegun || !isLeft || !isDone || UNDOES.test(rest) || CLAUSE.test(rest)) return [];
  const { joints, clauses } = ENGLISH_GRAMMAR;
  const isJoined = wordsOf(told).some(({ word }) => word !== "and" && (joints.has(word) || clauses.has(word)));
  return isJoined || BOUND.test(told) || !isOver(told)
    ? []
    : [blank(blank(text, 0, start, " "), cut.index, text.length, " ")];
}

/** Takes out one date, or both of "from ... to ...", with the word that leads to it. "On Mondays" is of no one day: of
 *  "Mondays and Tuesdays" each is told of by itself, and neither is left out alone otherwise. */
function when(text: string, numbers: readonly Numbered[], n: number, drop: (from: number, to: number) => void): void {
  const number = numbers[n] as Numbered;
  const next = numbers[n + 1];
  const last = numbers[n - 1];
  const isOften = ({ from, to }: Numbered): boolean => /day?s$/u.test(text.slice(from, to));
  const joined = next?.is === "date" ? text.slice(number.to, next.from) : "";
  if (isOften(number)) {
    if (next !== undefined && joined === " and " && isOften(next)) {
      drop(number.to, next.to);
      drop(number.from, next.from);
    }
    return;
  }
  if (last?.is === "date" && /^ (?:to|and|until|through) $/u.test(text.slice(last.to, number.from))) return;
  const isSpan = /^ (?:to|and|until|through) $/u.test(joined);
  const leads = isSpan
    ? /,? ?\b(?:from|between) $/iu
    : /,? ?\b(?:on|in|at|by|since|until|before|after|during)(?: the (?:end|beginning|start|middle) of)? $/iu;
  const before = text.slice(0, number.from);
  const led = leads.exec(before);
  const from =
    led?.index ??
    (/\p{L} $/u.test(before) && !/\b(?:of|to|from|for|than)$/u.test(before.trimEnd()) ? number.from : null);
  if (from === null) return;
  const to = isSpan ? (next?.to ?? number.to) : number.to;
  if (!/^\s*(?:[.,;!)]|$| (?:on|in|at|by|to|for|with|after|before|because|and) )/u.test(` ${text.slice(to)}`)) return;
  const isFirst = text.slice(0, from).trim() === "";
  drop(from, to + (isFirst && text[to] === "," ? 1 : 0));
}

/** Takes out who did it, where only what was done is told: "the lease was signed". Whom a leave is given is no such. */
function doneBy(text: string, said: Said): string {
  if (/(?<!\p{L})(?:may|can|might|could|allowed|permitted|entitled|only)(?!\p{L})/u.test(text) || DENIES.test(text))
    return text;
  const all = wordsOf(text);
  const verb = all.find(({ word }, n) => n > 0 && (isFinite(word) || word === "shall"));
  if (verb === undefined) return text;
  if (be.has(verb.word)) {
    const m = new RegExp(` by (?:(?:the|an?|its|their) [\\p{L}'-]+(?: [\\p{L}'-]+)?|${NAME})${ENDS}`, "u").exec(text);
    return m === null || said.has(m[0]) ? text : blank(text, m.index, m.index + m[0].length, " ");
  }
  const start = text.lastIndexOf(",", verb.from) + 1;
  const doer = text.slice(start, verb.from);
  return said.has(doer) || CLAUSE.test(doer) ? text : blank(text, start, verb.from, " ");
}

export const less: Less = (text, said) => {
  if (text.length > LONGEST || /\?\W*$/u.test(text)) return [];
  const whole = said.isTurned ? text : withoutAside(unframed(text), said);
  const stated = said.isTurned ? [] : [whole, ...statements(whole)];
  const parts = new Set([...stated, ...stated.flatMap(opening).flatMap((told) => [told, ...statements(told)])]);
  // Of several things that one did, what turns one of them turns that alone.
  for (const part of said.isTurned ? [whole] : [...parts])
    for (const act of [...acts(part), ...(said.isTurned ? [] : related(part))]) parts.add(act);
  const found = new Set<string>();
  for (const part of parts) {
    if (wordsOf(part).some(({ word }) => ENGLISH_GRAMMAR.turns.has(word))) {
      found.add(part);
      continue;
    }
    const left = trimmed(part, said);
    found.add(left);
    if (said.isDone) found.add(doneBy(left, said));
  }
  found.delete(text);
  return [...found].filter((one) => lead(one) !== "" || one.trim() !== "");
};

/** Words after which what is said of a cause may be bounded by another clause: all but those that add a statement. */
const BOUNDS = new Set(
  [...ENGLISH_GRAMMAR.clauses, ...ENGLISH_GRAMMAR.joints].filter((word) => !ENGLISH_GRAMMAR.adds.has(word)),
);

export const apart: WordLists["apart"] = (text) => {
  if (text.length > LONGEST || /\?\W*$/u.test(text)) return [];
  const whole = withoutShown(text.replace(HEADING, (found) => " ".repeat(found.length)));
  // "Due" and "because" are how a cause is told, and turn nothing here.
  const isBound = wordsOf(
    whole.replace(/ (?:due(?= (?:not )?to )|because(?= (?:not )?of ))/gu, (found) => " ".repeat(found.length)),
  ).some(({ word }) => BOUNDS.has(word) || ENGLISH_GRAMMAR.turns.has(word));
  return [whole, ...(isBound ? [] : statements(whole))].flatMap((part) => {
    const from = part.search(/\S/u);
    return causesApart(part).map((one) => ({ text: one, from, to: part.trimEnd().length }));
  });
};

/** Who says a thing, or what they are, put the other way round: "according to Smith, ..." for "Smith said that ...", and
 *  "the clerk is Jane Brown" for "Jane Brown is the clerk"; and of two causes set apart the one or the other first. */
export function alike(text: string): readonly string[] {
  const who = `(${NAME}|[Tt]he [\\p{L}'-]+)`;
  const [, by = "", told = ""] = new RegExp(`^\\W*[Aa]ccording to ${who}, (.+)$`, "u").exec(text) ?? [];
  if (told !== "") return [`${by} said that ${told}`];
  const [, said = "", last = ""] = new RegExp(`^(.+), ${who} said[.\\s]*$`, "u").exec(text) ?? [];
  if (last !== "") return [`${last} said that ${said}`];
  const [, what = "", be = "", name = ""] =
    new RegExp(`^\\W*([Tt]he [\\p{L}' -]+?) (is|was) (${NAME})[.\\s]*$`, "u").exec(text) ?? [];
  return name === "" ? apartAlike(text) : [`${name} ${be} ${what}`];
}
