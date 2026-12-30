// An obligation's fields as given from outside, read into their shape, and what is said of them by their text alone.
// Pure: whether what they name is held, seen or in force is asked of the record by whoever holds the obligation.
import type { Lead, OwnDays } from "@civicsmith/found-civil-time";
import { type PortionPath, parsePortionPath } from "@civicsmith/found-passages";
import type { Id, Outcome, Refused } from "@civicsmith/kernel-grammar";
import type { OffendingItems } from "@civicsmith/kernel-ops";
import type { ClauseRef, VersionNumber } from "@civicsmith/substrate-contracts";
import type { CitedPassage, EntityId } from "@civicsmith/substrate-entities";
import type { MoneyFactId, MoneyKind, Phase, Stage } from "@civicsmith/substrate-money";
import type { NormId } from "@civicsmith/substrate-norms";
import type { EventKind } from "@civicsmith/substrate-time";
import type {
  ConditionLimit,
  DueBasis,
  Matter,
  Named,
  ObligationException,
  ObligationFields,
  ObligationSource,
  Performance,
  ReportedStatus,
  Trigger,
  TriggerCondition,
} from "../contract.ts";
import { MODALITIES, SOURCE_KINDS } from "./lists.ts";
import { accept, refuse } from "./outcome.ts";
import {
  type AmountKey,
  amountKey,
  dateTime,
  idText,
  isObject,
  isWords,
  keysAre,
  LIST_MAX,
  memberText,
  oneOf,
  passage,
  passages,
} from "./shapes.ts";
import { type Field, field, tells, textTold } from "./told.ts";

/** The codes reading a value's shape answers. */
type ShapeCode = "arguments_malformed" | "text_malformed" | "vocabulary_unknown" | "date_malformed";

/** Why a value's shape is refused, a text or a word of a list with which it is. */
type Misshapen =
  | Exclude<ShapeCode, "text_malformed" | "vocabulary_unknown">
  | Refused<"text_malformed" | "vocabulary_unknown", OffendingItems>;

const badText = (code: Field, given: unknown) => refuse("text_malformed", textTold(code, given));
const notListed = (list: Field) => refuse("vocabulary_unknown", tells(field(list)));

/** The keys of an obligation's fields, every one required; held to them by the compiler. */
const FIELDS: Readonly<Record<keyof ObligationFields, true>> = {
  modality: true,
  obligor: true,
  obligee: true,
  actingFor: true,
  performance: true,
  source: true,
  commitsTo: true,
  trigger: true,
  due: true,
  exceptions: true,
  enforcer: true,
  observers: true,
  matter: true,
  reported: true,
  delegation: true,
  reviews: true,
  focus: true,
};
const FIELD_KEYS: readonly string[] = Object.freeze(Object.keys(FIELDS));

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

/** The kinds, phases and stages of an amount, keyed so too. */
// canon:v97h2v — The axes are separate, and each is a closed list
const MONEY_KINDS: Readonly<Record<MoneyKind, true>> = {
  revenue: true,
  expenditure: true,
  transfer: true,
  allocation: true,
  payment: true,
  contribution: true,
  gift: true,
  income: true,
  behested: true,
  settlement: true,
  debt: true,
  balance: true,
  fee_charged: true,
  other: true,
};
const PHASES: Readonly<Record<Phase, true>> = { proposed: true, adopted: true, adjusted: true, actual: true };
const STAGES: Readonly<Record<Stage, true>> = {
  encumbered: true,
  incurred: true,
  paid: true,
  assessed: true,
  collected: true,
};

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

/** One limit of a condition, `null` for none. */
function limit(value: unknown): ConditionLimit | null | "arguments_malformed" {
  if (value === null) return null;
  if (!isObject(value) || !keysAre(value, ["limit", "including"])) return "arguments_malformed";
  const fact = idText(value.limit);
  if (fact === null || typeof value.including !== "boolean") return "arguments_malformed";
  return { limit: fact as MoneyFactId, including: value.including };
}

const isAxis = <T extends string>(list: Readonly<Record<T, true>>, value: unknown): value is T | null =>
  value === null || (typeof value === "string" && Object.hasOwn(list, value));

/** A trigger's condition: one limit at the least, and which amount it is of. */
// canon:gswtca — An obligation may state limits for an amount, and then only an event within them sets it running
function condition(value: unknown): TriggerCondition | "arguments_malformed" {
  if (!isObject(value) || !keysAre(value, ["from", "upTo", "of"])) return "arguments_malformed";
  const [from, upTo] = [limit(value.from), limit(value.upTo)];
  if (from === "arguments_malformed" || upTo === "arguments_malformed" || (from === null && upTo === null))
    return "arguments_malformed";
  const { of } = value;
  if (!isObject(of) || !keysAre(of, ["kind", "phase", "stage"])) return "arguments_malformed";
  const { kind, phase, stage } = of;
  if (!isAxis(MONEY_KINDS, kind) || !isAxis(PHASES, phase) || !isAxis(STAGES, stage)) return "arguments_malformed";
  return { from, upTo, of: { kind, phase, stage } };
}

