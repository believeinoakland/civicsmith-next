// Interest checks: data-defined conditions over the lines, events and money facts the record already holds, run by the
// machine on its own within its budget, fetching nothing; their results held apart and reaching members only as
// "Noticed", only from a version whose gate is recorded, never from members' declared ties or source links.
import { compare, type DateTime, span, type When } from "@civicsmith/found-civil-time";
import { canonicalJson, type Id, type Instant, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import type { ConsumerSpec } from "@civicsmith/kernel-scheduler";
import { type Actor, allocateId, append, type Row, sql } from "@civicsmith/kernel-store";
import { type Entity, type EntityId, entitiesListed, type Page } from "@civicsmith/substrate-entities";
import { factOf, factsOfParty, type MoneyKind } from "@civicsmith/substrate-money";
import {
  LINE_KINDS,
  type Line,
  type LineKind,
  lineReader,
  linesConcerning,
  linesMark,
  peopleWithLines,
  type Sector,
  sectorsFor,
} from "@civicsmith/substrate-organisations";
import {
  EVENTS_CONCERNING_MAX,
  type Event,
  eventOf,
  eventsConcerning,
  noHypothesisCited,
  type Role,
} from "@civicsmith/substrate-time";
import type {
  CheckCondition,
  CheckCut,
  CheckEnd,
  CheckId,
  CheckNoticed,
  InterestCheck,
  InterestChecks,
} from "../contract.ts";
import { administers, inTransaction, isMember, joined, seesProject } from "./acts.ts";
import {
  CHECK_ID,
  oneOf,
  parseCheckGate,
  parseCheckResults,
  parseDefineCheck,
  parseNothing,
  parseSwitchCheck,
} from "./declare.ts";
import { accept, must, refuse } from "./outcome.ts";
import { periodic, runPass } from "./passes.ts";
import { isObject, json, keysAre, memberText, NAME_MAX, pageLimit, stringsIn, text } from "./shapes.ts";
import { ChecksState, runIn } from "./state.ts";
import { CHECK_COUNT, CHECK_CUT, CHECK_GATE, CHECK_RESULT, CHECK_SWITCH, CHECK_VERSION, RUN } from "./tables.ts";
import {
  entityAt,
  foundFor,
  holdsRole,
  type Lines,
  othersIn,
  type Saying,
  type SectorFound,
  type SectorRead,
  saysTo,
  sectorHolds,
  sectorsRead,
  type Way,
  type WayFound,
  waysRead,
  whenOf,
} from "./told.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** The kinds a check hops through, at most two hops. */
// canon:jwnkvm — A check is data-defined, naming line kinds and reaching at most two hops through "related to" and "associate of"
const HOP_KINDS: readonly LineKind[] = ["related_to", "associate_of"];

/** Time's roles, money's kinds and organisations' sectors, as their contracts' types close them: keyed by every member of the type, so a value
 *  added there fails to compile here until it is added, never refused as unknown. */
const ROLE_KEYS: Readonly<Record<Role, true>> = {
  actor: true,
  organizer: true,
  mover: true,
  seconder: true,
  voted: true,
  present: true,
  speaker: true,
  sender: true,
  recipient: true,
  copied: true,
  signatory: true,
  decider: true,
  author: true,
  implementer: true,
  party: true,
  subject: true,
};
const ROLES = Object.keys(ROLE_KEYS) as readonly Role[];

const MONEY_KIND_KEYS: Readonly<Record<MoneyKind, true>> = {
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
const MONEY_KINDS = Object.keys(MONEY_KIND_KEYS) as readonly MoneyKind[];

const SECTOR_KEYS: Readonly<Record<Sector, true>> = {
  government: true,
  company: true,
  nonprofit: true,
  association: true,
  political: true,
  religious: true,
  education: true,
  other: true,
};
const SECTORS = Object.keys(SECTOR_KEYS) as readonly Sector[];

/** One end from outside, or why it is refused. */
function readEnd(value: unknown): CheckEnd | "arguments_malformed" | "vocabulary_unknown" {
  if (!isObject(value)) return "arguments_malformed";
  if (keysAre(value, ["line", "sector"])) {
    if (!oneOf(LINE_KINDS, value.line)) return "vocabulary_unknown";
    if (value.sector !== null && !oneOf(SECTORS, value.sector)) return "vocabulary_unknown";
    return { line: value.line, sector: value.sector };
  }
  if (keysAre(value, ["eventRole"]))
    return oneOf(ROLES, value.eventRole) ? { eventRole: value.eventRole } : "vocabulary_unknown";
  if (keysAre(value, ["money", "side"])) {
    if (!oneOf(MONEY_KINDS, value.money) || (value.side !== "payer" && value.side !== "payee"))
      return "vocabulary_unknown";
    return { money: value.money, side: value.side };
  }
  return "arguments_malformed";
}

/** A condition from outside, or why it is refused: of no shape (`arguments_malformed`), naming a kind, sector, role or
 *  money kind off its list (`vocabulary_unknown`), or reaching more than two hops, or an order within days that need
 *  not follow (`condition_refused`). */
// canon:jwnkvm — A check is data-defined, naming line kinds and reaching at most two hops through "related to" and "associate of"
export function readCondition(
  value: unknown,
): CheckCondition | "arguments_malformed" | "vocabulary_unknown" | "condition_refused" {
  if (!isObject(value) || !keysAre(value, ["from", "to", "join", "order", "hops"])) return "arguments_malformed";
  const from = readEnd(value.from);
  if (typeof from === "string") return from;
  const to = readEnd(value.to);
  if (typeof to === "string") return to;
  let join: LineKind[] | null = null;
  if (value.join !== null) {
    if (!Array.isArray(value.join) || value.join.length === 0) return "arguments_malformed";
    if (!value.join.every((kind) => oneOf(LINE_KINDS, kind))) return "vocabulary_unknown";
    join = value.join as LineKind[];
  }
  let order: CheckCondition["order"] = null;
  if (value.order !== null) {
    const o = value.order;
    if (!isObject(o) || !keysAre(o, ["after", "withinDays"]) || typeof o.after !== "boolean")
      return "arguments_malformed";
    if (o.withinDays !== null && !(Number.isInteger(o.withinDays) && Number(o.withinDays) > 0))
      return "arguments_malformed";
    if (!o.after && o.withinDays !== null) return "condition_refused";
    order = { after: o.after, withinDays: o.withinDays as number | null };
  }
  if (typeof value.hops !== "number" || !Number.isInteger(value.hops)) return "arguments_malformed";
  if (value.hops < 0 || value.hops > 2) return "condition_refused";
  return { from, to, join, order, hops: value.hops as 0 | 1 | 2 };
}

/** A check's versions, latest first. */
function versionsOf(state: ChecksState, check: string): readonly Row[] {
  return state.rows(sql`SELECT * FROM ${CHECK_VERSION} WHERE check_id = ${check} ORDER BY version DESC`);
}

/** The latest gate of a version, or `null`. */
function gateOf(state: ChecksState, check: string, version: number): InterestCheck["gate"] {
  const [row] = state.rows(
    sql`SELECT * FROM ${CHECK_GATE} WHERE check_id = ${check} AND version = ${version} ORDER BY seq DESC LIMIT 1`,
  );
  return row === undefined
    ? null
    : { goldSet: text(row.gold_set), falseAlarmRate: Number(row.rate), by: text(row.author) as Actor };
}

/** A version as held, with its latest gate. */
function checkOf(state: ChecksState, row: Row): InterestCheck {
  return {
    id: text(row.check_id) as CheckId,
    version: Number(row.version),
    name: text(row.name),
    condition: json<CheckCondition>(row.condition),
    denominator: text(row.denominator),
    shipped: Number(row.shipped) === 1,
    by: text(row.author) as Actor,
    at: text(row.made_at) as Instant,
    gate: gateOf(state, text(row.check_id), Number(row.version)),
  };
}

/** Every check's current version. */
function currentChecks(state: ChecksState): readonly InterestCheck[] {
  return state
    .rows(
      sql`SELECT v.* FROM ${CHECK_VERSION} v WHERE v.version = (SELECT MAX(w.version) FROM ${CHECK_VERSION} w WHERE w.check_id = v.check_id) ORDER BY v.check_id`,
    )
    .map((row) => checkOf(state, row));
}

/** Defines a check, or its next version, as the caller's act. */
// canon:chgaaz — No world fact references a hypothesis, and a check at the store refuses one in a leg, a total, a check or an absence level
// canon:7a88x9 — A member may add checks, switch any off per project, and decides which "Noticed" items to pursue
// canon:jwnkvm — A check is data-defined, naming line kinds and reaching at most two hops through "related to" and "associate of"
export async function defineCheckRun(
  state: ChecksState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly check: CheckId; readonly version: number },
  | "arguments_malformed"
  | "not_a_member"
  | "text_malformed"
  | "check_unknown"
  | "vocabulary_unknown"
  | "condition_refused"
  | "hypothesis_cited"
  | "hypotheses_unreadable"
> {
  const args = parseDefineCheck(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const name = memberText(args.value.name, NAME_MAX);
  if (name === null) return refuse("text_malformed", { detail: "name" });
  const denominator = memberText(args.value.denominator);
  if (denominator === null) return refuse("text_malformed", { detail: "denominator" });
  const reason = memberText(args.value.reason);
  if (reason === null) return refuse("text_malformed", { detail: "reason" });
  const prior = args.value.check === null ? null : versionsOf(state, args.value.check)[0];
  if (prior === undefined) return refuse("check_unknown");
  const condition = readCondition(args.value.condition);
  if (typeof condition === "string") return refuse(condition);
  const hypothesis = noHypothesisCited(
    state.time,
    stringsIn(args.value).map((one) => one as Id<string>),
  );
  if (!hypothesis.ok) return hypothesis;
  return inTransaction(state, ctx, (tx) => {
    const check =
      prior === null
        ? (must(allocateId(tx, CHECK_ID, state.year(), null), "a check's id") as CheckId)
        : (text(prior.check_id) as CheckId);
    const version = prior === null ? 1 : Number(prior.version) + 1;
    must(
      append(tx, CHECK_VERSION, {
        check_id: check,
        version,
        name,
        condition: canonicalJson(condition as unknown as JsonValue),
        denominator,
        reason,
        shipped: 0,
        author: ctx.caller,
        made_at: state.now(),
      }),
      "a check's version",
    );
    return accept({ check, version });
  });
}

/** Whether a check is switched on for a project: the latest act governs, and with none it is on. */
// canon:7a88x9 — A member may add checks, switch any off per project, and decides which "Noticed" items to pursue
function switchedOn(state: ChecksState, check: string, project: string): boolean {
  const [row] = state.rows(
    sql`SELECT switched_on FROM ${CHECK_SWITCH} WHERE check_id = ${check} AND project = ${project} ORDER BY seq DESC LIMIT 1`,
  );
  return row === undefined || Number(row.switched_on) === 1;
}

/** Switches a check for a project as the act of a joined participant holding contribute. */
// canon:tzr9r5 — A joined participant who holds contribute switches a detector, pattern or interest check off or on for a project
export async function switchCheckRun(
  state: ChecksState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly check: CheckId; readonly project: Id<string>; readonly on: boolean },
  "arguments_malformed" | "check_unknown" | "not_a_contributor" | "positions_unreadable"
> {
  const args = parseSwitchCheck(given);
  if (!args.ok) return args;
  if (versionsOf(state, args.value.check).length === 0) return refuse("check_unknown");
  const project = args.value.project;
  if (!isMember(ctx)) return refuse("not_a_contributor");
  if (state.position === null) return refuse("positions_unreadable");
  if (!joined(state, ctx, project) || !state.contribute(ctx)) return refuse("not_a_contributor");
  const { check, on } = args.value;
  return inTransaction(state, ctx, (tx) => {
    runIn(
      tx,
      sql`INSERT INTO ${CHECK_SWITCH} (check_id, project, switched_on, author, made_at) VALUES (${check}, ${project}, ${on ? 1 : 0}, ${ctx.caller}, ${state.now()})`,
    );
    return accept({ check: check as CheckId, project: project as Id<string>, on });
  });
}

/** Records a version's gate, as an administrator's act; a later measurement governs, the earlier kept. */
// canon:1y88pg — No check is shown before its false-alarm rate is measured on a known set
export async function recordCheckGateRun(
  state: ChecksState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly check: CheckId; readonly version: number },
  "arguments_malformed" | "not_an_administrator" | "check_unknown" | "gate_malformed"
> {
  const args = parseCheckGate(given);
  if (!args.ok) return args;
  if (!administers(ctx)) return refuse("not_an_administrator");
  const { check, version, falseAlarmRate } = args.value;
  if (!versionsOf(state, check).some((row) => Number(row.version) === version)) return refuse("check_unknown");
  const goldSet = memberText(args.value.goldSet, NAME_MAX);
  if (goldSet === null || falseAlarmRate < 0 || falseAlarmRate > 1) return refuse("gate_malformed");
  return inTransaction(state, ctx, (tx) => {
    runIn(
      tx,
      sql`INSERT INTO ${CHECK_GATE} (check_id, version, gold_set, rate, author, made_at) VALUES (${check}, ${version}, ${goldSet}, ${falseAlarmRate}, ${ctx.caller}, ${state.now()})`,
    );
    return accept({ check: check as CheckId, version });
  });
}

export async function interestChecksRun(
  state: ChecksState,
  _ctx: CallContext,
  given: unknown,
): Answer<readonly InterestCheck[], never> {
  const args = parseNothing(given);
  if (!args.ok) return args;
  return accept(currentChecks(state));
}

/** The owner of an input a derivation cites, recorded as the check read it. */
type Owner = "line" | "event" | "money";

/** One input a result cites, with its owner. */
type Input = { readonly owner: Owner; readonly id: string };

/** A fact that puts a person in a check's denominator: its owner, the sectors read for it, and, for an event, that the
 *  person holds the role in it. */
type Counted = Input & { readonly rests: readonly SectorFound[]; readonly says?: Saying };

/** Whether the call may see an input a derivation cites, asked of its owner. */
function inputSeen(state: ChecksState, ctx: CallContext, input: Input): boolean {
  if (input.owner === "event") return eventOf(state.time, ctx, input.id).ok;
  if (input.owner === "money") return factOf(state.money, ctx, input.id).ok;
  return lineReader(state.organisations)(ctx, input.id as Id<string>);
}

/** How many people the last completed pass counted in a check version's denominator by a fact the call may see, or
 *  `null` where no pass has counted that version. */
// canon:m3nb22 — A count is a disclosure
// canon:p80hn5 — A fact from a public document follows that document's visibility
function countedFor(state: ChecksState, ctx: CallContext, check: string, version: number): number | null {
  const counted = state.rows(
    sql`SELECT facts FROM ${CHECK_COUNT} WHERE check_id = ${check} AND version = ${version} AND facts IS NOT NULL`,
  );
  if (counted.length === 0) return null;
  return counted.filter((row) =>
    json<readonly Counted[]>(row.facts).some(
      (fact) =>
        fact.rests.every((sector) => sectorHolds(sector, (document) => state.sees(ctx, document))) &&
        inputSeen(state, ctx, fact) &&
        (fact.says === undefined || saysTo(state, ctx, fact.says)),
    ),
  ).length;
}

/** A result's key, which is its place in a page: its check, its version and the facts it cites, in the order cited, all of
 *  which whoever is shown it is told. */
const resultKey = (check: string, version: number, inputs: readonly Input[]): string =>
  canonicalJson({ check, version, derivation: inputs.map((input) => input.id) });

/** Whether a position from outside is of the form a page answers. */
function isPosition(value: string): boolean {
  try {
    const key = JSON.parse(value) as unknown;
    return isObject(key) && keysAre(key, ["check", "version", "derivation"]);
  } catch {
    return false;
  }
}

/** Whether the call reads what the checks noticed for a project: it sees the project, or it administers. */
const readsFor = (ctx: CallContext, project: string): boolean => seesProject(ctx, project) || ctx.sight.administers;

/** Whether a check's version is shown for a project: its gate is recorded, and it is switched on there. */
// canon:1y88pg — No check is shown before its false-alarm rate is measured on a known set
const shownFor = (state: ChecksState, check: string, version: number, project: string): boolean =>
  gateOf(state, check, version) !== null && switchedOn(state, check, project);

/** Judges, for one call, the results of versions shown to it: each as the call is told it, or `null` where it may not see
 *  every input cited or one way they were found to match, where a sector is not the one asked by the acts it sees, or
 *  where it sees other lines, before the ones cited, by which the same match holds. */
// canon:pkvndx — A result reaches members as "Noticed", a labeled hypothesis with its derivation and denominator, never a "conflict"
// canon:p80hn5 — A fact from a public document follows that document's visibility
function judging(state: ChecksState, ctx: CallContext): (row: Row) => CheckNoticed | null {
  const now = state.now();
  const lines = new Map<string, boolean>();
  const seesLine = (id: string): boolean => {
    const known = lines.get(id) ?? inputSeen(state, ctx, { owner: "line", id });
    lines.set(id, known);
    return known;
  };
  const versions = new Map<string, { readonly denominator: string; readonly counted: number | null }>();
  return (row) => {
    const check = text(row.check_id) as CheckId;
    const version = Number(row.version);
    const inputs = json<readonly Input[]>(row.inputs);
    if (!inputs.every((input) => inputSeen(state, ctx, input))) return null;
    const [rests, ways] = [json<readonly SectorRead[]>(row.rests), json<readonly Way[]>(row.ways)];
    const found = foundFor(state, ctx, { raised: text(row.made_at) as Instant, rests, ways }, seesLine, now);
    if (found === null) return null;
    const key = `${check} ${version}`;
    let told = versions.get(key);
    if (told === undefined) {
      const [defined] = state.rows(
        sql`SELECT denominator FROM ${CHECK_VERSION} WHERE check_id = ${check} AND version = ${version}`,
      );
      told = { denominator: text(defined?.denominator ?? ""), counted: countedFor(state, ctx, check, version) };
      versions.set(key, told);
    }
    return { check, version, derivation: inputs.map((input) => input.id as Id<string>), ...told, found };
  };
}

/** A page of what the checks switched on for a project noticed, in the order of the results' keys, so a position tells
 *  nothing of those withheld. Beside them, whose facts the last pass did not read to their end. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:pkvndx — A result reaches members as "Noticed", a labeled hypothesis with its derivation and denominator, never a "conflict"
export async function checkResultsRun(
  state: ChecksState,
  ctx: CallContext,
  given: unknown,
): Answer<Page<CheckNoticed> & { readonly cut: readonly CheckCut[] }, "arguments_malformed" | "position_malformed"> {
  const args = parseCheckResults(given);
  if (!args.ok) return args;
  const limit = pageLimit(args.value.limit);
  if (limit === null) return refuse("arguments_malformed");
  const { after, project } = args.value;
  if (after !== null && !isPosition(after)) return refuse("position_malformed");
  if (!readsFor(ctx, project)) return accept({ items: [], next: null, cut: [] });
  const cut = cutsFor(state, ctx, project);
  const judge = judging(state, ctx);
  const items: CheckNoticed[] = [];
  let last = "";
  for (const row of state.rows(
    sql`SELECT * FROM ${CHECK_RESULT} WHERE result_key > ${after ?? ""} ORDER BY result_key`,
  )) {
    if (!shownFor(state, text(row.check_id), Number(row.version), project)) continue;
    const noticed = judge(row);
    if (noticed === null) continue;
    if (items.length === limit) return accept({ items, next: last, cut });
    items.push(noticed);
    last = text(row.result_key);
  }
  return accept({ items, next: null, cut });
}

/** A page of what one version noticed, as `checkResultsRun` judges it, the latest found first as the call is told it. */
// canon:pkvndx — A result reaches members as "Noticed", a labeled hypothesis with its derivation and denominator, never a "conflict"
// canon:m3nb22 — A count is a disclosure
export function checkNoticedBy(
  checks: InterestChecks,
  ctx: CallContext,
  asked: {
    readonly project: Id<string>;
    readonly check: CheckId;
    readonly version: number;
    readonly after: string | null;
    readonly limit: number;
  },
): Outcome<Page<CheckNoticed>, "arguments_malformed" | "check_unknown" | "position_malformed"> {
  const state = ChecksState.of(checks).serve();
  const { project, check, version, after } = asked;
  const limit = pageLimit(asked.limit);
  if (limit === null) return refuse("arguments_malformed");
  if (!versionsOf(state, check).some((row) => Number(row.version) === version)) return refuse("check_unknown");
  const judge = judging(state, ctx);
  const isShown = readsFor(ctx, project) && shownFor(state, check, version, project);
  const rows = isShown
    ? state.rows(
        sql`SELECT * FROM ${CHECK_RESULT} WHERE check_id = ${check} AND version = ${version} ORDER BY result_key`,
      )
    : [];
  const all = rows
    .flatMap((row) => {
      const noticed = judge(row);
      return noticed === null ? [] : [{ key: text(row.result_key), noticed }];
    })
    // The sort is stable, so those found at one instant stay in the order of their keys.
    .sort((a, b) => (a.noticed.found === b.noticed.found ? 0 : a.noticed.found > b.noticed.found ? -1 : 1));
  const from = after === null ? 0 : all.findIndex(({ key }) => key === after) + 1;
  if (after !== null && from === 0) return refuse("position_malformed");
  const page = all.slice(from, from + limit);
  return accept({
    items: page.map(({ noticed }) => noticed),
    next: from + limit < all.length ? (page.at(-1)?.key ?? null) : null,
  });
}

// ---- evaluation ----

/** A moment a fact starts or ends, with the event it is read from, where it is an event that gives it. */
type Moment = { readonly at: When; readonly event: string | null };

/** A fact at one end: the row it is and its owner, the sector read for it, its counterparties (one at most, but for an
 *  event), the moments it starts and ends (`null` where not read), and, for an event, that the person holds the role in
 *  it. */
type EndFact = Input & {
  readonly rests: readonly SectorFound[];
  readonly counterparties: readonly string[];
  readonly start: Moment | null;
  readonly end: Moment | null;
  readonly held?: { readonly event: string; readonly person: string; readonly role: Role };
};

/** The moment of an event as an evaluation places it. The run places one put off or canceled at the day it holds, since
 *  that may be said by what a reader may not see: whether the event gives its day is judged for each (`foundFor`). */
// canon:m3nb22 — A count is a disclosure
const momentOf = (event: Event, by: "run" | "reader"): When | null =>
  by === "run" ? (event.when as When | null) : whenOf(event);

/** A line's bound as an evaluation reads it, or `null`. */
function boundMoment(
  state: ChecksState,
  ctx: CallContext,
  { valid }: Line["valid"],
  side: "from" | "to",
  by: "run" | "reader",
): Moment | null {
  const bound: unknown = valid[side];
  const precision = valid.precision ?? "day";
  if (typeof bound === "string") {
    const at = precision === "instant" ? bound : ({ value: bound, precision, zone: valid.zone ?? "UTC" } as DateTime);
    return { at, event: null };
  }
  if (!isObject(bound)) return null;
  const event = eventOf(state.time, ctx, bound.event);
  const at = event.ok ? momentOf(event.value, by) : null;
  return event.ok && at !== null ? { at, event: event.value.id } : null;
}

/** The most facts of one kind a check reads of one entity: lines, events or money. */
const FACTS_READ = 500;

/** One read of an entity's facts: lines of some kinds, events, or money on one side. */
type FactsRead =
  | { readonly lines: readonly LineKind[]; readonly direction: "from" | "both" }
  | { readonly events: true }
  | { readonly money: "payer" | "payee" };

/** A read cut at `FACTS_READ`, with whose facts it read. */
type Cut = { readonly entity: string; readonly read: FactsRead };

/** The entity's lines of the kinds, as far as a check reads them, and whether the call sees more. */
const linesHeld = (
  state: ChecksState,
  ctx: CallContext,
  entity: string,
  kinds: readonly LineKind[],
  direction: "from" | "both",
) =>
  must(
    linesConcerning(state.organisations, ctx, entity as Id<string>, kinds, direction, FACTS_READ),
    "a read of an entity's lines",
  );

/** The reads of one unit that were cut, each once; and by whom it is evaluated: the run, which finds what any reader may
 *  be told, or a reader, by whose own sight it is walked again. */
class Cuts {
  readonly held = new Set<string>();
  readonly by: "run" | "reader";

  constructor(by: "run" | "reader") {
    this.by = by;
  }

  add(entity: string, read: FactsRead): void {
    const cut: Cut = { entity, read };
    this.held.add(canonicalJson(cut as unknown as JsonValue));
  }

  /** The entity's lines of the kinds, in the order recorded, as far as a check reads them. */
  lines(
    state: ChecksState,
    ctx: CallContext,
    entity: string,
    kinds: readonly LineKind[],
    direction: "from" | "both",
  ): readonly Line[] {
    const read = linesHeld(state, ctx, entity, kinds, direction);
    if (read.more) this.add(entity, { lines: kinds, direction });
    return read.lines;
  }
}

/** Whether the read, made by the call, would be cut too: whoever sees no more than was read is not told that there is
 *  more. */
// canon:m3nb22 — A count is a disclosure
function cutFor(state: ChecksState, ctx: CallContext, { entity, read }: Cut): boolean {
  if ("lines" in read) return linesHeld(state, ctx, entity, read.lines, read.direction).more;
  if ("events" in read) {
    const events = eventsConcerning(state.time, ctx, entity, null, EVENTS_CONCERNING_MAX);
    return events.ok && events.value.truncated;
  }
  const facts = factsOfParty(state.money, ctx, entity as EntityId, read.money, null, FACTS_READ);
  return facts.ok && facts.value.more;
}

/** Whether a unit of the check's pass, walked again as the call sees what it reads, makes the read and finds it cut: an
 *  entity reached only through what the call may not see is not reached. */
// canon:m3nb22 — A count is a disclosure
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function leadsTo(state: ChecksState, ctx: CallContext, check: InterestCheck, person: string, cut: string): boolean {
  if (entityAt(state, ctx, person) === null) return false;
  const cuts = new Cuts("reader");
  evaluate(state, ctx, check, person, cuts);
  return cuts.held.has(cut);
}

/** The entities some of whose facts the checks shown for the project did not read in the last completed pass, as far as
 *  the call sees that there are more and what led the check to them, each check's in the order of their ids. */
function cutsFor(state: ChecksState, ctx: CallContext, project: string): readonly CheckCut[] {
  const answered: CheckCut[] = [];
  const held = state.rows(sql`SELECT DISTINCT check_id, version FROM ${CHECK_CUT} WHERE held = 1 ORDER BY check_id`);
  for (const { check_id, version } of held) {
    const row = versionsOf(state, text(check_id)).find((one) => one.version === version);
    const check = row === undefined ? null : checkOf(state, row);
    if (check === null || check.gate === null || !switchedOn(state, check.id, project)) continue;
    const of = new Set<EntityId>();
    for (const one of state.rows(
      sql`SELECT DISTINCT cut FROM ${CHECK_CUT} WHERE check_id = ${check.id} AND version = ${check.version} AND held = 1 ORDER BY cut`,
    )) {
      const read = text(one.cut);
      const cut = json<Cut>(read);
      // Asked first of the read alone, since what led to it takes a walk for each person who did.
      if (of.has(cut.entity as EntityId) || !cutFor(state, ctx, cut)) continue;
      const led = state.rows(
        sql`SELECT person FROM ${CHECK_CUT} WHERE check_id = ${check.id} AND version = ${check.version} AND cut = ${read} AND held = 1 ORDER BY person`,
      );
      if (led.some(({ person }) => leadsTo(state, ctx, check, text(person), read))) of.add(cut.entity as EntityId);
    }
    if (of.size > 0) answered.push({ check: check.id, version: check.version, of: [...of] });
  }
  return answered;
}

/** The sector asked of an entity, with the acts that set its own as the call sees them, the earliest first. */
// canon:kk7x03 — Every organization carries a sector from a closed list
const sectorOf = (state: ChecksState, ctx: CallContext, entity: EntityId, sector: Sector): SectorFound => ({
  entity,
  sector,
  acts: sectorsFor(state.organisations, ctx, entity)
    .map((one) => {
      const by = one.basis?.document ?? null;
      return { act: `${one.at} ${one.sector} ${by}`, by, holds: one.sector === sector };
    })
    .reverse(),
});

/** The facts at one end for an entity, as the call reads them: the scheduler's, or a reader's whose sight is asked. */
function factsAt(state: ChecksState, ctx: CallContext, entity: string, end: CheckEnd, cuts: Cuts): readonly EndFact[] {
  if ("line" in end) {
    const out: EndFact[] = [];
    for (const line of cuts.lines(state, ctx, entity, [end.line], "from")) {
      const sector = end.sector === null ? null : sectorOf(state, ctx, line.to.entity, end.sector);
      // The act that governs for a reader may not be the latest held, so the run takes the line up where any act sets the
      // sector, and each reader is told by those they see.
      const isAsked =
        sector === null ||
        (cuts.by === "run" ? sector.acts.some(({ holds }) => holds) : sectorHolds(sector, () => true));
      if (!isAsked) continue;
      out.push({
        id: line.id,
        owner: "line",
        rests: sector === null ? [] : [sector],
        counterparties: [line.to.entity],
        start: boundMoment(state, ctx, line.valid, "from", cuts.by),
        end: boundMoment(state, ctx, line.valid, "to", cuts.by),
      });
    }
    return out;
  }
  if ("eventRole" in end) {
    // Read synchronously: time's op for the same admits no scheduler.
    const role = end.eventRole;
    const read = eventsConcerning(state.time, ctx, entity, null, EVENTS_CONCERNING_MAX);
    if (!read.ok) return [];
    if (read.value.truncated) cuts.add(entity, { events: true });
    return read.value.events
      .filter((event) => holdsRole(state, ctx, event, entity, role))
      .map((event) => {
        const when = momentOf(event, cuts.by);
        const placed = when === null ? null : { at: when, event: event.id };
        return {
          id: event.id,
          owner: "event" as const,
          rests: [],
          counterparties: othersIn(state, ctx, event, entity),
          start: placed,
          end: placed,
          held: { event: event.id, person: entity, role },
        };
      });
  }
  const read = factsOfParty(state.money, ctx, entity as EntityId, end.side, null, FACTS_READ);
  if (!read.ok) return [];
  if (read.value.more) cuts.add(entity, { money: end.side });
  return read.value.facts
    .filter((fact) => fact.kind === end.money && fact.withdrawn === null)
    .map((fact) => {
      const other = end.side === "payer" ? fact.payee : fact.payer;
      // A fiscal period not yet determined places the fact at no moment, so no order is read from it.
      const period = fact.period.period as DateTime | null;
      const placed = period === null ? null : { at: period, event: null };
      return {
        id: fact.id,
        owner: "money" as const,
        rests: [],
        counterparties: other.stated && other.entity !== null ? [other.entity] : [],
        start: placed,
        end: placed,
      };
    });
}

/** Whether the second fact follows the first as the order asks: the first's end before the second's start, and
 *  every reading of the gap within the days asked, counted on local days. What civil time does not settle is no match. */
function ordered(first: EndFact, second: EndFact, order: CheckCondition["order"]): boolean {
  if (order === null || !order.after) return true;
  if (first.end === null || second.start === null) return false;
  if (compare(first.end.at, second.start.at) !== "before") return false;
  if (order.withinDays === null) return true;
  const gap = span(first.end.at, second.start.at, { unit: "days" });
  return "max" in gap && gap.max <= order.withinDays;
}

/** Lines one after another that lead from one entity to another, with what a reader must see to see them all: the
 *  documents they rest on and the events that bound them. */
type Path = { readonly lines: Lines; readonly needs: readonly string[] };

const HERE: Path = { lines: [], needs: [] };

/** The path with one more line. */
function along(path: Path, line: Line): Path {
  const { from, to } = line.valid.valid;
  const events = [from, to].flatMap((bound: unknown) => (isObject(bound) ? [text(bound.event)] : []));
  const documents = "passage" in line.basis ? [line.basis.passage.document as string] : [];
  return { lines: [...path.lines, line.id], needs: [...new Set([...path.needs, ...documents, ...events])] };
}

/** Adds the path to those that lead to the same place, unless whoever sees it sees one before it; answers whether it was
 *  added. Of what is kept, each reader is told by the first they see, which is the one they would be told by were
 *  nothing held that they may not see. */
// canon:m3nb22 — A count is a disclosure
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function kept(paths: Path[], path: Path): boolean {
  if (paths.some(({ needs }) => needs.every((id) => path.needs.includes(id)))) return false;
  paths.push(path);
  return true;
}

/** The paths joining two counterparties, none where nothing does: they are the same one where no kinds are named; else a
 *  standing line of the kinds from the first (or the body it is a post in or part of) to the second. */
function joinOf(
  state: ChecksState,
  ctx: CallContext,
  a: string,
  b: string,
  join: readonly LineKind[] | null,
  cuts: Cuts,
): readonly Path[] {
  if (join === null) return a === b ? [HERE] : [];
  const starts = [{ start: a, path: HERE }];
  for (const line of cuts.lines(state, ctx, a, ["post_in", "part_of"], "from"))
    starts.push({ start: line.to.entity, path: along(HERE, line) });
  const paths: Path[] = [];
  const joining = new Map<string, readonly Line[]>();
  // Each start is read, whichever joins, so that a cut found does not turn on a line some reader may not see.
  for (const { start, path } of starts) {
    const lines =
      joining.get(start) ?? cuts.lines(state, ctx, start, join, "from").filter((one) => one.to.entity === b);
    joining.set(start, lines);
    for (const line of lines) kept(paths, along(path, line));
  }
  return paths;
}

/** The people reached from a person through at most `hops` standing "related to" and "associate of" lines, each with
 *  the paths that lead there, the shortest first and then in the order recorded. */
function reach(
  state: ChecksState,
  ctx: CallContext,
  person: string,
  hops: number,
  cuts: Cuts,
): ReadonlyMap<string, readonly Path[]> {
  const reached = new Map<string, Path[]>([[person, [HERE]]]);
  let frontier = [{ one: person, path: HERE }];
  for (let hop = 0; hop < hops; hop += 1) {
    const next: typeof frontier = [];
    const read = new Map<string, readonly Line[]>();
    for (const { one, path } of frontier) {
      const lines = read.get(one) ?? cuts.lines(state, ctx, one, HOP_KINDS, "both");
      read.set(one, lines);
      for (const line of lines) {
        const from = "entity" in line.from ? line.from.entity : null;
        const other = from === one ? line.to.entity : from;
        if (other === null) continue;
        const paths = reached.get(other) ?? [];
        reached.set(other, paths);
        const further = along(path, line);
        if (kept(paths, further)) next.push({ one: other, path: further });
      }
    }
    frontier = next;
  }
  return reached;
}

/** The most one read of the people lines lead from, or of the registry, takes. */
const LISTED_BATCH = 1000;

/** Every person from whom a standing line leads: a line at the first end can be nobody else's. */
function peopleOfLines(state: ChecksState, ctx: CallContext): readonly string[] {
  const out: string[] = [];
  let after: string | null = null;
  do {
    const page: Page<EntityId> = must(
      peopleWithLines(state.organisations, ctx, after, LISTED_BATCH),
      "a read of the people lines lead from",
    );
    out.push(...page.items);
    after = page.next;
  } while (after !== null);
  return out;
}

/** Every person registered: an event or a money fact may name one from whom no line leads. */
function everyPerson(state: ChecksState, ctx: CallContext): readonly string[] {
  const out: string[] = [];
  let after: string | null = null;
  do {
    const page: Page<Entity> = must(entitiesListed(state.entities, ctx, after, LISTED_BATCH), "a read of the registry");
    for (const one of page.items) if (one.kind === "person") out.push(one.id);
    after = page.next;
  } while (after !== null);
  return out;
}

/** A unit of the checks' pass: one check version over one person, keyed so units sort by check, then version. */
const unitKey = (check: InterestCheck, person: string): string =>
  `${check.id}|${String(check.version).padStart(9, "0")}|${person}`;

/** A result found: the inputs it cites, the sectors read for them, and each way it was found. */
type Found = {
  readonly inputs: readonly Input[];
  readonly rests: readonly SectorFound[];
  readonly ways: readonly WayFound[];
};

/** What the first or the second fact of a match was read to say of the counterparty it is joined by and, in an order, of
 *  the moment it is placed at; nothing where no event says it. */
function sayings(fact: EndFact, counterparty: string, placed: Moment | null, isOrdered: boolean): readonly Saying[] {
  const { held } = fact;
  return [
    ...(held === undefined ? [] : [held, { event: held.event, person: held.person, counterparty }]),
    ...(isOrdered && placed !== null && placed.event !== null ? [{ event: placed.event, at: placed.at }] : []),
  ];
}

/** One check over one person, as the call sees what it reads: the facts of its first end, each result found, by its
 *  inputs, with every way it was found, and in `cuts` each read that was cut. */
function evaluate(
  state: ChecksState,
  ctx: CallContext,
  check: InterestCheck,
  person: string,
  cuts: Cuts,
): { readonly firsts: readonly EndFact[]; readonly found: readonly Found[] } {
  const condition = check.condition;
  const firsts = factsAt(state, ctx, person, condition.from, cuts);
  const found = new Map<string, Found>();
  const isOrdered = condition.order?.after === true;
  const joins = new Map<string, readonly Path[]>();
  const joined = (a: string, b: string): readonly Path[] => {
    const key = `${a} ${b}`;
    const known = joins.get(key);
    if (known !== undefined) return known;
    const read = joinOf(state, ctx, a, b, condition.join, cuts);
    joins.set(key, read);
    return read;
  };
  const line = (id: string) => ({ owner: "line" as const, id });
  if (firsts.length > 0)
    for (const [other, paths] of reach(state, ctx, person, condition.hops, cuts)) {
      const seconds = factsAt(state, ctx, other, condition.to, cuts);
      for (const first of firsts)
        for (const second of seconds) {
          if (first.id === second.id || !ordered(first, second, condition.order)) continue;
          for (const a of first.counterparties)
            for (const b of second.counterparties) {
              const says = [...sayings(first, a, first.end, isOrdered), ...sayings(second, b, second.start, isOrdered)];
              const rests = new Map(
                [...first.rests, ...second.rests].map((one) => [`${one.entity} ${one.sector}`, one]),
              );
              const joining = joined(a, b);
              for (const [i, via] of paths.entries())
                for (const [j, join] of joining.entries()) {
                  const inputs = [
                    { owner: first.owner, id: first.id },
                    ...via.lines.map(line),
                    { owner: second.owner, id: second.id },
                    ...join.lines.map(line),
                  ];
                  const key = canonicalJson(inputs);
                  const before = [...paths.slice(0, i), ...joining.slice(0, j)].map(({ lines }) => lines);
                  const ways = [...(found.get(key)?.ways ?? []), { says, before }];
                  found.set(key, { inputs, rests: [...rests.values()], ways });
                }
            }
        }
    }
  return { firsts, found: [...found.values()] };
}

/** Evaluates every check's current version, and each that was as the pass began or has been since, so that none is left
 *  evaluated in part, over the people the record holds (those from whom a line leads, or, where the
 *  first end is an event or money, every person registered), one check and person per unit of a pass, within its budget,
 *  resuming where the last firing stopped: each match held once, stamped with the pass, with since when each thing it
 *  rests on was read; and each version's denominator counted (the people holding a fact of its first end, each kept with
 *  those facts, so that a reader's count leaves out what they may not see) and kept as the pass ends, when the results
 *  it did not raise again are removed. A read of one entity's facts cut at `FACTS_READ` is kept beside the results,
 *  likewise as the pass ends. Reads only what the record holds, through the owners' reads; never a declared tie or a
 *  source link. Answers whether the pass ended. */
// canon:v36r0q — The machine runs interest checks on its own over what the record already holds, and fetches nothing
// canon:h98657 — A check's results go to their own table, never stored on the person
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
export function runChecks(state: ChecksState, ctx: CallContext, began: number): Promise<boolean> {
  const byKey = new Map<string, { check: InterestCheck; person: string }>();
  return runPass(state, ctx, began, {
    name: CONSUMER,
    mark: () => linesMark(state.organisations),
    raised: () => Number(state.rows(sql`SELECT MAX(pass) AS last FROM ${CHECK_RESULT}`)[0]?.last ?? 0),
    begin: (tx) => {
      const versions = Object.fromEntries(currentChecks(state).map(({ id, version }) => [id, version]));
      runIn(tx, sql`UPDATE ${RUN} SET checks = ${JSON.stringify(versions)} WHERE name = ${CONSUMER}`);
      runIn(tx, sql`UPDATE ${CHECK_COUNT} SET found = NULL`);
      runIn(tx, sql`UPDATE ${CHECK_CUT} SET found = 0`);
    },
    units: () => {
      const [run] = state.rows(sql`SELECT checks FROM ${RUN} WHERE name = ${CONSUMER}`);
      const began = json<Readonly<Record<string, number>>>(run?.checks ?? "{}");
      const checks = state
        .rows(sql`SELECT * FROM ${CHECK_VERSION} ORDER BY check_id, version`)
        .filter((row) => Number(row.version) >= (began[text(row.check_id)] ?? 1))
        .map((row) => checkOf(state, row));
      const fromLine = (check: InterestCheck): boolean => "line" in check.condition.from;
      const named = checks.some(fromLine) ? peopleOfLines(state, ctx) : [];
      const every = checks.every(fromLine) ? [] : everyPerson(state, ctx);
      for (const check of checks)
        for (const person of fromLine(check) ? named : every) byKey.set(unitKey(check, person), { check, person });
      return [...byKey.keys()];
    },
    unit: async (key, pass) => {
      const { check, person } = byKey.get(key) as { check: InterestCheck; person: string };
      const cuts = new Cuts("run");
      const { firsts, found } = evaluate(state, ctx, check, person, cuts);
      const at = state.now();
      return (tx) => {
        for (const { inputs, rests, ways } of found) {
          const result = resultKey(check.id, check.version, inputs);
          const [held] = runIn(tx, sql`SELECT rests, ways FROM ${CHECK_RESULT} WHERE result_key = ${result}`);
          const sectors = sectorsRead(held === undefined ? [] : json(held.rests), rests, at);
          const read = waysRead(state, ctx, held === undefined ? [] : json(held.ways), ways, at, pass);
          const stale = read.some((way) => way.pass !== pass) ? 1 : 0;
          runIn(
            tx,
            sql`INSERT INTO ${CHECK_RESULT} (result_key, check_id, version, inputs, rests, ways, made_at, pass, stale) VALUES (${result}, ${check.id}, ${check.version}, ${JSON.stringify(inputs)}, ${JSON.stringify(sectors)}, ${JSON.stringify(read)}, ${at}, ${pass}, ${stale}) ON CONFLICT (result_key) DO UPDATE SET rests = excluded.rests, ways = excluded.ways, pass = excluded.pass, stale = excluded.stale`,
          );
        }
        for (const cut of cuts.held)
          runIn(
            tx,
            sql`INSERT INTO ${CHECK_CUT} (check_id, version, cut, person, held, found) VALUES (${check.id}, ${check.version}, ${cut}, ${person}, 0, 1) ON CONFLICT (check_id, version, cut, person) DO UPDATE SET found = 1`,
          );
        if (firsts.length === 0) return;
        const facts = canonicalJson(
          firsts.map(
            ({ owner, id, rests, held }): Counted => ({
              owner,
              id,
              rests,
              ...(held === undefined ? {} : { says: held }),
            }),
          ) as unknown as JsonValue,
        );
        runIn(
          tx,
          sql`INSERT INTO ${CHECK_COUNT} (check_id, version, person, facts, found) VALUES (${check.id}, ${check.version}, ${person}, NULL, ${facts}) ON CONFLICT (check_id, version, person) DO UPDATE SET found = excluded.found`,
        );
      };
    },
    end: (tx, pass) => {
      runIn(tx, sql`DELETE FROM ${CHECK_RESULT} WHERE pass < ${pass}`);
      for (const { seq, ways } of runIn(tx, sql`SELECT seq, ways FROM ${CHECK_RESULT} WHERE stale = 1`)) {
        const found = json<readonly Way[]>(ways).filter((way) => way.pass === pass);
        runIn(
          tx,
          sql`UPDATE ${CHECK_RESULT} SET ways = ${JSON.stringify(found)}, stale = 0 WHERE seq = ${Number(seq)}`,
        );
      }
      runIn(tx, sql`DELETE FROM ${CHECK_CUT} WHERE found = 0`);
      runIn(tx, sql`UPDATE ${CHECK_CUT} SET held = 1`);
      runIn(tx, sql`DELETE FROM ${CHECK_COUNT} WHERE found IS NULL`);
      runIn(tx, sql`UPDATE ${CHECK_COUNT} SET facts = found`);
    },
  });
}

/** How long the checks wait before running again where no line or sector changed: events and money facts change in their
 *  own packages, which tell nothing here of it. */
const CHECKS_EVERY_MS = 60 * 60 * 1000;

/** The name the run is registered and kept under. */
const CONSUMER = "interest-checks";

/** The consumer `interest-checks`. */
export function checksConsumer(state: ChecksState): ConsumerSpec {
  return periodic(
    state,
    CONSUMER,
    60,
    CHECKS_EVERY_MS,
    () => state.rows(sql`SELECT 1 AS c FROM ${CHECK_VERSION} LIMIT 1`).length > 0,
    () => linesMark(state.organisations),
    (ctx, began) => runChecks(state, ctx, began),
  );
}
