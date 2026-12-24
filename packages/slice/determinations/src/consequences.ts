// What a breach did: each part recorded, revised and said to be put right or not, and what the parts come to. A figure
// is read anew from its owner each time, and no total is over two states or two measures.

import { isCalendarDate } from "@civicsmith/found-civil-time";
import { extentCovers } from "@civicsmith/found-passages";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, sql, type Transaction } from "@civicsmith/kernel-store";
import type { PieceNamed } from "@civicsmith/slice-content";
import type { QuestionId } from "@civicsmith/slice-inquiry";
import { type Entity, type EntityId, entityOf, mentionAt, referencesIn } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import { type Barred, consequenceActed, determinationActed, judgedOf, unlive } from "./acting.ts";
import { type Amount, added, amountIn, isZero, judgeAmount } from "./amounts.ts";
import { createBundle, rewriteConsequence } from "./bundles.ts";
import { isPastDay } from "./days.ts";
import { kept } from "./determining.ts";
import {
  type Asked,
  askedOf,
  calculationsIn,
  doesShow,
  figureRead,
  isAnswered,
  judgeEvidence,
  judgeFigure,
  judgePiece,
  piecesIn,
} from "./evidence.ts";
import {
  type Consequence,
  consequenceHeld,
  type Determination,
  determinationHeld,
  partsOf,
  type SaysAddressed,
  type SaysConsequence,
  type Slot,
} from "./held.ts";
import { DETERMINATIONS_TEXT_MAX } from "./limits.ts";
import { type Answer, accept, type Judged, refuse, refuseOf } from "./outcome.ts";
import { Penned } from "./penned.ts";
import { Eyes, type View } from "./sight.ts";
import { movedSince, namedByConsequence, stoodNow } from "./standing.ts";
import { type DeterminationsState, runIn } from "./state.ts";
import { ADDRESSED, CONSEQUENCE } from "./tables.ts";
import { bit, json } from "./values.ts";
import { act, keepAct, newAct, tell } from "./write.ts";

const { statement: STATEMENT, note: NOTE } = DETERMINATIONS_TEXT_MAX;
type ActRefused = "arguments_malformed" | Barred | C.TextMalformed;

// ---- what a part states, judged ----

const askedByConsequence = (state: DeterminationsState, ctx: CallContext, { affected, extent }: C.ConsequenceAsked) =>
  askedOf(state, ctx, {
    pieces: [
      ...(affected.is === "person" ? [affected.namedIn] : []),
      ...(extent.state === "assessed" ? piecesIn(extent.restsOn) : []),
    ],
    calculations: extent.state === "computed" ? calculationsIn([extent.from]) : [],
  });

/** The kinds of entity that are a body, as offices and organizations are. */
const BODIES: readonly Entity["kind"][] = ["office", "institution", "body", "movement"];

/** Whether a piece names an entity: a reference that lies in it, and that the document's reading still gives, resolves
 *  to the entity, and nobody reported that as wrong. */
function doesName(eyes: Eyes, piece: PieceNamed, entity: EntityId): boolean {
  const { entities } = eyes.state.given;
  const place = eyes.piece(piece)?.place;
  if (place === undefined) return false;
  return referencesIn(entities, eyes.ctx, piece.document).some((one) => {
    if ("unresolved" in one || one.entity !== entity || one.stale !== undefined) return false;
    const { reference } = one;
    if (!extentCovers(place, reference.passage.extent as Parameters<typeof extentCovers>[1])) return false;
    return mentionAt(entities, eyes.ctx, piece.document, entity, reference)?.disputed === null;
  });
}

// canon:1rd2xv — A harmed party may be a person, the record names a harmed person a document names, and a source or whistleblower stays protected
// canon:34yx72 — A consequence states who or what was affected, the measure and the period
function judgeAffected(
  eyes: Eyes,
  asked: Asked,
  affected: C.AffectedAsked,
  penned: Penned,
): Judged<SaysConsequence["affected"], C.ConsequenceRefused | C.TextMalformed> {
  const { entities } = eyes.state.given;
  const named = affected.entity === null ? null : entityOf(entities, eyes.ctx, affected.entity);
  // Whoever is a person is recorded as one, by the document that names them, and as nothing else.
  if (named !== null && (!named.ok || (named.value.kind === "person") !== (affected.is === "person")))
    return refuseOf("entity_unknown", [String(affected.entity)]);
  const entity = named?.ok === true ? named.value.id : null;
  if (affected.is === "body" || affected.is === "person") {
    if (entity === null) return refuse("entity_unknown");
    if (affected.is === "body")
      return named?.ok === true && BODIES.includes(named.value.kind)
        ? accept({ is: "body", entity })
        : refuseOf("entity_unknown", [entity]);
    const piece = judgePiece(eyes, asked, affected.namedIn);
    if (!piece.ok) return piece;
    return doesName(eyes, piece.value, entity)
      ? accept({ is: "person", entity, namedIn: piece.value })
      : refuseOf("person_not_named", [entity]);
  }
  const says = penned.take("affected", affected.says, NOTE);
  return says.ok ? accept({ is: affected.is, says: says.value, entity }) : says;
}

