// A text's sentences, as the rest of this package asks for them: what a member says of each is judged here before it is
// kept, and each is read here as it stands now. A sentence is named by its words with the blanks filled
// (`sentenceKey`), so two equal ones are one. Where sentences end is `splitting.ts`'s to say, why one is pointed out
// `pointing.ts`'s, and how it stands to the record `slice/filing-facts`'.

import { canonicalJson, type Id, type Outcome } from "@civicsmith/kernel-grammar";
import type { OffendingItems, RefusalFact } from "@civicsmith/kernel-ops";
import { entryOf } from "@civicsmith/slice-action";
import { countsSaid } from "@civicsmith/slice-case-judging";
import { determinationOf, type FindingAsked, findingStands, judgeFinding } from "@civicsmith/slice-determinations";
import {
  type CiteHeld,
  checked,
  citedNow,
  citeSeen,
  determinationWhole,
  primaryOf,
  type SentenceChecked,
  type StatedAs,
  type TextCite,
} from "@civicsmith/slice-filing-facts";
import { acceptedWork } from "@civicsmith/slice-import";
import type * as C from "../contract.ts";
import { type Accuses, accusedIn } from "./accusing.ts";
import { FILINGS_MAX } from "./declare.ts";
import { type Eyes, isToldOf } from "./eyes.ts";
import {
  type MarkHeld,
  marksHeld,
  proposalHeld,
  type ReasonHeld,
  textHeld,
  type VersionHeld,
  whySlot,
  wordsWritten,
  writtenBy,
} from "./held.ts";
import { LEAD, seemsFact } from "./opinion.ts";
import { asksOnly } from "./phrasings.ts";
import { pointedIn, reasonKey } from "./pointing.ts";
import { sentencesOf } from "./splitting.ts";
import { sentenceState } from "./stands.ts";
import type { State } from "./state.ts";
import { notAsked } from "./stays.ts";
import { accept, asJson, filled, refuse, sentenceKey } from "./values.ts";
import { LONG, wordingOf } from "./wording.ts";
import type { MarkKept } from "./write.ts";

type Cited = MarkHeld["cites"][number];
type Told<K extends string> = Outcome<never, K, OffendingItems>;

// ---- as they are read ----

/** One sentence of a version as it stands now, but for how it stands to the record, which has to be waited for: what a
 *  member said of it, `null` for nothing; how it is stated, and that it only asks for something (`statedAs`); why it is pointed out; and whether what they said covers every reason. */
export type SentenceRead = {
  readonly words: string;
  readonly mark: MarkHeld | null;
  readonly as: StatedAs;
  readonly asks: boolean;
  readonly pointed: readonly C.PointedOut[];
  readonly covers: boolean;
};
/** How a sentence is stated: as a member said, and else as fact. One that only asks for something is what the team does, but
 *  where a member states it as a fact and cites something for it, or as an opinion or a question. What it cites nothing
 *  for it is asked about all the same, whoever marked it so: a page gives back with a sentence how it was told. */
function statedAs(words: string, mark: MarkHeld | null, language: string): Pick<SentenceRead, "as" | "asks"> {
  const as = mark?.as ?? "fact";
  const isOpen = as === "own_doing" || (as === "fact" && (mark?.cites ?? []).length === 0);
  const asks = isOpen && asksOnly(words.replace(LEAD, ""), primaryOf(language));
  return { as: asks ? "own_doing" : as, asks };
}
/** The sentences of a version as the call may read them, none where its words are gone. At once, so that an approval is
 *  judged by it in its own transaction. */
