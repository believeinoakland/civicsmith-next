// Interest checks: data-defined conditions over the lines, events and money facts the record already holds, run by the
// machine on its own within its budget, fetching nothing; their results held apart and reaching members only as
// "Noticed", only from a version whose gate is recorded, never from members' declared ties or source links.
import { compare, type DateTime, span, type When } from "@civicsmith/found-civil-time";
import { canonicalJson, type Id, type Instant, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import type { ConsumerSpec } from "@civicsmith/kernel-scheduler";
import { type Actor, allocateId, append, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { type Entity, type EntityId, entitiesListed, type Page } from "@civicsmith/substrate-entities";
import { factOf, factsOfParty, type MoneyFact, type MoneyKind } from "@civicsmith/substrate-money";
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
  type EventKind,
  eventIdsConcerning,
  eventListed,
  eventOf,
  eventsConcerning,
  noHypothesisCited,
  type Role,
} from "@civicsmith/substrate-time";
import type { CheckCondition, CheckEnd, CheckId, CheckNoticed, InterestCheck, InterestChecks } from "../contract.ts";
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
import { type EndName, fieldTold, textTold } from "./facts.ts";
import { accept, must, refuse } from "./outcome.ts";
import { periodic, runPass, type Segment } from "./passes.ts";
import { isObject, json, keysAre, memberReason, memberText, NAME_MAX, pageLimit, stringsIn, text } from "./shapes.ts";
import { ChecksState, runIn } from "./state.ts";
import { CHECK_COUNT, CHECK_GATE, CHECK_RESULT, CHECK_SWITCH, CHECK_VERSION, RUN } from "./tables.ts";
import {
  actSeen,
  earliest,
  goneOf,
  holdsRole,
  type Leg,
  type LegRead,
  latest,
  legsRead,
  linesSince,
  linesTold,
  othersIn,
  type RestsOn,
  type Saying,
  type SectorFound,
  sayingsRead,
  saysTo,
  sectorHolds,
  sectorsRead,
  type Way,
  waySince,
} from "./told.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** The kinds a check hops through, at most two hops. */
// canon:jwnkvm — A check is data-defined, naming line kinds and reaching at most two hops through "related to" and "associate of"
const HOP_KINDS: readonly LineKind[] = ["related_to", "associate_of"];

/** Time's roles and kinds of event, money's kinds and organisations' sectors, as their contracts' types close them: keyed by every member of the type, so a value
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

const EVENT_KIND_KEYS: Readonly<Record<EventKind, true>> = {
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
const EVENT_KINDS = Object.keys(EVENT_KIND_KEYS) as readonly EventKind[];

/** One end from outside, or why it is refused, with which of its words is off its list. */
function readEnd(
  end: EndName,
  value: unknown,
): Outcome<CheckEnd, "arguments_malformed" | "vocabulary_unknown", OffendingItems> {
  if (!isObject(value)) return refuse("arguments_malformed");
  if (keysAre(value, ["line", "sector"])) {
    if (!oneOf(LINE_KINDS, value.line)) return refuse("vocabulary_unknown", fieldTold(`${end}_line`));
    if (value.sector !== null && !oneOf(SECTORS, value.sector))
      return refuse("vocabulary_unknown", fieldTold(`${end}_sector`));
    return accept({ line: value.line, sector: value.sector });
  }
  if (keysAre(value, ["eventRole"]))
    return oneOf(ROLES, value.eventRole)
      ? accept({ eventRole: value.eventRole })
      : refuse("vocabulary_unknown", fieldTold(`${end}_event_role`));
  if (keysAre(value, ["money", "side"])) {
    if (!oneOf(MONEY_KINDS, value.money)) return refuse("vocabulary_unknown", fieldTold(`${end}_money`));
    if (value.side !== "payer" && value.side !== "payee") return refuse("vocabulary_unknown", fieldTold(`${end}_side`));
    return accept({ money: value.money, side: value.side });
  }
  return refuse("arguments_malformed");
}

/** A condition from outside, or why it is refused: of no shape (`arguments_malformed`), naming a kind, sector, role or
 *  money kind off its list (`vocabulary_unknown`), or reaching more than two hops, or an order within days that need
 *  not follow (`condition_refused`). */
// canon:jwnkvm — A check is data-defined, naming line kinds and reaching at most two hops through "related to" and "associate of"
export function readCondition(
  value: unknown,
): Outcome<CheckCondition, "arguments_malformed" | "vocabulary_unknown" | "condition_refused", OffendingItems> {
  if (!isObject(value) || !keysAre(value, ["from", "to", "join", "order", "hops"]))
    return refuse("arguments_malformed");
  const from = readEnd("from", value.from);
  if (!from.ok) return from;
  const to = readEnd("to", value.to);
  if (!to.ok) return to;
  let join: LineKind[] | null = null;
  if (value.join !== null) {
    if (!Array.isArray(value.join) || value.join.length === 0) return refuse("arguments_malformed");
    if (!value.join.every((kind) => oneOf(LINE_KINDS, kind))) return refuse("vocabulary_unknown", fieldTold("join"));
    join = value.join as LineKind[];
  }
  let order: CheckCondition["order"] = null;
  if (value.order !== null) {
    const o = value.order;
    if (!isObject(o) || !keysAre(o, ["after", "withinDays"]) || typeof o.after !== "boolean")
      return refuse("arguments_malformed");
    if (o.withinDays !== null && !(Number.isInteger(o.withinDays) && Number(o.withinDays) > 0))
      return refuse("arguments_malformed");
    if (!o.after && o.withinDays !== null) return refuse("condition_refused");
    order = { after: o.after, withinDays: o.withinDays as number | null };
  }
  if (typeof value.hops !== "number" || !Number.isInteger(value.hops)) return refuse("arguments_malformed");
  if (value.hops < 0 || value.hops > 2) return refuse("condition_refused");
  return accept({ from: from.value, to: to.value, join, order, hops: value.hops as 0 | 1 | 2 });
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
  if (name === null) return refuse("text_malformed", textTold("name", args.value.name, NAME_MAX));
  const denominator = memberText(args.value.denominator);
  if (denominator === null) return refuse("text_malformed", textTold("denominator", args.value.denominator));
  const reason = memberReason(args.value.reason);
  if (reason === null) return refuse("text_malformed", textTold("reason", args.value.reason));
  const prior = args.value.check === null ? null : versionsOf(state, args.value.check)[0];
  if (prior === undefined) return refuse("check_unknown");
  const read = readCondition(args.value.condition);
  if (!read.ok) return read;
  const condition = read.value;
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
    sql`SELECT person, facts FROM ${CHECK_COUNT} WHERE check_id = ${check} AND version = ${version} AND facts IS NOT NULL`,
  );
  if (counted.length === 0) return null;
  const seen = new Set<string>();
  for (const row of counted) {
    if (seen.has(text(row.person))) continue;
    const isSeen = json<readonly Counted[]>(row.facts).some(
      (fact) =>
        fact.rests.every((sector) => sectorHolds(sector, (act) => actSeen(state, ctx, act))) &&
        inputSeen(state, ctx, fact) &&
        (fact.says === undefined || saysTo(state, ctx, fact.says)),
    );
    if (isSeen) seen.add(text(row.person));
  }
  return seen.size;
}

