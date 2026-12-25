import re
p='src/told.ts'; t=open(p).read()
t=t.replace("\n/** An input's id, for a derivation. */\nexport type InputId = Id<string>;\n",'').replace('type Id, type Instant','type Instant')
open(p,'w').write(t)
p='src/checks.ts'; t=open(p).read()
def r(a,b,n=1):
    global t
    if isinstance(a,re.Pattern):
        t,k=a.subn(lambda m:b,t); assert k==n,(a.pattern[:70],k); return
    assert t.count(a)==n,(a[:90],t.count(a)); t=t.replace(a,b)
i=t.index('import { bounds, compare'); j=t.index('type Answer<T, C')
t=t[:i]+'''import { bounds, compare, type DateTime, type When } from "@civicsmith/found-civil-time";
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
  sectorFor,
} from "@civicsmith/substrate-organisations";
import {
  EVENTS_CONCERNING_MAX,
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
import { CHECK_COUNT, CHECK_CUT, CHECK_GATE, CHECK_RESULT, CHECK_SWITCH, CHECK_VERSION } from "./tables.ts";
import {
  entityAt,
  foundFor,
  holdsRole,
  othersIn,
  type Saying,
  type SectorRead,
  saysTo,
  sectorsRead,
  type Way,
  waysRead,
  whenOf,
} from "./told.ts";

'''+t[j:]
t=t.replace('OrgState','ChecksState').replace('state: OrgState','state: ChecksState')
r("/** Time's roles and money's kinds, as their contracts' types close them:","/** Time's roles, money's kinds and organisations' sectors, as their contracts' types close them:")
r('const MONEY_KINDS = Object.keys(MONEY_KIND_KEYS) as readonly MoneyKind[];\n','''const MONEY_KINDS = Object.keys(MONEY_KIND_KEYS) as readonly MoneyKind[];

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
''')
r('// canon:7a88x9 — A member may add checks, switch any off per project, and decides which "Noticed" items to pursue\n// canon:jwnkvm','// canon:chgaaz — No world fact references a hypothesis, and a check at the store refuses one in a leg, a total, a check or an absence level\n// canon:7a88x9 — A member may add checks, switch any off per project, and decides which "Noticed" items to pursue\n// canon:jwnkvm')
r('  const hypothesis = hypothesisIn(state, args.value);\n','  const hypothesis = noHypothesisCited(state.time, stringsIn(args.value) as readonly Id<string>[]);\n')
r('if (state.slots.position === null)','if (state.position === null)')
# --- held shapes
i=t.index('/** What an event was read to say, which a reader must see it say too'); j=t.index('/** How many people the last completed pass counted')
t=t[:i]+'''/** One input a result cites, with its owner. */
type Input = { readonly owner: Owner; readonly id: string };

/** A fact that puts a person in a check's denominator: its owner, the documents a sector read for it rests on, and, for
 *  an event, that the person holds the role in it. */
type Counted = Input & { readonly rests: readonly string[]; readonly says?: Saying };

/** Whether the call may see an input a derivation cites, asked of its owner. */
function inputSeen(state: ChecksState, ctx: CallContext, input: Input): boolean {
  if (input.owner === "event") return eventOf(state.time, ctx, input.id).ok;
  if (input.owner === "money") return factOf(state.money, ctx, input.id).ok;
  return lineReader(state.organisations)(ctx, input.id as Id<string>);
}

'''+t[j:]
r('''        (fact.shown === undefined || shownTo(state, ctx, fact.shown)),
''','''        (fact.says === undefined || saysTo(state, ctx, fact.says)),
''')
i=t.index('/** A page of what the checks switched on for a project noticed: only from'); j=t.index('// ---- evaluation ----')
t=t[:i]+'''/** A result's key, which is its place in a page: its check, its version and the facts it cites, in the order cited, all of
 *  which whoever is shown it is told. */
const resultKey = (check: string, version: number, inputs: readonly Input[]): string =>
  canonicalJson({ check, version, derivation: inputs.map((input) => input.id) });

/** What a position from outside names, of the form a page answers, or `null`. */
function positionOf(value: string): { readonly check: string; readonly version: number } | null {
  try {
    const key = JSON.parse(value) as unknown;
    if (!isObject(key) || !keysAre(key, ["check", "version", "derivation"])) return null;
    const { check, version, derivation } = key;
    const isIds = Array.isArray(derivation) && derivation.every((id) => typeof id === "string");
    return typeof check === "string" && typeof version === "number" && isIds ? { check, version } : null;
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

/** Judges, for one call, the results of versions shown to it: each as the call is told it, or `null` where it may not see
 *  every input cited, every document that a sector read rests on, or one way the events were found to match. */
// canon:pkvndx — A result reaches members as "Noticed", a labeled hypothesis with its derivation and denominator, never a "conflict"
// canon:p80hn5 — A fact from a public document follows that document's visibility
function judging(state: ChecksState, ctx: CallContext): (row: Row) => CheckNoticed | null {
  const now = state.now();
  const versions = new Map<string, { readonly denominator: string; readonly counted: number | null }>();
  return (row) => {
    const check = text(row.check_id) as CheckId;
    const version = Number(row.version);
    const inputs = json<readonly Input[]>(row.inputs);
    if (!inputs.every((input) => inputSeen(state, ctx, input))) return null;
    const [rests, ways] = [json<readonly SectorRead[]>(row.rests), json<readonly Way[]>(row.ways)];
    const found = foundFor(state, ctx, { raised: text(row.made_at) as Instant, rests, ways }, now);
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
  if (after !== null && positionOf(after) === null) return refuse("position_malformed");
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
    ? state.rows(sql`SELECT * FROM ${CHECK_RESULT} WHERE check_id = ${check} AND version = ${version} ORDER BY result_key`)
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

'''+t[j:]
# ---- EndFact
i=t.index('/** A fact at one end: the row it is'); j=t.index('/** The most facts of one kind a check reads of one entity')
t=t[:i]+'''/** A sector read for a line's far end: whose, and the document its act rests on, or `null` for a member's word. */
type SectorFound = { readonly entity: string; readonly document: string | null };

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

/** A line's bound as the machine reads it, or `null`. */
function boundMoment({ valid }: Line["valid"], side: "from" | "to"): Moment | null {
  const bound: unknown = valid[side];
  const precision = valid.precision ?? "day";
  if (typeof bound === "string") {
    const at = precision === "instant" ? bound : ({ value: bound, precision, zone: valid.zone ?? "UTC" } as DateTime);
    return { at, event: null };
  }
  if (isObject(bound) && isObject(bound.at)) return { at: bound.at as unknown as DateTime, event: text(bound.event) };
  return null;
}

'''+t[j:]
r('  ): ReturnType<typeof linesAt>["lines"] {\n    const read = linesAt(state, ctx, entity, kinds, direction, false, FACTS_READ);\n','  ): readonly Line[] {\n    const read = linesHeld(state, ctx, entity, kinds, direction);\n')
r('/** The reads of one unit that were cut, each once. */','''/** The entity's lines of the kinds, as far as a check reads them, and whether the call sees more. */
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

/** The reads of one unit that were cut, each once. */''')
r('  if ("lines" in read) return linesAt(state, ctx, entity, read.lines, read.direction, false, FACTS_READ).more;','  if ("lines" in read) return linesHeld(state, ctx, entity, read.lines, read.direction).more;')
r(re.compile(r"      // The governing sector act is part of what the result rests on:[\s\S]*?      out\.push\(\{\n[\s\S]*?      \}\);\n"),'''      // The governing sector act is part of what the result rests on: a reader who may not see its document is not
      // shown the result.
      const sector = end.sector === null ? null : sectorFor(state.organisations, ctx, line.to.entity);
      if (end.sector !== null && sector?.sector !== end.sector) continue;
      out.push({
        id: line.id,
        owner: "line",
        rests: sector === null ? [] : [{ entity: line.to.entity, document: sector.basis?.document ?? null }],
        counterparties: [line.to.entity],
        start: boundMoment(line.valid, "from"),
        end: boundMoment(line.valid, "to"),
      });
''')
r('''      .map((event) => ({
        id: event.id,
        owner: "event" as const,
        rests: [],
        counterparties: othersIn(state, ctx, event, entity),
        start: whenOf(event),
        end: whenOf(event),
        shown: { event: event.id, person: entity, role },
      }));
''','''      .map((event) => {
        const when = whenOf(event);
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
''')
r('''      const period = fact.period.period as DateTime | null;
''','''      const period = fact.period.period as DateTime | null;
      const placed = period === null ? null : { at: period, event: null };
''')
r('        start: period,\n        end: period,\n','        start: placed,\n        end: placed,\n')
r('''  if (compare(first.end, second.start) !== "before") return false;''','''  if (compare(first.end.at, second.start.at) !== "before") return false;''')
r('const a = bounds(first.end);','const a = bounds(first.end.at);'); r('const b = bounds(second.start);','const b = bounds(second.start.at);')
# ---- people
i=t.index('/** The people the record holds facts about: every entity'); j=t.index('/** The most entities one read of the registry takes. */')
t=t[:i]+t[j:]
r('/** The most entities one read of the registry takes. */\nconst REGISTRY_BATCH = 1000;\n','''/** The most one read of the people lines lead from, or of the registry, takes. */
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
''')
r('REGISTRY_BATCH','LISTED_BATCH')
r('an event or a money fact may name one that organisations holds nothing of. */','an event or a money fact may name one from whom no line leads. */')
r('''/** One check over one person, as the call sees what it reads: the facts of its first end, each result found, by its
 *  inputs, with every way its events were found to match, and in `cuts` each read that was cut. */''','''/** A result found: the inputs it cites, the sectors read for them, and each way it was found, as what its events say. */
type Found = {
  readonly inputs: readonly Input[];
  readonly rests: readonly SectorFound[];
  readonly ways: readonly (readonly Saying[])[];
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
 *  inputs, with every way it was found, and in `cuts` each read that was cut. */''')