function judgeMeasure(
  measure: C.MeasureAsked,
  penned: Penned,
): Judged<SaysConsequence["measure"], C.AmountMalformed | C.TextMalformed> {
  if (measure.in === "money") return /^[A-Z]{3}$/.test(measure.currency) ? accept(measure) : refuse("amount_malformed");
  if (!("each" in measure)) return accept(measure);
  const each = penned.take("each", measure.each, NOTE);
  return each.ok ? accept({ in: measure.in, each: each.value }) : each;
}

// canon:5f7ksw — A consequence is computed from the record where it holds the figures, and otherwise assessed by a member
function judgeExtent(
  eyes: Eyes,
  asked: Asked,
  { extent, measure }: C.ConsequenceAsked,
  penned: Penned,
): Judged<SaysConsequence["extent"], C.ConsequenceRefused | C.TextMalformed> {
  if (extent.state === "undetermined") {
    const why = penned.take("extent", extent.why, STATEMENT);
    return why.ok ? accept({ state: "undetermined", why: why.value }) : why;
  }
  if (extent.state === "computed") {
    const figure = judgeFigure(eyes, asked, extent.from);
    if (!figure.ok) return figure;
    const { from, value } = figure.value;
    const each = "each" in measure ? measure.each.words.trim() : null;
    return amountIn(measure, each, value) === "other" ? refuse("unit_differs") : accept({ state: "computed", from });
  }
  const amount = judgeAmount(extent.least, extent.most);
  if (!amount.ok) return amount;
  const how = penned.take("extent", extent.how, STATEMENT);
  if (!how.ok) return how;
  const restsOn = judgeEvidence(eyes, asked, extent.restsOn);
  if (!restsOn.ok) return restsOn;
  return accept({ state: "assessed", ...amount.value, how: how.value, restsOn: restsOn.value });
}

function judgeStates(
  eyes: Eyes,
  held: Determination,
  states: C.ConsequenceAsked,
  asked: Asked,
  penned: Penned,
): Judged<Pick<Consequence, "norm" | "portion" | "says">, C.ConsequenceRefused | C.TextMalformed> {
  const judged = judgedOf(held, states.norm, states.portion);
  // canon:b7ns0f — Consequences belong to breaches only, and a success record is never a consequence
  if (judged?.outcome !== "noncompliant") return refuse("not_a_breach");
  const affected = judgeAffected(eyes, asked, states.affected, penned);
  if (!affected.ok) return affected;
  const measure = judgeMeasure(states.measure, penned);
  if (!measure.ok) return measure;
  const extent = judgeExtent(eyes, asked, states, penned);
  if (!extent.ok) return extent;
  const { from, to } = states.period;
  const days = [from, to].filter((day) => day !== null);
  if (days.some((day) => !isCalendarDate(day) || !isPastDay(eyes.state, day)) || (days[1] ?? "9") < (days[0] ?? ""))
    return refuse("day_malformed");
  const followsBy = states.followsBy === null ? null : (eyes.question(states.followsBy)?.id ?? null);
  if (states.followsBy !== null && followsBy === null) return refuseOf("question_unknown", [states.followsBy]);
  return accept({
    norm: judged.norm,
    portion: judged.portion,
    says: {
      affected: affected.value,
      measure: measure.value,
      extent: extent.value,
      period: { from, to },
      followsBy,
      why: null,
    },
  });
}

// ---- the acts ----