/** A result's key, which is its place in a page: its check, its version and the facts it cites, in the order cited, all of
 *  which whoever is shown it is told. Keys sort by the check, then by the first fact cited. */
const resultKey = (check: string, version: number, derivation: readonly string[]): string =>
  canonicalJson({ check, version, derivation });

/** The check and the first fact that a position from outside names, or `null` where it is of no form a page answers. */
function positionRead(value: string): { readonly check: string; readonly first: string } | null {
  try {
    const key = JSON.parse(value) as unknown;
    if (!isObject(key) || !keysAre(key, ["check", "version", "derivation"])) return null;
    const first: unknown = Array.isArray(key.derivation) ? key.derivation[0] : null;
    return typeof key.check === "string" && typeof first === "string" ? { check: key.check, first } : null;
  } catch {
    return null;
  }
}

/** Whether the call reads what the checks noticed for a project: it sees the project, or it administers. */
const readsFor = (ctx: CallContext, project: string): boolean => seesProject(ctx, project) || ctx.sight.administers;

/** Whether a check's version is shown for a project: its gate is recorded, and it is switched on there. */
// canon:1y88pg — No check is shown before its false-alarm rate is measured on a known set
const shownFor = (state: ChecksState, check: string, version: number, project: string): boolean =>
  gateOf(state, check, version) !== null && switchedOn(state, check, project);

/** The most rows that one read of what the checks noticed takes: what follows is read after it. */
const ROWS_READ = 100;

/** A place among the rows of what the checks noticed, in the order they are read in. */
type RowPlace = readonly [check: string, first: string, version: number, second: string, way: string, part: number];

/** The rows of what the checks noticed that come after the place: all of them, or those of one version of its check. */
function* resultRows(state: ChecksState, from: RowPlace, only: number | null): Generator<Row> {
  let place = from;
  for (let more = true; more; ) {
    const [check, first, version, second, way, part] = place;
    const rows = state.rows(
      only === null
        ? sql`SELECT * FROM ${CHECK_RESULT} WHERE (check_id, first_id, version, second_id, way, part) > (${check}, ${first}, ${version}, ${second}, ${way}, ${part}) ORDER BY check_id, first_id, version, second_id, way, part LIMIT ${ROWS_READ}`
        : sql`SELECT * FROM ${CHECK_RESULT} WHERE check_id = ${check} AND version = ${only} AND (first_id, version, second_id, way, part) > (${first}, ${version}, ${second}, ${way}, ${part}) ORDER BY check_id, first_id, version, second_id, way, part LIMIT ${ROWS_READ}`,
    );
    yield* rows;
    const last = rows.at(-1);
    more = last !== undefined && rows.length === ROWS_READ;
    if (last !== undefined)
      place = [
        text(last.check_id),
        text(last.first_id),
        Number(last.version),
        text(last.second_id),
        text(last.way),
        Number(last.part),
      ];
  }
}