r('readonly found: ReadonlyMap<string, Held> }','readonly found: readonly Found[] }')
r('  const found = new Map<string, Held>();','  const found = new Map<string, Found>();\n  const isOrdered = condition.order?.after === true;')
r(re.compile(r"  const saying = \(fact: EndFact[\s\S]*?\];\n"),'')
r(re.compile(r"              const way = \[\.\.\.saying\(first[\s\S]*?              \}\);\n"),'''              const way = [...sayings(first, a, first.end, isOrdered), ...sayings(second, b, second.start, isOrdered)];
              const rests = new Map([...first.rests, ...second.rests].map((one) => [one.entity, one]));
              found.set(key, { inputs, rests: [...rests.values()], ways: [...(found.get(key)?.ways ?? []), way] });
''')
r('  return { firsts, found };','  return { firsts, found: [...found.values()] };')
r('''/** Evaluates every check's current version over the people the record holds (those organisations holds facts about, or,
 *  where the first end is an event or money, every person registered), one check and person per unit of a
 *  pass, within its budget, resuming where the last firing stopped: each match held once, stamped with the pass, and
 *  each version's''','''/** Evaluates every check's current version over the people the record holds (those from whom a line leads, or, where the
 *  first end is an event or money, every person registered), one check and person per unit of a pass, within its budget,
 *  resuming where the last firing stopped: each match held once, stamped with the pass, with since when each thing it
 *  rests on was read, and each version's''')