function keep(
  state: DeterminationsState,
  tx: Transaction,
  ctx: CallContext,
  { id: determination, project }: Determination,
  { norm, portion, says }: Pick<Consequence, "norm" | "portion" | "says">,
  replaces: C.ConsequenceId | null,
  penned: Penned,
): C.ConsequenceId {
  const id = createBundle(state, tx, ctx, "consequence", project) as C.ConsequenceId;
  const at = state.instant();
  const stood = stoodNow(state, project, namedByConsequence(says));
  runIn(
    tx,
    sql`INSERT INTO ${CONSEQUENCE} (consequence, project, determination, norm, portion, by_actor, at, act, says, stood, replaces) VALUES (${id}, ${project}, ${determination}, ${norm}, ${portion}, ${ctx.caller}, ${at}, ${penned.act}, ${kept(says)}, ${kept(stood)}, ${replaces})`,
  );
  if (replaces !== null) runIn(tx, sql`UPDATE ${CONSEQUENCE} SET replaced_by = ${id} WHERE consequence = ${replaces}`);
  keepAct(state, tx, ctx, { bundle: id, project }, "consequence_recorded", penned);
  rewriteConsequence(state, tx, ctx, partNow(state, id));
  tell(state, tx, { id: determination, project }, "consequence", at);
  return id;
}
function partNow(state: DeterminationsState, id: string): Consequence {
  const part = consequenceHeld(state, id);
  if (part === null) throw new TypeError("determinations: a part just written is not held");
  return part;
}
const answered = (state: DeterminationsState, ctx: CallContext, id: C.ConsequenceId) =>
  accept({ consequence: consequenceShown(new Eyes(state, ctx), partNow(state, id)) });

export async function recordRun(
  state: DeterminationsState,
  ctx: CallContext,
  { determination, states }: { readonly determination: string; readonly states: C.ConsequenceAsked },
): Answer<
  { readonly consequence: C.ConsequenceShown },
  ActRefused | C.DeterminationUnknown | C.DeterminationSuperseded | C.DeterminationUnsettled | C.ConsequenceRefused
> {
  const first = determinationActed(new Eyes(state, ctx), determination);
  if (!first.ok) return first;
  const asked = await askedByConsequence(state, ctx, states);
  const done = await act(state, ctx, (tx) => {
    const eyes = new Eyes(state, ctx);
    const acted = determinationActed(eyes, determination);
    if (!acted.ok) return acted;
    const live = unlive(eyes, acted.value);
    if (!live.ok) return live;
    const penned = new Penned(newAct(state));
    const judged = judgeStates(eyes, acted.value, states, asked, penned);
    return judged.ok ? accept(keep(state, tx, ctx, acted.value, judged.value, null, penned)) : judged;
  });
  return done.ok ? answered(state, ctx, done.value) : done;
}

// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export async function reviseRun(
  state: DeterminationsState,
  ctx: CallContext,
  args: { readonly consequence: string; readonly states: C.ConsequenceAsked; readonly reason: C.Wording },
): Answer<
  { readonly consequence: C.ConsequenceShown },
  | ActRefused
  | C.ConsequenceUnknown
  | C.AlreadyRevised
  | C.DeterminationSuperseded
  | C.DeterminationUnsettled
  | C.ConsequenceRefused
> {
  const first = consequenceActed(new Eyes(state, ctx), args.consequence);
  if (!first.ok) return first;
  const asked = await askedByConsequence(state, ctx, args.states);
  const done = await act(state, ctx, (tx) => {
    const eyes = new Eyes(state, ctx);
    const acted = consequenceActed(eyes, args.consequence);
    if (!acted.ok) return acted;
    const { id, replacedBy, determination } = acted.value;
    if (replacedBy !== null) return refuseOf("already_revised", [replacedBy]);
    const held = determinationHeld(state, determination);
    // A purge may have cleared the determination alone, and what it was a part of is then nobody's to restate.
    if (held === null) return refuse("consequence_unknown");
    const live = unlive(eyes, held);
    if (!live.ok) return live;
    const penned = new Penned(newAct(state));
    const why = penned.take("why", args.reason, STATEMENT);
    if (!why.ok) return why;
    const judged = judgeStates(eyes, held, args.states, asked, penned);
    if (!judged.ok) return judged;
    const next = { ...judged.value, says: { ...judged.value.says, why: why.value } };
    return accept(keep(state, tx, ctx, held, next, id, penned));
  });
  return done.ok ? answered(state, ctx, done.value) : done;
}

