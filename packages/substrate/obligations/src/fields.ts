// An obligation's fields as given from outside, judged before anything is written: read into their shape (pure), then
// checked against what the record holds as the call may see it (each entity, norm, portion, clause, passage, money
// fact, the obligor, the trigger, the due date's rule, the reported statuses, the matter). Written at one site, so the
// rules the record's gate keeps for a bundle are kept here for a row: one obligation object, no amount held.
import { expandRecurrence, type Lead, localDay } from "@civicsmith/found-civil-time";
import { type PortionPath, parsePortionPath } from "@civicsmith/found-passages";
import type { Id, Outcome, Refused } from "@civicsmith/kernel-grammar";
import { type CallContext, call, type OffendingItems } from "@civicsmith/kernel-ops";
import { type ClauseRef, clauseAt, type VersionNumber } from "@civicsmith/substrate-contracts";
import { type CitedPassage, type EntityId, entityOf, type Page } from "@civicsmith/substrate-entities";
import { factOf, type MoneyFactId } from "@civicsmith/substrate-money";
import { type Binding, binds } from "@civicsmith/substrate-norm-binding";
import { type Norm, type NormId, type NormKind, normOf, portionOf } from "@civicsmith/substrate-norms";
import { type Line, linesOf, sectorsOf } from "@civicsmith/substrate-organisations";
import type { EventKind } from "@civicsmith/substrate-time";
import type {
  DueBasis,
  Matter,
  ObligationException,
  ObligationFields,
  ObligationSource,
  Performance,
  ReportedStatus,
  Trigger,
} from "../contract.ts";
import { MODALITIES, oneOf, SOURCE_KINDS } from "./declare.ts";
import { accept, refuse } from "./outcome.ts";
import {
  amountKey,
  canonical,
  dateTime,
  idText,
  isObject,
  isWords,
  keysAre,
  LIST_MAX,
  memberText,
  passage,
  passages,
  stringsIn,
} from "./shapes.ts";
import type { ObligationsState } from "./state.ts";
import { type Field, fault, field, type ObligorFault, tells, textTold, timeFault } from "./told.ts";

/** The codes reading a value's shape answers. */
export type ShapeCode = "arguments_malformed" | "text_malformed" | "vocabulary_unknown" | "date_malformed";

/** Why a value's shape is refused, a text or a word of a list with which it is. */
type Misshapen =
  | Exclude<ShapeCode, "text_malformed" | "vocabulary_unknown">
  | Refused<"text_malformed" | "vocabulary_unknown", OffendingItems>;

const badText = (code: Field, given: unknown) => refuse("text_malformed", textTold(code, given));
const notListed = (list: Field) => refuse("vocabulary_unknown", tells(field(list)));

/** The codes judging an obligation's fields answers. */
export type FieldCode =
  | ShapeCode
  | "entity_unknown"
  | "obligor_refused"
  | "enforcer_missing"
  | "norm_unknown"
  | "portion_unknown"
  | "clause_unknown"
  | "commitment_refused"
  | "passage_unknown"
  | "fact_unknown"
  | "amount_held"
  | "recurrence_malformed"
  | "rule_unknown"
  | "stated_day_refused"
  | "status_unknown"
  | "matter_unknown"
  | "proceedings_unreadable"
  | "hypothesis_cited"
  | "hypotheses_unreadable"
  | "focus_refused";

/** The keys of an obligation's fields, every one required. */
export const FIELD_KEYS: readonly (keyof ObligationFields)[] = Object.freeze([
  "modality",
  "obligor",
  "obligee",
  "actingFor",
  "performance",
  "source",
  "commitsTo",
  "trigger",
  "due",
  "exceptions",
  "enforcer",
  "observers",
  "matter",
  "reported",
  "delegation",
  "reviews",
  "focus",
]);

/** The kinds of event `substrate/time` holds, keyed so a kind added there fails to compile here. */
// canon:8mm5c3 — An event's kind is one of a closed list
const EVENT_KINDS: Readonly<Record<EventKind, true>> = {
  meeting: true,
  vote: true,
  adoption: true,
  enactment: true,
  signing: true,
  award: true,
  payment: true,
  transfer: true,
  filing: true,
  order: true,
  hearing: true,
  issuance: true,
  publication: true,
  statement: true,
  communication: true,
  appointment: true,
  departure: true,
  inspection: true,
  discretion: true,
  waiver: true,
  assessment: true,
  renewal: true,
  termination: true,
  expiry: true,
  other: true,
};