export function sentencesRead(eyes: Eyes, of: VersionHeld): readonly SentenceRead[] {
  const { state } = eyes;
  const words = eyes.writtenIn(of).words === null ? null : wordsWritten(state, of);
  if (words === null) return [];
  const sentences = sentencesOf(state, words, of.language);
  const marks = new Map(marksHeld(state, of).map((one) => [one.sentence, one] as const));
  const cites = [...marks.values()].flatMap((one) => one.cites.map(({ on }) => on));
  const pointed = pointedIn(eyes, { text: of.text, sentences, language: of.language, cites });
  return sentences.map((sentence) => {
    const key = sentenceKey(sentence);
    const mark = marks.get(key) ?? null;
    const reasons = pointed.get(key) ?? [];
    const covered = mark === null || mark.resolved === null ? null : new Set(mark.covered.map(reasonKey));
    return {
      ...{ words: sentence, mark, ...statedAs(sentence, mark, of.language), pointed: reasons },
      covers: sentenceState(reasons.map(reasonKey), covered) !== "pointed_out",
    };
  });
}

/** A cite as a call that may see it reads it. */
async function citeShown(eyes: Eyes, { on, movedFrom }: Cited): Promise<TextCite> {
  if (!("finding" in on)) return on;
  const { determinations, importing } = eyes.state.given;
  const { rests } = findingStands(determinations, on.finding);
  // canon:t5sg25 — A citation names an edition, and is never silently redirected
  if (rests.from !== "accepted") return { finding: rests, ...(movedFrom === undefined ? {} : { movedFrom }) };
  const work = await acceptedWork(importing, eyes.ctx, rests.finding);
  return { finding: { ...rests, work: work.ok ? work.value : null } } as TextCite;
}
/** What a sentence cites, in its order; all that the call may not see stands once, by the sentence's place. */
// canon:343836 — A write over a stale base is never silently applied
async function citesShown(eyes: Eyes, cites: readonly Cited[], place: number): Promise<readonly TextCite[]> {
  const seen = cites.filter((one) => citeSeen(eyes.sight, one));
  const shown = await Promise.all(seen.map((one) => citeShown(eyes, one)));
  return seen.length === cites.length ? shown : [...shown, { withheld: place }];
}
/** The same of each of several sentences, by their places. */
export const citesOf = (
  eyes: Eyes,
  sentences: readonly { readonly cites: readonly Cited[] }[],
): Promise<readonly (readonly TextCite[])[]> =>
  Promise.all(sentences.map(({ cites }, place) => citesShown(eyes, cites, place)));
function resolvedShown(eyes: Eyes, act: C.FilingsActId, { mark, covers }: SentenceRead): C.SentenceShown["resolved"] {
  if (mark === null || mark.resolved === null) return null;
  const stands = eyes.written(act, whySlot(mark.mark));
  return stands === null ? null : { stands, covers };
}
/** What accuses in a sentence, of all that was found in its version. */
export const accusesOf = (accused: ReturnType<typeof accusedIn>, sentence: string): Accuses => {
  const found = accused.get(sentenceKey(sentence));
  return found === undefined ? [] : found;
};
/** Whether what the check finds is told of a sentence stated so: an opinion, a question and one that only asks for
 *  something need nothing that bears them out. */
// canon:wh5t51 — A statement of fact the record contradicts is not sent, and a member's own opinion or question is never flagged
const isAskedOf = ({ as, asks }: SentenceRead, code: NonNullable<C.SentenceShown["faults"]>[number]["code"]): boolean =>
  (as !== "opinion" && as !== "question" && !asks) ||
  (code !== "sentence_unsupported" && code !== "sentence_fact_not_cited");
/** A sentence as its page reads it, with the first word that nothing shows, for which its approver is asked why it stays
 *  (`lacks`), and the small number of people by race or the like that it says and may not (`smallCount` of
 *  `slice/filing-facts`): both `null` too for one that can't be checked for the call. */
export type SentenceFound = {
  readonly shown: C.SentenceShown;
  readonly lacks: string | null;
  readonly smallCount: string | null;
};
/** What had to be waited for of a version's sentences: how each stands to what it cites, and that as the call reads it. */
export type SentencesJudged = {
  readonly found: readonly SentenceChecked[];
  readonly cites: readonly (readonly TextCite[])[];
};
/** The sentences of a version as its page reads them; none where its words are gone. */
export const sentencesShown = async (eyes: Eyes, of: VersionHeld): Promise<readonly C.SentenceShown[]> =>
  (await sentencesFound(eyes, of)).sentences.map(({ shown }) => shown);
