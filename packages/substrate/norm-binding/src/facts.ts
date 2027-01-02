// What a member records of whom a norm binds, each a row of its own with an `NBF` id, and its withdrawal: bodies'
// adoptions, held laws' impositions, offices' reliances, offices outside and benchmark declarations. Each is the member's act, in one transaction; nothing is
// edited, a wrong fact is withdrawn with a reason.
import { type PortionPath, parsePortionPath } from "@civicsmith/found-passages";
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { allocateId, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { type CitedPassage, type EntityKind, entityOf } from "@civicsmith/substrate-entities";
import {
  type AdoptionJudged,
  type ArgumentsMalformed,
  actCiting,
  type CitationRefused,
  type CitingAct,
  type DateMalformed,
  type DetailNotTaken,
  type DetailRefused,
  type EntityUnknown,
  type EventUnknown,
  type FactUnknown,
  type FactWithdrawn,
  judgeAdoptionDetail,
  kindHeld,
  type NormId,
  type NormKind,
  type NormUnknown,
  type NotAMember,
  type PassageUnknown,
  type PeriodInverted,
  type PortionNotInText,
  type PortionUnknown,
  type ProposalId,
  portionOf,
  type TextMalformed,
  type Withdrawal,
} from "@civicsmith/substrate-norms";
import { eventDocuments, eventOf } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import {
  BINDING_FACT_ID,
  parseDeclareBenchmark,
  parseRecordAdoption,
  parseRecordImposition,
  parseRecordOutside,
  parseRecordReliance,
  parseWithdrawBinding,
} from "./declare.ts";
import { editionsBeside } from "./editions.ts";
import { type FactKind, factKind, tell } from "./feed.ts";
import { accept, refuse } from "./outcome.ts";
import { proposalRow } from "./proposal-sight.ts";
import { outsideRefused, relianceRefused, textRefused, toldPart } from "./refusals.ts";
import type { Sees } from "./seen-once.ts";
import {
  boundDays,
  calendarDate,
  canonical,
  isObject,
  json,
  keysAre,
  memberReason,
  partTaken,
  passage,
  REASON_MAX,
  text,
  textOrNull,
  within,
} from "./shapes.ts";
import { appendRow, type BindingState, isDecision, isMember, runIn } from "./state.ts";
import { ADOPTION, BENCHMARK, IMPOSITION, OUTSIDE, RELIANCE, TABLE_OF, WITHDRAWAL } from "./tables.ts";
import { takesOf } from "./taken.ts";
import { holdUndetermined, undeterminedOf } from "./undetermined.ts";
import { acted, type ProposalClosed, type Taking, takeUp } from "./uptake.ts";

type Answer<T, Codes extends string> = Promise<Outcome<T, Codes, OffendingItems>>;

/** What an act makes ready to be written, once judged. */
type Ready<T, Codes extends string> = ReturnType<CitingAct<T, Codes | ProposalClosed>>;

/** Allocates a fact's id, and tells it as recorded with the norms it names, the one it is of first. */
function newFact(
  state: BindingState,
  tx: Transaction,
  kind: FactKind,
  norms: readonly string[],
  at: Instant,
): C.BindingFactId {
  const id = allocateId(tx, BINDING_FACT_ID, state.year(), null);
  if (!id.ok) throw new TypeError(`norm-binding: a fact's id was not allocated (${id.code})`);
  tell(tx, at, { fact: id.value, is: kind, norms, did: "recorded" });
  return id.value;
}

/** A fact's withdrawal, or `null` while it stands. */
function withdrawalOf(state: BindingState, fact: string): Withdrawal | null {
  const [row] = state.rows(sql`SELECT by, at, reason FROM ${WITHDRAWAL} WHERE fact = ${fact}`);
  if (row === undefined) return null;
  return {
    by: text(row.by) as Withdrawal["by"],
    at: text(row.at) as Withdrawal["at"],
    reason: text(row.reason),
  };
}

// ---- adoptions, impositions and benchmarks ----

/** An adopting act, or what an adoption starts from, an event by the id by which the call knows it. */
const eventKnown = <One extends object>(state: BindingState, ctx: CallContext, one: One): One =>
  "event" in one ? { ...one, event: state.knownAs(ctx, String(one.event)) } : one;

/** The same as it is held by a row, or that it is withdrawn, of an event that was lost to the call. */
const eventHeld = <One extends object>(state: BindingState, ctx: CallContext, one: One, row: Row) =>
  "event" in one && state.isLost(ctx, String(one.event), text(row.at) as Instant)
    ? ({ withdrawn: true } as const)
    : eventKnown(state, ctx, one);

/** An adoption as held, with its withdrawal, and the proposal it takes up where the call may see it. */
// canon:s291f9 — A proposal may name the project it is made for, and is listed only to a viewer who may fully see that project
export function adoptionFrom(state: BindingState, ctx: CallContext, row: Row): C.Adoption {
  const id = text(row.id);
  const proposal = textOrNull(row.proposal);
  return {
    id: id as C.BindingFactId,
    norm: text(row.norm) as NormId,
    body: text(row.body) as C.Adoption["body"],
    act: eventHeld(state, ctx, json<C.Adoption["act"]>(row.act), row),
    cites: json(row.cites),
    from: eventHeld(state, ctx, json<C.Adoption["from"]>(row.start), row),
    takes: takesOf(row),
    detail: json(row.detail),
    proposal: proposal !== null && proposalRow(state, ctx, proposal) !== null ? (proposal as ProposalId) : null,
    by: text(row.by) as C.Adoption["by"],
    at: text(row.at) as C.Adoption["at"],
    reason: text(row.reason),
    placeUndetermined: undeterminedOf(state, ctx, id),
    withdrawn: withdrawalOf(state, id),
  };
}

/** Whether the part named as taken in, if any, is one that the norm holds and the call sees. */
const isHeld = (state: BindingState, ctx: CallContext, norm: NormId, takes: C.PartTaken): boolean =>
  takes.whole || takes.path === null || portionOf(state.given.norms, ctx, norm, takes.path).ok;

type AdoptionJudgedCodes =
  | ArgumentsMalformed
  | TextMalformed
  | DateMalformed
  | NotAMember
  | NormUnknown
  | EntityUnknown
  | EventUnknown
  | PassageUnknown
  | PortionUnknown
  | C.AdoptingActRefused
  | DetailRefused
  | DetailNotTaken;

/** Records a body's adoption of a norm: the adopting act a held norm (the body its issuer) or an event the record
 *  holds with a date (the body named), its passage within the act, and the adoption's start. */
// canon:m2h4y2 — A norm binds a body on a date when the body, or the body it is part of, issued or adopted it, the body relied on it, a binding norm incorporates it, or a held law imposes it
// canon:gak90s — The adopting act is a held norm or a dated event the record holds, and the adoption starts at a date or an event
// canon:nxfm3b — An adoption cites the passage of the adopting act that states it, and the adopting body is that act's issuer
// canon:kxdy96 — A contract's signing is not an adopting act, and a contract's commitment to a standard never puts it in force for the body
export async function recordAdoptionRun(
  state: BindingState,
  ctx: CallContext,
  given: unknown,
  taking: Taking | null = null,
): Answer<C.Adoption, AdoptionJudgedCodes | CitationRefused | ProposalClosed> {
  return acted(state, ctx, taking, () => adoptionJudged(state, ctx, given, taking));
}

function adoptionJudged(
  state: BindingState,
  ctx: CallContext,
  given: unknown,
  taking: Taking | null,
): Ready<C.Adoption, AdoptionJudgedCodes> {
  const args = parseRecordAdoption(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const a = args.value;
  const cites = passage(a.cites);
  const act = a.act;
  const from = a.from;
  const takes = partTaken(a.takes);
  if (cites === null || takes === null || !isObject(act) || !isObject(from)) return refuse("arguments_malformed");
  const actIsNorm = (keysAre(act, ["norm"]) || keysAre(act, ["norm", "path"])) && typeof act.norm === "string";
  const actIsEvent = keysAre(act, ["event"]) && typeof act.event === "string";
  if (!actIsNorm && !actIsEvent) return refuse("arguments_malformed");
  // The section that adopts, where one is named: absent, or `null`, where none is.
  const section = (act.path ?? null) === null ? null : parsePortionPath(act.path);
  if (section !== null && !section.ok) return refuse("arguments_malformed");
  const fromDate = keysAre(from, ["date"]);
  if (!fromDate && !(keysAre(from, ["event"]) && typeof from.event === "string")) return refuse("arguments_malformed");
  if (fromDate && !calendarDate(from.date)) return refuse("date_malformed");
  const reason = memberReason(a.reason);
  if (reason === null) return textRefused("reason", a.reason, REASON_MAX);
  const row = state.norm(ctx, a.norm);
  if (row === null) return refuse("norm_unknown");
  if (!fromDate && !state.isEvent(ctx, from.event)) return refuse("event_unknown");
  if (!isHeld(state, ctx, row.id, takes)) return refuse("portion_unknown");
  if (!state.sees(ctx, cites.document)) return refuse("passage_unknown");
  let body: string;
  let judgedAct: AdoptionJudged["act"];
  if (actIsNorm) {
    const adopting = state.norm(ctx, act.norm);
    if (adopting === null || adopting.held.state !== "text" || !within(cites, adopting.held.text))
      return refuse("adopting_act_refused");
    const provision = section === null ? null : portionOf(state.given.norms, ctx, adopting.id, section.path);
    if (provision !== null && !provision.ok) return refuse("portion_unknown");
    if (provision !== null && !within(cites, [provision.value.passage])) return refuse("adopting_act_refused");
    const { issuer } = adopting;
    if (!("entity" in issuer) || state.body(ctx, issuer.entity) === null) return refuse("entity_unknown");
    if (a.body !== null && !state.isBody(a.body)(issuer.entity)) return refuse("adopting_act_refused");
    body = issuer.entity;
    judgedAct = { norm: adopting.id, kind: adopting.kind };
  } else {
    const event = eventOf(state.given.time, ctx, act.event);
    if (!event.ok || state.whenOf(ctx, act.event) === null) return refuse("adopting_act_refused");
    // The passage stating the adoption lies in a document one of the event's attestations cites.
    const documents = eventDocuments(state.given.time, ctx, act.event);
    if (!documents.ok || !documents.value.includes(cites.document)) return refuse("adopting_act_refused");
    if (a.body === null) return refuse("arguments_malformed");
    const named = state.body(ctx, a.body);
    if (named === null) return refuse("entity_unknown");
    body = named;
    const concerns: EntityKind[] = [];
    for (const one of event.value.concerns) {
      const entity = entityOf(state.given.entities, ctx, one);
      if (entity.ok) concerns.push(entity.value.kind);
    }
    judgedAct = { event: event.value.id, eventKind: event.value.kind, concerns };
  }
  const norm = row.id;
  const detail = judgeAdoptionDetail(state.given.norms, ctx, { norm, act: judgedAct, detail: a.detail });
  if (!detail.ok) return detail;
  const start = fromDate ? { date: from.date as string } : { event: state.knownAs(ctx, String(from.event)) };
  const heldAct =
    "norm" in judgedAct
      ? { norm: judgedAct.norm, ...(section !== null && { path: section.path }) }
      : { event: state.knownAs(ctx, String(act.event)) };
  const actNorm = "norm" in judgedAct ? judgedAct.norm : null;
  return accept({
    cites: [cites],
    write: (undetermined) =>
      state.transact(ctx, (tx) => {
        const events = [heldAct, start].flatMap((one) => ("event" in one ? [one.event] : []));
        const at = state.nowOf([cites.document], ctx, events);
        const id = newFact(
          state,
          tx,
          "adoption",
          [norm, ...(actNorm === null ? [] : [actNorm]), ...editionsBeside(state, ctx, norm, body)],
          at,
        );
        appendRow(tx, ADOPTION, {
          id,
          norm,
          body,
          act: canonical(heldAct),
          act_norm: actNorm,
          cites: canonical(cites),
          start: canonical(start),
          takes: canonical(takes),
          detail: canonical(detail.value),
          proposal: taking?.id ?? null,
          by: ctx.caller,
          at,
          reason,
        });
        holdUndetermined(tx, id, undetermined);
        const [held] = runIn(tx, sql`SELECT * FROM ${ADOPTION} WHERE id = ${id}`);
        if (held === undefined) throw new TypeError("norm-binding: an adoption just recorded is not read back");
        const adoption = adoptionFrom(state, ctx, held);
        const taken = takeUp(state, tx, ctx, taking, id);
        return taken.ok ? accept(adoption) : taken;
      }),
  });
}

/** An imposition as held, with its withdrawal. */
export function impositionFrom(state: BindingState, ctx: CallContext, row: Row): C.Imposition {
  const id = text(row.id);
  return {
    id: id as C.BindingFactId,
    norm: text(row.norm) as NormId,
    body: text(row.body) as C.Imposition["body"],
    by: { norm: text(row.by_norm) as NormId, path: textOrNull(row.by_path) as PortionPath | null },
    takes: takesOf(row),
    cites: json(row.cites),
    author: text(row.author) as C.Imposition["author"],
    at: text(row.at) as C.Imposition["at"],
    reason: text(row.reason),
    placeUndetermined: undeterminedOf(state, ctx, id),
    withdrawn: withdrawalOf(state, id),
  };
}

type ImpositionJudgedCodes =
  | ArgumentsMalformed
  | TextMalformed
  | NotAMember
  | NormUnknown
  | EntityUnknown
  | PortionUnknown
  | PortionNotInText
  | PassageUnknown
  | C.NotAnImposer;

/** Records that a held law imposes a norm on a named body, citing the passage that says so. */
// canon:m2h4y2 — A norm binds a body on a date when the body, or the body it is part of, issued or adopted it, the body relied on it, a binding norm incorporates it, or a held law imposes it
// canon:m1nrdd — An imposition binds from the imposing law's own in-force date
export async function recordImpositionRun(
  state: BindingState,
  ctx: CallContext,
  given: unknown,
  taking: Taking | null = null,
): Answer<C.Imposition, ImpositionJudgedCodes | CitationRefused | ProposalClosed> {
  return acted(state, ctx, taking, () => impositionJudged(state, ctx, given, taking));
}

function impositionJudged(
  state: BindingState,
  ctx: CallContext,
  given: unknown,
  taking: Taking | null,
): Ready<C.Imposition, ImpositionJudgedCodes> {
  const args = parseRecordImposition(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const a = args.value;
  const cites = passage(a.cites);
  const by = a.by;
  const takes = partTaken(a.takes);
  if (
    cites === null ||
    takes === null ||
    !isObject(by) ||
    !keysAre(by, ["norm", "path"]) ||
    typeof by.norm !== "string"
  )
    return refuse("arguments_malformed");
  const path = by.path === null ? null : parsePortionPath(by.path);
  if (path !== null && !path.ok) return refuse("arguments_malformed");
  const reason = memberReason(a.reason);
  if (reason === null) return textRefused("reason", a.reason, REASON_MAX);
  const row = state.norm(ctx, a.norm);
  const law = state.norm(ctx, by.norm);
  if (row === null || law === null) return refuse("norm_unknown");
  const body = state.body(ctx, a.body);
  if (body === null) return refuse("entity_unknown");
  const provision = path === null ? null : portionOf(state.given.norms, ctx, law.id, path.path);
  if ((provision !== null && !provision.ok) || !isHeld(state, ctx, row.id, takes)) return refuse("portion_unknown");
  if (!state.sees(ctx, cites.document)) return refuse("passage_unknown");
  if (kindHeld(state.given.norms, law.kind)?.imposes !== true || law.held.state !== "text")
    return refuse("not_an_imposer");
  if (!within(cites, law.held.text))
    return refuse("portion_not_in_text", { facts: [toldPart("within", "whole_text")] });
  if (provision !== null && !within(cites, [provision.value.passage]))
    return refuse("portion_not_in_text", { facts: [toldPart("within", "portion_passage")] });
  const norm = row.id;
  return accept({
    cites: [cites],
    write: (undetermined) =>
      state.transact(ctx, (tx) => {
        const at = state.nowOf([cites.document], ctx, []);
        const id = newFact(state, tx, "imposition", [norm, law.id], at);
        appendRow(tx, IMPOSITION, {
          id,
          norm,
          body,
          by_norm: law.id,
          by_path: path === null ? null : path.path,
          takes: canonical(takes),
          cites: canonical(cites),
          proposal: taking?.id ?? null,
          author: ctx.caller,
          at,
          reason,
        });
        holdUndetermined(tx, id, undetermined);
        const [held] = runIn(tx, sql`SELECT * FROM ${IMPOSITION} WHERE id = ${id}`);
        if (held === undefined) throw new TypeError("norm-binding: an imposition just recorded is not read back");
        const imposition = impositionFrom(state, ctx, held);
        const taken = takeUp(state, tx, ctx, taking, id);
        return taken.ok ? accept(imposition) : taken;
      }),
  });
}

/** A reliance as held, with its withdrawal. */
export function relianceFrom(state: BindingState, ctx: CallContext, row: Row): C.Reliance {
  const id = text(row.id);
  return {
    id: id as C.BindingFactId,
    norm: text(row.norm) as NormId,
    body: text(row.body) as C.Reliance["body"],
    decision: state.isLost(ctx, text(row.decision), text(row.at) as Instant)
      ? null
      : state.knownAs(ctx, text(row.decision)),
    cites: json(row.cites),
    by: text(row.by) as C.Reliance["by"],
    at: text(row.at) as C.Reliance["at"],
    reason: text(row.reason),
    placeUndetermined: undeterminedOf(state, ctx, id),
    withdrawn: withdrawalOf(state, id),
  };
}

type RelianceJudgedCodes =
  | ArgumentsMalformed
  | TextMalformed
  | NotAMember
  | NormUnknown
  | EntityUnknown
  | EventUnknown
  | PassageUnknown
  | C.RelianceRefused;

/** Records that an office relied on a policy or a commitment to justify a decision of its own, one with a date in which
 *  the record names it, citing a passage of a document that attests the decision. */
// canon:eznhp2 — An office that relied on a policy for one decision is held to it in its others
export async function recordRelianceRun(
  state: BindingState,
  ctx: CallContext,
  given: unknown,
): Answer<C.Reliance, RelianceJudgedCodes | CitationRefused> {
  return actCiting(state.given.norms, ctx, () => relianceJudged(state, ctx, given));
}

function relianceJudged(
  state: BindingState,
  ctx: CallContext,
  given: unknown,
): ReturnType<CitingAct<C.Reliance, RelianceJudgedCodes>> {
  const args = parseRecordReliance(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const a = args.value;
  const cites = passage(a.cites);
  if (cites === null) return refuse("arguments_malformed");
  const reason = memberReason(a.reason);
  if (reason === null) return textRefused("reason", a.reason, REASON_MAX);
  const row = state.norm(ctx, a.norm);
  if (row === null) return refuse("norm_unknown");
  const body = state.body(ctx, a.body);
  if (body === null) return refuse("entity_unknown");
  const event = eventOf(state.given.time, ctx, a.decision);
  if (!event.ok) return refuse("event_unknown");
  if (!state.sees(ctx, cites.document)) return refuse("passage_unknown");
  if (row.kind !== "policy" && row.kind !== "commitment") return relianceRefused("kind");
  if (state.whenOf(ctx, a.decision) === null) return relianceRefused("decision");
  const named = [...event.value.participants.map(({ entity }) => entity), ...event.value.concerns];
  if (!named.some(state.isBody(body))) return relianceRefused("office");
  const documents = eventDocuments(state.given.time, ctx, a.decision);
  if (!documents.ok || !documents.value.includes(cites.document)) return relianceRefused("passage");
  const norm = row.id;
  const decision = state.knownAs(ctx, a.decision);
  return accept({
    cites: [cites],
    write: (undetermined) =>
      state.transact(ctx, (tx) => {
        const at = state.nowOf([cites.document], ctx, [decision]);
        const id = newFact(state, tx, "reliance", [norm], at);
        appendRow(tx, RELIANCE, { id, norm, body, decision, cites: canonical(cites), by: ctx.caller, at, reason });
        holdUndetermined(tx, id, undetermined);
        const [held] = runIn(tx, sql`SELECT * FROM ${RELIANCE} WHERE id = ${id}`);
        if (held === undefined) throw new TypeError("norm-binding: a reliance just recorded is not read back");
        return accept(relianceFrom(state, ctx, held));
      }),
  });
}

/** An office recorded as outside, as held, with its withdrawal. */
export function outsideFrom(state: BindingState, ctx: CallContext, row: Row): C.Outside {
  const id = text(row.id);
  return {
    id: id as C.BindingFactId,
    of:
      row.norm === null
        ? {
            allOf: text(row.all_of) as C.Outside["body"],
            kinds: row.kinds === null ? null : json<readonly NormKind[]>(row.kinds),
          }
        : { norm: text(row.norm) as NormId },
    body: text(row.body) as C.Outside["body"],
    cites: json(row.cites),
    from: textOrNull(row.first_day),
    to: textOrNull(row.last_day),
    by: text(row.by) as C.Outside["by"],
    at: text(row.at) as C.Outside["at"],
    reason: text(row.reason),
    placeUndetermined: undeterminedOf(state, ctx, id),
    withdrawn: withdrawalOf(state, id),
  };
}

/** The kinds of norm given, each once, at least one and each that a layer registered; `null` for every kind; or
 *  `undefined` for anything else. */
function kindsGiven(state: BindingState, given: unknown): readonly NormKind[] | null | undefined {
  if (given === null) return null;
  if (!Array.isArray(given) || given.length === 0 || new Set(given).size < given.length) return undefined;
  const isKind = (one: unknown) => typeof one === "string" && kindHeld(state.given.norms, one) !== null;
  return given.every(isKind) ? (given as readonly NormKind[]) : undefined;
}

type OutsideJudgedCodes =
  | ArgumentsMalformed
  | TextMalformed
  | DateMalformed
  | PeriodInverted
  | NotAMember
  | NormUnknown
  | EntityUnknown
  | PassageUnknown
  | C.OutsideRefused;

/** Records that an office is outside a norm, or outside all that a body issues, passes and adopts, citing the passage
 *  that shows it. */
// canon:3va9ag — An office outside a body's policies, laws or adopted standards is recorded once, with the passage that shows it
// canon:ynygee — Where a policy says whom it covers, that governs
export async function recordOutsideRun(
  state: BindingState,
  ctx: CallContext,
  given: unknown,
): Answer<C.Outside, OutsideJudgedCodes | CitationRefused> {
  return actCiting(state.given.norms, ctx, () => outsideJudged(state, ctx, given));
}

function outsideJudged(
  state: BindingState,
  ctx: CallContext,
  given: unknown,
): ReturnType<CitingAct<C.Outside, OutsideJudgedCodes>> {
  const args = parseRecordOutside(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const { of, body: named, cites: cited, from, to, reason: words } = args.value;
  const cites = passage(cited);
  if (cites === null || !isObject(of)) return refuse("arguments_malformed");
  const ofNorm = keysAre(of, ["norm"]) && typeof of.norm === "string";
  if (!ofNorm && !(keysAre(of, ["allOf", "kinds"]) && typeof of.allOf === "string"))
    return refuse("arguments_malformed");
  const kinds = ofNorm ? null : kindsGiven(state, of.kinds);
  if (kinds === undefined) return refuse("arguments_malformed");
  const [first, last] = [boundDays(from), boundDays(to)];
  if ((from !== null && first === null) || (to !== null && last === null)) return refuse("date_malformed");
  if (first !== null && last !== null && last.last < first.first) return refuse("period_inverted");
  const reason = memberReason(words);
  if (reason === null) return textRefused("reason", words, REASON_MAX);
  const norm = ofNorm ? state.norm(ctx, of.norm) : null;
  if (ofNorm && norm === null) return refuse("norm_unknown");
  const body = state.body(ctx, named);
  const allOf = ofNorm ? null : state.body(ctx, of.allOf);
  if (body === null || (!ofNorm && allOf === null)) return refuse("entity_unknown");
  if (!state.sees(ctx, cites.document)) return refuse("passage_unknown");
  const isOffice = state.isBody(body);
  if ((norm === null ? (kinds ?? []) : [norm.kind]).some(isDecision)) return outsideRefused("court");
  // A standard doesn't bind whoever issued it by that, so its own issuer may be outside it as any other office.
  const isOwn = norm !== null && "entity" in norm.issuer && isOffice(norm.issuer.entity);
  if (isOwn && norm.kind !== "standard") return outsideRefused("own_issue");
  if (allOf !== null && isOffice(allOf)) return outsideRefused("one_body");
  return accept({
    cites: [cites],
    write: (undetermined) =>
      state.transact(ctx, (tx) => {
        const at = state.nowOf([cites.document], ctx, []);
        const id = newFact(state, tx, "outside", norm === null ? [] : [norm.id], at);
        appendRow(tx, OUTSIDE, {
          id,
          norm: norm?.id ?? null,
          all_of: allOf,
          kinds: kinds === null ? null : canonical(kinds),
          body,
          cites: canonical(cites),
          first_day: from,
          last_day: to,
          by: ctx.caller,
          at,
          reason,
        });
        holdUndetermined(tx, id, undetermined);
        const [held] = runIn(tx, sql`SELECT * FROM ${OUTSIDE} WHERE id = ${id}`);
        if (held === undefined)
          throw new TypeError("norm-binding: an office just recorded as outside is not read back");
        return accept(outsideFrom(state, ctx, held));
      }),
  });
}

/** A benchmark declaration as held, with its withdrawal. */
export function benchmarkFrom(state: BindingState, row: Row): C.BenchmarkDeclaration {
  const id = text(row.id);
  return {
    id: id as C.BindingFactId,
    norm: text(row.norm) as NormId,
    body: text(row.body) as C.BenchmarkDeclaration["body"],
    by: text(row.by) as C.BenchmarkDeclaration["by"],
    at: text(row.at) as C.BenchmarkDeclaration["at"],
    reason: text(row.reason),
    withdrawn: withdrawalOf(state, id),
  };
}

/** Declares a norm a benchmark for a body; it never makes the norm bind. */
// canon:0fxjfx — A member may declare a comparison a benchmark, and a declaration never makes a norm bind
// canon:6b43aw — A benchmark is held, shown and publishable, and the comparison is a fact, not a position on policy
export async function declareBenchmarkRun(
  state: BindingState,
  ctx: CallContext,
  given: unknown,
): Answer<C.BenchmarkDeclaration, ArgumentsMalformed | TextMalformed | NotAMember | NormUnknown | EntityUnknown> {
  const args = parseDeclareBenchmark(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const reason = memberReason(args.value.reason);
  if (reason === null) return textRefused("reason", args.value.reason, REASON_MAX);
  const row = state.norm(ctx, args.value.norm);
  if (row === null) return refuse("norm_unknown");
  const body = state.body(ctx, args.value.body);
  if (body === null) return refuse("entity_unknown");
  const norm = row.id;
  return state.transact(ctx, (tx) => {
    const at = state.now();
    const id = newFact(state, tx, "benchmark", [norm], at);
    appendRow(tx, BENCHMARK, { id, norm, body, by: ctx.caller, at, reason });
    return accept({
      id,
      norm,
      body,
      by: ctx.caller,
      at,
      reason,
      withdrawn: null,
    });
  });
}

// ---- withdrawal, and a fact's sight ----

/** The norms, the passages and the events a fact names, its id, and when it was recorded. */
type Named = {
  readonly id: string;
  readonly at: Instant;
  readonly norms: readonly string[];
  readonly passages: readonly CitedPassage[];
  readonly events: readonly string[];
};

/** What a fact's row names, the norm it is of first; that an office is outside all of a body names no norm. */
export function namedBy(kind: FactKind, row: Row): Named {
  const event = (value: unknown): readonly string[] => {
    const read = json<{ readonly event?: string }>(value);
    return read.event === undefined ? [] : [read.event];
  };
  const id = text(row.id);
  const norm = text(row.norm);
  const at = text(row.at) as Instant;
  switch (kind) {
    case "adoption":
      return {
        id,
        at,
        norms: row.act_norm === null ? [norm] : [norm, text(row.act_norm)],
        passages: [json(row.cites)],
        events: [...event(row.act), ...event(row.start)],
      };
    case "imposition":
      return { id, at, norms: [norm, text(row.by_norm)], passages: [json(row.cites)], events: [] };
    case "reliance":
      return { id, at, norms: [norm], passages: [json(row.cites)], events: [text(row.decision)] };
    case "outside":
      return { id, at, norms: row.norm === null ? [] : [norm], passages: [json(row.cites)], events: [] };
    case "benchmark":
      return { id, at, norms: [norm], passages: [], events: [] };
  }
}

/** Whether every passage a fact names still says what was read there. */
const passagesStand = (state: BindingState, { passages, at }: Named): boolean =>
  passages.every((one) => state.stands(one, at));

/** Every standing fact, as what its row names, but one read where it stands no more, which nobody is shown. Internal:
 *  it applies no sight. */
export function* standingFacts(state: BindingState): Iterable<Named> {
  for (const kind of ["adoption", "imposition", "reliance", "outside", "benchmark"] as const)
    for (const row of state.rows(
      sql`SELECT * FROM ${TABLE_OF[kind]} WHERE id NOT IN (SELECT fact FROM ${WITHDRAWAL})`,
    )) {
      const named = namedBy(kind, row);
      if (passagesStand(state, named)) yield named;
    }
}

/** Whether the call may see every norm that the fact's row names, the document each of its passages lies in, a
 *  restriction included, and every event, and what it was read from still stands: as things are; or, given how the call
 *  saw them once (`seenOnce`), whatever became of them since. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export function rowSeen(
  state: BindingState,
  ctx: CallContext,
  kind: FactKind,
  row: Row,
  once: Sees | null = null,
): boolean {
  const named = namedBy(kind, row);
  const { norms, passages, events } = named;
  const now: Sees = { document: (one) => state.sees(ctx, one), event: (one, at) => state.tellsBy(ctx, one, at) };
  const sees = once ?? now;
  return (
    norms.every((norm) => state.sees(ctx, norm)) &&
    passages.every((one) => sees.document(one.document)) &&
    (once !== null || passagesStand(state, named)) &&
    events.every((one) => sees.event(one, named.at))
  );
}

/** The fact's row and kind, where it is held here and the call may see all it names; `null` otherwise. */
export function factSeen(
  state: BindingState,
  ctx: CallContext,
  id: string,
  once: Sees | null = null,
): { readonly kind: FactKind; readonly row: Row } | null {
  const kind = factKind(state, id);
  if (kind === null) return null;
  const [row] = state.rows(sql`SELECT * FROM ${TABLE_OF[kind]} WHERE id = ${id}`);
  return row !== undefined && rowSeen(state, ctx, kind, row, once) ? { kind, row } : null;
}

/** Withdraws a standing fact with a reason, kept with who withdrew it and when. */
// canon:vnn0g9 — The records about norms are append-only, and a wrong one is withdrawn with a reason
export async function withdrawBindingRun(
  state: BindingState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly fact: C.BindingFactId; readonly withdrawn: Withdrawal },
  ArgumentsMalformed | TextMalformed | NotAMember | FactUnknown | FactWithdrawn
> {
  const args = parseWithdrawBinding(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const reason = memberReason(args.value.reason);
  if (reason === null) return textRefused("reason", args.value.reason, REASON_MAX);
  const { fact } = args.value;
  const seen = factSeen(state, ctx, fact);
  if (seen === null) return refuse("fact_unknown");
  const { kind, row } = seen;
  return state.transact(ctx, (tx) => {
    if (runIn(tx, sql`SELECT fact FROM ${WITHDRAWAL} WHERE fact = ${fact}`).length > 0) return refuse("fact_withdrawn");
    const withdrawn = { by: ctx.caller, at: state.now(), reason };
    appendRow(tx, WITHDRAWAL, { fact, ...withdrawn });
    const beside = kind === "adoption" ? editionsBeside(state, ctx, text(row.norm), text(row.body)) : [];
    tell(tx, withdrawn.at, { fact, is: kind, norms: [...namedBy(kind, row).norms, ...beside], did: "withdrawn" });
    return accept({ fact: fact as C.BindingFactId, withdrawn });
  });
}
