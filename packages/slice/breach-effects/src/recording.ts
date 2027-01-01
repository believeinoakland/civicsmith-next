// What members say of what a breach did: a part of the harm, another in its place, and whether one was put right; and
// the read of all of it.

import { compareDecimals, decimalText, parseDecimal } from "@civicsmith/found-calc";
import { isCalendarDate, localDay } from "@civicsmith/found-civil-time";
import { extentCovers, readExtent } from "@civicsmith/found-passages";
import { instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { contentNamed, type PieceAsked, type PieceNamed } from "@civicsmith/slice-content";
import type * as D from "@civicsmith/slice-determinations";
import { DETERMINATIONS_MAX } from "@civicsmith/slice-determinations";
import { questionOf } from "@civicsmith/slice-inquiry";
import type { Value } from "@civicsmith/substrate-analysis";
import { type EntityId, entityOf, referencesIn } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import { acting, actOn, clearFlag, makeConsequence, onRecord } from "./acts.ts";
import { renewBundle } from "./bundles.ts";
import { type ArgsOf, act, BREACH_EFFECTS_PARTS_MAX, look, type RunOf } from "./declare.ts";
import { allOf, evidenceAt, Pieces, piecesOf } from "./evidence.ts";
import { consequenceSeen, determinationSeen, type Eyes, replacedFor, wholeEyes } from "./eyes.ts";
import {
  allAddressed,
  answerNow,
  consequenceShown,
  countedApart,
  measuresZero,
  partReadUnder,
  totalsOf,
} from "./harm.ts";
import {
  type AffectedKept,
  type ConsequenceKept,
  type ConsequenceStated,
  consequenceKept,
  copiesKnown,
  type ExtentKept,
  keepStood,
  type MeasureKept,
  type Pinned,
} from "./kept.ts";
import {
  breachActedOn,
  breachRevised,
  harmEverUnder,
  harmReadUnder,
  type InLine,
  lineOf,
  type NormInLine,
} from "./line.ts";
import { copiesTakenOver, figureName, figureNow, leftUnderFlag, piecesStated, settledFrom } from "./moved.ts";
import { idOf, runIn, type State } from "./state.ts";
import { STATEMENT } from "./tables.ts";
import {
  accept,
  atField,
  either,
  evidence,
  flag,
  listOf,
  oneOf,
  orNull,
  overBound,
  parser,
  piece,
  reasonGiven,
  refuse,
  shape,
  text,
  wording,
  written,
} from "./values.ts";
import { type Slot, type Text, textOf } from "./words.ts";

type Judged<T, K extends string> = Outcome<T, K, OffendingItems>;
const about = (id: string): OffendingItems => ({ items: [idOf(id)] });

// ---- the ops ----

const STATES = shape({
  norm: text,
  portion: orNull(text),
  affected: either(
    shape({ is: oneOf("class", "fund", "program", "service"), says: wording, entity: orNull(text) }),
    shape({ is: oneOf("body"), entity: text }),
    shape({ is: oneOf("person"), entity: text, namedIn: piece }),
  ),
  measure: either(
    shape({ in: oneOf("money"), currency: text }),
    shape({ in: oneOf("time"), unit: oneOf("hours", "days", "business days", "months", "years") }),
    shape({ in: oneOf("people") }),
    shape({ in: oneOf("benefits", "services", "count"), each: wording }),
  ),
  extent: either(
    shape({ state: oneOf("computed"), from: either(shape({ calculation: text }), shape({ fact: text })) }),
    shape({ state: oneOf("assessed"), least: text, most: text, how: wording, restsOn: listOf(evidence) }),
    shape({ state: oneOf("undetermined"), why: wording }),
  ),
  period: shape({ from: orNull(text), to: orNull(text) }),
  followsBy: orNull(shape({ question: text, answer: orNull(text) })),
});
export const PARSE = {
  record: parser<ArgsOf<typeof C.recordConsequence>>({ determination: text, states: STATES }),
  revise: parser<ArgsOf<typeof C.reviseConsequence>>({ consequence: text, states: STATES, reason: reasonGiven }),
  state: parser<ArgsOf<typeof C.stateAddressed>>({
    consequence: text,
    addressed: flag,
    how: orNull(oneOf("remedied", "mitigated", "compensated", "acknowledged", "cannot_be_undone")),
    why: reasonGiven,
    shownBy: listOf(evidence),
  }),
  read: parser<ArgsOf<typeof C.consequencesOf>>({ determination: text }),
};
export const recordConsequence: typeof C.recordConsequence = act("record_consequence", PARSE.record, "reversible");
export const reviseConsequence: typeof C.reviseConsequence = act("revise_consequence", PARSE.revise, "reasoned");
export const stateAddressed: typeof C.stateAddressed = act("state_addressed", PARSE.state, "reasoned");
export const consequencesOf: typeof C.consequencesOf = look("consequences_of", PARSE.read, {
  purpose:
    "Reads what the breaches of one determination did: whom each part of the harm reached, how much it was, whether it came of the act, and whether a member said that it was put right. `breachReads` says how the norm reads now: where that isn't `not_followed`, a part was recorded of a breach that isn't shown any more, so say that and never give it as harm done; `part` is the part of the norm that this speaks of, or null for all of it, and is said with it. `removed` names a document from which something said of a figure's standing was removed, and the day: say so, and that the answer is what is left.",
  args: {
    type: "object",
    description: "Which determination.",
    properties: { determination: { type: "string", description: "The determination's id." } },
    required: ["determination"],
    additionalProperties: false,
  },
});

// ---- whom it reached ----

type Texts = Map<Slot, Text>;
/** Takes a text into the slot of the act, or answers why it can't be. */
function take(
  texts: Texts,
  given: D.Wording,
  slot: Slot,
  bound: "statement" | "note",
): Judged<true, D.TextMalformed | "arguments_malformed"> {
  const taken = textOf(given, slot === "undetermined" ? "why" : slot, bound);
  if (!taken.ok) return taken;
  texts.set(slot, taken.value);
  return accept(true);
}

/** Whether a reference read within a piece's place, as its document reads now, resolves to an entity undisputed. */
// canon:1rd2xv — A harmed party may be a person, the record names a harmed person a document names, and a source or whistleblower stays protected
function names({ state, ctx }: Eyes, given: PieceNamed, entity: EntityId): boolean {
  const [content = null] = contentNamed(state.given.contents, ctx, [given]);
  if (content === null) return false;
  return referencesIn(state.given.entities, ctx, given.document).some((one) => {
    if (!("entity" in one) || one.entity !== entity || one.disputed !== null || one.stale !== undefined) return false;
    const read = readExtent(one.reference.passage.extent);
    return read.ok && extentCovers(content.place, read.extent);
  });
}
/** Whom it reached. A person comes in by the piece that names them alone, so none is taken as a body or beside words. */
// canon:34yx72 — A consequence states who or what was affected, the measure and the period
function judgeAffected(
  eyes: Eyes,
  pieces: Pieces,
  asked: C.AffectedAsked,
  texts: Texts,
): Judged<AffectedKept, C.ConsequenceRefused | D.TextMalformed | "arguments_malformed"> {
  const held = asked.entity === null ? null : entityOf(eyes.state.given.entities, eyes.ctx, asked.entity);
  if (held !== null && !held.ok) return refuse("entity_unknown", about(String(asked.entity)));
  const isPerson = held?.value.kind === "person";
  if (held !== null && isPerson !== (asked.is === "person")) return refuse("person_not_named", about(held.value.id));
  if (asked.is === "person") {
    const namedIn = pieces.at(eyes, asked.namedIn);
    if (!namedIn.ok) return namedIn;
    const entity = asked.entity as EntityId;
    return names(eyes, namedIn.value, entity)
      ? accept({ is: "person", named: { entity, in: namedIn.value } })
      : refuse("person_not_named", about(entity));
  }
  if (asked.is === "body") return accept({ is: "body", entity: asked.entity as EntityId });
  const says = take(texts, asked.says, "affected", "note");
  return says.ok ? accept({ is: asked.is, entity: held?.value.id ?? null }) : says;
}

// ---- how much ----

function judgeMeasure(
  asked: C.MeasureAsked,
  texts: Texts,
): Judged<MeasureKept, C.AmountMalformed | D.TextMalformed | "arguments_malformed"> {
  if ("each" in asked) {
    const each = take(texts, asked.each, "each", "note");
    return each.ok ? accept({ in: asked.in }) : each;
  }
  if (asked.in !== "money") return accept(asked);
  return /^[A-Za-z]{3}$/.test(asked.currency)
    ? accept({ in: "money", currency: asked.currency.toUpperCase() })
    : refuse("amount_malformed", atField("currency"));
}
/** Whether what a figure states is an amount of the part's measure. One that states no unit is a number of people or
 *  things, and never money or time; and a comparison is no amount of anything. */
function isOf(value: Value | null, measure: C.MeasureAsked, each: string | null): boolean {
  if (value === null || "comparison" in value) return false;
  const { unit, currency } = "figure" in value ? value.figure : {};
  if (measure.in === "money") return unit === undefined && currency?.toUpperCase() === measure.currency.toUpperCase();
  if (currency !== undefined) return false;
  if (measure.in === "time") return unit === measure.unit;
  return unit === undefined || unit === (each ?? "people");
}
type ExtentJudged = { readonly extent: ExtentKept; readonly stood: readonly Pinned[] };
/** How much, as an amount of the measure. No figure is computed here: one is read where it is held. */
// canon:5f7ksw — A consequence is computed from the record where it holds the figures, and otherwise assessed by a member
function judgeExtent(
  eyes: Eyes,
  pieces: Pieces,
  asked: C.ExtentAsked,
  measure: C.MeasureAsked,
  texts: Texts,
): Judged<ExtentJudged, C.ConsequenceRefused | D.TextMalformed | "arguments_malformed"> {
  if (asked.state === "undetermined") {
    const why = take(texts, asked.why, "undetermined", "statement");
    return why.ok ? accept({ extent: { state: "undetermined" }, stood: [] }) : why;
  }
  if (asked.state === "computed") {
    const { from } = asked;
    const read = figureNow(eyes, from, null);
    if (!read.ok) return { ...read, ...about(figureName(from)) };
    const { figure, pin } = read.value;
    if (!isOf(figure.value, measure, texts.get("each")?.words ?? null))
      return refuse("unit_differs", about(figureName(from)));
    const stood = [{ what: "figure", name: figureName(from), pin }] as const;
    return accept({ extent: { state: "computed", from }, stood });
  }
  const [least, most] = [parseDecimal(asked.least), parseDecimal(asked.most)];
  if (least === null) return refuse("amount_malformed", atField("least"));
  if (most === null || compareDecimals(least, most) > 0) return refuse("amount_malformed", atField("most"));
  const how = take(texts, asked.how, "how", "statement");
  if (!how.ok) return how;
  const restsOn = allOf(asked.restsOn, (one) => evidenceAt(eyes, pieces, one));
  if (!restsOn.ok) return restsOn;
  const amounts = { least: decimalText(least), most: decimalText(most) };
  return accept({ extent: { state: "assessed", ...amounts, restsOn: restsOn.value }, stood: [] });
}

// ---- when, and whether it came of the act ----

/** The first day of any place, where the team's profiles state no zone: a day is refused as lying ahead only where it
 *  surely does. */
const FIRST_ZONE = "Etc/GMT-14";
/** The zone a day is read in: the team's jurisdiction's, `null` where its profiles state none or don't agree. */
function zoneOf(state: State): string | null {
  const zone = state.given.jurisdiction().view.time_zone as { readonly value?: unknown } | null | undefined;
  return typeof zone?.value === "string" ? zone.value : null;
}
/** An end of the harm's period: a day of the calendar that is no day to come, since the harm is said to have happened. */
function isDayPast(state: State, day: string): boolean {
  const today = localDay(instantAt(state.given.clock.now(), "second"), zoneOf(state) ?? FIRST_ZONE);
  if (typeof today !== "string") throw new TypeError("breach-effects: now falls on no local day");
  return isCalendarDate(day) && day <= today;
}
function judgePeriod(state: State, { from, to }: C.ConsequenceAsked["period"]): Judged<true, C.DayMalformed> {
  if (from !== null && !isDayPast(state, from)) return refuse("day_malformed", atField("from"));
  if (to !== null && (!isDayPast(state, to) || (from !== null && to < from)))
    return refuse("day_malformed", atField("to"));
  return accept(true);
}
/** The question by which the harm came of the act, with the answer that the member read: the very one that stands now,
 *  or none where the one they name doesn't. So an answer given or changed meanwhile proves nothing. */
// canon:gaggfp — That the harm follows from the act is a finding of its own, never inferred from sequence
function judgeFollows(
  { state, ctx, project }: Eyes,
  asked: C.ConsequenceAsked["followsBy"],
): Judged<ConsequenceStated["followsBy"], "question_unknown"> {
  if (asked === null) return accept(null);
  const read = questionOf(state.given.inquiries, ctx, asked.question);
  if (!read.ok) return refuse("question_unknown", about(asked.question));
  const question = read.value.id;
  const now = answerNow(state, project, question);
  const isThat = now !== null && asked.answer !== null && [now.version, now.digest].includes(asked.answer);
  return accept({ question, answer: isThat ? now.mark : null });
}

// ---- a part ----

type PartJudged = {
  readonly stated: ConsequenceStated;
  readonly texts: Texts;
  readonly stood: readonly Pinned[];
};
/** Takes what only waiting answers of a part, unless it rests on too much. */
async function prepare(
  { state, ctx }: Eyes,
  { affected, extent }: C.ConsequenceAsked,
): Promise<Judged<Pieces, D.TooMany>> {
  const restsOn = extent.state === "assessed" ? extent.restsOn : [];
  if (restsOn.length > DETERMINATIONS_MAX.evidence)
    return refuse("too_many", overBound("restsOn", restsOn.length, DETERMINATIONS_MAX.evidence));
  const namedIn: readonly PieceAsked[] = affected.is === "person" ? [affected.namedIn] : [];
  return accept(await Pieces.taken(state, ctx, [...namedIn, ...piecesOf(restsOn)]));
}
/** Judges what a part states, in its transaction and in the order it is stated. */
// canon:jv5536 — Consequence
// canon:34yx72 — A consequence states who or what was affected, the measure and the period
function judgePart(
  eyes: Eyes,
  { norm, portion }: NormInLine,
  asked: C.ConsequenceAsked,
  pieces: Pieces,
): Judged<PartJudged, C.ConsequenceRefused | D.TextMalformed | "arguments_malformed"> {
  const texts: Texts = new Map();
  const affected = judgeAffected(eyes, pieces, asked.affected, texts);
  if (!affected.ok) return affected;
  const measure = judgeMeasure(asked.measure, texts);
  if (!measure.ok) return measure;
  const extent = judgeExtent(eyes, pieces, asked.extent, asked.measure, texts);
  if (!extent.ok) return extent;
  const period = judgePeriod(eyes.state, asked.period);
  if (!period.ok) return period;
  const followsBy = judgeFollows(eyes, asked.followsBy);
  if (!followsBy.ok) return followsBy;
  return accept({
    stated: {
      norm,
      portion,
      affected: affected.value,
      measure: measure.value,
      extent: extent.value.extent,
      period: { from: asked.period.from, to: asked.period.to },
      followsBy: followsBy.value,
    },
    texts,
    stood: extent.value.stood,
  });
}
const keptPart = (state: State, consequence: string): ConsequenceKept => {
  const part = consequenceKept(state, consequence);
  if (part === null) throw new TypeError("breach-effects: a part that isn't kept");
  return part;
};

// ---- recording one ----

/** The breach a part is of, on the determination it is read under. */
function onBreach(state: State, ctx: CallContext, determination: string, states: C.ConsequenceAsked) {
  const on = onRecord(state, ctx, determinationSeen(state, ctx, determination), "determination_unknown");
  if (!on.ok) return on;
  const breach = breachActedOn(on.value.eyes, on.value.kept, states);
  return breach.ok ? accept({ ...on.value, breach: breach.value }) : breach;
}
// canon:6yerxn — A member takes every act that commits the team
export const runRecord: RunOf<typeof C.recordConsequence> = (state, ctx, { determination, states }) =>
  acting(
    state,
    ctx,
    () => onBreach(state, ctx, determination, states),
    ({ eyes }) => prepare(eyes, states),
    (tx, { eyes, kept, breach }, pieces) => {
      const size = harmReadUnder(state, kept).length + 1;
      if (size > BREACH_EFFECTS_PARTS_MAX)
        return refuse("too_many", overBound("parts", size, BREACH_EFFECTS_PARTS_MAX));
      const judged = judgePart(eyes, breach, states, pieces);
      if (!judged.ok) return judged;
      const { stated, texts } = judged.value;
      const stood = [...judged.value.stood, ...pieces.pinsOf(piecesStated(stated))];
      const made = makeConsequence(state, tx, eyes, kept.determination, stated, {
        texts,
        stood: () => stood,
        inPlaceOf: null,
        settles: false,
      });
      return accept({ consequence: consequenceShown(eyes, keptPart(state, made)) });
    },
  );

// ---- one that stands ----

/** A part that an act is on, which nothing took the place of, with the determination it is read under by then. */
function onPart(state: State, ctx: CallContext, consequence: string) {
  const on = onRecord(state, ctx, consequenceSeen(state, ctx, consequence), "consequence_unknown");
  if (!on.ok) return on;
  const { eyes, kept: part } = on.value;
  const by = replacedFor(eyes, part);
  if (by !== null) return refuse<C.AlreadyRevised, OffendingItems>("already_revised", about(by));
  const at = partReadUnder(state, part);
  const under = lineOf(state, at).find(({ determination }) => determination === at) as InLine;
  return accept({ eyes, part, under });
}
/** The new part is recorded on the determination under which the one it replaces is read: of a breach of it, or, where the
 *  norm is shown never to have been broken, of that norm and measuring zero, which settles what was recorded. */
// canon:v2vz12 — Ending is a member's act, refused unless every breach pursued is shown put right and the consequences read addressed, or there was no breach
// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export const runRevise: RunOf<typeof C.reviseConsequence> = (state, ctx, { consequence, states, reason }) =>
  acting(
    state,
    ctx,
    () => {
      const on = onPart(state, ctx, consequence);
      if (!on.ok) return on;
      const { eyes, part, under } = on.value;
      const revised = breachRevised(eyes, under, part, states);
      return revised.ok ? accept({ ...on.value, ...revised.value }) : revised;
    },
    ({ eyes }) => prepare(eyes, states),
    (tx, { eyes, part, under, breach, mustBeZero }, pieces) => {
      const why = textOf(reason, "reason", "statement");
      if (!why.ok) return why;
      const judged = judgePart(eyes, breach, states, pieces);
      if (!judged.ok) return judged;
      const { stated, texts } = judged.value;
      if (mustBeZero && !measuresZero(eyes, stated.extent)) return refuse("not_a_breach", about(breach.norm));
      texts.set("reason", why.value);
      const inPlaceOf = part.consequence;
      const whole = wholeEyes(state, under.determination);
      // What stirred under the one before it and wasn't told to this member goes on under this one.
      const pins = settledFrom(eyes, inPlaceOf, [...judged.value.stood, ...pieces.pinsOf(piecesStated(stated))]);
      const stood = (names: ReadonlySet<string>) => [...pins, ...leftUnderFlag(eyes, whole, inPlaceOf, names)];
      const made = keptPart(
        state,
        makeConsequence(state, tx, eyes, under.determination, stated, { texts, stood, inPlaceOf, settles: mustBeZero }),
      );
      copiesTakenOver(state, tx, inPlaceOf, made.consequence, pins);
      clearFlag(eyes, tx, inPlaceOf, made.act);
      return accept({ consequence: consequenceShown(eyes, made) });
    },
  );

/** A statement is of the part and not of the determination, so it is taken whatever that one reads by then. */
// canon:esbb23 — Whether each part of a consequence is addressed is a member's reasoned statement with evidence, never a percentage
export const runState: RunOf<typeof C.stateAddressed> = (state, ctx, { consequence, addressed, how, why, shownBy }) =>
  acting(
    state,
    ctx,
    () => onPart(state, ctx, consequence),
    async (): Promise<Judged<Pieces, D.TooMany>> =>
      shownBy.length > DETERMINATIONS_MAX.evidence
        ? refuse("too_many", overBound("shownBy", shownBy.length, DETERMINATIONS_MAX.evidence))
        : accept(await Pieces.taken(state, ctx, piecesOf(shownBy))),
    (tx, { eyes, part, under }, pieces) => {
      const said = textOf(why, "why", "statement");
      if (!said.ok) return said;
      if (addressed && shownBy.length === 0) return refuse("addressed_unshown");
      const shown = allOf(shownBy, (one) => evidenceAt(eyes, pieces, one));
      if (!shown.ok) return shown;
      const texts = new Map([["reason", said.value]] as const);
      const stated = actOn(state, tx, eyes, "state_addressed", part.consequence, under.determination, texts);
      runIn(
        tx,
        sql`INSERT INTO ${STATEMENT} (act, consequence, addressed, how, shown_by) VALUES (${stated}, ${part.consequence}, ${addressed ? 1 : 0}, ${how}, ${written(shown.value)})`,
      );
      // A piece that the part names already keeps what is told of it: a statement settles nothing.
      const pins = pieces.pinsOf(shown.value.flatMap((one) => ("piece" in one ? [one.piece] : [])));
      keepStood(
        tx,
        stated,
        part.consequence,
        pins.filter(({ name }) => copiesKnown(state, part.consequence, name) === null),
      );
      renewBundle(state, tx, ctx, part.consequence);
      return accept({ consequence: consequenceShown(eyes, part) });
    },
  );

// ---- reading all of it ----

export const runRead: RunOf<typeof C.consequencesOf> = async (state, ctx, { determination }) => {
  const seen = determinationSeen(state, ctx, determination);
  if (seen === null) return refuse("determination_unknown");
  const { eyes, kept } = seen;
  const parts = harmEverUnder(state, kept, eyes.line)
    .filter((part) => eyes.tellsRecord(part.act, part, "not_followed"))
    .map((part) => consequenceShown(eyes, part));
  const addressed = allAddressed(parts);
  // Where it is withheld how a norm reads, that nothing is recorded of it, or that all is put right, isn't told as so,
  // whether or not anything is.
  const isUntold = addressed !== "not_addressed" && !kept.norms.every((norm) => eyes.tellsOfBreach(norm));
  const all = isUntold ? "undetermined" : addressed;
  return accept({ parts, totals: totalsOf(parts), ...countedApart(parts), addressed: all });
};