/** The same with what was waited for, which the same call may give back for the same version while nothing that it rests
 *  on moved (`given`): it is then not asked again, and all else is read anew. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export async function sentencesFound(
  eyes: Eyes,
  of: VersionHeld,
  given: SentencesJudged | null = null,
): Promise<{ readonly sentences: readonly SentenceFound[]; readonly judged: SentencesJudged }> {
  const read = sentencesRead(eyes, of);
  const spared = notAsked(eyes, of);
  const asked = read.map(({ words, mark, as, asks }) => ({
    ...{ words, as, cites: mark?.cites ?? [], ...(asks && { asks }) },
    shown: spared.get(sentenceKey(words)) ?? [],
  }));
  const judged = given ?? {
    found: await checked(eyes.sight, asked, of.language),
    cites: await citesOf(eyes, asked),
  };
  const { found, cites } = judged;
  const text = textHeld(eyes.state, of.text);
  if (text === null) throw new TypeError("filings: a version of no text");
  const accused = accusedIn(eyes, of, text.purpose);
  const sentences = read.map((one, place): SentenceFound => {
    const { faults, lacks, smallCount, whole } = found[place] as SentenceChecked;
    if (!whole) eyes.withheld = true;
    const shown = {
      ...{ words: one.words, as: one.as },
      cites: cites[place] ?? [],
      faults: whole ? faults.filter(({ code }) => isAskedOf(one, code)) : null,
      seems: seemsFact(eyes, { words: one.words, as: one.as, cites: one.mark?.cites ?? [] }, of.language),
      pointed: one.pointed,
      accuses: accusesOf(accused, one.words),
      resolved: resolvedShown(eyes, of.act, one),
    };
    return { shown, lacks: whole ? lacks : null, smallCount: whole ? smallCount : null };
  });
  return { sentences, judged };
}

/** Whether a version says, over a count that the call sees, a small number of people by race or the like that no text may
 *  say (`smallCount` of `slice/filing-facts`), whatever else beneath it is kept from the call. */
// canon:rh116q — Outside the team, a group of fewer than ten people is given as "fewer than ten"
export async function saysSmallCount(eyes: Eyes, of: VersionHeld): Promise<boolean> {
  const asked = sentencesRead(eyes, of).flatMap(({ words, mark }) =>
    mark !== null && mark.cites.length > 0 && countsSaid(words).some(({ count }) => count >= 1 && count <= 9)
      ? [{ words, as: mark.as, cites: mark.cites }]
      : [],
  );
  if (asked.length === 0) return false;
  return (await checked(eyes.sight, asked, of.language)).some(({ smallCount }) => smallCount !== null);
}

// ---- what a member says of them ----

/** Why marks are refused, whoever's words they are of. */
export type MarksRefused =
  | "sentence_unknown"
  | "text_malformed"
  | Exclude<
      C.TextStatedRefused,
      | "template_unknown"
      | "template_retired"
      | "template_not_offered"
      | "blank_unknown"
      | "language_malformed"
      | "clock_unknown"
    >;
type Judged<T> = Outcome<T, MarksRefused, OffendingItems>;
const naming = (sentences: readonly string[]): readonly RefusalFact[] =>
  sentences.map((value) => ({ name: "sentence", value }));

/** The words that marks are of. */
export type Marked = {
  readonly text: C.TextId | null;
  /** The words as they were stated, the blanks standing in them, and what fills those. */
  readonly stated: string;
  readonly fills: ReadonlyMap<string, string | null>;
  readonly language: string;
  /** The version read, of which a cite given back as withheld is. */
  readonly before: VersionHeld | null;
  /** The project whose held findings may be cited. */
  readonly project: Id<string> | null;
};
/** Judges the marks a member gives with words, and answers them as they are kept, each finding pinned, with the reasons
 *  that stand as each is resolved; and beside them what was judged now (`judged`), of which `citesStand` is asked in
 *  the transaction that writes them. A cite given back as withheld stays as the version read has it, unjudged. */
