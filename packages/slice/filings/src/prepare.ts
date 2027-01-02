// Writing a version of a text, its first or a next one. What a text states is judged here, at once but for what its
// sentences cite and what other teams' findings claim, which is waited for; and once more in the transaction that
// writes, where all of it must read as it was judged, or it is judged again from the start.

import { isLocale } from "@civicsmith/found-jurisdictions";
import { canonicalJson, type Id, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems, RefusalFact } from "@civicsmith/kernel-ops";
import type { Wording } from "@civicsmith/slice-action";
import { type ClockId, clockOf } from "@civicsmith/slice-action-dates";
import { type ClaimsRead, claimsRead, mayPrepare, type PassageGiven } from "@civicsmith/slice-filing-facts";
import { versionToUse } from "@civicsmith/slice-filing-templates";
import type * as C from "../contract.ts";
import { basisNow } from "./basis.ts";
import { bareWords, parted } from "./cutting.ts";
import { type ArgsOf, FILINGS_MAX } from "./declare.ts";
import { actOnAction, actOnText, type Eyes } from "./eyes.ts";
import { blanksGiven, givenSeen, passagesGiven } from "./from-record.ts";
import { documentsIn, fillsHeld, isShortQuoted, passagesIn, type TextHeld, type VersionHeld } from "./held.ts";
import { withViews } from "./opinion.ts";
import { latestOf, nowShown, seenNow } from "./outgoing.ts";
import { quotedEarlier, withQuotations } from "./quoted.ts";
import { citesStand, marksJudged } from "./sentences.ts";
import { sentNow } from "./standing.ts";
import type { State } from "./state.ts";
import { accept, asJson, blanksIn, filled, holdsPassage, refuse, spelled, statementApart, wordsOf } from "./values.ts";
import { blanksRefused, templateNamed, wordingOf } from "./wording.ts";
import { type BlankKept, keepVersion, makeText, type PassageKept, type VersionKept } from "./write.ts";

const WORDS = { most: FILINGS_MAX.words, in: "bytes" } as const;

/** The text that a version is written to, `null` for one that begins, and what it is for. */
type Place = {
  readonly eyes: Eyes;
  readonly purpose: C.TextPurpose;
  readonly before: { readonly text: TextHeld; readonly version: VersionHeld } | null;
};

/** The words a version starts from: the member's own, or those of a version of a template that is offered for it. */
// canon:0c0fxw — Preparing and sending: choose the act, fill from the record, check, approve, send, record
function wordsStated({ eyes, purpose }: Place, { words }: C.TextAsked) {
  const { state, action } = eyes;
  if (action === null) throw new TypeError("filings: a text is prepared for an action");
  if ("words" in words) {
    const own = wordingOf(words, "words", WORDS);
    if (!own.ok) return own;
    const { words: said, drafted } = own.value;
    return accept({ words: { words: statementApart(said), drafted } as Wording, template: null, starterBorn: false });
  }
  const asked = { use: "send", kind: action.kind, purpose: purpose.for } as const;
  const found = versionToUse(state.given.templates, words.template, words.version, asked);
  if (!found.ok) return refuse("template_unknown", templateNamed(words.template));
  const { named, drafted, starterBorn, refusedFor } = found.value;
  if (refusedFor !== null) return refuse(refusedFor, templateNamed(words.template));
  return accept({
    words: { words: statementApart(spelled(found.value.words ?? "")), drafted } as Wording,
    ...{ template: named, starterBorn },
  });
}
/** What fills the blanks that stand in the words: the member's own words, else what the record gives. A value that the
 *  version before had, or that the record gives, keeps where it came from, so that it goes with the words it holds. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
// canon:343836 — A write over a stale base is never silently applied
function fillsStated({ eyes, before }: Place, stated: C.TextAsked, names: readonly string[], claims: ClaimsRead) {
  const given = new Map<string, BlankKept>(
    blanksGiven(eyes, claims).flatMap((one) =>
      one.value === null ? [] : [[one.name, { ...one, value: spelled(one.value) }] as const],
    ),
  );
  const earlier = new Map<string, ReturnType<typeof fillsHeld>[number]>(
    (before === null ? [] : fillsHeld(eyes.state, before.version)).map((one) => [one.blank, one] as const),
  );
  const passages = passagesGiven(eyes);
  const fills: BlankKept[] = [];
  for (const blank of names) {
    const name = blank as C.BlankName;
    const mine = name === "statement" ? undefined : stated.fills[name];
    const recorded = given.get(name);
    if (mine === undefined) {
      if (recorded !== undefined) fills.push(recorded);
      continue;
    }
    const words = wordsOf(mine, "fills", WORDS);
    if (!words.ok) return { ...words, facts: [...words.facts, { name: "blank", value: name } satisfies RefusalFact] };
    const value = words.value.trim();
    const was = earlier.get(name);
    if (was?.value === value) {
      const { from, acts, through } = was;
      fills.push({ name, value, from, acts, through, passages: partsOf(was) });
      continue;
    }
    // Words given for this may be of a document that went since they were read, of which nothing is left to tell them by.
    if (name === PASSAGES && stated.given !== givenSeen(eyes)) return refuse("text_moved");
    if (recorded?.value === value) fills.push(recorded);
    else {
      const changed = changedIn(value, was, name === PASSAGES ? passages : []);
      const from = changed.length > 0 ? { changed: documentsOf(changed) } : ("member" as const);
      // What a member changed goes whole with any document whose words it was made from.
      const of = [...new Set(changed.flatMap((one) => one.of))];
      const isShort = changed.every((one) => one.isShort);
      const whole = of.length === 0 ? [] : [{ of, bare: bareWords(value), isShort }];
      fills.push({ name, value, from, acts: [], through: [], passages: whole });
    }
  }
  return accept(fills);
}
/** The one blank that is filled with passages of documents. */
const PASSAGES: C.BlankName = "act";
/** The passages of a blank by its words as they stand. */
function partsOf({ value, passages }: ReturnType<typeof fillsHeld>[number]): readonly PassageKept[] {
  const words = parted(
    value ?? "",
    passages.map(({ length }) => length),
  );
  return passages.map(({ of, isShort }, at) => ({ of, bare: bareWords(words[at] ?? ""), isShort }));
}
/** Documents that a blank names as what it was filled from, with those whose words these are; and whether those are a
 *  short quotation in the member's own. */