/** The kinds of norm that are a law or an order: what may bind a person by name or role. */
// canon:zwe76n — A person may be the obligor only where a law binds them by name or role
const LAW_KINDS: ReadonlySet<string> = new Set(["statute", "regulation", "ordinance", "court", "agency"]);

/** The kinds of norm that are an organisation's own policy. */
// canon:tc1fjg — An organization's own policy is tracked as an obligation only where it acts for a public body; otherwise it is a norm, measured on its own terms
const POLICY_KINDS: ReadonlySet<string> = new Set(["policy", "commitment"]);

/** The entity kinds that are organisations, which carry a sector. */
const ORGANISATION_KINDS: ReadonlySet<string> = new Set(["institution", "body", "movement"]);

const id = (value: unknown): string | Misshapen => idText(value) ?? "arguments_malformed";
const idOrNull = (value: unknown): string | null | Misshapen => (value === null ? null : id(value));

function ids(value: unknown): readonly string[] | Misshapen {
  if (!Array.isArray(value) || value.length > LIST_MAX) return "arguments_malformed";
  const out: string[] = [];
  for (const one of value) {
    const read = idText(one);
    if (read === null) return "arguments_malformed";
    out.push(read);
  }
  return out;
}

function path(value: unknown): PortionPath | null | Misshapen {
  if (value === null) return null;
  const read = parsePortionPath(value);
  return read.ok ? read.path : "arguments_malformed";
}

function lead(value: unknown): Lead | null {
  if (typeof value === "number") return Number.isSafeInteger(value) && value >= 0 ? value : null;
  if (!isObject(value) || !keysAre(value, ["amount"], ["count", "units", "roll", "closures"])) return null;
  if (typeof value.amount !== "number" || !Number.isFinite(value.amount) || value.amount < 0) return null;
  if (value.count !== undefined && value.count !== "calendar" && value.count !== "business") return null;
  if (value.units !== undefined && typeof value.units !== "string") return null;
  if (value.roll !== undefined && typeof value.roll !== "boolean") return null;
  if (value.closures !== undefined && typeof value.closures !== "string") return null;
  return value as Lead;
}

const isBad = (value: unknown): value is Misshapen =>
  value === "arguments_malformed" || value === "date_malformed" || (isObject(value) && value.ok === false);

/** A date-time from outside, or its code. */
function when(value: unknown) {
  const read = dateTime(value);
  return read === "shape" ? "arguments_malformed" : read === "date" ? "date_malformed" : read;
}

function clauseRef(value: unknown): ClauseRef | Misshapen {
  if (!isObject(value) || !keysAre(value, ["instrument", "version", "path"])) return "arguments_malformed";
  const instrument = value.instrument;
  let held: ClauseRef["instrument"];
  if (typeof instrument === "string" && instrument.length > 0) held = instrument as ClauseRef["instrument"];
  else if (
    isObject(instrument) &&
    keysAre(instrument, ["key", "contract"]) &&
    instrument.key === "unpublished_at_source" &&
    idText(instrument.contract) !== null
  )
    held = { key: "unpublished_at_source", contract: instrument.contract as EntityId };
  else return "arguments_malformed";
  if (!Number.isSafeInteger(value.version) || (value.version as number) < 1) return "arguments_malformed";
  const at = path(value.path);
  if (at === null || isBad(at)) return "arguments_malformed";
  return { instrument: held, version: value.version as VersionNumber, path: at };
}

function source(value: unknown): ObligationSource | Misshapen {
  if (!isObject(value)) return "arguments_malformed";
  if (!oneOf(SOURCE_KINDS, value.kind)) return notListed("source_kind");
  switch (value.kind) {
    case "norm":
    case "court": {
      if (!keysAre(value, ["kind", "norm", "path"])) return "arguments_malformed";
      const norm = id(value.norm);
      const at = path(value.path);
      if (isBad(norm)) return norm;
      if (isBad(at)) return at;
      return { kind: value.kind, norm: norm as NormId, path: at };
    }
    case "recommendation": {
      if (!keysAre(value, ["kind", "cites", "by"])) return "arguments_malformed";
      const cites = passage(value.cites);
      const by = idOrNull(value.by);
      if (cites === null || isBad(by)) return "arguments_malformed";
      return { kind: "recommendation", cites, by: by as EntityId | null };
    }
    case "practice": {
      if (!keysAre(value, ["kind", "statement", "cites"])) return "arguments_malformed";
      const cites = passages(value.cites);
      if (cites === null) return "arguments_malformed";
      const statement = memberText(value.statement);
      if (statement === null) return badText("practice_statement", value.statement);
      return { kind: "practice", statement, cites };
    }
    case "dependency": {
      if (!keysAre(value, ["kind", "why"])) return "arguments_malformed";
      const why = memberText(value.why);
      return why === null ? badText("source_why", value.why) : { kind: "dependency", why };
    }
    case "clause": {
      if (!keysAre(value, ["kind", "clause", "contract"])) return "arguments_malformed";
      const clause = clauseRef(value.clause);
      const contract = id(value.contract);
      if (isBad(clause)) return clause;
      if (isBad(contract)) return contract;
      return { kind: "clause", clause, contract: contract as EntityId };
    }
  }
  return notListed("source_kind");
}