export async function marksJudged(
  eyes: Eyes,
  asked: readonly C.SentenceMark[],
  given: Marked,
): Promise<Judged<{ readonly marks: readonly MarkKept[]; readonly judged: readonly CiteHeld[] }>> {
  const { state } = eyes;
  const fills = writtenBy([...given.fills].map(([blank, value]) => ({ blank, value })));
  const of = { ...given, fills };
  const sentences = sentencesOf(state, filled(of.stated, fills), of.language);
  const named = sentencesNamed(state, sentences, asked, of);
  if (!named.ok) return named;
  const hidden = of.before === null ? [] : hiddenIn(eyes, of.before);

  const marks: MarkKept[] = [];
  const judged: CiteHeld[] = [];
  for (const [at, { as, cites, resolved, sentence }] of asked.entries()) {
    const over = tooMany(cites, sentence);
    if (over !== null) return over;
    const kept: Cited[] = [];
    for (const cite of cites) {
      if ("withheld" in cite) {
        const unseen = hidden[cite.withheld] ?? [];
        if (unseen.length === 0) return refuse("sentence_unknown", { facts: naming([sentence]) });
        kept.push(...unseen);
        continue;
      }
      const one = await citeJudged(eyes, cite, of.project);
      if (!one.ok) return one;
      kept.push(one.value);
      judged.push(one.value.on);
    }
    const how = resolvedJudged(resolved);
    if (!how.ok) return how;
    marks.push({ sentence: named.value[at] ?? "", as, cites: once(kept), resolved: how.value, covered: [] });
  }
  if (marks.every((one) => one.resolved === null)) return accept({ marks, judged });
  const { text, language } = of;
  const all = marks.flatMap((one) => one.cites.map(({ on }) => on));
  const pointed = pointedIn(eyes, { text, sentences, language, cites: all });
  const proposalOf = ({ by }: ReasonHeld) => (typeof by === "string" ? null : proposalHeld(state, by.proposal));
  const before = of.before === null ? [] : marksHeld(state, of.before).filter((one) => one.resolved !== null);
  const covering = marks.map((one) => {
    if (one.resolved === null) return one;
    const reasons: readonly ReasonHeld[] = pointed.get(one.sentence) ?? [];
    // One that the version read was resolved for, and that this member isn't told of, stays resolved for those who are.
    const unseen = (before.find(({ sentence }) => sentence === one.sentence)?.covered ?? []).filter(
      (reason) => !isToldOf(eyes.ctx, { project: proposalOf(reason)?.project ?? null }),
    );
    // Why a machine proposed it stays with the proposal: this version is read by all who see the text, and outlives what
    // the machine's words rest on.
    // canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
    // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
    const covered = [...reasons, ...unseen].map((reason) =>
      proposalOf(reason)?.machine === true ? { ...reason, phrase: null } : reason,
    );
    return { ...one, covered };
  });
  return accept({ marks: covering, judged });
}

/** Two sentences made one may have cited the same thing unseen, which then stands once; so does a finding cited at two
 *  editions and kept at one, as the one that was moved. */
function once(cites: readonly Cited[]): readonly Cited[] {
  const each = new Map<string, Cited>();
  for (const one of cites) {
    const key = JSON.stringify(one.on);
    if (!each.has(key) || one.movedFrom !== undefined) each.set(key, one);
  }
  return [...each.values()];
}
/** The key of the sentence that each mark names, by its words once the blanks are filled, or as they were stated. */
function sentencesNamed(
  state: State,
  sentences: readonly string[],
  asked: readonly C.SentenceMark[],
  { stated, fills, language }: Marked,
): Judged<readonly string[]> {
  const held = new Set(sentences.map(sentenceKey));
  const open = new Map(sentencesOf(state, stated, language).map((one) => [sentenceKey(one), one] as const));
  const keys = asked.map(({ sentence }) => {
    const key = sentenceKey(sentence);
    if (held.has(key)) return key;
    const template = open.get(key);
    const now = template === undefined ? null : sentenceKey(filled(template, fills));
    return now !== null && held.has(now) ? now : null;
  });
  const wrong = asked.filter((_, at) => keys[at] === null || keys.indexOf(keys[at] ?? null) !== at);
  if (wrong.length > 0) return refuse("sentence_unknown", { facts: naming(wrong.map((one) => one.sentence)) });
  return accept(keys.flatMap((key) => key ?? []));
}
/** By the place of each sentence of a version, what it cites that the call may not see. */
const hiddenIn = (eyes: Eyes, before: VersionHeld): readonly (readonly Cited[])[] =>
  sentencesRead(eyes, before).map(({ mark }) => (mark?.cites ?? []).filter((one) => !citeSeen(eyes.sight, one)));