/** The rows one after another that share a key, together. */
function* together(rows: Iterable<Row>, keyOf: (row: Row) => string): Generator<readonly [Row, ...Row[]]> {
  let group: [Row, ...Row[]] | null = null;
  for (const row of rows) {
    if (group !== null && keyOf(group[0]) === keyOf(row)) group.push(row);
    else {
      if (group !== null) yield group;
      group = [row];
    }
  }
  if (group !== null) yield group;
}

/** What a column holds of one way, over the rows given of it, in the order of their parts. */
const heldIn = <T>(parts: readonly Row[], column: string): readonly T[] =>
  parts.flatMap((row) => json<readonly T[]>(row[column]));

/** One of the two records of a match as its row holds it, with whom it joins: the entity the fact is read for, and the
 *  counterparty; nothing in a row that no run has written since these were held. */
type End = Input & { readonly of?: readonly string[] };

/** A result as a call is told it, with its key, and what it rests on, by which what went is asked once it is shown. */
type Told = {
  readonly key: string;
  readonly noticed: Omit<CheckNoticed, "removed">;
  readonly rests: RestsOn;
};

/** Judges, for one call, the rows of two records that a check's version matched: each result as the call is told it, one
 *  for each way that it sees, by the first lines that it sees of those by which the way holds; none where it may not see
 *  both records, or a way they were found to match, or lines by which it holds, or where a sector is not the one asked
 *  by the acts it sees. */
// canon:pkvndx — A result reaches members as "Noticed", a labeled hypothesis with its derivation and denominator, never a "conflict"
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function judging(state: ChecksState, ctx: CallContext): (rows: readonly [Row, ...Row[]]) => readonly Told[] {
  const now = state.now();
  const known = new Map<string, boolean>();
  const sees = (input: Input): boolean => {
    const isSeen = known.get(input.id) ?? inputSeen(state, ctx, input);
    known.set(input.id, isSeen);
    return isSeen;
  };
  const seesLine = (id: string): boolean => sees({ owner: "line", id });
  const versions = new Map<string, { readonly denominator: string; readonly counted: number | null }>();
  const versionTold = (check: string, version: number) => {
    const key = `${check} ${version}`;
    const [defined] = versions.has(key)
      ? []
      : state.rows(sql`SELECT denominator FROM ${CHECK_VERSION} WHERE check_id = ${check} AND version = ${version}`);
    const told = versions.get(key) ?? {
      denominator: text(defined?.denominator ?? ""),
      counted: countedFor(state, ctx, check, version),
    };
    versions.set(key, told);
    return told;
  };
  return (rows) => {
    const check = text(rows[0].check_id) as CheckId;
    const version = Number(rows[0].version);
    const [first, second] = json<readonly [Input, Input]>(rows[0].ends);
    if (!sees(first) || !sees(second)) return [];
    const seen = [...together(rows, (row) => text(row.way))].flatMap((parts) => {
      const way: Way = {
        raised: text(parts[0].made_at) as Instant,
        rests: heldIn(parts, "rests"),
        says: heldIn(parts, "says"),
        paths: heldIn(parts, "paths"),
        joins: heldIn(parts, "joins"),
      };
      const since = waySince(state, ctx, way, now);
      const joined = heldIn<End>([parts[0]], "ends").flatMap(({ of }) => of ?? []);
      return since === null ? [] : [{ ...way, since, joined }];
    });
    const told = new Map<string, Told>();
    for (const { paths, joins } of seen) {
      const [path, join] = [linesTold(paths, seesLine), linesTold(joins, seesLine)];
      if (path === null || join === null) continue;
      const derivation = [first.id, ...path, second.id, ...join] as Id<string>[];
      const key = resultKey(check, version, derivation);
      if (told.has(key)) continue;
      // Every way that the call sees and that holds by these lines says when a run raised the result, though it be told
      // of that way by lines before these.
      const holding = seen.flatMap((way) => {
        const [by, met] = [linesSince(way.paths, path), linesSince(way.joins, join)];
        return by === null || met === null ? [] : [{ way, found: latest([way.since, by, met]) }];
      });
      const cited = [first, second].filter(({ owner }) => owner === "event").map(({ id }) => id);
      told.set(key, {
        key,
        noticed: {
          ...{ check, version, derivation, ...versionTold(check, version) },
          found: earliest(holding.map(({ found }) => found)),
        },
        rests: {
          joined: holding.flatMap(({ way }) => way.joined),
          sectors: holding.flatMap(({ way }) => way.rests.map(({ entity }) => entity)),
          events: [...cited, ...holding.flatMap(({ way }) => way.says.map(({ saying }) => saying.event))],
        },
      });
    }
    return [...told.values()];
  };
}