// canon:esbb23 — Whether each part of a consequence is addressed is a member's reasoned statement with evidence, never a percentage
export async function addressedRun(
  state: DeterminationsState,
  ctx: CallContext,
  args: {
    readonly consequence: string;
    readonly addressed: boolean;
    readonly how: C.PutRight | null;
    readonly why: C.Wording;
    readonly shownBy: readonly C.EvidenceAsked[];
  },
): Answer<
  { readonly consequence: C.ConsequenceShown },
  ActRefused | C.ConsequenceUnknown | C.AlreadyRevised | C.AddressedUnshown | C.EvidenceRefused | C.TooMany
> {
  const first = consequenceActed(new Eyes(state, ctx), args.consequence);
  if (!first.ok) return first;
  const asked = await askedOf(state, ctx, { pieces: piecesIn(args.shownBy) });
  const done = await act(state, ctx, (tx) => {
    const eyes = new Eyes(state, ctx);
    const acted = consequenceActed(eyes, args.consequence);
    if (!acted.ok) return acted;
    const part = acted.value;
    if (part.replacedBy !== null) return refuseOf("already_revised", [part.replacedBy]);
    const penned = new Penned(newAct(state));
    const why = penned.take("why", args.why, STATEMENT);
    if (!why.ok) return why;
    const shownBy = judgeEvidence(eyes, asked, args.shownBy);
    if (!shownBy.ok) return shownBy;
    if (args.addressed && !doesShow(eyes, part.project, shownBy.value)) return refuse("addressed_unshown");
    const says: SaysAddressed = { how: args.how, why: why.value, shownBy: shownBy.value };
    const at = state.instant();
    runIn(
      tx,
      sql`INSERT INTO ${ADDRESSED} (act, consequence, addressed, by_actor, at, says) VALUES (${penned.act}, ${part.id}, ${args.addressed ? 1 : 0}, ${ctx.caller}, ${at}, ${kept(says)})`,
    );
    keepAct(state, tx, ctx, { bundle: part.id, project: part.project }, "addressed_stated", penned);
    tell(state, tx, { id: part.determination, project: part.project }, "consequence", at);
    return accept(part.id);
  });
  return done.ok ? answered(state, ctx, done.value) : done;
}

// ---- reading a part ----

/** The statements of whether a part was put right, the latest first. */
export const statementsOn = (state: DeterminationsState, id: string) =>
  state.rows(sql`SELECT * FROM ${ADDRESSED} WHERE consequence = ${id} ORDER BY n DESC`).map((row) => ({
    act: String(row.act) as C.DeterminationActId,
    addressed: bit(row.addressed),
    by: String(row.by_actor) as Actor,
    at: String(row.at) as C.AddressedShown["at"],
    says: json<SaysAddressed>(row.says),
  }));

const eachOf = (view: View, { measure }: SaysConsequence): string | null =>
  "each" in measure ? view.written(measure.each).words : null;

/** How much a part is as the call reads it now, `null` where that is undetermined or can't be read. */
function amountOf(view: View, says: SaysConsequence): Amount | null {
  const { extent, measure } = says;
  if (extent.state === "undetermined") return null;
  if (extent.state === "assessed") return { least: extent.least, most: extent.most };
  const { value } = figureRead(view, extent.from);
  const amount = value === null ? null : amountIn(measure, eachOf(view, says), value);
  return amount === "other" ? null : amount;
}

// canon:28jaft — A consequence part that measures zero has no cause to establish: it reads not applicable, never unproven
// canon:gaggfp — That the harm follows from the act is a finding of its own, never inferred from sequence
function followsOf(view: View, { project, says }: Consequence, amount: Amount | null): C.Follows {
  if (amount !== null && isZero(amount)) return { is: "not_applicable" };
  const { followsBy } = says;
  const id: QuestionId | null = followsBy === null ? null : view.question(followsBy);
  const question = id === null ? null : view.eyes.question(id);
  return id !== null && question !== null && isAnswered(view.eyes.state, question, project)
    ? { is: "established", question: id }
    : { is: "unproven", question: id };
}

function affectedShown(view: View, { affected }: SaysConsequence): C.Affected | null {
  const entity = affected.entity === null ? null : view.entity(affected.entity);
  if (affected.is === "body") return entity === null ? null : affected;
  if (affected.is === "person") return entity === null || view.piece(affected.namedIn) === null ? null : affected;
  return { is: affected.is, says: view.written(affected.says), entity };
}
const measureShown = (view: View, { measure }: SaysConsequence): C.Measure =>
  "each" in measure ? { in: measure.in, each: view.written(measure.each as Slot) } : measure;