type Changed = {
  readonly documents: readonly Id<string>[];
  readonly of: readonly Id<string>[];
  readonly isShort: boolean;
};
const documentsOf = (changed: readonly Changed[]) => [...new Set(changed.flatMap((one) => one.documents))];
/** What a member changed in what they state: the passage that stood there in the version before, however little of it is
 *  left, and each of which it holds words that the record gives now. */
const changedIn = (
  value: string,
  was: ReturnType<typeof fillsHeld>[number] | undefined,
  given: readonly PassageGiven[],
): readonly Changed[] => [
  ...(was === undefined || was.value === null || passagesIn(was).length === 0
    ? []
    : [{ documents: documentsIn(was), of: was.passages.flatMap((one) => one.of), isShort: isShortQuoted(was) }]),
  ...given
    .filter(({ words }) => holdsPassage(value, words))
    .map(({ document, passages }) => ({
      documents: [document],
      of: passages.flatMap((one) => one.of),
      isShort: false,
    })),
];
/** The date of the action by which an answer is asked for. */
function answerStated({ eyes }: Place, { answerBy }: C.TextAsked) {
  if (answerBy === null) return accept(null);
  const held = clockOf(eyes.state.given.dates, eyes.ctx, answerBy);
  if (!held.ok || held.value.action !== eyes.action?.action)
    return refuse("clock_unknown", { items: [answerBy as ClockId] });
  return accept(held.value.clock as ClockId);
}
/** All that a text states but its marks, as it is kept, judged at once. */
function statedNow(place: Place, asked: C.TextAsked, claims: ClaimsRead) {
  const from = wordsStated(place, asked);
  if (!from.ok) return from;
  const { words } = from.value.words;
  const known = blanksRefused(words);
  if (!known.ok) return known;
  if (!isLocale(asked.language)) return refuse("language_malformed");
  const filling = fillsStated(place, asked, blanksIn(words), claims);
  if (!filling.ok) return filling;
  const { language, namesBallot, marks: said } = asked;
  const views = withViews(place.eyes.state, { words, fills: filling.value, marks: said, language });
  const { fills, marks } = views;
  const whole = wordsOf(filled(views.words, new Map(fills.map((one) => [one.name, one.value]))), "words", WORDS);
  if (!whole.ok) return whole;
  const answerBy = answerStated(place, asked);
  if (!answerBy.ok) return answerBy;
  const kept = { ...from.value, words: { ...from.value.words, words: views.words }, language, namesBallot, fills };
  return accept({ kept: { ...kept, answerBy: answerBy.value } satisfies Omit<VersionKept, "marks" | "basis">, marks });
}