/** What the checks shown for the project noticed, as the call is told it, in the order of the results' keys, from the
 *  place on. */
function* toldFor(
  state: ChecksState,
  ctx: CallContext,
  project: string,
  from: RowPlace,
  only: number | null,
): Generator<Told> {
  const judge = judging(state, ctx);
  const shown = new Map<string, boolean>();
  const isShown = (check: string, version: number): boolean => {
    const key = `${check} ${version}`;
    const known = shown.get(key) ?? shownFor(state, check, version, project);
    shown.set(key, known);
    return known;
  };
  const firstOf = (row: Row): string => `${text(row.check_id)} ${text(row.first_id)}`;
  const pairs = together(
    resultRows(state, from, only),
    (row) => `${firstOf(row)} ${Number(row.version)} ${text(row.second_id)}`,
  );
  let first = "";
  let told: Told[] = [];
  // Keys sort by the check and the first fact, as the rows do, and beyond these by the lines that each reader is told.
  const inOrder = (): readonly Told[] => told.sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));
  for (const rows of pairs) {
    if (firstOf(rows[0]) !== first) {
      yield* inOrder();
      told = [];
      first = firstOf(rows[0]);
    }
    if (isShown(text(rows[0].check_id), Number(rows[0].version))) told.push(...judge(rows));
  }
  yield* inOrder();
}

/** A page of what the checks switched on for a project noticed, in the order of the results' keys, so a position tells
 *  nothing of those withheld. */
// canon:pkvndx — A result reaches members as "Noticed", a labeled hypothesis with its derivation and denominator, never a "conflict"
export async function checkResultsRun(
  state: ChecksState,
  ctx: CallContext,
  given: unknown,
): Answer<Page<CheckNoticed>, "arguments_malformed" | "position_malformed"> {
  const args = parseCheckResults(given);
  if (!args.ok) return args;
  const limit = pageLimit(args.value.limit);
  if (limit === null) return refuse("arguments_malformed");
  const { after, project } = args.value;
  const from = after === null ? { check: "", first: "" } : positionRead(after);
  if (from === null) return refuse("position_malformed");
  if (!readsFor(ctx, project)) return accept({ items: [], next: null });
  const items: CheckNoticed[] = [];
  const gone = goneOf(state, ctx);
  let last = "";
  for (const { key, noticed, rests } of toldFor(state, ctx, project, [from.check, from.first, 0, "", "", 0], null)) {
    if (after !== null && key <= after) continue;
    if (items.length === limit) return accept({ items, next: last });
    items.push({ ...noticed, removed: gone(rests) });
    last = key;
  }
  return accept({ items, next: null });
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
  const told = readsFor(ctx, project) ? toldFor(state, ctx, project, [check, "", 0, "", "", 0], version) : [];
  const all = [...told]
    // The sort is stable, so those found at one instant stay in the order of their keys.
    .sort((a, b) => (a.noticed.found === b.noticed.found ? 0 : a.noticed.found > b.noticed.found ? -1 : 1));
  const from = after === null ? 0 : all.findIndex(({ key }) => key === after) + 1;
  if (after !== null && from === 0) return refuse("position_malformed");
  const page = all.slice(from, from + limit);
  const gone = goneOf(state, ctx);
  return accept({
    items: page.map(({ noticed, rests }) => ({ ...noticed, removed: gone(rests) })),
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

/** The most facts of one kind that one read of an entity's takes: what follows is read after it, until all is read. */
const FACTS_READ = 500;

/** The most of what was read last that is kept at hand, in lines or acts, so that a firing never holds all that it
 *  has read. */
const AT_HAND = 10_000;

/** What was read last by its keys, let go all together once it is more than `AT_HAND`, and read again when asked for. */
class AtHand<T> {
  readonly #kept = new Map<string, readonly T[]>();
  #size = 0;

  of(key: string, read: () => readonly T[]): readonly T[] {
    const known = this.#kept.get(key);
    if (known !== undefined) return known;
    const made = read();
    if (this.#size + made.length + 1 > AT_HAND) {
      this.#kept.clear();
      this.#size = 0;
    }
    this.#kept.set(key, made);
    this.#size += made.length + 1;
    return made;
  }
}

/** What one firing reads, as the run sees it: all that is held of each entity it comes to, however much, so that what some
 *  reader may not see never leaves unread what they may. Lines and sectors, which many units come back to, are kept at
 *  hand; a firing waits on nothing, so none changes under it. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:m3nb22 — A count is a disclosure
class Held {
  readonly state: ChecksState;
  readonly ctx: CallContext;
  readonly #lines = new AtHand<Line>();
  readonly #acts = new AtHand<SectorFound["acts"][number]>();

  constructor(state: ChecksState, ctx: CallContext) {
    this.state = state;
    this.ctx = ctx;
  }

  /** The entity's standing lines of the kinds, in the order recorded. */
  lines(entity: string, kinds: readonly LineKind[], direction: "from" | "both"): readonly Line[] {
    return this.#lines.of(`${entity} ${direction} ${kinds.join(" ")}`, () => this.#linesRead(entity, kinds, direction));
  }

  #linesRead(entity: string, kinds: readonly LineKind[], direction: "from" | "both"): readonly Line[] {
    const lines: Line[] = [];
    for (let more = true; more; ) {
      const after = lines.at(-1)?.id ?? null;
      const page = must(
        linesConcerning(this.state.organisations, this.ctx, entity as Id<string>, kinds, direction, after, FACTS_READ),
        "a read of an entity's lines",
      );
      for (const line of page.lines) lines.push(line);
      more = page.more;
    }
    return lines;
  }

  /** The sector asked of an entity, with the acts that set its own, the earliest first. */
  // canon:kk7x03 — Every organization carries a sector from a closed list
  sector(entity: EntityId, sector: Sector): SectorFound {
    const acts = this.#acts.of(`${entity} ${sector}`, () =>
      sectorsFor(this.state.organisations, this.ctx, entity)
        .map((one) => {
          const by = one.basis?.document ?? null;
          return { act: `${one.at} ${one.sector} ${by}`, by, holds: one.sector === sector };
        })
        .reverse(),
    );
    return { entity, sector, acts };
  }

  /** The events that concern an entity: where one read cuts them, by the ids of each kind, which none does. */
  events(entity: string): readonly Event[] {
    const { state, ctx } = this;
    const read = eventsConcerning(state.time, ctx, entity, null, EVENTS_CONCERNING_MAX);
    if (!read.ok) return [];
    if (!read.value.truncated) return read.value.events;
    return EVENT_KINDS.flatMap((kind) => {
      const ids = eventIdsConcerning(state.time, ctx, entity, kind);
      return ids.ok ? ids.value.flatMap((id) => eventListed(state.time, ctx, id) ?? []) : [];
    });
  }

  /** The standing money facts of an entity on one side. */
  facts(entity: string, side: "payer" | "payee"): readonly MoneyFact[] {
    const facts: MoneyFact[] = [];
    for (let more = true; more; ) {
      const after = facts.at(-1)?.id ?? null;
      const page = factsOfParty(this.state.money, this.ctx, entity as EntityId, side, null, FACTS_READ, after);
      if (!page.ok) return facts;
      for (const fact of page.value.facts) facts.push(fact);
      more = page.value.more;
    }
    return facts;
  }
}

