// Whether the team's own words say that somebody followed a rule, or didn't (the contract's head, "words that accuse"):
// by the one list, that of `found/rule-questions`, and nowhere else; what of a text isn't the team's own; and what a
// member may be quoting there.

import { type Accusing, accusingUnlessGiven, accusingWords } from "@civicsmith/found-rule-questions";
import { INFORMATION_ID } from "@civicsmith/intake-capture";
import { passageParts } from "@civicsmith/intake-text";
import { type Id, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type ActionId, entryOf } from "@civicsmith/slice-action";
import { contentNamed, type PieceNamed } from "@civicsmith/slice-content";
import {
  type DeterminationHeld,
  type DeterminationId,
  findingStands,
  type RestsOnHeld,
} from "@civicsmith/slice-determinations";
import {
  accountOf,
  actionWhole,
  type CiteHeld,
  determinationFor,
  determinationsUnder,
  determinationWhole,
  isActWithdrawn,
  isCleared,
  versionPublished,
} from "@civicsmith/slice-filing-facts";
import { versionToUse } from "@civicsmith/slice-filing-templates";
import { normOf } from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { Eyes } from "./eyes.ts";
import {
  documentsIn,
  type FillHeld,
  fillsHeld,
  marksHeld,
  passagesIn,
  type VersionHeld,
  versionsHeld,
  wordsGiven,
  writtenBy,
} from "./held.ts";
import { type Answered, isCopyOfLetter, isOwnLetter, lettersAnswered } from "./own-letters.ts";
import { sentencesAt } from "./splitting.ts";
import { State } from "./state.ts";
import { filledAt, isQuoted, STATEMENT, sentenceKey, spelled } from "./values.ts";

/** What is found of a sentence: its words that accuse; or `null` where only what is withheld from the call could tell that
 *  a quotation in it stands. */
export type Accuses = readonly string[] | null;

/** Words that give themselves out as Civicsmith's statement: its name, and close behind it a verb by which a statement
 *  begins. */
