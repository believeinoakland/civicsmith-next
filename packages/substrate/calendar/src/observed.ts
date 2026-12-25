// What a scan finds of one stage of one instance, as every sight must be answered from it later: what the stage may be
// timed from, what stands against its being overdue, and beside each what the whole team saw of it that day. And the
// one reading of a stage's rows, by which a call is told what was raised for it and what of that has ended.
import { overdueOn } from "@civicsmith/found-civil-time";
import { canonicalJson, type Id, instantAt, type JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { EntityId } from "@civicsmith/substrate-entities";
import {
  type AttestationId,
  attestationSeen,
  dateGiven,
  type EventOff,
  eventListed,
  eventOffs,
  type TeamTime,
} from "@civicsmith/substrate-time";
import type { Definition, OverdueDerivation, Stage, StageTiming } from "../contract.ts";
import { plain } from "./dates.ts";
import { basisUndetermined, excused, later, latestOf, stageDue, standsAs } from "./progressions.ts";
import { json, text, textOrNull } from "./shapes.ts";
import type { CalendarState } from "./state.ts";
import { PLACEMENT, RAISED } from "./tables.ts";
import { eventIdOf } from "./time.ts";

type When = OverdueDerivation["fromWhen"];

/** An event a stage may be timed from: the day it holds, by which attestation, and whether the whole team read that
 *  day; the day the stage is then due, `null` where that is not settled, and whether it has passed; and each way to read
 *  whether the event was off (canceled or put off), in the order in which they decide (`eventOffs`). */
type Anchor = {
  readonly item: Id<string>;
  readonly when: When;
  readonly governing: AttestationId | null;
  readonly whenOpen: boolean;
  readonly due: OverdueDerivation["due"] | null;
  readonly passed: boolean;
  readonly offs: readonly EventOff[];
};

/** Whether an event was off to whoever sees the attestations that `seen` tells: what every member saw then answers whatever
 *  became of its documents since. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
export const wasOff = ({ offs }: Pick<Anchor, "offs">, seen: (by: AttestationId) => boolean): boolean =>
  offs.find(({ by, open }) => open || by.every(seen))?.off === true;

/** What was found of a stage: its timing; what it may be timed from, in the order placed; what stands in it or after
 *  it, and whether the whole team saw that; whether an exception document excuses it; and whether a scan found it,
 *  since what an act leaves behind ends what was raised and raises nothing. */
export type Observed = {
  readonly timing: StageTiming | null;
  readonly anchors: readonly Anchor[];
  readonly held: readonly { readonly item: Id<string>; readonly open: boolean }[];
  readonly excused: boolean;
  readonly scanned: boolean;
};

/** A when as text, by which two are told to be the very same. */
const asText = (when: When): string => canonicalJson(plain(when) as unknown as JsonValue);

/** Whether two whens are the very same. */
export const sameWhen = (one: When, other: When): boolean => asText(one) === asText(other);

/** An event a stage may be timed from, as the scan reads it, or `null` for a document, or an event with no when. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
function anchorOf(
  state: CalendarState,
  ctx: CallContext,
  team: TeamTime,
  def: Definition,
  timing: StageTiming,
  item: Id<string>,
): Anchor | null {
  const event = eventIdOf(item) === null ? null : eventListed(state.time, ctx, item);
  if (event === null || event.when === null) return null;
  const open = team.event(item);
  const counted = stageDue(state, timing, event.when);
  const due = counted === null ? null : plain(latestOf(counted));
  const passed =
    counted !== null &&
    due !== null &&
    overdueOn({ due: counted, at: instantAt(state.nowMs(), "second"), side: "body" }) === "overdue" &&
    !basisUndetermined(state, ctx, def.basis, due);
  return {
    item: event.id,
    when: plain(event.when),
    governing: event.attestations.find((one) => one.governs)?.id ?? null,
    whenOpen: open !== null && open.when !== null && sameWhen(open.when, event.when),
    due,
    passed,
    offs: eventOffs(state.time, ctx, event.id),
  };
}

/** What was placed in an instance, in the order placed. */
export const placedIn = (state: CalendarState, progression: string, entity: string): readonly Row[] =>
  state.rows(
    sql`SELECT stage, item FROM ${PLACEMENT} WHERE progression = ${progression} AND entity = ${entity} ORDER BY seq`,
  );

/** What the scan finds of a stage of an instance in which the rows are placed, given what was found last (`null` where
 *  nothing is held): or `null` where that is nothing new, or nobody could read the stage overdue. */
export function observe(
  state: CalendarState,
  ctx: CallContext,
  team: TeamTime,
  def: Definition,
  entity: EntityId,
  stage: Stage,
  rows: readonly Row[],
  last: Observed | null,
): Observed | null {
  const standing = (keys: readonly string[]): readonly Id<string>[] => [
    ...new Set(
      keys.flatMap((key) =>
        rows.filter((row) => row.stage === key).flatMap((row) => standsAs(state, ctx, text(row.item)) ?? []),
      ),
    ),
  ];
  const held = standing([stage.key, ...later(def.stages, stage.key)]).map((item) => ({
    item,
    open: (eventIdOf(item) === null ? team.document(item) : team.event(item)) !== null,
  }));
  const isExcused = excused(state, def.key, entity, stage.key);
  if (last === null && (stage.timing === null || isExcused || held.some(({ open }) => open))) return null;
  const { timing } = stage;
  const anchors =
    timing === null ? [] : standing(stage.after).flatMap((item) => anchorOf(state, ctx, team, def, timing, item) ?? []);
  if (last === null && !anchors.some(({ passed }) => passed)) return null;
  const found: Observed = { timing, anchors, held, excused: isExcused, scanned: true };
  return last !== null && canonicalJson(last as unknown as JsonValue) === canonicalJson(found as unknown as JsonValue)
    ? null
    : found;
}

/** What is left of a stage once an item no longer stands where it was timed from. */
export const without = (last: Observed, item: Id<string>, standing: (id: Id<string>) => string | null): Observed => ({
  ...last,
  anchors: last.anchors.filter((one) => standing(one.item) !== item),
  scanned: false,
});

/** One row of what was raised: its number, and what was found. */
export type Found = { readonly position: number; readonly observed: Observed };

/** What a row holds; one raised before what was found was held, as what it was counted from alone. */
function observedOf(row: Row): Observed {
  const kept = textOrNull(row.observed);
  if (kept !== null) return json<Observed>(kept);
  const { from, fromWhen, timing, due } = json<OverdueDerivation>(row.derivation);
  const governing = textOrNull(row.governing) as AttestationId | null;
  const anchor = { item: from, when: fromWhen, governing, whenOpen: false, due, passed: true };
  return {
    timing,
    anchors: [{ ...anchor, offs: [] }],
    held: [],
    excused: false,
    scanned: true,
  };
}

/** Every row of a stage of an instance, in the order found. */
export const foundFor = (state: CalendarState, progression: string, entity: string, stage: string): readonly Found[] =>
  state
    .rows(
      sql`SELECT position, derivation, governing, observed FROM ${RAISED} WHERE progression = ${progression} AND entity = ${entity} AND stage = ${stage} ORDER BY position`,
    )
    .map((row) => ({ position: Number(row.position), observed: observedOf(row) }));

/** What a call is told of a stage: what was raised and has not ended, by the number it was raised under; and every
 *  number something was raised under for it, ended or not. */
export type Told = {
  readonly stands: ReadonlyMap<number, OverdueDerivation>;
  readonly raised: ReadonlySet<number>;
};

/** What one sight sees: whether it sees an attestation, the id an item stands under to it, and whether it sees the day
 *  an event was found to hold stated. */
type Sight = {
  readonly seen: (by: AttestationId | null) => boolean;
  readonly item: (id: Id<string>) => string | null;
  readonly day: (anchor: Anchor) => boolean;
};

/** Reads a stage's rows in order, as one sight has them: at each, what was raised ends where its event was off, held on
 *  another day, due on another or no longer there; and the first event the stage is then timed from raises it, if its
 *  due day has passed and nothing the sight sees stands against it. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function readAs({ seen, item, day }: Sight, rows: readonly Found[]): Told {
  const stands = new Map<string, { readonly position: number; readonly from: Id<string>; readonly anchor: Anchor }>();
  const raised = new Set<number>();
  const off = (one: Anchor) => wasOff(one, seen);
  for (const { position, observed } of rows) {
    const there = observed.anchors.flatMap((anchor) => {
      const as = item(anchor.item);
      return as === null ? [] : [{ as, anchor }];
    });
    for (const [key, one] of stands) {
      const now = there.find(({ as }) => as === item(one.from))?.anchor;
      // A day the sight can't read says nothing of what was raised from another.
      if (now !== undefined && !seen(now.governing) && !now.whenOpen && !off(now)) continue;
      const same =
        now !== undefined &&
        !off(now) &&
        now.passed &&
        sameWhen(now.when, one.anchor.when) &&
        now.due?.value === one.anchor.due?.value;
      if (!same) stands.delete(key);
    }
    const from = there.find(({ anchor }) => !off(anchor) && day(anchor));
    if (!observed.scanned || observed.excused || from === undefined || !from.anchor.passed) continue;
    if (observed.held.some((one) => one.open || item(one.item) !== null)) continue;
    const key = canonicalJson([from.as, asText(from.anchor.when), from.anchor.due?.value ?? ""]);
    if (stands.has(key)) continue;
    stands.set(key, { position, from: from.anchor.item, anchor: from.anchor });
    raised.add(position);
  }
  const timings = new Map(rows.map(({ position, observed }) => [position, observed.timing]));
  return {
    raised,
    stands: new Map(
      [...stands.values()].flatMap(({ position, from, anchor }) => {
        const timing = timings.get(position) ?? null;
        if (timing === null || anchor.due === null) return [];
        return [[position, { from, fromWhen: anchor.when, timing, due: anchor.due }] as const];
      }),
    ),
  };
}

/** What a call is told of a stage by its rows. An event was off as the first way to read it that the call sees tells,
 *  and where the call may not see the attestation its day was read by, what the whole team saw that day answers; so
 *  neither what is hidden from the call, nor a document purged since, changes what it is told. */
export function toldOf(state: CalendarState, ctx: CallContext, rows: readonly Found[]): Told {
  const known = new Map<string, boolean>();
  const seen = (by: AttestationId | null): boolean => {
    if (by === null) return true;
    const held = known.get(by) ?? attestationSeen(state.time, ctx, by);
    known.set(by, held);
    return held;
  };
  const standing = new Map<string, string | null>();
  const item = (id: Id<string>): string | null => {
    const held = standing.get(id);
    if (held !== undefined) return held;
    const as = standsAs(state, ctx, id);
    standing.set(id, as);
    return as;
  };
  // One raised before the attestation was held is read only while its event holds that day.
  const day = (one: Anchor): boolean =>
    one.governing === null ? holds(state, ctx, one.item, one.when) : seen(one.governing);
  const own = readAs({ seen, item, day }, rows);
  // A position the call was given once stays good though it has since been shown what it could not see then.
  const open = readAs({ seen: () => false, item, day }, withOpen(rows));
  return { stands: own.stands, raised: new Set([...own.raised, ...open.raised]) };
}

/** The rows with only what the whole team saw standing against a stage. */
const withOpen = (rows: readonly Found[]): readonly Found[] =>
  rows.map(({ position, observed }) => ({
    position,
    observed: { ...observed, held: observed.held.filter(({ open }) => open) },
  }));

/** Whether an event, as the call now sees it, is on and holds that very when. */
// canon:m5d9k3 — A stage is timed from the event's own date, never from when the team captured the document
export function holds(state: CalendarState, ctx: CallContext, item: Id<string>, when: When): boolean {
  const event = eventIdOf(item) === null ? null : eventListed(state.time, ctx, item);
  const now = event === null ? null : dateGiven(event);
  return now !== null && sameWhen(now, when);
}