function trigger(value: unknown): Trigger | Misshapen {
  if (!isObject(value)) return "arguments_malformed";
  switch (value.kind) {
    case "event": {
      if (!keysAre(value, ["kind", "eventKind", "entity"])) return "arguments_malformed";
      if (typeof value.eventKind !== "string" || !Object.hasOwn(EVENT_KINDS, value.eventKind))
        return notListed("event_kind");
      const entity = id(value.entity);
      if (isBad(entity)) return entity;
      return { kind: "event", eventKind: value.eventKind as EventKind, entity: entity as EntityId };
    }
    case "recurrence": {
      if (!keysAre(value, ["kind", "rrule", "start", "zone"])) return "arguments_malformed";
      if (typeof value.rrule !== "string" || typeof value.zone !== "string") return "arguments_malformed";
      const start = when(value.start);
      if (isBad(start)) return start;
      return { kind: "recurrence", rrule: value.rrule, start, zone: value.zone };
    }
    case "date": {
      if (!keysAre(value, ["kind", "date"])) return "arguments_malformed";
      const date = when(value.date);
      if (isBad(date)) return date;
      return { kind: "date", date };
    }
    case "source": {
      if (!keysAre(value, ["kind", "source"])) return "arguments_malformed";
      return isWords(value.source) ? { kind: "source", source: value.source } : "arguments_malformed";
    }
  }
  return notListed("trigger_kind");
}

/** A stated day from outside: the date, or `null` for the trigger's, and the passage that states it. */
function stated(value: Readonly<Record<string, unknown>>) {
  const cites = passage(value.cites);
  if (cites === null) return "arguments_malformed";
  const date = value.date === null ? null : when(value.date);
  return isBad(date) ? date : { date, cites };
}

function due(value: unknown): DueBasis | Misshapen {
  if (!isObject(value)) return "arguments_malformed";
  switch (value.basis) {
    case "rule": {
      if ("statedBy" in value) {
        const { statedBy } = value;
        if (!keysAre(value, ["basis", "statedBy", "norm", "date", "cites"]) || statedBy !== "law")
          return "arguments_malformed";
        const norm = idOrNull(value.norm);
        if (isBad(norm)) return norm;
        const read = stated(value);
        return isBad(read) ? read : { basis: "rule", statedBy, norm: norm as NormId | null, ...read };
      }
      if (!keysAre(value, ["basis", "rule", "office"]) || typeof value.rule !== "string" || value.rule.length === 0)
        return "arguments_malformed";
      const office = idOrNull(value.office);
      if (isBad(office)) return office;
      return { basis: "rule", rule: value.rule, office: office as EntityId | null };
    }
    case "commitment": {
      const { statedBy } = value;
      const another = statedBy === "report" || statedBy === "contract";
      if (!keysAre(value, ["basis", "date", "cites", ...(another ? ["statedBy"] : [])])) return "arguments_malformed";
      const read = stated(value);
      if (isBad(read)) return read;
      return another ? { basis: "commitment", statedBy, ...read } : { basis: "commitment", ...read };
    }
    case "window": {
      if (!keysAre(value, ["basis", "date"])) return "arguments_malformed";
      const date = value.date === null ? null : when(value.date);
      if (isBad(date)) return date;
      return { basis: "window", date };
    }
    case "dependency": {
      if (!keysAre(value, ["basis", "lead", "why"])) return "arguments_malformed";
      const read = lead(value.lead);
      if (read === null) return "arguments_malformed";
      const why = memberText(value.why);
      if (why === null) return badText("due_why", value.why);
      return { basis: "dependency", lead: read as DueBasis extends { lead: infer L } ? L : never, why };
    }
  }
  return notListed("basis_kind");
}