function trigger(value: unknown): Trigger | Misshapen {
  if (!isObject(value)) return "arguments_malformed";
  switch (value.kind) {
    case "event": {
      if (!keysAre(value, ["kind", "eventKind", "entity"], ["onlyWhere"])) return "arguments_malformed";
      if (typeof value.eventKind !== "string" || !Object.hasOwn(EVENT_KINDS, value.eventKind))
        return notListed("event_kind");
      const entity = id(value.entity);
      if (isBad(entity)) return entity;
      const held = { kind: "event", eventKind: value.eventKind as EventKind, entity: entity as EntityId } as const;
      if (!("onlyWhere" in value)) return held;
      const onlyWhere = condition(value.onlyWhere);
      return onlyWhere === "arguments_malformed" ? onlyWhere : { ...held, onlyWhere };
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

/** How many days after its trigger something is due, at the most ten years' worth. */
const DAYS_MAX = 3650;

function ownDays(value: unknown): OwnDays | "arguments_malformed" {
  if (!isObject(value) || !keysAre(value, ["days", "count"])) return "arguments_malformed";
  const { days, count } = value;
  if (typeof days !== "number" || !Number.isSafeInteger(days) || days < 1 || days > DAYS_MAX)
    return "arguments_malformed";
  return count === "calendar" || count === "business" ? { days, count } : "arguments_malformed";
}

/** Whether a stated due date has these keys, its passage, and either its day or how many days, never both. */
const statedKeysAre = (value: Readonly<Record<string, unknown>>, keys: readonly string[]): boolean =>
  keysAre(value, [...keys, "cites", "after" in value ? "after" : "date"]);

/** A stated day from outside: the date, or `null` for the trigger's, or how many days after it, and the passage that
 *  states it. */
function stated(value: Readonly<Record<string, unknown>>) {
  const cites = passage(value.cites);
  if (cites === null) return "arguments_malformed";
  if ("after" in value) {
    const after = ownDays(value.after);
    return isBad(after) ? after : { after, cites };
  }
  const date = value.date === null ? null : when(value.date);
  return isBad(date) ? date : { date, cites };
}

function due(value: unknown): DueBasis | Misshapen {
  if (!isObject(value)) return "arguments_malformed";
  switch (value.basis) {
    case "rule": {
      if ("statedBy" in value) {
        const { statedBy } = value;
        if (!statedKeysAre(value, ["basis", "statedBy", "norm"]) || statedBy !== "law") return "arguments_malformed";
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
      if (!statedKeysAre(value, ["basis", ...(another ? ["statedBy"] : [])])) return "arguments_malformed";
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

function asWritten(value: unknown): ObligationFields | Misshapen {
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

/** An obligation's fields from outside, read into their shape, or the first refusal their shape meets. */
export function readFields(value: unknown): Outcome<ObligationFields, ShapeCode, OffendingItems> {
  const read = asWritten(value);
  if (isBad(read)) return typeof read === "string" ? refuse(read) : read;
  return accept(read);
}

/** Every passage the fields cite in their own right (a recommendation's, practice's, a cited due date's, an
 *  exception's, a reported status's). */
function passagesCited(fields: ObligationFields): readonly CitedPassage[] {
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
const normsBeside = ({ commitsTo, delegation, reviews, due }: ObligationFields): readonly NormId[] =>
  [commitsTo, delegation?.norm ?? null, reviews, "norm" in due ? due.norm : null].filter((norm) => norm !== null);

/** The entities the fields name, a matter's proceeding aside. */
function entitiesNamed(fields: ObligationFields): readonly EntityId[] {
  const out: EntityId[] = [fields.obligor, ...fields.observers, ...fields.performance.reaches];
  for (const one of [fields.obligee, fields.actingFor, fields.enforcer]) if (one !== null) out.push(one);
  if (fields.trigger.kind === "event") out.push(fields.trigger.entity);
  if ("office" in fields.due && fields.due.office !== null) out.push(fields.due.office);
  if (fields.source.kind === "recommendation" && fields.source.by !== null) out.push(fields.source.by);
  if (fields.source.kind === "clause") out.push(fields.source.contract);
  return out;
}

/** What the fields name, by the text of them alone. */
export const namedIn = (fields: ObligationFields): Named => ({
  passages: passagesCited(fields),
  normsBeside: normsBeside(fields),
  entities: entitiesNamed(fields),
});

/** Every money fact the fields name, each once: those the performance cites, and the limits of the trigger's condition. */
// canon:0ek1dp — A commitment's amount is a money fact that an obligation cites; an obligation never holds an amount
export function moneyFactsIn({ performance, trigger }: ObligationFields): readonly MoneyFactId[] {
  const { from = null, upTo = null } = (trigger.kind === "event" ? trigger.onlyWhere : undefined) ?? {};
  return [...new Set([...performance.moneyFacts, ...[from, upTo].flatMap((one) => (one === null ? [] : [one.limit]))])];
}

/** Whether the due date may be said to be whose it says: a law's or an order's day where one would state it (`byLaw`), a
 *  report's under a source that is a recommendation, and a contract's under one that is a clause. */
// canon:f1g411 — Every due date carries its basis kind from the start
// canon:008vds — A contract's deadline is a commitment that binds its parties, never a legal deadline unless a law or order makes it one
export const statedDayStands = ({ due, source }: ObligationFields, byLaw: boolean): boolean =>
  !("statedBy" in due) ||
  (due.statedBy === "law" ? byLaw : source.kind === (due.statedBy === "report" ? "recommendation" : "clause"));

/** The value with the lead of its due date left out, whose `amount` is of days and never of money. */
const leadAside = (value: unknown): unknown =>
  isObject(value) && isObject(value.due) ? { ...value, due: { ...value.due, lead: null } } : value;

/** The first key that names an amount in a value given as an obligation's fields, or `null`. */
// canon:0ek1dp — A commitment's amount is a money fact that an obligation cites; an obligation never holds an amount
export const amountNamed = (value: unknown): AmountKey | null => amountKey(leadAside(value));
