// Whether a norm binds a body on a date, computed from the record at each read and never stored: by the body's issue
// of it, an adoption, a binding norm that incorporates it, or a held law's imposition, each only while the version is
// itself in force; otherwise a benchmark or undetermined by its kind. Whom a norm binds, as its read lists it; and
// whether a norm is a measure.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import { type EventId, eventOf } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { parseBindsAt, parseNormArgs } from "./declare.ts";
import { bodyOf } from "./declare-norm.ts";
import { adoptionFrom, benchmarkFrom, impositionFrom } from "./facts.ts";
import { versionAt } from "./inforce.ts";
import { heldText, textReadable } from "./norms.ts";
import { accept, refuse } from "./outcome.ts";
import { kindOfRole } from "./relations.ts";
import { calendarDate, dayBand, json, text } from "./shapes.ts";
import { NormsState } from "./state.ts";
import { ADOPTION, BENCHMARK, IMPOSITION, RELATION, WITHDRAWAL } from "./tables.ts";

type Answer<T, Codes extends string> = Promise<Outcome<T, Codes, OffendingItems>>;

const standingRows = (state: NormsState, table: Parameters<typeof sql>[1], norm: string, body: string | null) =>
  state.rows(
    body === null
      ? sql`SELECT t.* FROM ${table} t WHERE t.norm = ${norm} AND NOT EXISTS (SELECT 1 FROM ${WITHDRAWAL} w WHERE w.fact = t.id) ORDER BY t.write_order`
      : sql`SELECT t.* FROM ${table} t WHERE t.norm = ${norm} AND t.body = ${body} AND NOT EXISTS (SELECT 1 FROM ${WITHDRAWAL} w WHERE w.fact = t.id) ORDER BY t.write_order`,
  );

/** Whether the call may see the adoption: the passage it cites, the event it starts at, if any, and its act: a norm's,
 *  by its sight; an event's, by the event's. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
function adoptionSeen(state: NormsState, ctx: CallContext, row: Row): boolean {
  if (!state.sees(ctx, json<{ document: string }>(row.cites).document)) return false;
  const start = json<{ event?: EventId }>(row.start);
  if (start.event !== undefined && !state.seesEvent(ctx, start.event)) return false;
  if (row.act_norm !== null) return state.normRow(ctx, row.act_norm) !== null;
  const act = json<{ event: EventId }>(row.act);
  return eventOf(state.given.time, ctx, act.event).ok;
}

/** The local days an adoption may have started, each `null` where it cannot be told: both where it starts at an event
 *  with no date the call may read, and the last where a start is stated but the event that adopts has none, as while it
 *  is put off, since what was to be adopted there is not known to have been. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
// canon:gak90s — The adopting act is a held norm or a dated event the record holds, and the adoption starts at a date or an event
function adoptionStart(
  state: NormsState,
  ctx: CallContext,
  row: Row,
): { readonly earliest: string | null; readonly latest: string | null } {
  const start = json<{ date?: string; event?: EventId }>(row.start);
  const when = start.date === undefined ? state.whenOf(ctx, start.event) : null;
  const stated =
    start.date !== undefined
      ? { earliest: start.date, latest: start.date }
      : when === null
        ? { earliest: null, latest: null }
        : dayBand(when);
  const act = json<{ event?: EventId }>(row.act);
  return act.event !== undefined && state.whenOf(ctx, act.event) === null ? { ...stated, latest: null } : stated;
}

type Grounds = {
  answer: "binds" | "none" | "undetermined";
  why: C.BindingUndetermined | null;
  restsOn: C.BindingBasis[];
};

/** The grounds on which the norm binds the body on the date: what puts it in force, or what leaves that undetermined.
 *  */