const FORGED =
  /\bCivicsmith(?:['’]s)?,?(?:\s+[^\s.!?]+){0,3}?\s+(?:stat(?:es?|ed|ing)|sa(?:ys?|id|ying)|show(?:s|ed|n|ing)?|find(?:s|ing)?|found|determin(?:es?|ed|ing)|conclud(?:es?|ed|ing))\b/giu;
const forgedIn = (words: string): readonly Accusing[] =>
  [...words.matchAll(FORGED)].map((one) => ({
    ...{ start: one.index, end: one.index + one[0].length },
    words: one[0],
  }));

// ---- what may be quoted ----

type Place = Parameters<typeof accusingUnlessGiven>[1];
/** Words that may be quoted, and the document they are of, `null` where whoever gives them answers for whose they are. */
type Given = { readonly document: Id<string> | null; readonly text: string };
/** Whether a document's words are somebody else's: not a member's own account, nor a letter of the team's, nor a copy of
 *  one. */
// An observation has an id of its own kind.
const isOthers = (state: State, ctx: CallContext, document: Id<string>, action: ActionId | null): boolean =>
  parseId(INFORMATION_ID, document).ok &&
  !isOwnLetter(state, ctx, document) &&
  !isCopyOfLetter(state, ctx, action, document);
/** What accuses in words and isn't given: no text has it, or a reply alone, that has it from a letter it answers, or may
 *  have it from one that is kept from the call, which `untold` is then told. `null` where no list of accusing words is
 *  held. `given` is asked once at most. */
// canon:c02xkd — A member's own words never say whether an office or an official followed a rule
function notGiven(
  state: State,
  ctx: CallContext,
  words: string,
  place: Place,
  given: () => readonly Given[],
  untold: () => void,
): readonly Accusing[] | null {
  const unless = (texts: readonly string[]) => accusingUnlessGiven(words, place, () => texts) ?? [];
  const isIn = (all: readonly Accusing[], one: Accusing) =>
    all.some(({ start, end }) => start === one.start && end === one.end);
  let replies: readonly { readonly text: string; readonly letters: Answered }[] = [];
  let left = accusingUnlessGiven(words, place, () => {
    const all = given().map(({ document, text }) => {
      const letters = document === null ? null : lettersAnswered(state, ctx, document);
      if (letters === null || (letters.words.length === 0 && !letters.kept)) return { letters: null, text };
      // The marks that a mail program sets before each line of the letter it gives back are no words of either.
      return { letters, text: text.replace(/^[^\S\n]*>[>\s]*/gm, "") };
    });
    replies = all.flatMap(({ letters, text }) => (letters === null ? [] : [{ letters, text }]));
    return all.flatMap(({ letters, text }) => (letters === null ? [text] : []));
  });
  for (const { letters, text } of replies) {
    if (left === null || left.length === 0) break;
    const missing = unless([text]);
    const beneath = unless(letters.words);
    left = left.filter((one) => {
      if (isIn(missing, one) || !isIn(beneath, one)) return true;
      if (letters.kept) untold();
      return letters.kept;
    });
  }
  return left;
}

/** What one sentence may quote, gathered for a call: `untold`, whether some of it is kept from that call. Or, `naming`, only
 *  the documents that it cites, whosever words they hold, as far as the call sees them, each with the passages cited. */
export class Quotable {
  private readonly given: Given[] = [];
  private readonly eyes: Eyes;
  private readonly cites = new Map<Id<string>, PieceNamed[]>();
  private readonly isNaming: boolean;
  constructor(eyes: Eyes, how: "quoting" | "naming" = "quoting") {
    this.isNaming = how === "naming";
    const { state, ctx, action } = eyes;
    // Eyes of its own, since what is withheld beneath one sentence says nothing of another.
    this.eyes = (action === null ? null : Eyes.on(state, ctx, action.action)) ?? Eyes.onNone(state, ctx);
  }
  get named(): readonly (readonly [document: Id<string>, passages: readonly PieceNamed[]])[] {
    return [...this.cites];
  }
  /** Names a document that is cited, with the passage of it, where that is asked for alone. */
  private names(document: Id<string>, piece: PieceNamed | null): boolean {
    if (!this.isNaming || !parseId(INFORMATION_ID, document).ok || !this.eyes.sees(document)) return this.isNaming;
    this.cites.set(document, [...(this.cites.get(document) ?? []), ...(piece === null ? [] : [piece])]);
    return true;
  }
  get untold(): boolean {
    return this.eyes.withheld;
  }
  /** What accuses in words and is given by nothing gathered here, and by what `gather` adds where it is needed. */
  notGiven(words: string, place: Place, gather: () => void = () => {}): readonly Accusing[] {
    const { state, ctx } = this.eyes;
    const given = () => {
      gather();
      return this.given;
    };
    // Whoever may not see a letter that a reply answers is told that it can't be told.
    const untold = () => {
      this.eyes.withheld = true;
    };
    return notGiven(state, ctx, words, place, given, untold) ?? [];
  }
  /** Whether the call sees a document whose words are somebody else's. */
  private mayQuote(document: Id<string>): boolean {
    const { state, ctx, action } = this.eyes;
    if (!parseId(INFORMATION_ID, document).ok || !this.eyes.sees(document)) return false;
    return isOthers(state, ctx, document, action?.action ?? null);
  }
  /** A passage, in the document's own words: a reviewer's comment or a header isn't among them, nor what is hidden. */
  passage(piece: PieceNamed): void {
    const { state, ctx } = this.eyes;
    if (this.names(piece.document, piece) || !this.mayQuote(piece.document)) return;
    const text = contentNamed(state.given.contents, ctx, [piece])[0]?.text;
    if (text === undefined || text.words === null) return;
    const { words } = text;
    for (const { from, to, says, hidden } of text.stretches)
      if (says === "document" && !hidden) this.given.push({ document: piece.document, text: words.slice(from, to) });
  }
  /** A document whole. */
  document(document: Id<string>): void {
    const { state, ctx } = this.eyes;
    if (this.names(document, null) || !this.mayQuote(document)) return;
    const read = passageParts(state.given.texts, ctx, document, { kind: "document", ref: "document" });
    if (!read.ok) return;
    const parts = [...read.value].filter(({ says, hidden }) => says === "document" && !hidden);
    this.given.push({ document, text: parts.map(({ text }) => text).join("\n\n") });
  }
  /** The norms' own words. Where a norm is held without its text, what it requires was cited from any document. */
  norms(determinations: readonly DeterminationId[]): void {
    const { state } = this.eyes;
    for (const id of determinations) {
      const held = determinationWhole(state.facts, id);
      if (held === null || !this.eyes.sees(id)) continue;
      for (const { norm, rows } of held.norms) {
        const read = normOf(state.given.norms, state.given.whole(), norm);
        if (read.ok && read.value.held.state === "text") for (const row of rows) this.passage(row.requires);
      }
    }
  }
  /** What a sentence cites. What another team's case cites is given by none, since nothing tells which of it that team
   *  wrote itself. */
  // canon:c02xkd — A member's own words never say whether an office or an official followed a rule
  cited(cite: CiteHeld): void {
    const { state, ctx } = this.eyes;
    if ("finding" in cite) this.finding(findingStands(state.given.determinations, cite.finding).rests);
    else if ("determination" in cite) {
      const held = determinationFor(this.eyes.sight, cite.determination);
      if (held !== null && this.eyes.sees(cite.determination)) this.determination(held);
    } else {
      const entry = entryOf(state.given.actions, ctx, cite.entry);
      if (!entry.ok || !entry.value.stands) return;
      const { held, is, receipt } = entry.value;
      const received = receipt?.held ?? null;
      if (this.isNaming && received !== null && "document" in received && received.document !== null)
        this.document(received.document);
      if (is !== "received" && !this.isNaming) return;
      if (held === null || !("document" in held)) return;
      if (held.document === null) this.eyes.withheld = true;
      else this.document(held.document);
    }
  }
  private determination({ act, norms, cause, rests }: DeterminationHeld): void {
    for (const piece of act.shownBy) this.passage(piece);
    for (const { rows, answers } of norms) {
      for (const { requires, did } of rows) {
        this.passage(requires);
        if (did !== null && "piece" in did) this.passage(did.piece);
      }
      for (const { laid } of answers)
        for (const one of laid) if (one.is === "stands") for (const piece of one.pieces) this.passage(piece);
    }
    for (const one of cause?.shownBy ?? []) if ("piece" in one) this.passage(one.piece);
    for (const one of rests) this.finding(one);
  }
  private finding(rests: RestsOnHeld): void {
    if (rests.from === "accepted") return;
    const { state } = this.eyes;
    const version = rests.from === "held" ? rests.version : versionPublished(state.facts, rests);
    const account = version === null ? null : accountOf(state.facts, rests.finding, version);
    for (const { target, hunch } of account?.legs ?? []) if (target.kind === "content" && !hunch) this.passage(target);
  }
}

// ---- what of a text isn't the team's own ----

/** The blanks that the record fills with a name, a day or a citation. */
const NAMED: ReadonlySet<string> = new Set<C.BlankName>([
  ...(["addressee_role", "addressee_body", "act_day", "norms"] as const),
  ...(["venue", "venue_how", "team", "today"] as const),
]);
/** Whether nobody on the team wrote what fills a blank. */
const isNamed = ({ blank, from, acts }: FillHeld): boolean =>
  NAMED.has(blank) && acts.length === 0 && from !== "member" && !(typeof from === "object" && "changed" in from);

/** Whether every norm of the determinations an action rests on, one at least, reads in a statement that may stand outside
 *  as followed or as asking nothing, so that a starter's sentence that names them as broken would be false. */
function allCleared(eyes: Eyes, action: string): boolean {
  const { state } = eyes;
  const determinations = determinationsUnder(actionWhole(state.facts, action));
  if (determinations.some((one) => isActWithdrawn(eyes.sight, one))) return false;
  const norms = determinations.flatMap((determination) =>
    (determinationWhole(state.facts, determination)?.norms ?? []).map(({ norm, portion }) => ({
      determination,
      norm,
      portion,
    })),
  );
  return norms.length > 0 && norms.every((one) => isCleared(state.facts, one));
}
/** The sentences of the starter version that a version's words were last taken from, as they stand there, their blanks
 *  open; none where they were taken from none. */
// canon:7j4qch — The starter set of templates is Civicsmith's own, not a member's work
function starterIn({ state, action }: Eyes, of: VersionHeld, purpose: C.TextPurpose): ReadonlySet<string> {
  const from = versionsHeld(state, of.text).findLast((one) => one.version <= of.version && one.template !== null);
  const named = from?.template ?? null;
  if (named === null || named.digest === null || action === null) return new Set();
  const asked = { use: "send", kind: action.kind, purpose: purpose.for } as const;
  const held = versionToUse(state.given.templates, named.template, named.version, asked);
  if (!held.ok || held.value.named.digest !== named.digest || held.value.words === null) return new Set();
  return new Set(sentencesAt(state, held.value.words, of.language).map((one) => sentenceKey(one.words)));
}

type Stretch = { readonly from: number; readonly to: number };
const holds = ({ from, to }: Stretch, { start, end }: Accusing): boolean => from <= start && end <= to;
const meets = ({ from, to }: Stretch, { start, end }: Accusing): boolean => start < to && from < end;

/** What accuses in each sentence of a version, by its key; none is there of a sentence of which nothing is found. At once,
 *  so that an approval is judged by it in its own transaction. */
// canon:c02xkd — A member's own words never say whether an office or an official followed a rule
// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
export function accusedIn(eyes: Eyes, of: VersionHeld, purpose: C.TextPurpose): ReadonlyMap<string, Accuses> {
  const { state, action } = eyes;
  const open = wordsGiven(state, of);
  if (open === null) return new Map();
  // Civicsmith's own statement is none of the team's words: it is left out whole, though it begins as a forged one does.
  // A quotation is the member's, and stands in the words.
  const fills = fillsHeld(state, of).filter(({ blank }) => blank !== STATEMENT && !isQuoted(blank));
  const { words, spans: all, at } = filledAt(open, writtenBy(fills));
  const spans = all.filter(({ blank }) => blank !== STATEMENT);
  const place = state.given.jurisdiction();
  const own = [...(accusingWords(words, place) ?? []), ...forgedIn(words)];
  const quoted = accusingUnlessGiven(words, place, () => []) ?? [];
  if (own.length === 0 && quoted.length === 0) return new Map();

  const byBlank = new Map<string, FillHeld>(fills.map((one) => [one.blank, one] as const));
  const named = spans.filter(({ blank }) => isNamed(byBlank.get(blank) as FillHeld));
  const written = spans.filter((one) => !named.includes(one));
  const starter = action === null || allCleared(eyes, action.action) ? new Set<string>() : starterIn(eyes, of, purpose);
  // Words that composing changed where a blank meets them stand at other places than are told here: nothing is spared.
  const isSpelled = spelled(words) === words;
  const starters = sentencesAt(state, open, of.language)
    .filter((one) => starter.has(sentenceKey(one.words)))
    .map(({ from, to }) => ({ from: at(from), to: at(to) }));
  const isOwn = (one: Accusing): boolean =>
    !isSpelled ||
    !(
      named.some((span) => holds(span, one)) ||
      (starters.some((span) => holds(span, one)) && !written.some((span) => meets(span, one)))
    );

  const marks = new Map(marksHeld(state, of).map((one) => [one.sentence, one] as const));
  const found = new Map<string, Accuses>();
  for (const sentence of sentencesAt(state, words, of.language)) {
    const key = sentenceKey(sentence.words);
    const mine = (all: readonly Accusing[]) =>
      all.filter((one) => sentence.from <= one.start && one.start < sentence.to && isOwn(one));
    const certain = mine(own);
    const maybe = mine(quoted).filter((one) => !certain.some((each) => holds({ from: one.start, to: one.end }, each)));
    let more: readonly Accusing[] = [];
    let untold = false;
    if (maybe.length > 0) {
      const quotable = quotableIn(eyes, {
        cites: marks.get(key)?.cites.map(({ on }) => on) ?? [],
        fills: spans.flatMap((span) => {
          const fill = byBlank.get(span.blank);
          return fill !== undefined && span.from < sentence.to && sentence.from < span.to ? [fill] : [];
        }),
      });
      more = mine(quotable.notGiven(words, place)).filter((one) =>
        maybe.some((each) => holds({ from: each.start, to: each.end }, one)),
      );
      untold = more.length > 0 && quotable.untold;
    }
    const told = [...certain, ...(untold ? [] : more)].map((one) => one.words);
    // Two equal sentences are one, and have one mark.
    const before = found.get(key);
    if (told.length > 0) found.set(key, [...new Set([...(before ?? []), ...told])]);
    else if (untold && before === undefined) found.set(key, null);
  }
  return found;
}
/** What a sentence may quote: a passage of what it cites, a reply it cites, the document whose passage fills a blank of
 *  it, and a norm that the action rests on. */
function quotableIn(
  eyes: Eyes,
  { cites, fills }: { readonly cites: readonly CiteHeld[]; readonly fills: readonly FillHeld[] },
): Quotable {
  const quotable = new Quotable(eyes);
  for (const cite of cites) quotable.cited(cite);
  for (const fill of fills)
    for (const document of new Set([...documentsIn(fill), ...passagesIn(fill)])) quotable.document(document);
  if (eyes.action !== null) quotable.norms(determinationsUnder(actionWhole(eyes.state.facts, eyes.action.action)));
  return quotable;
}

/** What accuses in words that are printed with a text and are no sentence of it, as a stake: nothing is cited there, so a
 *  norm that the action rests on is all they may quote. */
export function accusedBeside(eyes: Eyes, words: string): Accuses {
  const place = eyes.state.given.jurisdiction();
  const quotable = new Quotable(eyes);
  const found = quotable.notGiven(words, place, () => {
    if (eyes.action !== null) quotable.norms(determinationsUnder(actionWhole(eyes.state.facts, eyes.action.action)));
  });
  const own = [...(accusingWords(words, place) ?? []), ...forgedIn(words)];
  if (own.length === 0 && quotable.untold && found.length > 0) return null;
  return [...new Set([...found, ...own].map((one) => one.words))];
}

// canon:c02xkd — A member's own words never say whether an office or an official followed a rule
export const wordsAccusing: typeof C.wordsAccusing = (handle, ctx, text, quotable, action = null) => {
  const state = State.of(handle);
  const given = () =>
    quotable().flatMap((one): readonly Given[] => {
      if (typeof one === "string") return [{ document: null, text: one }];
      return isOthers(state, ctx, one.document, action) ? [one] : [];
    });
  const listed = notGiven(state, ctx, text, state.given.jurisdiction(), given, () => {});
  const forged = forgedIn(text);
  if (forged.length === 0) return listed;
  return [...(listed ?? []), ...forged].sort((one, other) => one.start - other.start || one.end - other.end);
};