/** Writes a version where `place` answers that it may be, which is asked again in the transaction. */
async function versionWritten<K extends string>(
  state: State,
  ctx: CallContext,
  asked: C.TextAsked,
  place: () => Outcome<Place, K, OffendingItems>,
) {
  for (;;) {
    const may = place();
    if (!may.ok) return may;
    const { eyes, before } = may.value;
    const claims = await claimsRead(eyes.sight);
    const stated = statedNow(may.value, asked, claims);
    if (!stated.ok) return stated;
    const { kept: states, marks: said } = stated.value;
    const marks = await marksJudged(eyes, said, {
      ...{ text: before?.text.text ?? null, stated: states.words.words, language: asked.language },
      fills: new Map(states.fills.map((one) => [one.name, one.value] as const)),
      ...{ before: before?.version ?? null, project: eyes.action?.project ?? null },
    });
    if (!marks.ok) {
      // Each sentence is named as the member gave it.
      const given = new Map(said.map((one, at) => [one.sentence, asked.marks[at]?.sentence] as const));
      const facts = marks.facts?.map((one) =>
        one.name === "sentence" && typeof one.value === "string"
          ? { name: one.name, value: given.get(one.value) ?? one.value }
          : one,
      );
      return facts === undefined ? marks : { ...marks, facts };
    }
    const kept = state.transact(ctx, (tx) => {
      const now = place();
      if (!now.ok) return now;
      const { action } = now.value.eyes;
      if (action === null) throw new TypeError("filings: a text is prepared for an action");
      const again = statedNow(now.value, asked, claims);
      if (!again.ok) return again;
      const same = canonicalJson(asJson(again.value)) === canonicalJson(asJson(stated.value));
      if (!same || !citesStand(state, marks.value.judged)) return refuse("judged_otherwise");
      const { purpose } = now.value;
      const text =
        now.value.before?.text.text ??
        makeText(state, tx, ctx, { action: action.action, project: action.project, purpose });
      const { answerBy, fills, language, words } = again.value.kept;
      const cites = marks.value.marks.flatMap((one) => one.cites);
      const basis = basisNow(state, { action: action.action, cites, answerBy });
      const quoting = { words: words.words, fills, marks: marks.value.marks, language };
      const quoted = withQuotations(now.value.eyes, { ...quoting, text: now.value.before?.text.text ?? null });
      quotedEarlier(state, tx, text, quoted.fills);
      const version = keepVersion(state, tx, ctx, text, {
        ...{ ...again.value.kept, words: { ...words, words: quoted.words }, fills: quoted.fills },
        ...{ marks: marks.value.marks, basis },
      });
      return accept({ text, version });
    });
    if (kept.ok) return accept({ text: await nowShown(state, ctx, kept.value.text, kept.value.version) });
    if (kept.code !== "judged_otherwise") return kept as Exclude<typeof kept, { readonly code: "judged_otherwise" }>;
  }
}
const firstRefused = (eyes: Eyes, purpose: C.TextPurpose) => mayPrepare(eyes.sight, purpose)[0] ?? null;

// canon:5azazj — Communication
// canon:extqfz — Filing
export function prepareTextRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.prepareText>) {
  // Asked before a transaction is open, since it may write.
  state.secret();
  return versionWritten(state, ctx, args.states, () => {
    const may = actOnAction(state, ctx, args.action, "action_unknown");
    if (!may.ok) return may;
    const refused = firstRefused(may.value, args.purpose);
    return refused === null ? accept({ eyes: may.value, purpose: args.purpose, before: null }) : refuse(refused);
  });
}

/** The latest version of a text not sent, as the member read it, or why it isn't that any more. */
// canon:343836 — A write over a stale base is never silently applied
export function asRead(state: State, ctx: CallContext, id: string, seen: string) {
  const may = actOnText(state, ctx, id);
  if (!may.ok) return may;
  const { text, eyes } = may.value;
  if (sentNow(state, text.text) !== null) return refuse("text_sent");
  const latest = latestOf(state, text);
  return seenNow(eyes, latest) === seen ? accept({ eyes, latest }) : refuse("text_moved");
}
export function reviseTextRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.reviseText>) {
  // Asked before a transaction is open, since it may write.
  state.secret();
  return versionWritten(state, ctx, args.states, () => {
    const read = asRead(state, ctx, args.text, args.seen);
    if (!read.ok) return read;
    const { eyes, latest } = read.value;
    const { purpose } = latest.text;
    const refused = firstRefused(eyes, purpose);
    return refused === null ? accept({ eyes, purpose, before: latest }) : refuse(refused);
  });
}
