// What a breach did, as it is read: each part of the harm, whether it came of the act, what the assessed parts come to,
// and whether all of it was put right. Everything about the harm of a breach is worked out here, by one body: under a
// call's eyes for what is shown, and under those of the whole record for what is so.

import {
  addDecimals,
  compareDecimals,
  type Decimal,
  decimalText,
  figureReading,
  parseDecimal,
} from "@civicsmith/found-calc";
import { canonicalJson, type Id } from "@civicsmith/kernel-grammar";
import type * as D from "@civicsmith/slice-determinations";
import { questionOf } from "@civicsmith/slice-inquiry";
import { stancesNow } from "@civicsmith/slice-project-stances";
import type * as C from "../contract.ts";
import { type Eyes, replacedFor, type Showing } from "./eyes.ts";
import { type ConsequenceKept, figuresPinned, replacedBy, statementsOn } from "./kept.ts";
import { breachPart, isBreach, isCleared, lineOf, normIn, readsOn, readUnderIn } from "./line.ts";
import { figureName, figureNow, figuresMoved, flagsTold, piecesShown } from "./moved.ts";
import { idOf, type State } from "./state.ts";
import { must, readAs } from "./values.ts";
import { type ActKept, actKept, reasonedBy, writtenThere } from "./words.ts";

// ---- how much ----

/** What an amount comes to: `unread` where the reader can't read it, or it can't be read any more. From 0 to 5 is no
 *  zero, nor is one that is only about 0. */
type Amount = { readonly is: "known"; readonly zero: boolean } | { readonly is: "undetermined" | "unread" };
const ZERO = must(outcomeOf(parseDecimal("0")), "zero");
function outcomeOf<T>(value: T | null) {
  return value === null ? ({ ok: false, code: "no_decimal" } as const) : ({ ok: true, value } as const);
}
const decimalOf = (written: string): Decimal => must(outcomeOf(parseDecimal(written)), "an amount");
const isZero = (...bounds: readonly Decimal[]): boolean => bounds.every((one) => compareDecimals(one, ZERO) === 0);

// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
function amountOf(extent: C.Extent): Amount {
  if (extent.state === "undetermined") return { is: "undetermined" };
  if (extent.state === "assessed")
    return { is: "known", zero: isZero(decimalOf(extent.least), decimalOf(extent.most)) };
  const { value } = extent;
  if (value === null) return { is: "unread" };
  if ("rows" in value) return { is: "known", zero: value.rows === 0 };
  if (!("figure" in value)) return { is: "undetermined" };
  const read = figureReading(value.figure);
  return read.ok ? { is: "known", zero: !read.approximate && isZero(read.lo, read.hi) } : { is: "unread" };
}

/** Whether what is stated of an amount measures zero, as the call reads it. */
export function measuresZero(eyes: Eyes, extent: ConsequenceKept["extent"]): boolean {
  if (extent.state === "undetermined") return false;
  if (extent.state === "assessed") return isZero(decimalOf(extent.least), decimalOf(extent.most));
  const { figure } = must(figureNow(eyes, extent.from, null), "a figure that was judged");
  const amount = amountOf({ state: "computed", ...figure });
  return amount.is === "known" && amount.zero;
}
/** Whether a part measures zero only because the evidence showed no breach, and it doesn't show that now: how much was done
 *  isn't known then, whatever was settled. */
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
const isUnsettled = ({ did }: ActKept, isCleared: boolean): boolean => did === "settle_consequence" && !isCleared;
/** An amount as a call reads it now. */
// canon:5f7ksw — A consequence is computed from the record where it holds the figures, and otherwise assessed by a member
function extentShown(showing: Showing, { consequence, extent, act }: ConsequenceKept): C.Extent {
  const { eyes } = showing;
  if (extent.state === "undetermined") return { state: "undetermined", why: writtenThere(eyes, act, "undetermined") };
  if (extent.state === "assessed") {
    const { least, most, restsOn } = extent;
    return { state: "assessed", least, most, how: writtenThere(eyes, act, "how"), restsOn: showing.evidence(restsOn) };
  }
  const stood = figuresPinned(eyes.state, consequence).find(({ from }) => figureName(from) === figureName(extent.from));
  if (stood === undefined) throw new TypeError("breach-effects: a figure of which nothing was pinned");
  const { figure } = must(figureNow(eyes, extent.from, stood.pin), "a figure that was named before");
  if (figure.from === null) showing.leaveOut();
  return { state: "computed", ...figure };
}