r('? people(state, ctx) : []','? peopleOfLines(state, ctx) : []')
r('    name: "interest-checks",\n    units','''    name: CONSUMER,
    mark: () => linesMark(state.organisations),
    raised: () => Number(state.rows(sql`SELECT MAX(pass) AS last FROM ${CHECK_RESULT}`)[0]?.last ?? 0),
    units''')
r(re.compile(r"        for \(const one of found\.values\(\)\) \{\n[\s\S]*?          \);\n        \}\n"),'''        for (const { inputs, rests, ways } of found) {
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
''')
r('''          firsts.map(({ owner, id, rests, shown }) => ({
            owner,
            id,
            rests,
            ...(shown === undefined ? {} : { shown }),
          })) as unknown as JsonValue,
''','''          firsts.map(
            ({ owner, id, rests, held }): Counted => ({
              owner,
              id,
              rests: rests.flatMap(({ document }) => document ?? []),
              ...(held === undefined ? {} : { says: held }),
            }),
          ) as unknown as JsonValue,
''')
r('''      runIn(tx, sql`DELETE FROM ${CHECK_RESULT} WHERE pass < ${pass}`);
''','''      runIn(tx, sql`DELETE FROM ${CHECK_RESULT} WHERE pass < ${pass}`);
      for (const { seq, ways } of runIn(tx, sql`SELECT seq, ways FROM ${CHECK_RESULT} WHERE stale = 1`)) {
        const found = json<readonly Way[]>(ways).filter((way) => way.pass === pass);
        runIn(tx, sql`UPDATE ${CHECK_RESULT} SET ways = ${JSON.stringify(found)}, stale = 0 WHERE seq = ${seq}`);
      }
''')
r('''/** How long the checks wait before running again with nothing marked due: events and money facts change in their own
 *  packages, which tell organisations nothing. */''','''/** How long the checks wait before running again where no line or sector changed: events and money facts change in their
 *  own packages, which tell nothing here of it. */''')