function performance(value: unknown): Performance | Misshapen {
  if (!isObject(value) || !keysAre(value, ["act", "moneyFacts", "reaches"])) return "arguments_malformed";
  const facts = ids(value.moneyFacts);
  const reaches = ids(value.reaches);
  if (isBad(facts)) return facts;
  if (isBad(reaches)) return reaches;
  const act = memberText(value.act);
  if (act === null) return badText("act", value.act);
  return { act, moneyFacts: facts as MoneyFactId[], reaches: reaches as EntityId[] };
}

function exceptions(value: unknown): readonly ObligationException[] | Misshapen {
  if (!Array.isArray(value) || value.length > LIST_MAX) return "arguments_malformed";
  const out: ObligationException[] = [];
  for (const [at, one] of value.entries()) {
    if (!isObject(one) || !keysAre(one, ["words", "cites"])) return "arguments_malformed";
    const cites = passage(one.cites);
    if (cites === null) return "arguments_malformed";
    const words = memberText(one.words);
    if (words === null) {
      const { facts = [] } = textTold("exception_words", one.words);
      return refuse("text_malformed", tells({ name: "position", value: at + 1 }, ...facts));
    }
    out.push({ words, cites });
  }
  return out;
}

function reported(value: unknown): readonly ReportedStatus[] | Misshapen {
  if (!Array.isArray(value) || value.length > LIST_MAX) return "arguments_malformed";
  const out: ReportedStatus[] = [];
  for (const one of value) {
    if (!isObject(one) || !keysAre(one, ["status", "cites"]) || typeof one.status !== "string")
      return "arguments_malformed";
    const cites = passage(one.cites);
    if (cites === null) return "arguments_malformed";
    out.push({ status: one.status, cites });
  }
  return out;
}

function matter(value: unknown): Matter | null | Misshapen {
  if (value === null) return null;
  if (isObject(value) && keysAre(value, ["proceeding"])) {
    const at = id(value.proceeding);
    return isBad(at) ? at : { proceeding: at as EntityId };
  }
  if (isObject(value) && keysAre(value, ["document"])) {
    const at = id(value.document);
    return isBad(at) ? at : { document: at as Id<string> };
  }
  return "arguments_malformed";
}

function delegation(value: unknown): ObligationFields["delegation"] | Misshapen {
  if (value === null) return null;
  if (!isObject(value) || !keysAre(value, ["norm", "path"])) return "arguments_malformed";
  const norm = id(value.norm);
  const at = path(value.path);
  if (isBad(norm)) return norm;
  if (isBad(at)) return at;
  return { norm: norm as NormId, path: at };
}

/** An obligation's fields from outside, read into their shape, or the first refusal their shape meets. Pure. */
export function readFields(value: unknown): ObligationFields | Misshapen {
  if (!isObject(value) || !keysAre(value, FIELD_KEYS)) return "arguments_malformed";
  if (!oneOf(MODALITIES, value.modality)) return notListed("modality");
  const obligor = id(value.obligor);
  const obligee = idOrNull(value.obligee);
  const actingFor = idOrNull(value.actingFor);
  const enforcer = idOrNull(value.enforcer);
  const commitsTo = idOrNull(value.commitsTo);
  const reviews = idOrNull(value.reviews);
  const focus = idOrNull(value.focus);
  const observers = ids(value.observers);
  for (const one of [obligor, obligee, actingFor, enforcer, commitsTo, reviews, focus, observers])
    if (isBad(one)) return one;
  const read = {
    performance: performance(value.performance),
    source: source(value.source),
    trigger: trigger(value.trigger),
    due: due(value.due),
    exceptions: exceptions(value.exceptions),
    matter: matter(value.matter),
    reported: reported(value.reported),
    delegation: delegation(value.delegation),
  };
  for (const one of Object.values(read)) if (isBad(one)) return one;
  return {
    modality: value.modality,
    obligor: obligor as EntityId,
    obligee: obligee as EntityId | null,
    actingFor: actingFor as EntityId | null,
    performance: read.performance as Performance,
    source: read.source as ObligationSource,
    commitsTo: commitsTo as NormId | null,
    trigger: read.trigger as Trigger,
    due: read.due as DueBasis,
    exceptions: read.exceptions as readonly ObligationException[],
    enforcer: enforcer as EntityId | null,
    observers: observers as EntityId[],
    matter: read.matter as Matter | null,
    reported: read.reported as readonly ReportedStatus[],
    delegation: read.delegation as ObligationFields["delegation"],
    reviews: reviews as NormId | null,
    focus: focus as Id<string> | null,
  };
}

