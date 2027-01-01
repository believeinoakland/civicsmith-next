// An obligation's fields as given from outside, judged before anything is written: read into their shape by
// `substrate/obligation-forms`, then checked against what the record holds as the call may see it (each entity, norm,
// portion, clause, passage, money fact, the obligor, the trigger, the due date's rule, the reported statuses, the
// matter). Written at one site, so the rules the record's gate keeps for a bundle are kept here for a row: one obligation
// object, no amount held.
import { type Figure, relate } from "@civicsmith/found-calc";
import { expandRecurrence, localDay } from "@civicsmith/found-civil-time";
import type { Id, Outcome, Refused } from "@civicsmith/kernel-grammar";
import { type CallContext, call, type OffendingItems } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import { beginsWithAddress } from "@civicsmith/kernel-provenance";
import { clauseAt } from "@civicsmith/substrate-contracts";
import { entityOf, type Page, type Removed } from "@civicsmith/substrate-entities";
import { factOf, STAGE_FAMILIES } from "@civicsmith/substrate-money";
import { type BindingRead, binds } from "@civicsmith/substrate-norm-binding";
import { type Norm, type NormKind, normOf, portionOf } from "@civicsmith/substrate-norms";
import {
  amountNamed,
  moneyFactsIn,
  namedIn,
  readFields,
  statedDayStands,
} from "@civicsmith/substrate-obligation-forms";
import { type Line, linesOf, sectorRemovedFor, sectorsOf } from "@civicsmith/substrate-organisations";
import type {
  DueBasis,
  Matter,
  ObligationFields,
  ObligationSource,
  ProposedSource,
  TriggerCondition,
} from "../contract.ts";
import { conditionOf } from "./condition-read.ts";
import { oneEach } from "./matched.ts";
import { accept, refuse } from "./outcome.ts";
import { canonical, idText, isObject, LIST_MAX, stringsIn } from "./shapes.ts";
import type { ObligationsState } from "./state.ts";
import { fault, field, type ObligorFault, tells, timeFault, wentFrom } from "./told.ts";

/** The codes judging an obligation's fields answers. */
export type FieldCode =
  | "arguments_malformed"
  | "text_malformed"
  | "vocabulary_unknown"
  | "date_malformed"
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
  | "condition_refused"
  | "recurrence_malformed"
  | "rule_unknown"
  | "stated_day_refused"
  | "status_unknown"
  | "matter_unknown"
  | "proceedings_unreadable"
  | "hypothesis_cited"
  | "hypotheses_unreadable"
  | "focus_refused";

/** The kinds of norm that are a law or an order: what may bind a person by name or role. */
// canon:zwe76n — A person may be the obligor only where a law binds them by name or role
const LAW_KINDS: ReadonlySet<string> = new Set(["statute", "regulation", "ordinance", "court", "agency"]);

/** The kinds of norm that are an organisation's own policy. */
// canon:tc1fjg — An organization's own policy is tracked as an obligation only where it acts for a public body; otherwise it is a norm, measured on its own terms
const POLICY_KINDS: ReadonlySet<string> = new Set(["policy", "commitment"]);

/** The entity kinds that are organisations, which carry a sector. */
const ORGANISATION_KINDS: ReadonlySet<string> = new Set(["institution", "body", "movement"]);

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

/** The parts of an obligation's fields, or of a proposal's, that may give a reason. */
export type Reasoned = { readonly source: ProposedSource; readonly due: DueBasis };

/** The reasons within an obligation's fields, by the code each is told by: why its source is a dependency, and why its due
 *  date is one's. */
const reasonsIn = ({ source, due }: Reasoned) =>
  ({
    source_why: source.kind === "dependency" ? source.why : null,
    due_why: due.basis === "dependency" ? due.why : null,
  }) as const;

/** The refusal of the first reason within a member's fields that begins with a web address, since every version is kept
 *  and nothing can cut it later; `null` where none does. One that stands word for word in what the fields were made from
 *  (`from`: the version before, or the proposal taken up) is not the member's to answer for now. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export function addressGiven(
  fields: Reasoned,
  from: Reasoned | null,
): Refused<"text_malformed", OffendingItems> | null {
  const given = reasonsIn(fields);
  const stood = from === null ? null : reasonsIn(from);
  for (const code of ["source_why", "due_why"] as const) {
    const why = given[code];
    if (why !== null && why !== stood?.[code] && beginsWithAddress(why))
      return refuse("text_malformed", tells(field(code)));
  }
  return null;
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
  const { entities, passages } = namedIn(fields);
  for (const entity of entities) if (!entityOf(state.entities, ctx, entity).ok) return "entity_unknown";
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
  if (!statedDayStands(fields, kind === null || LAW_KINDS.has(kind))) return "stated_day_refused";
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
  for (const cited of passages) if (!state.sees(ctx, cited.document)) return "passage_unknown";
  return null;
}

/** What the fields rest on asked again as they are written, after the waits of the act that judged them: the code of the
 *  first that is held or seen no more, `null` where all stand. A document expunged meanwhile would else be cited by a row
 *  that nothing asks of again. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export function judgeStanding(state: ObligationsState, ctx: CallContext, fields: ObligationFields): FieldCode | null {
  const held = judgeHeld(state, ctx, fields);
  if (held !== null) return held;
  for (const fact of moneyFactsIn(fields)) if (!factOf(state.money, ctx, fact).ok) return "fact_unknown";
  return fields.matter === null ? null : judgeMatter(state, ctx, fields.matter);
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
  const read = readFields(value);
  if (!read.ok) return "arguments_malformed";
  const fields = read.value;
  const held = judgeHeld(state, ctx, fields, proposed);
  if (held === "portion_unknown") return "norm_unknown";
  if (held === "commitment_refused") return "arguments_malformed";
  return held ?? fields;
}

/** Takes what the call is told went of what is judged, so that who may owe isn't said from an older act or line unsaid. */
// canon:tnxf4b — The removal of cited material is never silent
type Told = (removed: readonly RemovedNote[]) => void;