// ---- whether it came of the act ----

/** The answer a question has for a project: its own where it has one, and else the team's. `mark` is that very answer, as
 *  it is kept with a part. */
type AnswerNow = {
  readonly answered: "project" | "team";
  readonly version: string | null;
  readonly digest: string | null;
  readonly mark: string;
};
// canon:cg8p4y — A question concluded on its own and by a project that later withdraws keeps its own conclusion
export function answerNow(state: State, project: Id<string>, question: string): AnswerNow | null {
  const [stance] = stancesNow(state.given.stances, project, [idOf(question)]);
  if (stance !== undefined && stance.concluded !== null) {
    const { version = null, digest = null } = stance.stands ?? {};
    const mark = canonicalJson(["project", version, digest, stance.concluded.act]);
    return { answered: "project", version, digest, mark };
  }
  const read = questionOf(state.given.inquiries, state.given.whole(), question);
  if (!read.ok || read.value.state !== "concluded" || read.value.conclusion === null) return null;
  const { version, digest, at } = read.value.conclusion;
  return { answered: "team", version, digest, mark: canonicalJson(["team", version, digest, at]) };
}

/** Whether the answer that a member read still stands. One taken back and given again is another. The project's and the
 *  team's at one version are one answer, whichever of them the question has now. */
// canon:cg8p4y — A question concluded on its own and by a project that later withdraws keeps its own conclusion
function isThatAnswer(read: string, now: AnswerNow | null): boolean {
  if (now === null) return false;
  if (now.mark === read) return true;
  const [answered, version, digest] = readAs<readonly (string | null)[]>(read);
  return answered !== now.answered && version !== null && version === now.version && digest === now.digest;
}
/** Whether the harm came of the act, as a call reads it. Where the amount is kept from the call, that it may be zero is
 *  too: then only an answer that the call sees is told, and else that this is withheld. */
// canon:gaggfp — That the harm follows from the act is a finding of its own, never inferred from sequence
// canon:28jaft — A consequence part that measures zero has no cause to establish: it reads not applicable, never unproven
function followsShown(showing: Showing, { followsBy }: ConsequenceKept, extent: C.Extent): C.Follows {
  const { state, project } = showing.eyes;
  const amount = amountOf(extent);
  if (amount.is === "known" && amount.zero) return { is: "not_applicable" };
  const isKept = extent.state === "computed" && extent.from === null;
  if (followsBy === null) return isKept ? { is: "withheld" } : { is: "unproven", question: null };
  const question = showing.thing(followsBy.question);
  if (question === null) return { is: "withheld" };
  const now = answerNow(state, project, question);
  if (now !== null && followsBy.answer !== null && isThatAnswer(followsBy.answer, now))
    return { is: "established", question, answered: now.answered };
  return isKept ? { is: "withheld" } : { is: "unproven", question };
}
/** Whether the answer that a member read is another one now, or none. */
const isReopened = ({ state, project }: Eyes, { followsBy }: ConsequenceKept): boolean =>
  followsBy !== null &&
  followsBy.answer !== null &&
  !isThatAnswer(followsBy.answer, answerNow(state, project, followsBy.question));

// ---- one part ----