function extentShown(view: View, { extent }: SaysConsequence): C.Extent {
  if (extent.state === "undetermined") return { state: "undetermined", why: view.written(extent.why) };
  if (extent.state === "computed") return { state: "computed", ...figureRead(view, extent.from) };
  return { ...extent, how: view.written(extent.how), restsOn: view.evidence(extent.restsOn) };
}

export function consequenceShown(eyes: Eyes, part: Consequence): C.ConsequenceShown {
  const view = eyes.view(part.project);
  const { says } = part;
  const norm = view.thing(part.norm);
  const shown: Omit<C.ConsequenceShown, "withheld"> = {
    consequence: part.id,
    determination: part.determination,
    norm,
    portion: norm === null ? null : part.portion,
    affected: affectedShown(view, says),
    measure: measureShown(view, says),
    extent: extentShown(view, says),
    period: says.period,
    follows: followsOf(view, part, amountOf(view, says)),
    addressed: statementsOn(eyes.state, part.id).map(({ addressed, by, at, says: said }) => ({
      addressed,
      how: said.how,
      why: view.written(said.why),
      shownBy: view.evidence(said.shownBy),
      by,
      at,
    })),
    replaces:
      part.replaces === null || says.why === null ? null : { consequence: part.replaces, why: view.written(says.why) },
    replacedBy: part.replacedBy,
    stirred: movedSince(view, part.project, part.stood, namedByConsequence(says)),
    by: part.by as Actor,
    at: part.at,
  };
  return { ...shown, withheld: view.withheld };
}

// ---- what the parts come to ----

/** The measure amounts are added under, as a key; `null` for one whose words are gone, which is like no other. */
function measureKey(view: View, says: SaysConsequence): string | null {
  const { measure } = says;
  if (!("each" in measure)) return JSON.stringify(measure);
  const each = eachOf(view, says);
  return each === null ? null : JSON.stringify([measure.in, each]);
}

// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
export function sumOf(eyes: Eyes, held: Determination) {
  const view = eyes.view(held.project);
  const parts = partsOf(eyes.state, held.id)
    .filter(({ replacedBy }) => replacedBy === null)
    .map((part) => {
      const amount = amountOf(view, part.says);
      const [latest] = statementsOn(eyes.state, part.id);
      return { part, amount, follows: followsOf(view, part, amount), said: latest?.addressed ?? null };
    });
  const totals = new Map<string, C.ConsequenceTotal>();
  for (const { part, amount } of parts) {
    const { state } = part.says.extent;
    const measured = measureKey(view, part.says);
    if (amount === null || state === "undetermined" || measured === null) continue;
    const key = `${state} ${measured}`;
    const so = totals.get(key);
    totals.set(key, {
      state,
      measure: so?.measure ?? measureShown(view, part.says),
      ...(so === undefined ? amount : added(so, amount)),
      parts: (so?.parts ?? 0) + 1,
    });
  }
  return { parts, totals: [...totals.values()], addressed: allAddressed(parts) };
}
// canon:esbb23 — Whether each part of a consequence is addressed is a member's reasoned statement with evidence, never a percentage
function allAddressed(
  parts: readonly { readonly amount: Amount | null; readonly follows: C.Follows; readonly said: boolean | null }[],
): C.AllAddressed {
  if (parts.length === 0) return "none_recorded";
  const isLeft = ({ amount, said }: (typeof parts)[number]): boolean =>
    said === false || (said === null && amount !== null && !isZero(amount));
  if (parts.some(isLeft)) return "not_addressed";
  return parts.some(({ amount, follows }) => amount === null || follows.is === "unproven")
    ? "undetermined"
    : "addressed";
}

export async function ofRun(
  state: DeterminationsState,
  ctx: CallContext,
  { determination }: { readonly determination: string },
): Answer<
  {
    readonly parts: readonly C.ConsequenceShown[];
    readonly totals: readonly C.ConsequenceTotal[];
    readonly undetermined: number;
    readonly unproven: number;
    readonly addressed: C.AllAddressed;
  },
  C.DeterminationUnknown
> {
  const eyes = new Eyes(state, ctx);
  const held = eyes.determination(determination);
  if (held === null) return refuse("determination_unknown");
  const { parts, totals, addressed } = sumOf(eyes, held);
  return accept({
    parts: partsOf(state, held.id).map((part) => consequenceShown(eyes, part)),
    totals,
    undetermined: parts.filter(({ amount }) => amount === null).length,
    unproven: parts.filter(({ follows }) => follows.is === "unproven").length,
    addressed,
  });
}