/** The refusal of a value from outside that names a hypothesis anywhere, in a text too, with the first it names, or of a
 *  hypothesis test not yet registered; `null` where neither. */
// canon:chgaaz — No world fact references a hypothesis, and a check at the store refuses one in a leg, a total, a check or an absence level
export function hypothesisFence(
  state: ObligationsState,
  values: readonly unknown[],
): Refused<"hypothesis_cited" | "hypotheses_unreadable", OffendingItems> | null {
  const test = state.slots.hypothesis;
  if (test === null) return refuse("hypotheses_unreadable");
  // A member's words may name one among others, so each word of a text is asked as well as the text whole.
  const named = stringsIn(values).flatMap((value) => [value, ...value.split(/[^A-Za-z0-9_-]+/)]);
  const cited = named.find((value) => idText(value) !== null && test(value as Id<string>));
  return cited === undefined ? null : refuse("hypothesis_cited", { items: [cited as Id<string>] });
}

/** Every passage the fields cite in their own right (a recommendation's, practice's, a cited due date's, an
 *  exception's, a reported status's). */
export function passagesCited(fields: ObligationFields): readonly CitedPassage[] {
  const out: CitedPassage[] = [];
  const s = fields.source;
  if (s.kind === "recommendation") out.push(s.cites);
  if (s.kind === "practice") out.push(...s.cites);
  if ("cites" in fields.due) out.push(fields.due.cites);
  for (const one of fields.exceptions) out.push(one.cites);
  for (const one of fields.reported) out.push(one.cites);
  return out;
}

/** The norms the fields name beside their source: the one a clause commits to, the one a power is delegated by, the one
 *  reviewed, and the law or order that states the due date. */
export const normsBeside = ({ commitsTo, delegation, reviews, due }: ObligationFields): readonly NormId[] =>
  [commitsTo, delegation?.norm ?? null, reviews, "norm" in due ? due.norm : null].filter((norm) => norm !== null);

/** The entities the fields name, a matter's proceeding aside. */
export function entitiesNamed(fields: ObligationFields): readonly string[] {
  const out: string[] = [fields.obligor, ...fields.observers, ...fields.performance.reaches];
  for (const one of [fields.obligee, fields.actingFor, fields.enforcer]) if (one !== null) out.push(one);
  if (fields.trigger.kind === "event") out.push(fields.trigger.entity);
  if ("office" in fields.due && fields.due.office !== null) out.push(fields.due.office);
  if (fields.source.kind === "recommendation" && fields.source.by !== null) out.push(fields.source.by);
  if (fields.source.kind === "clause") out.push(fields.source.contract);
  return out;
}

/** The norm a source rests on, read as the call sees it, or the code. */
function sourceNorm(
  state: ObligationsState,
  ctx: CallContext,
  s: ObligationSource,
): Norm | null | "norm_unknown" | "portion_unknown" {
  if (s.kind !== "norm" && s.kind !== "court") return null;
  const norm = normOf(state.norms, ctx, s.norm);
  if (!norm.ok) return "norm_unknown";
  // A court's source is an order, decree or ruling of a court or an agency, held as a judgment.
  // canon:cenxbq — An obligation's source is a held norm, a court's or agency's order, a recommendation, measured practice, a dependency or a contract's clause
  if (s.kind === "court" && norm.value.kind !== "court" && norm.value.kind !== "agency") return "norm_unknown";
  if (s.path !== null && !portionOf(state.norms, ctx, s.norm, s.path).ok) return "portion_unknown";
  return norm.value;
}

/** Whether the due date is said to be a law's or an order's day where what states it is neither, a report's under a
 *  source that is no recommendation, or a contract's under one that is no clause. `law` is whether what would state it
 *  for the law is a law or an order. */
// canon:f1g411 — Every due date carries its basis kind from the start
// canon:008vds — A contract's deadline is a commitment that binds its parties, never a legal deadline unless a law or order makes it one
const misstated = ({ due, source }: ObligationFields, law: boolean): boolean =>
  "statedBy" in due &&
  !(due.statedBy === "law" ? law : source.kind === (due.statedBy === "report" ? "recommendation" : "clause"));