/** Whom it reached. A person and the piece that names them are seen together or not at all. */
// canon:34yx72 — A consequence states who or what was affected, the measure and the period
// canon:1rd2xv — A harmed party may be a person, the record names a harmed person a document names, and a source or whistleblower stays protected
function affectedShown(showing: Showing, { affected, act }: ConsequenceKept): C.Affected {
  const { eyes } = showing;
  if (affected.is === "body") return { is: "body", entity: showing.entity(affected.entity) };
  if (affected.is !== "person") {
    const entity = affected.entity === null ? null : showing.entity(affected.entity);
    return { is: affected.is, says: writtenThere(eyes, act, "affected"), entity };
  }
  const { is, named } = affected;
  if (named === null) return { is, entity: null, namedIn: null, gone: "expunged" };
  if (eyes.tellsOfSource(act)) return { is, entity: showing.leaveOut(), namedIn: null, gone: "source" };
  const [entity, namedIn] = [showing.entity(named.entity), showing.piece(named.in)];
  return entity === null || namedIn === null
    ? { is, entity: null, namedIn: null, gone: null }
    : { is, entity, namedIn, gone: null };
}
const measureShown = (eyes: Eyes, { measure, act }: ConsequenceKept): C.Measure =>
  measure.in === "benefits" || measure.in === "services" || measure.in === "count"
    ? { in: measure.in, each: writtenThere(eyes, act, "each") }
    : (measure as C.Measure);

/** The determination a part is read under: the last of its line that names its norm; how the norm reads now there; and
 *  whether that shows that there was no breach. */
export function partRead(
  state: State,
  part: ConsequenceKept,
): Pick<C.ConsequenceShown, "determination" | "breachReads"> & { readonly hasNoBreach: boolean } {
  const under = readUnderIn(lineOf(state, part.determination), part);
  if (under === null) return { determination: part.determination, breachReads: null, hasNoBreach: false };
  const breachReads = readsOn(state, under, part);
  const norm = normIn(under, part);
  const hasNoBreach = norm !== undefined && isCleared({ ...norm, reads: breachReads });
  return { determination: under.determination, breachReads, hasNoBreach };
}
export const partReadUnder = (state: State, part: ConsequenceKept): D.DeterminationId =>
  partRead(state, part).determination;
/** What moved or was flagged under a part since it was recorded, or since the determination it is read under was looked
 *  at again. Of one that was replaced nothing is told: no look at it could ever end that. */
function partStirred(showing: Showing, part: ConsequenceKept): C.ConsequenceShown["stirred"] {
  const { eyes } = showing;
  const { state } = eyes;
  if (replacedBy(state, part.consequence) !== null) return [];
  const { followsBy } = part;
  return [
    ...(isReopened(eyes, part) && followsBy !== null && showing.thing(followsBy.question) !== null
      ? (["finding_reopened"] as const)
      : []),
    ...(piecesShown(showing.eyes, part.consequence) ? (["piece_moved"] as const) : []),
    ...(figuresMoved(eyes, part.consequence) ? (["figure_moved"] as const) : []),
    ...(flagsTold(showing.eyes, part.consequence).length > 0 ? (["flagged"] as const) : []),
  ];
}

/** A part as a call reads it, one that was replaced too. */
// canon:jv5536 — Consequence
// canon:esbb23 — Whether each part of a consequence is addressed is a member's reasoned statement with evidence, never a percentage
export function consequenceShown(eyes: Eyes, part: ConsequenceKept): C.ConsequenceShown {
  const { state } = eyes;
  const showing = eyes.showing();
  const made = actKept(state, part.act);
  if (made === null) throw new TypeError("breach-effects: a part no act made");
  const norm = showing.thing(part.norm);
  const read = partRead(state, part);
  // Once the act's event was withdrawn for the call, or its papers went, nothing tells it how the norm reads now, or what
  // moved since.
  const isTold = eyes.tellsOfBreach(part);
  const line = lineOf(state, part.determination).filter(({ determination }) => eyes.line.has(determination));
  const { breachReads, hasNoBreach } = isTold ? read : { breachReads: "undetermined" as const, hasNoBreach: false };
  const extent: C.Extent = isUnsettled(made, hasNoBreach)
    ? { state: "undetermined", why: writtenThere(eyes, part.act, "reason") }
    : extentShown(showing, part);
  const shown = {
    affected: affectedShown(showing, part),
    follows: followsShown(showing, part, extent),
    addressed: statementsOn(state, part.consequence).map(({ act, addressed, how, shownBy }) => ({
      ...reasonedBy(eyes, act),
      addressed,
      how,
      shownBy: showing.evidence(shownBy),
    })),
    stirred: isTold ? partStirred(showing, part) : ([eyes.became] as const),
  };
  return {
    consequence: part.consequence,
    determination: readUnderIn(line, part)?.determination ?? part.determination,
    norm,
    portion: norm === null ? null : part.portion,
    breachReads,
    part: norm === null || !isTold ? null : breachPart(state, part.determination, part),
    measure: measureShown(eyes, part),
    extent,
    period: part.period,
    ...shown,
    replaces:
      part.replaces === null ? null : { consequence: part.replaces, why: writtenThere(eyes, part.act, "reason") },
    replacedBy: replacedFor(eyes, part),
    withheld: showing.withheld,
    by: made.by,
    at: made.at,
  };
}