// canon:m2h4y2 — A norm binds a body on a date when the body issued or adopted it, a binding norm incorporates it, or a held law imposes it
// canon:m1nrdd — An imposition binds from the imposing law's own in-force date
// canon:ajxk3v — The binding answer is undetermined where a date or an adoption needed to decide is undetermined
function groundsOf(
  state: NormsState,
  ctx: CallContext,
  row: Row,
  body: string,
  date: string,
  seen: Set<string>,
): Grounds {
  const id = text(row.id);
  seen.add(id);
  const restsOn: C.BindingBasis[] = [];
  let why: C.BindingUndetermined | null = null;
  const unsure = (code: C.BindingUndetermined) => {
    why ??= code;
  };
  const own = versionAt(state, ctx, row, null, date).answer;
  const ownUnsure = () => unsure("in_force_undetermined");
  const issuer = json<C.Issuer>(row.issuer);
  if ("entity" in issuer && issuer.entity === body) {
    restsOn.push({ issued: true });
    if (own === "in_force") return { answer: "binds", why: null, restsOn };
    if (own === "undetermined") ownUnsure();
  }
  for (const adoption of standingRows(state, ADOPTION, id, body)) {
    if (!adoptionSeen(state, ctx, adoption)) continue;
    const basis = { adoption: text(adoption.id) as C.FactId };
    restsOn.push(basis);
    const start = adoptionStart(state, ctx, adoption);
    if (start.earliest !== null && date < start.earliest) continue;
    if (start.earliest === null || start.latest === null || date < start.latest) {
      unsure("date_undetermined");
      continue;
    }
    if (own === "in_force") return { answer: "binds", why: null, restsOn };
    if (own === "undetermined") ownUnsure();
  }
  for (const imposition of standingRows(state, IMPOSITION, id, body)) {
    const law = state.normRow(ctx, imposition.by_norm);
    if (law === null || !state.sees(ctx, json<{ document: string }>(imposition.cites).document)) continue;
    restsOn.push({ imposition: text(imposition.id) as C.FactId });
    const lawAnswer = versionAt(state, ctx, law, null, date).answer;
    if (lawAnswer === "in_force" && own === "in_force") return { answer: "binds", why: null, restsOn };
    if (lawAnswer === "undetermined" || (lawAnswer === "in_force" && own === "undetermined")) ownUnsure();
  }
  const incorporates = kindOfRole(state, "incorporates");
  if (incorporates !== null)
    for (const relation of state.rows(
      sql`SELECT r.* FROM ${RELATION} r WHERE r.kind = ${incorporates.name} AND r.to_norm = ${id} AND NOT EXISTS (SELECT 1 FROM ${WITHDRAWAL} w WHERE w.fact = r.id) ORDER BY r.write_order`,
    )) {
      const from = state.normRow(ctx, relation.from_norm);
      if (from === null || seen.has(text(from.id))) continue;
      if (!state.sees(ctx, json<{ document: string }>(relation.cites).document)) continue;
      const inner = groundsOf(state, ctx, from, body, date, seen);
      restsOn.push({
        incorporatedBy: {
          relation: text(relation.id) as C.FactId,
          norm: text(from.id) as C.NormId,
          restsOn: inner.restsOn,
        },
      });
      if (inner.answer === "binds" && own === "in_force") return { answer: "binds", why: null, restsOn };
      if (inner.answer === "undetermined") unsure("adoption_undetermined");
      else if (inner.answer === "binds" && own === "undetermined") ownUnsure();
    }
  return why === null ? { answer: "none", why: null, restsOn } : { answer: "undetermined", why, restsOn };
}

/** Whether the norm binds the body on the date. */
// canon:0b5p2p — Whether a norm binds a body on a date is computed from the record, never stored and never taken from a proposal
// canon:np67qm — The binding answer is binds, benchmark or undetermined, each naming what it rests on
// canon:pb1xbd — Otherwise a law's binding is undetermined, and a law is never a benchmark by default
// canon:jkdhqp — Otherwise a policy, a commitment included, or a standard is a benchmark, labeled "not binding on" the body
// canon:0fxjfx — A member may declare a comparison a benchmark, and a declaration never makes a norm bind
export function bindsOf(
  state: NormsState,
  ctx: CallContext,
  ask: { readonly norm: string; readonly body: string; readonly date: string },
): Outcome<C.Binding, C.NormUnknown | C.EntityUnknown | C.DateMalformed> {
  const row = state.normRow(ctx, ask.norm);
  if (row === null) return refuse("norm_unknown");
  const body = bodyOf(state, ctx, ask.body);
  if (body === null) return refuse("entity_unknown");
  if (!calendarDate(ask.date)) return refuse("date_malformed");
  const grounds = groundsOf(state, ctx, row, body, ask.date, new Set());
  if (grounds.answer === "binds") return accept({ answer: "binds", restsOn: grounds.restsOn });
  if (grounds.answer === "undetermined" && grounds.why !== null)
    return accept({ answer: "undetermined", why: grounds.why, restsOn: grounds.restsOn });
  const restsOn = [...grounds.restsOn];
  const benchmarks = standingRows(state, BENCHMARK, text(row.id), body);
  for (const one of benchmarks) restsOn.push({ benchmark: text(one.id) as C.FactId });
  if (benchmarks.length > 0) return accept({ answer: "benchmark", restsOn });
  const unbound = state.kinds.get(text(row.kind) as C.NormKind)?.registration.unbound ?? "undetermined";
  restsOn.push({ kindDefault: unbound });
  return accept(
    unbound === "benchmark"
      ? { answer: "benchmark", restsOn }
      : { answer: "undetermined", why: "not_recorded", restsOn },
  );
}