/** A line's bound as the run reads it, or `null`. One that an event gives is placed at the day the event holds, though it
 *  was put off or canceled, since that may be said by what a reader may not see: whether the event gives its day is
 *  judged for each (`foundFor`). */
// canon:m3nb22 — A count is a disclosure
function boundMoment({ state, ctx }: Held, { valid }: Line["valid"], side: "from" | "to"): Moment | null {
  const bound: unknown = valid[side];
  const precision = valid.precision ?? "day";
  if (typeof bound === "string") {
    const at = precision === "instant" ? bound : ({ value: bound, precision, zone: valid.zone ?? "UTC" } as DateTime);
    return { at, event: null };
  }
  if (!isObject(bound)) return null;
  const event = eventOf(state.time, ctx, bound.event);
  return event.ok && event.value.when !== null ? { at: event.value.when as When, event: event.value.id } : null;
}

/** The facts at one end for an entity. */
function factsAt(held: Held, entity: string, end: CheckEnd): readonly EndFact[] {
  const { state, ctx } = held;
  if ("line" in end) {
    const out: EndFact[] = [];
    for (const line of held.lines(entity, [end.line], "from")) {
      const sector = end.sector === null ? null : held.sector(line.to.entity, end.sector);
      // The act that governs for a reader may not be the latest held, so the run takes the line up where any act sets the
      // sector, and each reader is told by those they see.
      if (sector !== null && !sector.acts.some(({ holds }) => holds)) continue;
      out.push({
        id: line.id,
        owner: "line",
        rests: sector === null ? [] : [sector],
        counterparties: [line.to.entity],
        start: boundMoment(held, line.valid, "from"),
        end: boundMoment(held, line.valid, "to"),
      });
    }
    return out;
  }
  if ("eventRole" in end) {
    const role = end.eventRole;
    return held
      .events(entity)
      .filter((event) => holdsRole(state, ctx, event, entity, role))
      .map((event) => {
        // The day it holds, as for a line's bound.
        const placed = event.when === null ? null : { at: event.when as When, event: event.id };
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
  return held
    .facts(entity, end.side)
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

/** Where the two are one, so no line is needed. */
const HERE: Leg = { line: null, step: 0, via: null };

/** A line that leads to an entity or from it, by which two of them meet. */
type Half = { readonly line: string; readonly via: string };

/** The legs that lead from one entity to another: the lines that do by themselves, then the firsts that some second
 *  meets, then the seconds, each in the order given. */
function legsOf(whole: readonly string[], firsts: readonly Half[], seconds: readonly Half[]): readonly Leg[] {
  const met = new Set(seconds.map(({ via }) => via));
  return [
    ...whole.map((line): Leg => ({ line, step: 0, via: null })),
    ...firsts.filter(({ via }) => met.has(via)).map((half): Leg => ({ ...half, step: 1 })),
    ...seconds.map((half): Leg => ({ ...half, step: 2 })),
  ];
}

/** The legs joining two counterparties, none where nothing does: they are the same one where no kinds are named; else a
 *  standing line of the kinds from the first (or the body it is a post in or part of) to the second. */
function joinOf(held: Held, a: string, b: string, join: readonly LineKind[] | null): readonly Leg[] {
  if (join === null) return a === b ? [HERE] : [];
  const toSecond = (start: string): readonly string[] =>
    held.lines(start, join, "from").flatMap((line) => (line.to.entity === b ? [line.id] : []));
  const bodies = held
    .lines(a, ["post_in", "part_of"], "from")
    .map((line): Half => ({ line: line.id, via: line.to.entity }));
  const seconds = [...new Set(bodies.map(({ via }) => via))].flatMap((via) =>
    toSecond(via).map((line): Half => ({ line, via })),
  );
  return legsOf(toSecond(a), bodies, seconds);
}

/** The other end of a line, from the entity given at one end. */
const farEnd = (line: Line, entity: string): string | null => {
  const from = "entity" in line.from ? line.from.entity : null;
  return from === entity ? line.to.entity : from;
};

/** Whom a person reaches through at most two standing "related to" and "associate of" lines, the person among them, in
 *  the order of their ids; and the legs that lead to one of them, in the order recorded, read for one at a time, since a
 *  person may reach very many. */
type Reach = { readonly others: readonly string[]; readonly pathsTo: (other: string) => readonly Leg[] };

function reach(held: Held, person: string, hops: number): Reach {
  // The person's own lines, by whom each leads to, with the place of each in the order recorded.
  const near = new Map<string, (Half & { readonly at: number })[]>();
  if (hops > 0)
    for (const [at, line] of held.lines(person, HOP_KINDS, "both").entries()) {
      const via = farEnd(line, person);
      if (via === null || via === person) continue;
      const known = near.get(via) ?? [];
      near.set(via, known);
      known.push({ line: line.id, via, at });
    }
  const others = new Set([person, ...near.keys()]);
  if (hops > 1)
    for (const one of near.keys())
      for (const line of held.lines(one, HOP_KINDS, "both")) others.add(farEnd(line, one) ?? person);
  const pathsTo = (other: string): readonly Leg[] => {
    if (other === person) return [HERE];
    const whole = (near.get(other) ?? []).map(({ line }) => line);
    if (hops < 2) return legsOf(whole, [], []);
    const seconds = held.lines(other, HOP_KINDS, "both").flatMap((line): readonly Half[] => {
      const via = farEnd(line, other);
      return via !== null && near.has(via) ? [{ line: line.id, via }] : [];
    });
    const firsts = [...new Set(seconds.map(({ via }) => via))]
      .flatMap((via) => near.get(via) ?? [])
      .sort((a, b) => a.at - b.at)
      .map(({ line, via }): Half => ({ line, via }));
    return legsOf(whole, firsts, seconds);
  };
  return { others: [...others].sort(), pathsTo };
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

/** A match found: its two records with whom each joins, the sectors read for them, what their events say, and
 *  the lines by which it holds, those that lead to the second's holder and those that join the two counterparties. */
type Match = {
  readonly ends: readonly [End, End];
  readonly rests: readonly SectorFound[];
  readonly says: readonly Saying[];
  readonly paths: readonly Leg[];
  readonly joins: readonly Leg[];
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

/** The most that one segment of a unit goes through before another begins: the two facts and counterparties it tries, and
 *  for a match every line by which it holds beyond the first. */
const TRIED_MAX = 500;

/** Where in a unit the work stands, by ids in their order: whom the person reaches, the first fact and the second, and
 *  the counterparty of each, as many of these as tell the place. */
type Place = readonly string[];

/** Whether the place, with all that falls within it, comes before the other. */
function isBefore(place: Place, other: Place): boolean {
  const at = place.findIndex((id, i) => id !== other[i]);
  const [here, there] = [place[at], other[at]];
  return here !== undefined && there !== undefined && here < there;
}

/** One step of a unit: its place, how much was tried in it, and the match it found, if any. */
type Step = { readonly place: Place; readonly tried: number; readonly match: Match | null };

/** Facts in the order of their ids. */
const inIdOrder = (facts: readonly EndFact[]): readonly EndFact[] =>
  [...facts].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));

/** The steps of one check over one person, from the place given on: the facts of one other at a time, and one match at
 *  most in each. */
function* steps(
  held: Held,
  { condition }: InterestCheck,
  person: string,
  firsts: readonly EndFact[],
  from: Place,
): Generator<Step> {
  if (firsts.length === 0) return;
  const isOrdered = condition.order?.after === true;
  const joining = new AtHand<Leg>();
  const { others, pathsTo } = reach(held, person, condition.hops);
  for (const other of others) {
    if (isBefore([other], from)) continue;
    const seconds = inIdOrder(factsAt(held, other, condition.to));
    if (seconds.length === 0) {
      yield { place: [other], tried: 1, match: null };
      continue;
    }
    const paths = pathsTo(other);
    for (const first of firsts)
      for (const second of seconds) {
        const pair = [other, first.id, second.id];
        if (isBefore(pair, from)) continue;
        const isMatch = first.id !== second.id && ordered(first, second, condition.order);
        if (!isMatch || first.counterparties.length === 0 || second.counterparties.length === 0) {
          yield { place: pair, tried: 1, match: null };
          continue;
        }
        const rests = new Map([...first.rests, ...second.rests].map((one) => [`${one.entity} ${one.sector}`, one]));
        for (const a of [...first.counterparties].sort())
          for (const b of [...second.counterparties].sort()) {
            const place = [...pair, a, b];
            if (isBefore(place, from)) continue;
            const joins = joining.of(`${a} ${b}`, () => joinOf(held, a, b, condition.join));
            if (joins.length === 0) {
              yield { place, tried: 1, match: null };
              continue;
            }
            const match: Match = {
              ends: [
                { owner: first.owner, id: first.id, of: [person, a] },
                { owner: second.owner, id: second.id, of: [other, b] },
              ],
              rests: [...rests.values()],
              says: [...sayings(first, a, first.end, isOrdered), ...sayings(second, b, second.start, isOrdered)],
              paths,
              joins,
            };
            yield { place, tried: paths.length + joins.length - 1, match };
          }
      }
  }
}

/** One segment of a check over one person: every fact of its first end, the matches that the segment found, and the place
 *  where the next begins, or `null` where nothing is left. */
type Evaluated = {
  readonly firsts: readonly EndFact[];
  readonly found: readonly Match[];
  readonly next: Place | null;
};

/** One check over one person, segment by segment, from the place given on. A segment may end between any two steps,
 *  within one first fact's too, so what one writes is bounded, but that a match is written with every line it holds by. */
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
function* evaluate(held: Held, check: InterestCheck, person: string, from: Place): Generator<Evaluated> {
  const firsts = inIdOrder(factsAt(held, person, check.condition.from));
  let found: Match[] = [];
  let sum = 0;
  for (const { place, tried, match } of steps(held, check, person, firsts, from)) {
    if (sum >= TRIED_MAX) {
      yield { firsts, found, next: place };
      found = [];
      sum = 0;
    }
    sum += tried;
    if (match !== null) found.push(match);
  }
  yield { firsts, found, next: null };
}

/** The most facts that one row of those counting a person holds. */
const COUNT_PART = 500;

/** The most lines that one row of a match holds of those that lead to the second's holder, and of those that join the
 *  counterparties. */
const LINES_PART = 100;

/** What a unit's segment writes: each match it found, held once, in as many rows as its lines take, stamped with the
 *  pass, with since when each thing it rests on was read. */
function holdFound(
  { state, ctx }: Held,
  tx: Transaction,
  check: InterestCheck,
  found: readonly Match[],
  at: Instant,
  pass: number,
): void {
  for (const { ends, rests, says, paths, joins } of found) {
    const [first, second] = ends;
    const way = canonicalJson(says as unknown as JsonValue);
    const held = runIn(
      tx,
      sql`SELECT rests, says, paths, joins FROM ${CHECK_RESULT} WHERE check_id = ${check.id} AND first_id = ${first.id} AND version = ${check.version} AND second_id = ${second.id} AND way = ${way} ORDER BY part`,
    );
    const read: Omit<Way, "raised"> = {
      rests: sectorsRead(heldIn(held, "rests"), rests, at),
      says: sayingsRead(state, ctx, heldIn(held, "says"), says, at),
      paths: legsRead(heldIn(held, "paths"), paths, at),
      joins: legsRead(heldIn(held, "joins"), joins, at),
    };
    const parts = Math.ceil(Math.max(read.paths.length, read.joins.length) / LINES_PART);
    for (let part = 0; part < parts; part += 1) {
      const linesOfPart = (all: readonly LegRead[]) =>
        JSON.stringify(all.slice(part * LINES_PART, (part + 1) * LINES_PART));
      const [both, rest, said] = part === 0 ? [ends, read.rests, read.says] : [[], [], []];
      runIn(
        tx,
        sql`INSERT INTO ${CHECK_RESULT} (check_id, first_id, version, second_id, way, part, ends, rests, says, paths, joins, made_at, pass) VALUES (${check.id}, ${first.id}, ${check.version}, ${second.id}, ${way}, ${part}, ${JSON.stringify(both)}, ${JSON.stringify(rest)}, ${JSON.stringify(said)}, ${linesOfPart(read.paths)}, ${linesOfPart(read.joins)}, ${at}, ${pass}) ON CONFLICT (check_id, first_id, version, second_id, way, part) DO UPDATE SET ends = excluded.ends, rests = excluded.rests, says = excluded.says, paths = excluded.paths, joins = excluded.joins, pass = excluded.pass`,
      );
    }
    // Rows past the last would be read with those just written until the pass ended.
    runIn(
      tx,
      sql`DELETE FROM ${CHECK_RESULT} WHERE check_id = ${check.id} AND first_id = ${first.id} AND version = ${check.version} AND second_id = ${second.id} AND way = ${way} AND part >= ${parts}`,
    );
  }
}

/** Holds, under the pass, that a version was counted, though it be of nobody. */
function holdVersionCounted(tx: Transaction, check: string, version: number): void {
  runIn(
    tx,
    sql`INSERT INTO ${CHECK_COUNT} (check_id, version, person, part, facts, found) VALUES (${check}, ${version}, '', 0, NULL, '[]') ON CONFLICT (check_id, version, person, part) DO UPDATE SET found = excluded.found`,
  );
}

/** Counts a person in the check's denominator by the facts given, in as many rows as they take. */
function holdCounted(tx: Transaction, check: InterestCheck, person: string, firsts: readonly EndFact[]): void {
  holdVersionCounted(tx, check.id, check.version);
  for (let part = 0; part * COUNT_PART < firsts.length; part += 1) {
    const facts = firsts.slice(part * COUNT_PART, (part + 1) * COUNT_PART).map(
      ({ owner, id, rests, held }): Counted => ({
        owner,
        id,
        rests,
        ...(held === undefined ? {} : { says: held }),
      }),
    );
    runIn(
      tx,
      sql`INSERT INTO ${CHECK_COUNT} (check_id, version, person, part, facts, found) VALUES (${check.id}, ${check.version}, ${person}, ${part}, NULL, ${JSON.stringify(facts)}) ON CONFLICT (check_id, version, person, part) DO UPDATE SET found = excluded.found`,
    );
  }
}

/** Evaluates every check's current version, and each that was as the pass began or has been since, so that none is left
 *  evaluated in part, over the people the record holds (those from whom a line leads, or, where the
 *  first end is an event or money, every person registered), one check and person per unit of a pass, within its budget,
 *  resuming where the last firing stopped, within a unit too: each match held once, stamped with the pass, with since
 *  when each thing it rests on was read; and each version's denominator counted (the people holding a fact of its first
 *  end, each kept with those facts, so that a reader's count leaves out what they may not see) and kept as the pass
 *  ends, when the results it did not raise again are removed. Reads only what the record holds, and all of it, through
 *  the owners' reads; never a declared tie or a source link. Answers whether the pass ended. */
// canon:v36r0q — The machine runs interest checks on its own over what the record already holds, and fetches nothing
// canon:h98657 — A check's results go to their own table, never stored on the person
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
export function runChecks(state: ChecksState, ctx: CallContext, began: number): Promise<boolean> {
  const byKey = new Map<string, { check: InterestCheck; person: string }>();
  const held = new Held(state, ctx);
  return runPass(state, ctx, began, {
    name: CONSUMER,
    mark: () => linesMark(state.organisations),
    raised: () => Number(state.rows(sql`SELECT MAX(pass) AS last FROM ${CHECK_RESULT}`)[0]?.last ?? 0),
    begin: (tx) => {
      const versions = Object.fromEntries(currentChecks(state).map(({ id, version }) => [id, version]));
      runIn(tx, sql`UPDATE ${RUN} SET checks = ${JSON.stringify(versions)} WHERE name = ${CONSUMER}`);
      runIn(tx, sql`UPDATE ${CHECK_COUNT} SET found = NULL`);
      for (const [check, version] of Object.entries(versions)) holdVersionCounted(tx, check, version);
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
    unit: function* (key, pass, from): Generator<Segment> {
      const { check, person } = byKey.get(key) as { check: InterestCheck; person: string };
      const place = from === null ? [] : json<Place>(from);
      for (const { firsts, found, next } of evaluate(held, check, person, place)) {
        const at = state.now();
        const write = (tx: Transaction): void => {
          holdFound(held, tx, check, found, at, pass);
          if (next === null) holdCounted(tx, check, person, firsts);
        };
        yield { write, next: next === null ? null : JSON.stringify(next) };
      }
    },
    end: (tx, pass) => {
      runIn(tx, sql`DELETE FROM ${CHECK_RESULT} WHERE pass < ${pass}`);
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