/** What the fields rest on, as the call may see it: the codes of the first that is not held or not visible, or of a day
 *  said to be of a source that it can't be of. Shared by judging a write and judging a proposal; `proposed` is the kind
 *  of a norm still proposed that stands as the source, `null` where the proposal names none, which is judged once it is
 *  adopted. */
function judgeHeld(
  state: ObligationsState,
  ctx: CallContext,
  fields: ObligationFields,
  proposed?: NormKind | null,
):
  | "entity_unknown"
  | "norm_unknown"
  | "portion_unknown"
  | "clause_unknown"
  | "commitment_refused"
  | "passage_unknown"
  | "stated_day_refused"
  | null {
  for (const entity of entitiesNamed(fields)) if (!entityOf(state.entities, ctx, entity).ok) return "entity_unknown";
  const norm = sourceNorm(state, ctx, fields.source);
  if (typeof norm === "string") return norm;
  if (fields.source.kind === "clause") {
    const clause = clauseAt(state.contracts, ctx, fields.source.clause);
    if (!clause.ok || clause.value.contract !== fields.source.contract) return "clause_unknown";
  }
  let kind = proposed === undefined ? (norm?.kind ?? "none") : proposed;
  if ("norm" in fields.due && fields.due.norm !== null) {
    const stating = normOf(state.norms, ctx, fields.due.norm);
    if (!stating.ok) return "norm_unknown";
    kind = stating.value.kind;
  }
  if (misstated(fields, kind === null || LAW_KINDS.has(kind))) return "stated_day_refused";
  // canon:dmshf0 — An obligation under a contract's clause binds the parties as a commitment under the contract, and a failure is never presented as unlawful unless a law or order makes it so
  if (fields.commitsTo !== null) {
    if (fields.source.kind !== "clause") return "commitment_refused";
    if (!normOf(state.norms, ctx, fields.commitsTo).ok) return "norm_unknown";
  }
  if (fields.delegation !== null) {
    if (!normOf(state.norms, ctx, fields.delegation.norm).ok) return "norm_unknown";
    if (
      fields.delegation.path !== null &&
      !portionOf(state.norms, ctx, fields.delegation.norm, fields.delegation.path).ok
    )
      return "portion_unknown";
  }
  if (fields.reviews !== null && !normOf(state.norms, ctx, fields.reviews).ok) return "norm_unknown";
  for (const cited of passagesCited(fields)) if (!state.sees(ctx, cited.document)) return "passage_unknown";
  return null;
}

/** Judges a proposal's fields: their shape, and what they rest on, as the call may see it, with the kind of the norm
 *  still proposed where that is their source. Everything else a declaration checks is judged when a member takes the
 *  proposal up. */
export function judgeProposed(
  state: ObligationsState,
  ctx: CallContext,
  value: unknown,
  proposed?: NormKind | null,
):
  | ObligationFields
  | "arguments_malformed"
  | "passage_unknown"
  | "norm_unknown"
  | "clause_unknown"
  | "entity_unknown"
  | "stated_day_refused" {
  const fields = readFields(value);
  if (isBad(fields)) return "arguments_malformed";
  const held = judgeHeld(state, ctx, fields, proposed);
  if (held === "portion_unknown") return "norm_unknown";
  if (held === "commitment_refused") return "arguments_malformed";
  return held ?? fields;
}

/** Whether an entity is a public body or office for the call: an office; an organisation whose latest sector act the
 *  call sees is government; a body with no sector held, the registry's own kind for a public body. */
// canon:hq9mq7 — The obligor is an office or a body: a public body, or a body acting for one
async function isPublic(state: ObligationsState, ctx: CallContext, entity: string): Promise<boolean> {
  const found = entityOf(state.entities, ctx, entity);
  if (!found.ok) return false;
  if (found.value.kind === "office") return true;
  if (!ORGANISATION_KINDS.has(found.value.kind)) return false;
  const sectors = await call(state.ops, ctx, sectorsOf, { entity });
  const latest = sectors.ok ? sectors.value[0] : undefined;
  if (latest === undefined) return found.value.kind === "body";
  return latest.sector === "government";
}

