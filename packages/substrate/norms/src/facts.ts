// The facts a member records beside a norm, each a row of its own with an `NRF` id, and their withdrawal: portions,
// forces per provision, bodies' adoptions, held laws' impositions, benchmark declarations and known-through records.
// Each is the member's act, in one transaction; nothing is edited, a wrong fact is withdrawn with a reason.
import { checkPortion, type Portion, type PortionPath, parsePortionPath } from "@civicsmith/found-passages";
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { allocateId, append, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { type CitedPassage, type DocumentId, type EntityKind, entityOf } from "@civicsmith/substrate-entities";
import { type EventId, eventDocuments, eventOf } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { acted, holdUndetermined, type Ready, undeterminedOf } from "./cited.ts";
import {
  FACT_ID,
  FORCES,
  parseDeclareBenchmark,
  parseHoldPortion,
  parseRecordAdoption,
  parseRecordForce,
  parseRecordImposition,
  parseRecordKnownThrough,
  parseWithdrawFact,
} from "./declare.ts";
import { bodyOf, eventSeen, normRestriction, restrictionCovers } from "./declare-norm.ts";
import { answered, forceDetailSeen, holdNames, namedEvents, namedPassages, namesOf } from "./named.ts";
import {
  factIndex,
  heldText,
  kindOf,
  normDetail,
  portionPassage,
  portionPassages,
  portionRow,
  portionSeen,
  textReadable,
  withdrawalOf,
} from "./norms.ts";
import { accept, refuse } from "./outcome.ts";
import { retrievalDays } from "./retrieval.ts";
import {
  calendarDate,
  canonical,
  isObject,
  json,
  keysAre,
  memberText,
  passage,
  passages,
  REASON_MAX,
  text,
  textOrNull,
  within,
} from "./shapes.ts";
import { isMember, type NormsState } from "./state.ts";
import {
  ADOPTION,
  BENCHMARK,
  FACT,
  FORCE,
  IMPOSITION,
  KNOWN,
  OVERRIDE,
  PORTION,
  RELATION,
  WITHDRAWAL,
} from "./tables.ts";
import { type ProposalDecided, type Taking, takeUp } from "./uptake.ts";

type Answer<T, Codes extends string> = Promise<Outcome<T, Codes, OffendingItems>>;

/** Allocates a fact's id and indexes it with its kind and norm, in the transaction. */
export function newFact(state: NormsState, tx: Transaction, kind: string, norm: string): C.FactId {
  const id = allocateId(tx, FACT_ID, state.year(), null);
  if (!id.ok) throw new TypeError(`norms: a fact's id was not allocated (${id.code})`);
  const indexed = append(tx, FACT, { id: id.value, kind, norm });
  if (!indexed.ok) throw new TypeError(`norms: a fact was not indexed (${indexed.code})`);
  return id.value;
}

/** Appends a row to one of the core's append-only tables; a refusal is a defect here. */
export function appendRow(
  tx: Transaction,
  table: Parameters<typeof append>[1],
  row: Parameters<typeof append>[2],
): void {
  const appended = append(tx, table, row);
  if (!appended.ok) throw new TypeError(`norms: a row was refused (${appended.code})`);
}

/** The member's reason, or `null` where it is blank or too long. */
const reasonOf = (value: unknown) => memberText(value, REASON_MAX);

/** The judgment of a fact's detail by the layer of the norm's kind: what to hold, or the refusal. A layer that gives
 *  no validator takes no detail. */
export function judgedDetail<J, V extends JsonValue | C.NamedDetail>(
  validator: ((ctx: CallContext, judged: J) => Outcome<V, string>) | undefined,
  ctx: CallContext,
  judged: J,
  detail: JsonValue,
): Outcome<
  V | null,
  C.DetailRefused | C.DetailNotTaken,
  { readonly end?: "from" | "to"; readonly layerCode?: string }
> {
  if (validator === undefined) return detail === null ? accept(null) : refuse("detail_not_taken");
  const answer = validator(ctx, judged);
  return answer.ok ? accept(answer.value) : refuse("detail_refused", { layerCode: answer.code });
}

// ---- portions ----

type PortionJudgedCodes =
  | C.ArgumentsMalformed
  | C.NotAMember
  | C.NormUnknown
  | C.PassageUnknown
  | C.TextNotHeld
  | C.PortionNotInText
  | C.PortionHeld
  | C.RestrictionRefused;

/** Holds a portion of a norm whose text is held: its path, its passage and its requirements, each within the text. */
// canon:fgppdq — A portion's passage must be part of the norm's held text
// canon:7vq4xv — What a portion requires is held as quoted passages of its text, never as a paraphrase
export async function holdPortionRun(
  state: NormsState,
  ctx: CallContext,
  given: unknown,
): Answer<C.HeldPortion, PortionJudgedCodes | C.CitationRefused> {
  return acted(state, ctx, null, () => portionJudged(state, ctx, given));
}

function portionJudged(
  state: NormsState,
  ctx: CallContext,
  given: unknown,
): Ready<C.HeldPortion, PortionJudgedCodes, OffendingItems> {
  const args = parseHoldPortion(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const path = parsePortionPath(args.value.path);
  const at = passage(args.value.passage);
  const requires = passages(args.value.requires);
  if (!path.ok || at === null || requires === null || requires.length > 500) return refuse("arguments_malformed");
  const row = state.normRow(ctx, args.value.norm);
  if (row === null) return refuse("norm_unknown");
  if (![at, ...requires].every((one) => state.sees(ctx, one.document))) return refuse("passage_unknown");
  if (!restrictionCovers(state, ctx, [at, ...requires], normRestriction(state, ctx, args.value.norm)))
    return refuse("restriction_refused");
  const held = heldText(row);
  if (held === null) return refuse("text_not_held");
  const portion: Portion<DocumentId> = {
    path: path.path,
    passage: at as never,
    requires: requires.map((one) => ({ quoted: one as never })),
  };
  if (!checkPortion(portion, held as never).ok) return refuse("portion_not_in_text");
  const norm = text(row.id);
  return accept({
    cites: [at, ...requires],
    write: (undetermined) =>
      state.transact(ctx, (tx) => {
        if (state.rowsIn(tx, sql`SELECT id FROM ${PORTION} WHERE norm = ${norm} AND path = ${path.path}`).length > 0)
          return refuse("portion_held");
        const id = newFact(state, tx, "portion", norm);
        const instant = state.now();
        appendRow(tx, PORTION, {
          id,
          norm,
          path: path.path,
          passage: canonical(at),
          requires: canonical(requires),
          by: ctx.caller,
          at: instant,
        });
        holdUndetermined(tx, id, undetermined);
        return accept({
          id,
          path: path.path,
          passage: at,
          requires,
          placeUndetermined: undetermined,
          by: ctx.caller,
          at: instant,
        });
      }),
  });
}

// ---- forces ----

/** A force as the call may read it, with its withdrawal. */
export function forceFrom(state: NormsState, ctx: CallContext, row: Row): C.ProvisionForce {
  const id = text(row.id);
  return {
    id: id as C.FactId,
    path: text(row.path) as PortionPath,
    force: text(row.force) as C.Force,
    cites: json(row.cites),
    detail: forceDetailSeen(state, ctx, id, json(row.detail)),
    proposal: textOrNull(row.proposal) as C.ProposalId | null,
    by: text(row.by) as C.ProvisionForce["by"],
    at: text(row.at) as C.ProvisionForce["at"],
    reason: text(row.reason),
    placeUndetermined: undeterminedOf(state, ctx, id),
    withdrawn: withdrawalOf(state, id),
  };
}

type ForceJudgedCodes =
  | C.ArgumentsMalformed
  | C.TextMalformed
  | C.NotAMember
  | C.NormUnknown
  | C.PassageUnknown
  | C.TextNotHeld
  | C.PortionUnknown
  | C.PortionNotInText
  | C.ForceUnknown
  | C.ForceHeld
  | C.DetailRefused
  | C.DetailNotTaken
  | C.RestrictionRefused;

/** Confirms the force of one provision, citing its own words in the norm's held text. */
// canon:knmvac — A force is recorded only on a norm whose text is held, citing a passage of that text
// canon:j5zbxx — A member confirms each force, and a machine's force label is a proposal until then
// canon:kz2nzc — A provision holds at most one confirmed force, withdrawn with a reason before a new one
// canon:rv52ck — A provision's force is taken from its own words and cited, and the machine never raises it
// canon:bfd6v7 — Relations, forces, adoptions, impositions and treatments are each recorded by a member's act
export async function recordForceRun(
  state: NormsState,
  ctx: CallContext,
  given: unknown,
  taking: Taking | null = null,
): Answer<C.ProvisionForce, ForceJudgedCodes | C.CitationRefused | ProposalDecided> {
  return acted(state, ctx, taking, () => forceJudged(state, ctx, given, taking));
}

function forceJudged(
  state: NormsState,
  ctx: CallContext,
  given: unknown,
  taking: Taking | null,
): Ready<C.ProvisionForce, ForceJudgedCodes, OffendingItems> {
  const args = parseRecordForce(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const path = parsePortionPath(args.value.path);
  const cites = passage(args.value.cites);
  if (!path.ok || cites === null) return refuse("arguments_malformed");
  const reason = reasonOf(args.value.reason);
  if (reason === null) return refuse("text_malformed");
  const row = state.normRow(ctx, args.value.norm);
  if (row === null) return refuse("norm_unknown");
  if (!state.sees(ctx, cites.document)) return refuse("passage_unknown");
  if (!restrictionCovers(state, ctx, [cites], normRestriction(state, ctx, args.value.norm)))
    return refuse("restriction_refused");
  const held = heldText(row);
  if (held === null) return refuse("text_not_held");
  const norm = text(row.id);
  const provision = portionRow(state, norm, path.path);
  if (!portionSeen(state, ctx, row, provision)) return refuse("portion_unknown");
  const own = provision === null ? null : portionPassage(provision);
  if (own === null || !within(cites, held) || !within(cites, [own])) return refuse("portion_not_in_text");
  const force = args.value.force;
  if (!(FORCES as readonly string[]).includes(force)) return refuse("force_unknown");
  const layer = state.kinds.get(kindOf(row))?.layer;
  const judged = judgedDetail(
    layer?.registration.detail.force,
    ctx,
    { kind: kindOf(row), force: force as C.Force, provision: own, detail: args.value.detail },
    args.value.detail,
  );
  if (!judged.ok) return refuse(judged.code);
  const detail = answered(judged.value, false);
  // A passage the force's detail names is the norm's own: seen by the caller, and covered by its restriction.
  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  const named = namedPassages(detail.names);
  if (!named.every((one) => state.sees(ctx, one.document))) return refuse("passage_unknown");
  if (!restrictionCovers(state, ctx, named, normRestriction(state, ctx, args.value.norm)))
    return refuse("restriction_refused");
  return accept({
    cites: [cites, ...named],
    write: (undetermined) =>
      state.transact(ctx, (tx) => {
        const standing = state.rowsIn(
          tx,
          sql`SELECT f.id FROM ${FORCE} f WHERE f.norm = ${norm} AND f.path = ${path.path} AND NOT EXISTS (SELECT 1 FROM ${WITHDRAWAL} w WHERE w.fact = f.id)`,
        );
        if (standing.length > 0) return refuse("force_held");
        const id = newFact(state, tx, "force", norm);
        takeUp(state, tx, ctx, taking, id);
        const at = state.now();
        appendRow(tx, FORCE, {
          id,
          norm,
          path: path.path,
          force,
          cites: canonical(cites),
          detail: canonical(detail.detail),
          proposal: taking?.id ?? null,
          by: ctx.caller,
          at,
          reason,
        });
        holdNames(tx, id, detail.names);
        holdUndetermined(tx, id, undetermined);
        return accept({
          id,
          path: path.path,
          force: force as C.Force,
          cites,
          detail: detail.detail,
          proposal: (taking?.id ?? null) as C.ProposalId | null,
          by: ctx.caller,
          at,
          reason,
          placeUndetermined: undetermined,
          withdrawn: null,
        });
      }),
  });
}

// ---- adoptions, impositions and benchmarks ----

/** An adoption as held, with its withdrawal. */
export function adoptionFrom(state: NormsState, ctx: CallContext, row: Row): C.Adoption {
  const id = text(row.id);
  return {
    id: id as C.FactId,
    norm: text(row.norm) as C.NormId,
    body: text(row.body) as C.Adoption["body"],
    act: json(row.act),
    cites: json(row.cites),
    from: json(row.start),
    detail: json(row.detail),
    proposal: textOrNull(row.proposal) as C.ProposalId | null,
    by: text(row.by) as C.Adoption["by"],
    at: text(row.at) as C.Adoption["at"],
    reason: text(row.reason),
    placeUndetermined: undeterminedOf(state, ctx, id),
    withdrawn: withdrawalOf(state, id),
  };
}

type AdoptionJudgedCodes =
  | C.ArgumentsMalformed
  | C.TextMalformed
  | C.DateMalformed
  | C.NotAMember
  | C.NormUnknown
  | C.EntityUnknown
  | C.EventUnknown
  | C.PassageUnknown
  | C.AdoptingActRefused
  | C.DetailRefused
  | C.DetailNotTaken;

/** Records a body's adoption of a norm: the adopting act a held norm (the body its issuer) or an event the record
 *  holds with a date (the body named), its passage within the act, and the adoption's start. */
// canon:m2h4y2 — A norm binds a body on a date when the body issued or adopted it, a binding norm incorporates it, or a held law imposes it
// canon:gak90s — The adopting act is a held norm or a dated event the record holds, and the adoption starts at a date or an event
// canon:nxfm3b — An adoption cites the passage of the adopting act that states it, and the adopting body is that act's issuer
// canon:kxdy96 — A contract's signing is not an adopting act, and a contract's commitment to a standard never puts it in force for the body
export async function recordAdoptionRun(
  state: NormsState,
  ctx: CallContext,
  given: unknown,
  taking: Taking | null = null,
): Answer<C.Adoption, AdoptionJudgedCodes | C.CitationRefused | ProposalDecided> {
  return acted(state, ctx, taking, () => adoptionJudged(state, ctx, given, taking));
}

function adoptionJudged(
  state: NormsState,
  ctx: CallContext,
  given: unknown,
  taking: Taking | null,
): Ready<C.Adoption, AdoptionJudgedCodes, OffendingItems> {
  const args = parseRecordAdoption(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const a = args.value;
  const cites = passage(a.cites);
  const act = a.act;
  const from = a.from;
  if (cites === null || !isObject(act) || !isObject(from)) return refuse("arguments_malformed");
  const actIsNorm = keysAre(act, ["norm"]) && typeof act.norm === "string";
  const actIsEvent = keysAre(act, ["event"]) && typeof act.event === "string";
  if (!actIsNorm && !actIsEvent) return refuse("arguments_malformed");
  const fromDate = keysAre(from, ["date"]);
  if (!fromDate && !(keysAre(from, ["event"]) && typeof from.event === "string")) return refuse("arguments_malformed");
  if (fromDate && !calendarDate(from.date)) return refuse("date_malformed");
  const reason = reasonOf(a.reason);
  if (reason === null) return refuse("text_malformed");
  const row = state.normRow(ctx, a.norm);
  if (row === null) return refuse("norm_unknown");
  if (!fromDate && !eventSeen(state, ctx, from.event)) return refuse("event_unknown");
  if (!state.sees(ctx, cites.document)) return refuse("passage_unknown");
  let body: string;
  let judgedAct: C.AdoptionJudged["act"];
  if (actIsNorm) {
    const actRow = state.normRow(ctx, act.norm);
    const actText = actRow === null ? null : heldText(actRow);
    if (actRow === null || actText === null || !within(cites, actText)) return refuse("adopting_act_refused");
    const issuer = json<C.Issuer>(actRow.issuer);
    if (!("entity" in issuer) || bodyOf(state, ctx, issuer.entity) === null) return refuse("entity_unknown");
    if (a.body !== null && a.body !== issuer.entity) return refuse("adopting_act_refused");
    body = issuer.entity;
    judgedAct = { norm: text(actRow.id) as C.NormId, kind: kindOf(actRow) };
  } else {
    const event = eventOf(state.given.time, ctx, act.event);
    if (!event.ok || state.whenOf(ctx, act.event) === null) return refuse("adopting_act_refused");
    // The passage stating the adoption lies in a document one of the event's attestations cites.
    const documents = eventDocuments(state.given.time, ctx, act.event);
    if (!documents.ok || !documents.value.includes(cites.document)) return refuse("adopting_act_refused");
    if (a.body === null) return refuse("arguments_malformed");
    const named = bodyOf(state, ctx, a.body);
    if (named === null) return refuse("entity_unknown");
    body = named;
    const concerns: EntityKind[] = [];
    for (const one of event.value.concerns) {
      const entity = entityOf(state.given.entities, ctx, one);
      if (entity.ok) concerns.push(entity.value.kind);
    }
    judgedAct = { event: event.value.id, eventKind: event.value.kind, concerns };
  }
  const layer = state.kinds.get(kindOf(row))?.layer;
  const detail = judgedDetail(
    layer?.registration.detail.adoption,
    ctx,
    { adopted: { kind: kindOf(row), detail: normDetail(state, ctx, row) }, act: judgedAct, detail: a.detail },
    a.detail,
  );
  if (!detail.ok) return refuse(detail.code);
  const norm = text(row.id);
  const start = fromDate ? { date: from.date as string } : { event: from.event as EventId };
  const heldAct = actIsNorm ? { norm: (judgedAct as { norm: string }).norm } : { event: act.event as EventId };
  return accept({
    cites: [cites],
    write: (undetermined) =>
      state.transact(ctx, (tx) => {
        const id = newFact(state, tx, "adoption", norm);
        takeUp(state, tx, ctx, taking, id);
        const at = state.now();
        appendRow(tx, ADOPTION, {
          id,
          norm,
          body,
          act: canonical(heldAct),
          act_norm: actIsNorm ? (heldAct as { norm: string }).norm : null,
          cites: canonical(cites),
          start: canonical(start),
          detail: canonical(detail.value),
          proposal: taking?.id ?? null,
          by: ctx.caller,
          at,
          reason,
        });
        holdUndetermined(tx, id, undetermined);
        const [held] = state.rowsIn(tx, sql`SELECT * FROM ${ADOPTION} WHERE id = ${id}`);
        if (held === undefined) throw new TypeError("norms: an adoption just recorded is not read back");
        return accept(adoptionFrom(state, ctx, held));
      }),
  });
}

/** An imposition as held, with its withdrawal. */
export function impositionFrom(state: NormsState, ctx: CallContext, row: Row): C.Imposition {
  const id = text(row.id);
  return {
    id: id as C.FactId,
    norm: text(row.norm) as C.NormId,
    body: text(row.body) as C.Imposition["body"],
    by: { norm: text(row.by_norm) as C.NormId, path: textOrNull(row.by_path) as PortionPath | null },
    cites: json(row.cites),
    author: text(row.author) as C.Imposition["author"],
    at: text(row.at) as C.Imposition["at"],
    reason: text(row.reason),
    placeUndetermined: undeterminedOf(state, ctx, id),
    withdrawn: withdrawalOf(state, id),
  };
}

type ImpositionJudgedCodes =
  | C.ArgumentsMalformed
  | C.TextMalformed
  | C.NotAMember
  | C.NormUnknown
  | C.EntityUnknown
  | C.PortionUnknown
  | C.PortionNotInText
  | C.PassageUnknown
  | C.NotAnImposer;

/** Records that a held law imposes a norm on a named body, citing the passage that says so. */
// canon:m2h4y2 — A norm binds a body on a date when the body issued or adopted it, a binding norm incorporates it, or a held law imposes it
// canon:m1nrdd — An imposition binds from the imposing law's own in-force date
export async function recordImpositionRun(
  state: NormsState,
  ctx: CallContext,
  given: unknown,
  taking: Taking | null = null,
): Answer<C.Imposition, ImpositionJudgedCodes | C.CitationRefused | ProposalDecided> {
  return acted(state, ctx, taking, () => impositionJudged(state, ctx, given, taking));
}

function impositionJudged(
  state: NormsState,
  ctx: CallContext,
  given: unknown,
  taking: Taking | null,
): Ready<C.Imposition, ImpositionJudgedCodes, OffendingItems> {
  const args = parseRecordImposition(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const a = args.value;
  const cites = passage(a.cites);
  const by = a.by;
  if (cites === null || !isObject(by) || !keysAre(by, ["norm", "path"]) || typeof by.norm !== "string")
    return refuse("arguments_malformed");
  const path = by.path === null ? null : parsePortionPath(by.path);
  if (path !== null && !path.ok) return refuse("arguments_malformed");
  const reason = reasonOf(a.reason);
  if (reason === null) return refuse("text_malformed");
  const row = state.normRow(ctx, a.norm);
  const law = state.normRow(ctx, by.norm);
  if (row === null || law === null) return refuse("norm_unknown");
  const body = bodyOf(state, ctx, a.body);
  if (body === null) return refuse("entity_unknown");
  const provision = path === null ? null : portionRow(state, text(law.id), path.path);
  if (path !== null && !portionSeen(state, ctx, law, provision)) return refuse("portion_unknown");
  if (!state.sees(ctx, cites.document)) return refuse("passage_unknown");
  const lawText = heldText(law);
  if (state.kinds.get(kindOf(law))?.registration.imposes !== true || lawText === null) return refuse("not_an_imposer");
  if (!within(cites, lawText)) return refuse("portion_not_in_text");
  if (provision !== null && !within(cites, [portionPassage(provision)])) return refuse("portion_not_in_text");
  const norm = text(row.id);
  return accept({
    cites: [cites],
    write: (undetermined) =>
      state.transact(ctx, (tx) => {
        const id = newFact(state, tx, "imposition", norm);
        takeUp(state, tx, ctx, taking, id);
        appendRow(tx, IMPOSITION, {
          id,
          norm,
          body,
          by_norm: text(law.id),
          by_path: path === null ? null : path.path,
          cites: canonical(cites),
          proposal: taking?.id ?? null,
          author: ctx.caller,
          at: state.now(),
          reason,
        });
        holdUndetermined(tx, id, undetermined);
        const [held] = state.rowsIn(tx, sql`SELECT * FROM ${IMPOSITION} WHERE id = ${id}`);
        if (held === undefined) throw new TypeError("norms: an imposition just recorded is not read back");
        return accept(impositionFrom(state, ctx, held));
      }),
  });
}

/** A benchmark declaration as held, with its withdrawal. */
export function benchmarkFrom(state: NormsState, row: Row): C.BenchmarkDeclaration {
  const id = text(row.id);
  return {
    id: id as C.FactId,
    norm: text(row.norm) as C.NormId,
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
  state: NormsState,
  ctx: CallContext,
  given: unknown,
): Answer<
  C.BenchmarkDeclaration,
  C.ArgumentsMalformed | C.TextMalformed | C.NotAMember | C.NormUnknown | C.EntityUnknown
> {
  const args = parseDeclareBenchmark(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const reason = reasonOf(args.value.reason);
  if (reason === null) return refuse("text_malformed");
  const row = state.normRow(ctx, args.value.norm);
  if (row === null) return refuse("norm_unknown");
  const body = bodyOf(state, ctx, args.value.body);
  if (body === null) return refuse("entity_unknown");
  const norm = text(row.id);
  return state.transact(ctx, (tx) => {
    const id = newFact(state, tx, "benchmark", norm);
    const at = state.now();
    appendRow(tx, BENCHMARK, { id, norm, body, by: ctx.caller, at, reason });
    return accept({
      id,
      norm: norm as C.NormId,
      body,
      by: ctx.caller,
      at,
      reason,
      withdrawn: null,
    });
  });
}

// ---- known through a date ----

/** A known-through record as held, with its withdrawal. */
export function knownFrom(state: NormsState, ctx: CallContext, row: Row): C.KnownThrough {
  const id = text(row.id);
  return {
    id: id as C.FactId,
    norm: text(row.norm) as C.NormId,
    through: text(row.through),
    source: json(row.source),
    as: text(row.as_kind) as C.KnownThrough["as"],
    by: text(row.by) as C.KnownThrough["by"],
    at: text(row.at) as C.KnownThrough["at"],
    reason: text(row.reason),
    placeUndetermined: undeterminedOf(state, ctx, id),
    withdrawn: withdrawalOf(state, id),
  };
}

type KnownThroughJudgedCodes =
  | C.ArgumentsMalformed
  | C.TextMalformed
  | C.DateMalformed
  | C.NotAMember
  | C.NormUnknown
  | C.PassageUnknown
  | C.TextNotHeld
  | C.ThroughPastRetrieval
  | C.RestrictionRefused;

/** Records that a version whose text is held is known in force through a date, from a passage of a source checked that
 *  day: as retrieved, never past the source capture's latest retrieval day, where it has a receipt; as stated where it
 *  has none. */
// canon:zpzwpr — A member may record that a held version is known to be in force through a date
// canon:p49erd — A known-through date is no later than its source's latest retrieval day, except a member's upload, answered as stated
export async function recordKnownThroughRun(
  state: NormsState,
  ctx: CallContext,
  given: unknown,
): Answer<C.KnownThrough, KnownThroughJudgedCodes | C.CitationRefused> {
  return acted(state, ctx, null, () => knownThroughJudged(state, ctx, given));
}

function knownThroughJudged(
  state: NormsState,
  ctx: CallContext,
  given: unknown,
): Ready<C.KnownThrough, KnownThroughJudgedCodes, OffendingItems> {
  const args = parseRecordKnownThrough(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const source = passage(args.value.source);
  if (source === null) return refuse("arguments_malformed");
  const through = args.value.through;
  if (!calendarDate(through)) return refuse("date_malformed");
  const reason = reasonOf(args.value.reason);
  if (reason === null) return refuse("text_malformed");
  const row = state.normRow(ctx, args.value.norm);
  if (row === null) return refuse("norm_unknown");
  if (!state.sees(ctx, source.document)) return refuse("passage_unknown");
  if (!restrictionCovers(state, ctx, [source], normRestriction(state, ctx, args.value.norm)))
    return refuse("restriction_refused");
  if (heldText(row) === null) return refuse("text_not_held");
  const retrieved = retrievalDays(state, ctx, source.document);
  if (retrieved !== null && through > retrieved.latest) return refuse("through_past_retrieval");
  const norm = text(row.id);
  return accept({
    cites: [source],
    write: (undetermined) =>
      state.transact(ctx, (tx) => {
        const id = newFact(state, tx, "known_through", norm);
        const at = state.now();
        const as = retrieved === null ? "stated" : "retrieved";
        appendRow(tx, KNOWN, { id, norm, through, source: canonical(source), as_kind: as, by: ctx.caller, at, reason });
        holdUndetermined(tx, id, undetermined);
        const made = { id, norm: norm as C.NormId, through, source, as, by: ctx.caller, at, reason } as const;
        return accept({ ...made, placeUndetermined: undetermined, withdrawn: null });
      }),
  });
}

// ---- withdrawal, and a fact's sight ----

/** The tables of the facts a withdrawal reaches; a portion is not withdrawn. */
const WITHDRAWABLE: Readonly<Record<string, Parameters<typeof append>[1]>> = {
  force: FORCE,
  relation: RELATION,
  override: OVERRIDE,
  adoption: ADOPTION,
  imposition: IMPOSITION,
  benchmark: BENCHMARK,
  known_through: KNOWN,
};

const TABLE_OF: Readonly<Record<string, Parameters<typeof append>[1]>> = { ...WITHDRAWABLE, portion: PORTION };

type Named = { readonly norms: string[]; readonly passages: CitedPassage[]; readonly events?: string[] };

/** The norms, the passages and the events a fact's row names. */
function namedBy(kind: string, row: Row): Named {
  const p = (value: unknown) => json<CitedPassage>(value);
  const event = (value: unknown): string[] => {
    const read = value === null ? null : json<{ event?: string }>(value);
    return typeof read?.event === "string" ? [read.event] : [];
  };
  switch (kind) {
    case "portion":
      return { norms: [text(row.norm)], passages: [...portionPassages(row)] };
    case "force":
      return { norms: [text(row.norm)], passages: [p(row.cites)] };
    case "relation":
      return {
        norms: [text(row.from_norm), text(row.to_norm)],
        passages: [p(row.cites)],
        events: event(row.effective),
      };
    case "override":
      return { norms: [text(row.by_norm), text(row.target_norm)], passages: [p(row.cites)], events: event(row.until) };
    case "adoption":
      return {
        norms: [text(row.norm), ...(row.act_norm === null ? [] : [text(row.act_norm)])],
        passages: [p(row.cites)],
        events: [...event(row.act), ...event(row.start)],
      };
    case "imposition":
      return { norms: [text(row.norm), text(row.by_norm)], passages: [p(row.cites)] };
    case "known_through":
      return { norms: [text(row.norm)], passages: [p(row.source)] };
    default:
      return { norms: [text(row.norm)], passages: [] };
  }
}

/** Every standing fact's norm, with the norms, the passages and the events its row and its detail name. Internal: it
 *  applies no sight. */
export function* standingFacts(state: NormsState): Iterable<{ readonly norm: string } & Required<Named>> {
  for (const [kind, table] of Object.entries(TABLE_OF))
    for (const row of state.rows(
      sql`SELECT f.norm AS about, r.* FROM ${table} r JOIN ${FACT} f ON f.id = r.id WHERE r.id NOT IN (SELECT fact FROM ${WITHDRAWAL})`,
    )) {
      const named = namedBy(kind, row);
      const inDetail = namesOf(state, text(row.id));
      yield {
        norm: text(row.about),
        norms: named.norms,
        passages: [...named.passages, ...namedPassages(inDetail)],
        events: [...(named.events ?? []), ...namedEvents(inDetail)],
      };
    }
}

/** The fact's row and kind, where the core holds it and the call may see every norm it names, the document each of its
 *  passages lies in, a restriction included, and every event it names; a portion or a force, only where the norm's
 *  text is one the call may read; `null` otherwise. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:x1q2wf — A relation is answered only to a viewer who may see both of its ends
export function factSeen(
  state: NormsState,
  ctx: CallContext,
  id: string,
): { readonly kind: string; readonly row: Row } | null {
  const index = factIndex(state, id);
  if (index === null) return null;
  const table = TABLE_OF[index.kind];
  if (table === undefined) return null;
  const [row] = state.rows(sql`SELECT * FROM ${table} WHERE id = ${id}`);
  if (row === undefined) return null;
  const named = namedBy(index.kind, row);
  if (!named.norms.every((norm) => state.normRow(ctx, norm) !== null)) return null;
  if (!named.passages.every((one) => state.sees(ctx, one.document))) return null;
  if (!(named.events ?? []).every((one) => state.seesEvent(ctx, one))) return null;
  if (index.kind === "portion" || index.kind === "force") {
    const norm = state.normRow(ctx, row.norm);
    if (norm === null || !textReadable(state, ctx, text(norm.kind), json(norm.detail))) return null;
  }
  return { kind: index.kind, row };
}

/** Withdraws a standing fact with a reason, kept with who withdrew it and when. */
// canon:vnn0g9 — The records about norms are append-only, and a wrong one is withdrawn with a reason
// canon:kz2nzc — A provision holds at most one confirmed force, withdrawn with a reason before a new one
export async function withdrawFactRun(
  state: NormsState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly fact: C.FactId; readonly withdrawn: C.Withdrawal },
  C.ArgumentsMalformed | C.TextMalformed | C.NotAMember | C.FactUnknown | C.FactWithdrawn
> {
  const args = parseWithdrawFact(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const reason = reasonOf(args.value.reason);
  if (reason === null) return refuse("text_malformed");
  const fact = args.value.fact;
  const seen = factSeen(state, ctx, fact);
  if (seen === null || WITHDRAWABLE[seen.kind] === undefined) return refuse("fact_unknown");
  return state.transact(ctx, (tx) => {
    if (state.rowsIn(tx, sql`SELECT fact FROM ${WITHDRAWAL} WHERE fact = ${fact}`).length > 0)
      return refuse("fact_withdrawn");
    const withdrawn = { by: ctx.caller, at: state.now(), reason };
    appendRow(tx, WITHDRAWAL, { fact, ...withdrawn });
    return accept({ fact: fact as C.FactId, withdrawn });
  });
}

/** Whether the fact stands: it is not withdrawn. */
export const standing = (state: NormsState, id: unknown): boolean => withdrawalOf(state, text(id)) === null;
