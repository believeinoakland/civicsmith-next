// The one item time puts before members: that a required stage of a declared flow has not appeared by its due date.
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
import { accept, must, refuse } from "./outcome.ts";
import { definition, instanceOf } from "./progressions.ts";
import { json, text } from "./shapes.ts";
import { TimeState } from "./state.ts";
import { RAISED } from "./tables.ts";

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
  if ("refused" in span || span.latest === null) throw new TypeError("time: a due date passed has no end");
  return Date.parse(span.latest);
}

/** The instances whose stage the scan has raised and that is overdue still as the call reads each now, the latest to
 *  come overdue first, then by entity. One the call reads otherwise, a document it may not see left out, is judged by
 *  what the call sees. */
// canon:v0nj5a — An instance's grade, missing stages and overdue stages are derived on every read and never stored
// canon:p80hn5 — A fact from a public document follows that document's visibility
function standingOf(
  state: TimeState,
  ctx: CallContext,
  def: C.Definition,
  stage: string,
): { readonly standing: readonly Standing[]; readonly decision: C.Decision | null } {
  let decision: C.Decision | null = null;
  const standing = state
    .rows(
      sql`SELECT DISTINCT entity FROM ${RAISED} WHERE progression = ${def.key} AND stage = ${stage} ORDER BY entity`,
    )
    .flatMap((row): readonly Standing[] => {
      const entity = text(row.entity) as EntityId;
      const { instance, overdue } = instanceOf(state, ctx, def, entity);
      decision ??= instance.decisions.find((one) => one.stage === stage) ?? null;
      const found = overdue.find((one) => one.stage === stage);
      return found === undefined ? [] : [{ entity, derivation: found.derivation, past: pastOf(found.derivation.due) }];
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
function itemOf(state: TimeState, ctx: CallContext, progression: string, key: string): Item | null {
  const def = definition(state, progression, null);
  const stage = def?.stages.find((one) => one.key === key);
  if (def === null || stage === undefined || !REQUIRED.has(stage.required)) return null;
  const { standing, decision } = standingOf(state, ctx, def, key);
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

/** A page of the items the call may see, by progression and stage; its place is the last item answered, so it tells of
 *  none left out. */
// canon:2bsz3c — No answer names material the member may not see, and the bell counts the member's open items
async function read(
  state: TimeState,
  ctx: CallContext,
  after: string | null,
  limit: number,
): Promise<Outcome<ItemPage, ForeignCode>> {
  const position = afterOf(after);
  if (position === undefined) return refuse("position_malformed" as ForeignCode);
  const [progression, stage] = position ?? ["", ""];
  const items: Item[] = [];
  let last: string | null = null;
  for (const row of state.rows(
    sql`SELECT DISTINCT progression, stage FROM ${RAISED} WHERE progression > ${progression} OR (progression = ${progression} AND stage > ${stage}) ORDER BY progression, stage`,
  )) {
    const item = itemOf(state, ctx, text(row.progression), text(row.stage));
    if (item === null) continue;
    if (items.length === limit) return accept({ items, next: last });
    items.push(item);
    last = canonicalJson([text(row.progression), text(row.stage)]);
  }
  return accept({ items, next: null });
}

/** Registers the producer of time's items. */
// canon:qq843j — The items this construct generates
export function registerTimeItems(time: C.Time, items: ItemHold): ReturnType<typeof C.registerTimeItems> {
  const state = TimeState.of(time);
  return registerItemProducer(items, {
    name: "time_overdue",
    raises: TIME_ITEMS,
    read: (ctx, after, limit) => read(state.serve(), ctx, after, limit),
  });
}
