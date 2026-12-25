// The one item calendar puts before members: that a required stage of a declared flow has not appeared by its due date.
import { bounds } from "@civicsmith/found-civil-time";
import { canonicalJson, type Id, type Instant, instantAt, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import {
  declareItemKind,
  type Item,
  type ItemHold,
  type ItemKind,
  type ItemPage,
  registerItemProducer,
} from "@civicsmith/kernel-notice";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { type EntityId, entityOf } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import { decideQuestion, dischargeStage, PACKAGE_NAME, placeInStage, readInstance } from "./declare.ts";
import { zoneGoverned } from "./local-facts.ts";
import { accept, must, refuse } from "./outcome.ts";
import { definition, instanceOf } from "./progressions.ts";
import { today } from "./scan.ts";
import { json, text } from "./shapes.ts";
import { CalendarState } from "./state.ts";
import { PLACEMENT, SCANNED, SETTLED } from "./tables.ts";

const CODES: Readonly<Record<C.SuccessorOverdueCode, true>> = {
  successor_overdue: true,
  not_appeared: true,
  counted_after: true,
  counted_to_the_day: true,
};

/** The most instances one item names. */
const INSTANCES_MAX = 100;

/** How a stage is required that asks for a document or an event where nothing excuses it. */
const REQUIRED: ReadonlySet<C.StageRequired> = new Set(["always", "usually", "unless_exception"]);

const SUCCESSOR_OVERDUE: ItemKind<C.SuccessorOverdueCode> = must(
  declareItemKind<C.SuccessorOverdueCode>({
    owner: PACKAGE_NAME,
    name: "successor_overdue",
    id: "time-1",
    class: "noticed",
    setAside: true,
    aboutBody: true,
    machineWork: false,
    says: Object.keys(CODES) as C.SuccessorOverdueCode[],
  }),
  "the kind of an item about a stage overdue",
);

export const TIME_ITEMS: readonly [ItemKind<C.SuccessorOverdueCode>] = Object.freeze([SUCCESSOR_OVERDUE] as const);

/** One instance's stage overdue as the call reads it now: the entity followed, how it was derived, and the first instant
 *  past its due date, in milliseconds. */
type Standing = {
  readonly entity: EntityId;
  readonly derivation: C.OverdueDerivation;
  readonly past: number;
};

/** The first instant after a due date that has passed. */
// canon:jfns9s — Something is overdue on the local day, never on the day in universal time
function pastOf(due: C.OverdueDerivation["due"]): number {
  const span = bounds(due);
  if ("refused" in span || span.latest === null) throw new TypeError("calendar: a due date passed has no end");
  return Date.parse(span.latest);
}

/** What one reading of the queue asks: calendar's state, the call, the latest day scanned, and the instances read so far,
 *  since one instance is read whole for all its stages. */
type Reading = {
  readonly state: CalendarState;
  readonly ctx: CallContext;
  readonly scanned: string;
  readonly zone: string;
  readonly read: Map<string, ReturnType<typeof instanceOf>>;
};

/** The instance following the entity as the call reads it, read once in a reading of the queue. */
function instanceIn({ state, ctx, read }: Reading, def: C.Definition, entity: EntityId): ReturnType<typeof instanceOf> {
  const key = canonicalJson([def.key, entity]);
  const known = read.get(key) ?? instanceOf(state, ctx, def, entity);
  read.set(key, known);
  return known;
}

/** The instances whose stage the call itself reads overdue, the latest to come overdue first, then by entity: every one
 *  with something placed in what the stage follows, but for those the last scan found settled for the whole team, which
 *  no call reads overdue. What the scan's own sight read of them is not asked, since it sees what the call may not. One
 *  due after the latest day scanned waits for the next scan, whoever reads. */
// canon:v0nj5a — An instance's grade, missing stages and overdue stages are derived on every read and never stored
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
function standingOf(
  reading: Reading,
  def: C.Definition,
  stage: C.Stage,
): { readonly standing: readonly Standing[]; readonly decision: C.Decision | null } {
  let decision: C.Decision | null = null;
  const standing = reading.state
    .rows(
      sql`SELECT DISTINCT p.entity FROM ${PLACEMENT} p WHERE p.progression = ${def.key} AND p.stage IN (SELECT value FROM json_each(${canonicalJson(stage.after)})) AND NOT EXISTS (SELECT 1 FROM ${SETTLED} s WHERE s.progression = p.progression AND s.stage = ${stage.key} AND s.entity = p.entity AND s.version = ${Number(def.version)})`,
    )
    .flatMap((row): readonly Standing[] => {
      const entity = text(row.entity) as EntityId;
      const { instance, overdue } = instanceIn(reading, def, entity);
      const found = overdue.find((one) => one.stage === stage.key);
      if (found === undefined) return [];
      const past = pastOf(found.derivation.due);
      const from = today(instantAt(past, "second"), reading.zone);
      if (from === null || from > reading.scanned) return [];
      decision ??= instance.decisions.find((one) => one.stage === stage.key) ?? null;
      return [{ entity, derivation: found.derivation, past }];
    })
    .sort((a, b) => b.past - a.past || (a.entity < b.entity ? -1 : 1));
  return { standing, decision };
}

/** The item of one stage of one progression, one for all its instances, or `null` where none is overdue to the call. */
// canon:yhdy2t — One check across many instances is one item with many instances
// canon:drcy2j — Derived questions are gathered one per progression and stage
// canon:ykvds9 — After a revision the question reopens at the new version, carrying the earlier decision
// canon:sm6c0p — A decided question shows its decision wherever read, and a decision never hides a finding
// canon:r6qz6p — A statement of absence names the search level it was found at
function itemOf(reading: Reading, def: C.Definition, stage: C.Stage): Item | null {
  const { state, ctx } = reading;
  const { standing, decision } = standingOf(reading, def, stage);
  const [latest] = standing;
  if (latest === undefined) return null;
  const { derivation } = latest;
  const label = (entity: EntityId): string | null => {
    const found = entityOf(state.entities, ctx, entity);
    return found.ok ? found.value.label : null;
  };
  const shown = standing.slice(0, INSTANCES_MAX);
  const placed = new Map(shown.map((one) => [one.derivation.from, kindOf(one.derivation.from)]));
  const counted = { from: derivation.fromWhen.value, due: derivation.due.value };
  const { timing } = derivation;
  const item: Item<C.SuccessorOverdueCode> = {
    kind: SUCCESSOR_OVERDUE,
    key: sha256(canonicalJson([def.key, stage.key, def.version])),
    subject: { kind: "progression", id: def.key, title: def.name },
    instances: shown.map(({ entity }) => ({ kind: "entity", id: entity, title: label(entity) })),
    case: null,
    summary: { code: "successor_overdue", values: { progression: def.name, stage: stage.name } },
    detail: {
      code: "not_appeared",
      values: {
        stage: stage.name,
        entity: label(latest.entity),
        due: derivation.due.value,
        instances: standing.length,
        level: "meaning",
        decision: decision?.decision ?? null,
        decided_version: decision?.version ?? null,
      },
    },
    basis: {
      rests: [{ kind: "progression", id: def.key }, ...[...placed].map(([id, kind]) => ({ kind, id: id as string }))],
      derivation: {
        shown: true,
        how:
          timing.due === "before"
            ? { code: "counted_to_the_day", values: counted }
            : { code: "counted_after", values: { ...counted, amount: timing.amount, unit: timing.unit } },
      },
    },
    door: null,
    options: [
      { op: readInstance, on: null },
      { op: placeInStage, on: null },
      { op: dischargeStage, on: null },
      { op: decideQuestion, on: null },
    ],
    raised: { at: instantAt(latest.past, "second") as Instant },
    deadline: null,
    addressed: "all_who_see",
  };
  return item;
}

/** What an item timed from is: an event, or a document. */
const kindOf = (id: Id<string>): "event" | "document" => (id.startsWith("EVT-") ? "event" : "document");

/** The progression and stage a position names, `null` for the start, or `undefined` where the read made no such
 *  position. */
function afterOf(position: string | null): readonly [string, string] | null | undefined {
  if (position === null) return null;
  try {
    const [progression, stage, ...rest] = json<unknown[]>(position);
    return typeof progression === "string" && typeof stage === "string" && rest.length === 0
      ? [progression, stage]
      : undefined;
  } catch {
    return undefined;
  }
}

/** The stages of a progression that are required and timed, by key: those that may come overdue. */
const askedOf = (def: C.Definition): readonly C.Stage[] =>
  def.stages
    .filter(({ required, timing }) => REQUIRED.has(required) && timing !== null)
    .sort((a, b) => (a.key < b.key ? -1 : 1));

/** A page of the items the call may see, by progression and stage; its place is the last item answered, so it tells of
 *  none left out. */
// canon:2bsz3c — No answer names material the member may not see, and the bell counts the member's open items
async function read(
  state: CalendarState,
  ctx: CallContext,
  after: string | null,
  limit: number,
): Promise<Outcome<ItemPage, ForeignCode>> {
  const position = afterOf(after);
  if (position === undefined) return refuse("position_malformed" as ForeignCode);
  const [progression, stage] = position ?? ["", ""];
  const [{ day } = { day: null }] = state.rows(sql`SELECT max(day) AS day FROM ${SCANNED}`);
  const zone = zoneGoverned(state);
  if (day === null || zone === null) return accept({ items: [], next: null });
  const reading: Reading = { state, ctx, scanned: text(day), zone, read: new Map() };
  const items: Item[] = [];
  let last: string | null = null;
  for (const row of state.rows(
    sql`SELECT DISTINCT progression FROM ${PLACEMENT} WHERE progression >= ${progression} ORDER BY progression`,
  )) {
    const def = definition(state, text(row.progression), null);
    if (def === null) continue;
    for (const one of askedOf(def)) {
      if (def.key === progression && one.key <= stage) continue;
      const item = itemOf(reading, def, one);
      if (item === null) continue;
      if (items.length === limit) return accept({ items, next: last });
      items.push(item);
      last = canonicalJson([def.key, one.key]);
    }
    reading.read.clear();
  }
  return accept({ items, next: null });
}

/** Registers the producer of calendar's items. */
// canon:qq843j — The items this construct generates
export function registerTimeItems(calendar: C.Calendar, items: ItemHold): ReturnType<typeof C.registerTimeItems> {
  const state = CalendarState.of(calendar);
  return registerItemProducer(items, {
    name: "time_overdue",
    raises: TIME_ITEMS,
    read: (ctx, after, limit) => read(state.serve(), ctx, after, limit),
  });
}