/** Whether an entity is a public body or office for the call: an office; an organisation whose latest sector act the
 *  call sees is government; a body with no sector held, the registry's own kind for a public body. Of any other
 *  organisation with none that isn't known (`null`), which is never told as being outside government. */
// canon:hq9mq7 — The obligor is an office or a body: a public body, or a body acting for one
// canon:8ghvb1 — Undetermined is a first-class answer
async function isPublic(
  state: ObligationsState,
  ctx: CallContext,
  entity: string,
  told: Told,
): Promise<boolean | null> {
  const found = entityOf(state.entities, ctx, entity);
  if (!found.ok) return false;
  if (found.value.kind === "office") return true;
  if (!ORGANISATION_KINDS.has(found.value.kind)) return false;
  const sectors = await call(state.ops, ctx, sectorsOf, { entity });
  told(sectorRemovedFor(state.organisations, ctx, found.value.id));
  const latest = sectors.ok ? sectors.value[0] : undefined;
  if (latest === undefined) return found.value.kind === "body" ? true : null;
  return latest.sector === "government";
}

/** Whether a standing "acts for" or "contracts with" line, either way, ties the organisation to the public body; what went
 *  of its lines is told where none does. */
// canon:kvrsbe — An obligor that is not a government body names the public body it acts for and the office that enforces the duty
async function tiedTo(
  state: ObligationsState,
  ctx: CallContext,
  organisation: string,
  body: string,
  told: Told,
): Promise<boolean> {
  let after: string | null = null;
  let removed: readonly RemovedNote[] = [];
  for (let page = 0; page < 20; page++) {
    const lines: Outcome<Page<Line> & Removed, string, object> = await call(state.ops, ctx, linesOf, {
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
    if (after === null) removed = lines.value.removed;
    if (lines.value.next === null) break;
    after = lines.value.next;
  }
  told(removed);
  return false;
}

/** For a person named obligor under a held law or order, whether it binds them on the day, as
 *  `substrate/norm-binding` answers it from the record (by issue, adoption, incorporation or a held law's imposition;
 *  otherwise undetermined for a law, with why); `null` for any other obligor or source, and where that does not answer
 *  for the call. */
// canon:zwe76n — A person may be the obligor only where a law binds them by name or role
// canon:m2h4y2 — A norm binds a body on a date when the body, or the body it is part of, issued or adopted it, the body relied on it, a binding norm incorporates it, or a held law imposes it
// canon:pb1xbd — Otherwise a law's binding is undetermined, and a law is never a benchmark by default
export function obligorBinding(
  state: ObligationsState,
  ctx: CallContext,
  fields: ObligationFields,
  day: string,
): BindingRead | null {
  const s = fields.source;
  if (s.kind !== "norm" && s.kind !== "court") return null;
  const obligor = entityOf(state.entities, ctx, fields.obligor);
  if (!obligor.ok || obligor.value.kind !== "person") return null;
  const answer = binds(state.bindings, ctx, { norm: s.norm, path: s.path, body: fields.obligor, date: day });
  return answer.ok ? answer.value : null;
}

/** Whether the obligor may owe the obligation: an office or a public body; a person only where the source is a held
 *  law or order `substrate/norm-binding` does not answer as not binding them; an organisation outside government only
 *  where it names the public body it acts for, a line or the source's issuer ties it to that body, its own policy is
 *  not the source, and an enforcer is named. A refusal says which of these it is, by what the call may see alone; and
 *  what the call is told went of the sectors, the lines and the binding that this was judged by, as an obligation that
 *  may be owed does (`removed`). */
// canon:tnxf4b — The removal of cited material is never silent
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
): Promise<
  Outcome<{ readonly removed: readonly RemovedNote[] }, "obligor_refused" | "enforcer_missing", OffendingItems>
> {
  const gone: RemovedNote[] = [];
  const told: Told = (removed) => void gone.push(...removed);
  const no = (why: ObligorFault) => refuse("obligor_refused", tells(fault(why), ...wentFrom(oneEach(gone))));
  const yes = () => accept({ removed: oneEach(gone) });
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
    told(binding.removed);
    return binding.answer === "benchmark" ? no("person_not_bound") : yes();
  }
  const isGovernment = await isPublic(state, ctx, fields.obligor, told);
  if (isGovernment === true) return yes();
  if (!ORGANISATION_KINDS.has(obligor.value.kind)) return no("not_office_or_body");
  if (norm !== null && typeof norm === "object" && POLICY_KINDS.has(norm.kind) && issuer === fields.obligor)
    return no("own_policy");
  const body = fields.actingFor;
  if (body === null) return no(isGovernment === null ? "sector_not_recorded" : "acting_for_unnamed");
  const isBodyPublic = await isPublic(state, ctx, body, told);
  if (isBodyPublic !== true) return no(isBodyPublic === null ? "acting_for_not_recorded" : "acting_for_not_public");
  if (issuer !== body && !(await tiedTo(state, ctx, fields.obligor, body, told))) return no("no_tie_seen");
  if (fields.enforcer !== null) return yes();
  const facts = wentFrom(oneEach(gone));
  return refuse("enforcer_missing", facts.length === 0 ? {} : { facts });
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

/** An obligation's fields judged; what tells, as they are written, whether a file that a passage of them was judged in
 *  gave way since (`filesOf`); and what the call is told went of what the obligor was judged by, which is answered and
 *  never kept. */
export type FieldsJudged = {
  readonly fields: ObligationFields;
  readonly gaveWay: () => boolean;
  readonly removed: readonly RemovedNote[];
};

/** The refusal of a condition by whose limits nothing can be judged, with the facts it is of, none for a stage that no
 *  amount of the kind or the phase has; `null` where it stands. */
// canon:gswtca — An obligation may state limits for an amount, and then only an event within them sets it running
// canon:0ek1dp — A commitment's amount is a money fact that an obligation cites; an obligation never holds an amount
function judgeCondition(
  state: ObligationsState,
  ctx: CallContext,
  { from, upTo, of }: TriggerCondition,
): Refused<"condition_refused", OffendingItems> | null {
  const { kind, phase, stage } = of;
  if (stage !== null && ((phase ?? "actual") !== "actual" || (kind !== null && !STAGE_FAMILIES[kind].includes(stage))))
    return refuse("condition_refused");
  const figures: Figure[] = [];
  for (const one of [from, upTo]) {
    if (one === null) continue;
    const read = factOf(state.money, ctx, one.limit);
    const fact = read.ok && read.value.withdrawn === null && read.value.adjusts === null ? read.value : null;
    const figure = fact?.figure;
    if (figure === undefined || figure.precision !== "exact" || figure.currency === undefined)
      return refuse("condition_refused", { items: [one.limit] });
    figures.push(figure as unknown as Figure);
  }
  const [lower, upper] = figures;
  if (from === null || upTo === null || lower === undefined || upper === undefined) return null;
  const related = relate(lower, upper);
  if (related === "lower" || (related === "equal" && from.including && upTo.including)) return null;
  return refuse("condition_refused", { items: [...new Set([from.limit, upTo.limit])] });
}

/** Judges an obligation's fields from outside, as a declaration or a revision holds them: no hypothesis and no amount
 *  anywhere in them; their shape; what they rest on, as the call may see it; the obligor; the trigger; the due date's
 *  rule; the money facts cited; the limits of the trigger's condition; the reported statuses; and the matter. A due date's
 *  rule and an answer quoted that the version before (`before`) holds already aren't asked of the profiles' lists again,
 *  which may have dropped them; nor are the limits of a condition that stands as it was judged again. */
// canon:hyr2sg — Duties from orders, decrees, grand jury reports and audits are obligations, and a body's reported status is quoted, never graded
// canon:0ek1dp — A commitment's amount is a money fact that an obligation cites; an obligation never holds an amount
// canon:t9agf2 — Law, courts and time attach to an obligation without a new object; money and events supply facts it cites or is matched to
export async function judgeFields(
  state: ObligationsState,
  ctx: CallContext,
  value: unknown,
  before: ObligationFields | null = null,
): Promise<Outcome<FieldsJudged, FieldCode, OffendingItems>> {
  const fence = hypothesisFence(state, [value]);
  if (fence !== null) return fence;
  const amount = amountNamed(value);
  if (amount !== null) return refuse("amount_held", tells(field(amount)));
  const read = readFields(value);
  if (!read.ok) return read;
  const fields = read.value;
  const gaveWay = state.filesOf(namedIn(fields).passages.map(({ document }) => document));
  const held = judgeHeld(state, ctx, fields);
  if (held !== null) return refuse(held);
  for (const fact of moneyFactsIn(fields)) if (!factOf(state.money, ctx, fact).ok) return refuse("fact_unknown");
  const condition = conditionOf(fields);
  const stood = before === null ? null : conditionOf(before);
  if (condition !== null && canonical(condition) !== canonical(stood)) {
    const refused = judgeCondition(state, ctx, condition);
    if (refused !== null) return refused;
  }
  const obligor = await judgeObligor(state, ctx, fields);
  if (!obligor.ok) return obligor;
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
  return accept({ fields, gaveWay, removed: obligor.value.removed });
}