// ---- all of them ----

const standing = (parts: readonly C.ConsequenceShown[]) => parts.filter(({ replacedBy: by }) => by === null);
/** Those of a breach that stands: what was recorded of one that reads so no more is no harm of any breach. */
// canon:b7ns0f — Consequences belong to breaches only, and a success record is never a consequence
const ofBreaches = (parts: readonly C.ConsequenceShown[]) => standing(parts).filter((one) => isBreach(one.breachReads));

/** Whether all was put right, over parts as they are read: the first that fits. */
// canon:esbb23 — Whether each part of a consequence is addressed is a member's reasoned statement with evidence, never a percentage
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
export function allAddressed(all: readonly C.ConsequenceShown[]): C.AllAddressed {
  const parts = standing(all).map(({ extent, follows, addressed: [latest] }) => ({
    amount: amountOf(extent),
    follows: follows.is,
    says: latest?.addressed ?? null,
  }));
  if (parts.length === 0) return "none_recorded";
  if (parts.some(({ says, amount }) => says === false || (says === null && amount.is === "known" && !amount.zero)))
    return "not_addressed";
  if (parts.some(({ amount, follows }) => amount.is !== "known" || follows === "unproven" || follows === "withheld"))
    return "undetermined";
  return "addressed";
}

/** What makes two measures one, or `null` for one whose words can't be read. */
function measureKey(measure: C.Measure): string | null {
  if (measure.in === "money") return canonicalJson([measure.in, measure.currency]);
  if (measure.in === "time") return canonicalJson([measure.in, measure.unit]);
  if (measure.in === "people") return canonicalJson([measure.in]);
  return measure.each.words === null ? null : canonicalJson([measure.in, measure.each.words]);
}
/** The assessed amounts added up, of breaches that stand, by measure and period. What the record holds is never added here. */
// canon:swmen6 — A total is a calculation, never entered again as a money fact; a read answers facts, never a total
// canon:avgcqd — Amounts of different periods are added only over a period a member asked for or accepted, never where their own periods overlap
export function totalsOf(all: readonly C.ConsequenceShown[]): readonly C.ConsequenceTotal[] {
  const totals = new Map<string, C.ConsequenceTotal>();
  for (const { consequence, extent, measure, period } of ofBreaches(all)) {
    const counted = measureKey(measure);
    const { from, to } = period;
    if (extent.state !== "assessed" || counted === null || from === null || to === null) continue;
    const key = canonicalJson([counted, from, to]);
    const { least, most, parts } = totals.get(key) ?? { least: "0", most: "0", parts: [] };
    const sum = (one: string, other: string) => decimalText(addDecimals(decimalOf(one), decimalOf(other)));
    totals.set(key, {
      measure,
      period: { from, to },
      least: sum(least, extent.least),
      most: sum(most, extent.most),
      parts: [...parts, consequence],
    });
  }
  return [...totals.values()];
}
/** How many parts of such breaches read undetermined, and how many have a cause that is unproven. */
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
export const countedApart = (all: readonly C.ConsequenceShown[]) => ({
  undetermined: ofBreaches(all).filter(({ extent }) => amountOf(extent).is === "undetermined").length,
  unproven: ofBreaches(all).filter(({ follows }) => follows.is === "unproven").length,
});