/** Judges one thing cited: that it is one to rest on, and stands. */
// canon:ens6rx — Claims about a body rest on published, held or accepted findings, or on the team's own dated correspondence
async function citeJudged(
  eyes: Eyes,
  cite: Exclude<C.TextCiteAsked, { readonly withheld: number }>,
  project: Id<string> | null,
): Promise<Judged<Cited>> {
  const { state, ctx } = eyes;
  const { actions, determinations } = state.given;
  if ("finding" in cite) {
    const given = cite.finding as FindingAsked;
    const { asked } = citedNow(state.facts, given);
    const judged = await judgeFinding(determinations, ctx, project, asked);
    if (!judged.ok) return judged as Told<typeof judged.code>;
    const { rests, pin } = judged.value;
    const thing = rests.from === "accepted" ? rests.finding.imported : rests.finding;
    const isMoved = given.from === "published" && asked.from === "published" && given.edition !== asked.edition;
    return accept({
      ...{ on: { finding: pin }, thing: thing as Id<string> },
      ...(isMoved ? { movedFrom: given.edition } : {}),
    });
  }
  if ("determination" in cite) {
    const held = determinationOf(determinations, ctx, cite.determination);
    if (!held.ok) return refuse(held.code, { items: [cite.determination as Id<string>] });
    const { determination } = held.value;
    return accept({ on: { determination }, thing: determination });
  }
  const held = entryOf(actions, ctx, cite.entry);
  if (!held.ok || !held.value.stands) return refuse("entry_unknown", { items: [cite.entry as Id<string>] });
  return accept({ on: { entry: held.value.entry }, thing: held.value.entry });
}
/** Whether a sentence cites more than it may, those kept unseen not counted, or is given one thing twice. */
function tooMany(cites: readonly C.TextCiteAsked[], sentence: string) {
  const which: readonly RefusalFact[] = [{ name: "field", code: "cites" }, ...naming([sentence])];
  const size = cites.filter((one) => !("withheld" in one)).length;
  if (size > FILINGS_MAX.cites)
    return refuse("too_many", {
      facts: [...which, { name: "size", value: size }, { name: "bound", value: FILINGS_MAX.cites }],
    });
  const given = new Set(cites.map((one) => canonicalJson(asJson(one))));
  return given.size < cites.length ? refuse("too_many", { facts: which }) : null;
}
function resolvedJudged(resolved: C.ResolutionAsked | null): Judged<MarkKept["resolved"]> {
  if (resolved === null) return accept(null);
  const stands = wordingOf(resolved.stands, "stands", LONG());
  return stands.ok ? accept({ stands: { words: stands.value.words, drafted: null } }) : stands;
}

/** Whether what marks cite stands still as it was judged, asked at once in the transaction that writes them. */
export const citesStand = (state: State, cites: readonly CiteHeld[]): boolean =>
  cites.every((one) => {
    const { actions, determinations, whole } = state.given;
    if ("finding" in one) return findingStands(determinations, one.finding).because.length === 0;
    if ("determination" in one) return determinationWhole(state.facts, one.determination) !== null;
    const entry = entryOf(actions, whole(), one.entry);
    return entry.ok && entry.value.stands;
  });