/** Whether a standing "acts for" or "contracts with" line, either way, ties the organisation to the public body. */
// canon:kvrsbe — An obligor that is not a government body names the public body it acts for and the office that enforces the duty
async function tiedTo(state: ObligationsState, ctx: CallContext, organisation: string, body: string): Promise<boolean> {
  let after: string | null = null;
  for (let page = 0; page < 20; page++) {
    const lines: Outcome<Page<Line>, string, object> = await call(state.ops, ctx, linesOf, {
      entity: organisation,
      kinds: ["acts_for", "contracts_with"],
      direction: "both" as const,
      withdrawn: false,
      after,
      limit: LIST_MAX,
    });
    if (!lines.ok) return false;
    for (const line of lines.value.items) {
      const from = "entity" in line.from ? line.from.entity : null;
      if (line.withdrawn === null && (from === body || line.to.entity === body)) return true;
    }
    if (lines.value.next === null) return false;
    after = lines.value.next;
  }
  return false;
}

/** For a person named obligor under a held law or order, whether it binds them on the day, as
 *  `substrate/norm-binding` answers it from the record (by issue, adoption, incorporation or a held law's imposition;
 *  otherwise undetermined for a law, with why); `null` for any other obligor or source, and where that does not answer
 *  for the call. */
// canon:zwe76n — A person may be the obligor only where a law binds them by name or role
// canon:m2h4y2 — A norm binds a body on a date when the body issued or adopted it, a binding norm incorporates it, or a held law imposes it
// canon:pb1xbd — Otherwise a law's binding is undetermined, and a law is never a benchmark by default
export function obligorBinding(
  state: ObligationsState,
  ctx: CallContext,
  fields: ObligationFields,
  day: string,
): Binding | null {
  const s = fields.source;
  if (s.kind !== "norm" && s.kind !== "court") return null;
  const obligor = entityOf(state.entities, ctx, fields.obligor);
  if (!obligor.ok || obligor.value.kind !== "person") return null;
  const answer = binds(state.bindings, ctx, { norm: s.norm, body: fields.obligor, date: day });
  return answer.ok ? answer.value : null;
}

/** Whether the obligor may owe the obligation: an office or a public body; a person only where the source is a held
 *  law or order `substrate/norm-binding` does not answer as not binding them; an organisation outside government only
 *  where it names the public body it acts for, a line or the source's issuer ties it to that body, its own policy is
 *  not the source, and an enforcer is named. A refusal says which of these it is, by what the call may see alone. */
// canon:hq9mq7 — The obligor is an office or a body: a public body, or a body acting for one
// canon:zwe76n — A person may be the obligor only where a law binds them by name or role
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:qv4qky — A private body acting for government may owe a duty
// canon:kvrsbe — An obligor that is not a government body names the public body it acts for and the office that enforces the duty
// canon:tc1fjg — An organization's own policy is tracked as an obligation only where it acts for a public body; otherwise it is a norm, measured on its own terms
async function judgeObligor(
  state: ObligationsState,
  ctx: CallContext,
  fields: ObligationFields,
): Promise<Refused<"obligor_refused" | "enforcer_missing", OffendingItems> | null> {
  const no = (why: ObligorFault) => refuse("obligor_refused", tells(fault(why)));
  const obligor = entityOf(state.entities, ctx, fields.obligor);
  if (!obligor.ok) return refuse("obligor_refused");
  const norm = sourceNorm(state, ctx, fields.source);
  const issuer = norm !== null && typeof norm === "object" && "entity" in norm.issuer ? norm.issuer.entity : null;
  if (obligor.value.kind === "person") {
    if (norm === null || typeof norm !== "object" || !LAW_KINDS.has(norm.kind)) return no("person_without_law");
    // Undetermined is an answer, held with its reason on every read; only a law the core answers does not bind the
    // person (a benchmark declared for them) refuses them.
    const now = state.now();
    const today = localDay(now, state.zone());
    const binding = obligorBinding(state, ctx, fields, typeof today === "string" ? today : now.slice(0, 10));
    if (binding === null) return refuse("obligor_refused");
    return binding.answer === "benchmark" ? no("person_not_bound") : null;
  }
  if (await isPublic(state, ctx, fields.obligor)) return null;
  if (!ORGANISATION_KINDS.has(obligor.value.kind)) return no("not_office_or_body");
  if (norm !== null && typeof norm === "object" && POLICY_KINDS.has(norm.kind) && issuer === fields.obligor)
    return no("own_policy");
  const body = fields.actingFor;
  if (body === null) return no("acting_for_unnamed");
  if (!(await isPublic(state, ctx, body))) return no("acting_for_not_public");
  if (issuer !== body && !(await tiedTo(state, ctx, fields.obligor, body))) return no("no_tie_seen");
  return fields.enforcer === null ? refuse("enforcer_missing") : null;
}