export function binds(
  norms: C.Norms,
  ctx: CallContext,
  ask: { readonly norm: C.NormId; readonly body: C.Adoption["body"]; readonly date: string },
): Outcome<C.Binding, C.NormUnknown | C.EntityUnknown | C.DateMalformed> {
  return bindsOf(NormsState.of(norms).serve(), ctx, ask);
}

export async function bindsAtRun(
  state: NormsState,
  ctx: CallContext,
  given: unknown,
): Answer<C.Binding, C.ArgumentsMalformed | C.NormUnknown | C.EntityUnknown | C.DateMalformed> {
  const args = parseBindsAt(given);
  if (!args.ok) return args;
  return bindsOf(state, ctx, args.value);
}

/** The rows of what names a body the norm binds or is measured against: each standing adoption whose act the call may
 *  see, imposition by a law it may see, and benchmark declaration. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function standingFactsSeen(
  state: NormsState,
  ctx: CallContext,
  norm: string,
): { readonly adoptions: readonly Row[]; readonly impositions: readonly Row[]; readonly benchmarks: readonly Row[] } {
  return {
    adoptions: standingRows(state, ADOPTION, norm, null).filter((one) => adoptionSeen(state, ctx, one)),
    impositions: standingRows(state, IMPOSITION, norm, null).filter(
      (one) =>
        state.normRow(ctx, one.by_norm) !== null && state.sees(ctx, json<{ document: string }>(one.cites).document),
    ),
    benchmarks: standingRows(state, BENCHMARK, norm, null),
  };
}

/** Whom the norm binds: each standing adoption whose act the call may see, imposition by a law it may see, and
 *  benchmark declaration, and apart, the commitments under contracts through the registered reader. */
// canon:t780te — Every norm's read lists whom it binds: each adoption, each imposition and each benchmark declaration
// canon:2y8h8x — The read also lists commitments made to the norm under contracts, apart from adoptions and impositions
export function whomOf(state: NormsState, ctx: CallContext, row: Row): C.WhomItBinds {
  const id = text(row.id);
  const standing = standingFactsSeen(state, ctx, id);
  const adoptions = standing.adoptions.map((one) => adoptionFrom(state, ctx, one));
  const impositions = standing.impositions.map((one) => impositionFrom(state, ctx, one));
  const benchmarks = standing.benchmarks.map((one) => benchmarkFrom(state, one));
  let commitments: C.WhomItBinds["commitments"] = { unread: true };
  if (state.commitments !== null) {
    const read = state.commitments(ctx, id as C.NormId);
    commitments = read.ok ? read.value : { refused: read.code };
  }
  return { adoptions, impositions, benchmarks, commitments };
}

export async function whomItBindsRun(
  state: NormsState,
  ctx: CallContext,
  given: unknown,
): Answer<C.WhomItBinds, C.ArgumentsMalformed | C.NormUnknown> {
  const args = parseNormArgs(given);
  if (!args.ok) return args;
  const row = state.normRow(ctx, args.value.norm);
  if (row === null) return refuse("norm_unknown");
  return accept(whomOf(state, ctx, row));
}

/** The standing adoptions of a norm the call may see, each with the local days it may have started, for the layers'
 *  own reads. */
// canon:t780te — Every norm's read lists whom it binds: each adoption, each imposition and each benchmark declaration
export function adoptionsOf(
  norms: C.Norms,
  ctx: CallContext,
  norm: C.NormId,
): Outcome<readonly C.AdoptionHeld[], C.NormUnknown> {
  const state = NormsState.of(norms).serve();
  const row = state.normRow(ctx, norm);
  if (row === null) return refuse("norm_unknown");
  return accept(
    standingRows(state, ADOPTION, text(row.id), null)
      .filter((one) => adoptionSeen(state, ctx, one))
      .map((one) => {
        const start = adoptionStart(state, ctx, one);
        return {
          adoption: adoptionFrom(state, ctx, one),
          start:
            start.earliest === null || start.latest === null ? null : { first: start.earliest, last: start.latest },
        };
      }),
  );
}

/** Whether the norm is a measure for the caller: its text held, and every passage of it one the caller may read. */
// canon:3by4rc — Measure
// canon:rp75ea — A norm is a measure only when its text is held and the viewer may read it, and whatever judges an act asks that first
export function isMeasure(norms: C.Norms, ctx: CallContext, norm: C.NormId): Outcome<C.Measure, C.NormUnknown> {
  const state = NormsState.of(norms).serve();
  const row = state.normRow(ctx, norm);
  if (row === null) return refuse("norm_unknown");
  const held = heldText(row);
  if (held === null) return accept({ measure: false, why: "text_not_held" });
  const readable =
    textReadable(state, ctx, text(row.kind), json(row.detail)) && held.every((one) => state.sees(ctx, one.document));
  return accept(readable ? { measure: true } : { measure: false, why: "text_unread" });
}