r('/** The consumer `interest-checks`. */','/** The name the run is registered and kept under. */\nconst CONSUMER = "interest-checks";\n\n/** The consumer `interest-checks`. */')
r('    "interest-checks",\n    60,','    CONSUMER,\n    60,')
r('    () => state.rows(sql`SELECT 1 AS c FROM ${CHECK_VERSION} LIMIT 1`).length > 0,\n','    () => state.rows(sql`SELECT 1 AS c FROM ${CHECK_VERSION} LIMIT 1`).length > 0,\n    () => linesMark(state.organisations),\n')
open(p,'w').write(t)
# ---- contract
p='contract.ts'; t=open(p).read()
t=re.sub(r'export declare const (\w+): ([\s\S]*?);\n(?=\n|$)',lambda m:f'export const {m[1]}: {m[2]} = {m[1]}Impl;\n',t)
r('''that a run raised it
 *  earlier by something the call may not see is never told, by `found` or by an order made of it. One from others,
 *  and one that comes back after a run that did not raise it, is found anew.''','''that a run raised it
 *  earlier by something the call may not see is never told, by `found` or by an order made of it. One from others,
 *  and one that comes back after a run that did not raise it, is found anew. Until a run has read what the call sees
 *  of it, it is the present; and where it can't be told which of an event's attestations the call sees says whom it
 *  concerns, or gives its day, it is the latest it may be.''')
r('} from "@civicsmith/substrate-organisations";\nimport type { Role, Time } from "@civicsmith/substrate-time";\n','''} from "@civicsmith/substrate-organisations";
import type { Role, Time } from "@civicsmith/substrate-time";
import { checkNoticedBy as checkNoticedByImpl } from "./src/checks.ts";
import {
  CHECK_EXPORT_CLASSES as CHECK_EXPORT_CLASSESImpl,
  CHECK_ID as CHECK_IDImpl,
  checkResults as checkResultsImpl,
  defineCheck as defineCheckImpl,
  INTEREST_CHECKS_PACKAGE as INTEREST_CHECKS_PACKAGEImpl,
  interestChecks as interestChecksImpl,
  recordCheckGate as recordCheckGateImpl,
  switchCheck as switchCheckImpl,
} from "./src/declare.ts";
import { INTEREST_CHECKS_READINGS as INTEREST_CHECKS_READINGSImpl } from "./src/readings.ts";
import {
  registerPositionReader as registerPositionReaderImpl,
  startInterestChecks as startInterestChecksImpl,
} from "./src/start.ts";
''')
open(p,'w').write(t)