/** The jurisdiction's response vocabulary's codes. */
function responseStatuses(state: ObligationsState): ReadonlySet<string> {
  const vocabulary = state.jurisdiction().view.vocabulary;
  const listed =
    isObject(vocabulary) && Array.isArray(vocabulary.response_statuses) ? vocabulary.response_statuses : [];
  return new Set(listed.flatMap((one) => (isObject(one) && typeof one.status === "string" ? [one.status] : [])));
}

/** Whether the jurisdiction's deadlines hold a rule of that key. */
export function ruleHeld(state: ObligationsState, rule: string): boolean {
  const deadlines = state.jurisdiction().view.deadlines;
  return (Array.isArray(deadlines) ? deadlines : []).some((one) => isObject(one) && one.rule === rule);
}

/** A matter's refusal for the call, or `null` where it is held and seen. */
export function judgeMatter(
  state: ObligationsState,
  ctx: CallContext,
  at: Matter,
): "matter_unknown" | "proceedings_unreadable" | null {
  if ("document" in at) return state.sees(ctx, at.document) ? null : "matter_unknown";
  const reader = state.slots.proceedings;
  if (reader === null) return "proceedings_unreadable";
  return reader(ctx, at.proceeding) ? null : "matter_unknown";
}

/** The value with the lead of its due date left out, whose `amount` is of days and never of money. */
const leadAside = (value: unknown): unknown =>
  isObject(value) && isObject(value.due) ? { ...value, due: { ...value.due, lead: null } } : value;

/** Judges an obligation's fields from outside, as a declaration or a revision holds them: no hypothesis and no amount
 *  anywhere in them; their shape; what they rest on, as the call may see it; the obligor; the trigger; the due date's
 *  rule; the money facts cited; the reported statuses; and the matter. A due date's rule and an answer quoted that the
 *  version before (`before`) holds already aren't asked of the profiles' lists again, which may have dropped them. */
// canon:hyr2sg — Duties from orders, decrees, grand jury reports and audits are obligations, and a body's reported status is quoted, never graded
// canon:0ek1dp — A commitment's amount is a money fact that an obligation cites; an obligation never holds an amount
// canon:t9agf2 — Law, courts and time attach to an obligation without a new object; money and events supply facts it cites or is matched to
export async function judgeFields(
  state: ObligationsState,
  ctx: CallContext,
  value: unknown,
  before: ObligationFields | null = null,
): Promise<Outcome<ObligationFields, FieldCode, OffendingItems>> {
  const fence = hypothesisFence(state, [value]);
  if (fence !== null) return fence;
  const amount = amountKey(leadAside(value));
  if (amount !== null) return refuse("amount_held", tells(field(amount)));
  const fields = readFields(value);
  if (isBad(fields)) return typeof fields === "string" ? refuse(fields) : fields;
  const held = judgeHeld(state, ctx, fields);
  if (held !== null) return refuse(held);
  for (const fact of fields.performance.moneyFacts)
    if (!factOf(state.money, ctx, fact).ok) return refuse("fact_unknown");
  const obligor = await judgeObligor(state, ctx, fields);
  if (obligor !== null) return obligor;
  if (fields.trigger.kind === "recurrence") {
    const t = fields.trigger;
    const day = t.start.value.slice(0, 10);
    const expanded = expandRecurrence({
      rrule: t.rrule,
      dtstart: t.start,
      zone: t.zone,
      from: { value: day, precision: "day", zone: t.zone },
      to: { value: day, precision: "day", zone: t.zone },
    });
    if ("refused" in expanded) {
      const part = expanded.part === undefined ? [] : [{ name: "value", value: expanded.part }];
      return refuse("recurrence_malformed", tells(timeFault(expanded.refused), ...part));
    }
  }
  const ruleBefore = before !== null && "rule" in before.due ? before.due.rule : null;
  if ("rule" in fields.due && fields.due.rule !== ruleBefore && !ruleHeld(state, fields.due.rule))
    return refuse("rule_unknown");
  const statuses = responseStatuses(state);
  const quoted = new Set((before?.reported ?? []).map(canonical));
  for (const one of fields.reported)
    if (!statuses.has(one.status) && !quoted.has(canonical(one))) return refuse("status_unknown");
  if (fields.matter !== null) {
    const matter = judgeMatter(state, ctx, fields.matter);
    if (matter !== null) return refuse(matter);
  }
  return accept(fields);
}
