// What a scan finds of one stage of one instance, as every sight must be answered from it later: what the stage may be
// timed from, what stands against its being overdue, and beside each who could see it that day. And the
// one reading of a stage's rows, by which a call is told what was raised for it and what of that has ended.
import { overdueOn } from "@civicsmith/found-civil-time";
import { canonicalJson, type Id, type Instant, instantAt, type JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { EntityId } from "@civicsmith/substrate-entities";
import {
  type AttestationId,
  type AttestedBy,
  attestationSeen,
  datedFactOf,
  dateGiven,
  type Event,
  type EventOffs,
  eventListed,
  eventOffs,
  eventWithdrawn,
  isDayUnfound,
  type LimitedTo,
  limitedTo,
  offReadBy,
  seenOrGone,
  type TeamTime,
} from "@civicsmith/substrate-time";
import type { Definition, OverdueDerivation, Stage, StageTiming } from "../contract.ts";
import { plain } from "./dates.ts";
import { isOpenPlacing, type Placed, placedBy, standsAs, wasPlaced } from "./placed.ts";
import { basisForce, excused, later, latestOf, normSeen, stageDue } from "./progressions.ts";
import { json, text, textOrNull } from "./shapes.ts";
import { type DayRead, daysRead } from "./sights.ts";
import { type CalendarState, runIn } from "./state.ts";
import { PLACEMENT, RAISED } from "./tables.ts";
import { eventIdOf } from "./time.ts";

type When = OverdueDerivation["fromWhen"];

/** Who could see each of some attestations, or a document. */
type ShownBy = readonly { readonly id: AttestationId | Id<string>; readonly limited: LimitedTo }[];

/** An event a stage may be timed from: the day it holds, by which attestation, and who could see that one (`limited`,
 *  not known of one raised before it was held). Where that isn't every member, one for each day that somebody else reads
 *  of the event follows, in the order in which they govern, and each reader goes by the first whose attestation they see
 *  (`daysRead`). `found` is there where the passage cited for the day was found not to give it: what gives the same day
 *  all the same, none of it open to every member; whoever sees none of it reads the event with no day, and so does
 *  everybody where it is empty, the day then not being held. And the day the stage is then due, `null` where that is not
 *  settled, and whether it has passed; and what tells each reader who sees the day whether the event was off, canceled or put off.
 *  `norm` is the one that the definition's basis names, where on that due day it was not answered in force: to whoever
 *  sees it the stage was undetermined and not overdue, and to nobody else.
 *  `documents` are those the day rests on, not held of one raised before they were. Once one of them is expunged and the
 *  event holds that day no more, the day and the due day are gone, and `gone` stands for the two, the same number
 *  wherever they were the same among the stage's rows, so that what was raised and what has ended is read as before.
 *  `read` is when a scan first read it so; it goes along wherever the event is held again unchanged. `substrate/time`
 *  answers no day that was read in a file its document has no more, so a day whose `read` is before that file gave way
 *  was read in it, and one after was read in the copy. One held before `read` was says nothing of it, and was read
 *  before any file gave way.
 *  `placed`, here and of what else was found, is there where the event was one that others had been joined into: by which
 *  placing it stood where it did. It is found once for each, in the order placed, and each counts for whoever is told of
 *  that one, whatever was joined or taken out since (`wasPlaced`): so nobody reads it where only a placing that they
 *  aren't told of has it. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export type Anchor = {
  readonly item: Id<string>;
  readonly when: When | null;
  readonly governing: AttestationId | null;
  readonly limited: LimitedTo | null;
  readonly found?: ShownBy;
  readonly documents?: readonly string[];
  readonly read?: Instant;
  readonly due: OverdueDerivation["due"] | null;
  readonly passed: boolean;
  readonly norm?: Id<string>;
  readonly offs: EventOffs | null;
  readonly gone?: number;
} & Placed;

/** Whether a reader sees, or could see before its document was purged, what those limits were kept for. */
type Sees = (id: AttestationId | Id<string>, to: LimitedTo) => boolean;

/** Whether an event was off to whoever sees the limited attestations that `sees` tells: what every member saw then
 *  answers whatever became of its documents since. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
export const wasOff = ({ offs }: Pick<Anchor, "offs">, sees: Sees): boolean => offs !== null && offReadBy(offs, sees);

/** What stands in a stage or after it: whether the whole team saw it; and else what shows it to whoever sees one of them,
 *  the document itself or an event's attestations, those withdrawn among them, with who could see each. */
type Held = { readonly item: Id<string>; readonly open: boolean; readonly by: ShownBy } & Placed;

/** An event placed where the stage is timed from, of which something was withdrawn: by what (`by`), and by what it stands
 *  (`still`), with who could see each. To whoever sees one of the first and none of the second it was withdrawn, and the
 *  stage is not overdue by what was placed after it, but only by one of those that stood before it (`before`, each as
 *  `foundAs` names it). */
type Withdrawn = {
  readonly item: Id<string>;
  readonly by: ShownBy;
  readonly still: ShownBy;
  readonly before: readonly string[];
} & Placed;

/** What tells apart what was found in a stage: an item, and, of an event that others were joined into, which placing. */
const foundAs = ({ item, placed }: Placed & { readonly item: Id<string> }): string =>
  placed === undefined ? item : `${item} ${placed}`;

/** What was found of a stage: its timing; what it may be timed from, in the order placed; what stands in it or after
 *  it, and whether the whole team saw that; what was withdrawn of what it may be timed from, if anything; whether an
 *  exception document excuses it; and whether a scan found it, since what an act leaves behind ends what was raised and
 *  raises nothing. */
export type Observed = {
  readonly timing: StageTiming | null;
  readonly anchors: readonly Anchor[];
  readonly held: readonly Held[];
  readonly withdrawn?: readonly Withdrawn[];
  readonly excused: boolean;
  readonly scanned: boolean;
};

/** A when as text, by which two are told to be the very same. */
const asText = (when: When): string => canonicalJson(plain(when) as unknown as JsonValue);

/** Whether two whens are the very same. */
export const sameWhen = (one: When, other: When): boolean => asText(one) === asText(other);

/** What a stage is counted from and to by an event, as text, by which two rows are told to count the same. */
const countedBy = ({ when, due, gone }: Anchor): string =>
  gone === undefined ? canonicalJson([when === null ? null : asText(when), due?.value ?? null]) : `gone ${gone}`;

/** The documents that an attestation rests on, as the call reads it. */
export function documentsOf(state: CalendarState, ctx: CallContext, by: AttestedBy): readonly string[] {
  const cited = "datedFact" in by ? [datedFactOf(state.time, ctx, by.datedFact)?.passage, by.passage] : [];
  return [...new Set(cited.flatMap((passage) => passage?.document ?? []))];
}

/** A day that somebody reads of an event a stage may be timed from, as the scan keeps it. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
function anchorOf(
  state: CalendarState,
  ctx: CallContext,
  def: Definition,
  timing: StageTiming,
  { event, governing, limited, when, ctx: own }: DayRead,
  attestations: Event["attestations"],
): Anchor {
  const by = { item: event.id, governing: governing.id, limited };
  const found = foundBy(state, ctx, when, governing, attestations);
  if (found?.length === 0) return { ...by, found, when: null, documents: [], due: null, passed: false, offs: null };
  const counted = stageDue(state, timing, when);
  const due = counted === null ? null : plain(latestOf(counted));
  const passed =
    counted !== null &&
    due !== null &&
    overdueOn({ due: counted, at: instantAt(state.nowMs(), "second"), side: "body" }) === "overdue";
  const cites = "statement" in def.basis && "norm" in def.basis.cites ? def.basis.cites : null;
  const unsettled = passed && cites !== null && basisForce(state, ctx, def.basis, due).undetermined;
  const documents = documentsOf(state, ctx, governing.by);
  return {
    ...by,
    ...(found === undefined ? {} : { found }),
    when: plain(when),
    documents,
    read: state.readAt(...documents),
    due,
    passed,
    ...(unsettled ? { norm: cites.norm } : {}),
    offs: eventOffs(state.time, own, event.id),
  };
}

/** What gives the day that an attestation does where the passage cited for it was found not to, of those the call sees;
 *  `undefined` where that wasn't found, or one that every member sees gives it, so that everybody reads the day. */
function foundBy(
  state: CalendarState,
  ctx: CallContext,
  when: DayRead["when"],
  governing: DayRead["governing"],
  attestations: Event["attestations"],
): ShownBy | undefined {
  if (governing.inText !== false) return undefined;
  const giving = attestations.filter((one) => !isDayUnfound(state.time, ctx, { when, attestations: [governing, one] }));
  const by = limitedOf(
    state,
    giving.map(({ id }) => id),
  );
  return isLimited(by) ? by : undefined;
}

/** An event a stage may be timed from, by each day that somebody reads of it: none for a document, or an event to which
 *  nobody reads a day. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
function anchorsOf(
  state: CalendarState,
  ctx: CallContext,
  def: Definition,
  timing: StageTiming,
  item: Id<string>,
): readonly Anchor[] {
  const reads = eventIdOf(item) === null ? [] : daysRead(state, ctx, item);
  const anchors = new Map<string, Anchor>();
  for (const one of reads) {
    const anchor = anchorOf(state, ctx, def, timing, one, reads[0]?.event.attestations ?? []);
    const { read: _, ...kept } = anchor;
    anchors.set(canonicalJson(kept as unknown as JsonValue), anchor);
  }
  const all = [...anchors.values()];
  // One with no day for anybody stands in the way of those after it alone.
  return all.slice(0, all.findLastIndex(({ found }) => found?.length !== 0) + 1);
}

/** What is held of each event, in the order placed, by each of its placings where that was told apart. */
const eachEvent = (anchors: readonly Anchor[]): readonly (readonly Anchor[])[] =>
  [...new Set(anchors.map(foundAs))].map((event) => anchors.filter((one) => foundAs(one) === event));

/** The event from which a stage is timed to a sight that sees everything, by the day that one reads. */
export const firstOf = ({ anchors }: Observed): Anchor | undefined =>
  eachEvent(anchors)
    .flatMap(([governing]) => governing ?? [])
    .find((one) => one.found?.length !== 0 && !wasOff(one, () => true));

const limitedOf = (state: CalendarState, ids: readonly (AttestationId | Id<string>)[]): ShownBy =>
  ids.map((id) => ({ id, limited: limitedTo(state.time, id) }));

/** What shows an item now: the document itself, or the attestations of an event that count. */
const shownBy = (state: CalendarState, ctx: CallContext, item: Id<string>): ShownBy =>
  limitedOf(
    state,
    eventIdOf(item) === null ? [item] : (eventListed(state.time, ctx, item)?.attestations ?? []).map(({ id }) => id),
  );

/** What was withdrawn of an event, whether or not anything of it stands. */
const shownTill = (state: CalendarState, ctx: CallContext, item: Id<string>): ShownBy =>
  eventIdOf(item) === null
    ? []
    : limitedOf(
        state,
        eventWithdrawn(state.time, ctx, item, true).map(({ attestation }) => attestation),
      );

/** Whether something is shown to nobody but by what not every member sees. */
const isLimited = (by: ShownBy): boolean => by.every(({ limited }) => limited.length > 0);

/** Whether two findings are the same, whenever each event in them was read. */
const isSame = (one: Observed | null, other: Observed): boolean => {
  const found = (of: Observed) => ({ ...of, anchors: of.anchors.map(({ read: _, ...anchor }) => anchor) });
  return (
    one !== null &&
    canonicalJson(found(one) as unknown as JsonValue) === canonicalJson(found(other) as unknown as JsonValue)
  );
};

/** What was placed in an instance, in the order placed. */
export const placedIn = (state: CalendarState, progression: string, entity: string): readonly Row[] =>
  state.rows(
    sql`SELECT seq, stage, item, made_at FROM ${PLACEMENT} WHERE progression = ${progression} AND entity = ${entity} ORDER BY seq`,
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
  /** What stands in some stages, in the order placed: each item once, but an event that others were joined into by each of
   *  its placings, since each reader is asked of them later. */
  const standing = (keys: readonly string[]) => {
    const found = new Map<string, Placed & { readonly item: Id<string>; readonly row: Row }>();
    for (const row of keys.flatMap((key) => rows.filter((one) => one.stage === key))) {
      const item = standsAs(state, ctx, text(row.item));
      if (item === null) continue;
      const one = { item, ...placedBy(state, ctx, item, row) };
      if (!found.has(foundAs(one))) found.set(foundAs(one), { ...one, row });
    }
    return [...found.values()];
  };
  const isOpenBy = (row: Row): boolean => isOpenPlacing(state, ctx, team, row);
  const inPlace = standing([stage.key, ...later(def.stages, stage.key)]).map(({ row, ...one }) => ({
    ...one,
    open: isOpenBy(row),
  }));
  const isExcused = excused(state, def.key, entity, stage.key);
  if (last === null && (stage.timing === null || isExcused || inPlace.some(({ open }) => open))) return null;
  const { timing } = stage;
  const from = standing(stage.after);
  const dated = from.map(({ row: _, ...one }) =>
    timing === null ? [] : anchorsOf(state, ctx, def, timing, one.item).map((anchor) => ({ ...anchor, ...one })),
  );
  const anchors = dated.flat();
  if (last === null && !anchors.some(({ passed }) => passed)) return null;
  const withdrawn = from.flatMap((one, at): readonly (Withdrawn & { readonly row: Row })[] => {
    const by = shownTill(state, ctx, one.item);
    if (by.length === 0) return [];
    const before = dated.slice(0, at).flatMap(([first]) => (first === undefined ? [] : foundAs(first)));
    return [{ ...one, by, still: shownBy(state, ctx, one.item), before }];
  });
  // One that every member saw there, withdrawn whole from before all that the stage could be timed from, leaves nobody to
  // read it overdue.
  const isLost = ({ before, still, by, row }: (typeof withdrawn)[number]): boolean =>
    before.length + still.length === 0 && !isLimited(by) && isOpenBy(row);
  if (last === null && withdrawn.some(isLost)) return null;
  const held = inPlace.map((one) => ({
    ...one,
    by: one.open ? [] : [...shownBy(state, ctx, one.item), ...shownTill(state, ctx, one.item)],
  }));
  const found: Observed = {
    timing,
    anchors,
    held,
    ...{ excused: isExcused, scanned: true },
    ...(withdrawn.length === 0 ? {} : { withdrawn: withdrawn.map(({ row: _, ...one }) => one) }),
  };
  return isSame(last, found) ? null : found;
}

/** What a scan found, as it is held: a row for each day of an event whose due day has passed since the last, in the order
 *  placed, one for a day that several of its attestations give, after one for whatever else changed. So the day a row was
 *  found is that day's alone, and tells of no other, nor of one's own by what another reads, once its document is
 *  expunged. */
// canon:2fvj3r — Expunging
export function apart(last: Observed | null, found: Observed): readonly Observed[] {
  const dayOf = (one: Anchor): string => canonicalJson([one.item, countedBy(one)]);
  const came = [...new Set(found.anchors.filter((one) => cameDue(last, one)).map(dayOf))];
  /** What was found, with the first so many of those that came due. */
  const upTo = (count: number): Observed => {
    const later = came.slice(count);
    return {
      ...found,
      anchors: found.anchors.map((one) => (later.includes(dayOf(one)) ? { ...one, passed: false } : one)),
    };
  };
  const rows = came.map((_, at) => upTo(at + 1));
  const rest = upTo(0);
  return last === null || isSame(last, rest) ? rows : [rest, ...rows];
}

/** Whether a row is the one at which an event's due day was found to have passed, given the row before it. */
const cameDue = (before: Observed | null, one: Anchor): boolean =>
  one.passed &&
  (before === null ||
    before.anchors.some((was) => was.item === one.item && !was.passed && countedBy(was) === countedBy(one)));

/** What is left of a stage once placings of an item (`isIt`) were taken out of where it was timed from, given those of it
 *  that stand there yet: by its placing, where it was one that others had been joined into; else, by its own id. */
export const without = (last: Observed, left: readonly Row[], isIt: (id: Id<string>) => boolean): Observed => ({
  ...last,
  anchors: last.anchors.filter(
    ({ item, placed }) =>
      !isIt(item) || left.some((row) => (placed === undefined ? row.item === item : Number(row.seq) === placed)),
  ),
  scanned: false,
});

/** Whether a stage is timed from the same in two findings. */
export const isSameFrom = (one: Observed, other: Observed): boolean =>
  canonicalJson(one.anchors as unknown as JsonValue) === canonicalJson(other.anchors as unknown as JsonValue);

/** One row of what was raised: its number, and what was found. */
export type Found = { readonly position: number; readonly observed: Observed };

/** Of a stage's rows, those that hold a day which goes, each without it, and the events whose day that was; with whether
 *  the row keeps the day it was found: only where another event left in it can tell the stage by that, and it wasn't
 *  found as the due day that goes had passed, since that one could be counted back from it. A day that the event still
 *  holds, since another of its sources gives it, stays as that one's: what was raised by it has not ended. */
function withoutDays(
  state: CalendarState,
  ctx: CallContext,
  rows: readonly Found[],
  goes: (anchor: Anchor) => boolean,
): readonly (Found & { readonly emptied: readonly Id<string>[]; readonly dated: boolean })[] {
  const numbers = new Map<string, number>();
  let last = Math.max(0, ...rows.flatMap(({ observed }) => observed.anchors.map(({ gone = 0 }) => gone)));
  const numbered = (anchor: Anchor): number => {
    const counted = countedBy(anchor);
    const number = numbers.get(counted) ?? ++last;
    numbers.set(counted, number);
    return number;
  };
  return rows.flatMap(({ position, observed }, at) => {
    if (!observed.anchors.some(goes)) return [];
    const before = rows[at - 1]?.observed ?? null;
    const emptied: Id<string>[] = [];
    let counted = false;
    const anchors = observed.anchors.map((one) => {
      if (!goes(one)) return one;
      const { when } = one;
      const still = when === null ? undefined : daysRead(state, ctx, one.item).find((day) => sameWhen(day.when, when));
      if (still !== undefined) {
        const documents = documentsOf(state, ctx, still.governing.by);
        return { ...one, documents, read: state.readAt(...documents) };
      }
      emptied.push(one.item);
      counted ||= cameDue(before, one);
      return { ...one, when: null, due: null, documents: [], gone: numbered(one) };
    });
    const told = anchors.some(({ passed, when }) => passed && when !== null);
    return [
      { position, observed: { ...observed, anchors }, emptied, dated: emptied.length === 0 || (told && !counted) },
    ];
  });
}

/** Takes the days that go out of what was raised of the stages named, wherever a row holds one: what it was counted from
 *  and to, and the day it was found where that tells it. */
// canon:2fvj3r — Expunging
export function takeDays(
  state: CalendarState,
  tx: Transaction,
  ctx: CallContext,
  stages: readonly Row[],
  goes: (anchor: Anchor) => boolean,
): void {
  for (const { progression, entity, stage } of stages) {
    const rows = foundFor(state, text(progression), text(entity), text(stage));
    for (const { position, observed, emptied, dated } of withoutDays(state, ctx, rows, goes))
      runIn(
        tx,
        sql`UPDATE ${RAISED} SET observed = ${canonicalJson(observed as unknown as JsonValue)}, counted = coalesce(id, 'gone:' || position), day = CASE WHEN ${dated ? 1 : 0} THEN day ELSE '' END, derivation = CASE WHEN json_extract(derivation, '$.from') IN (SELECT value FROM json_each(${canonicalJson(emptied)})) THEN 'null' ELSE derivation END WHERE position = ${position}`,
      );
  }
}

/** What a row holds; one raised before what was found was held, as what it was counted from alone. */
function observedOf(row: Row): Observed {
  const kept = textOrNull(row.observed);
  if (kept !== null) return json<Observed>(kept);
  const { from, fromWhen, timing, due } = json<OverdueDerivation>(row.derivation);
  const governing = textOrNull(row.governing) as AttestationId | null;
  const anchor = { item: from, when: fromWhen, governing, limited: null, due, passed: true };
  return {
    timing,
    anchors: [{ ...anchor, offs: null }],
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

/** What one sight sees: which limited attestations, the id an event found stands under to it, which of the days held of
 *  one event it goes by, if it reads any, whether the stage was overdue by it to that sight, and whether it sees
 *  something that stood against a stage, or saw what was withdrawn of an event and nothing that stands of it. */
type Sight = {
  readonly sees: Sees;
  readonly event: (anchor: Anchor) => string | null;
  readonly day: (held: readonly Anchor[]) => Anchor | undefined;
  readonly passed: (anchor: Anchor) => boolean;
  readonly held: (held: Held) => boolean;
  readonly lost: (withdrawn: Withdrawn) => boolean;
};

/** Reads a stage's rows in order, as one sight has them: at each, what was raised ends where its event was off, held on
 *  another day or on none the sight reads, due on another or no longer there, or where the stage is timed from one placed
 *  before it, which has come to hold a day the sight reads, or where the stage is excused or something the sight sees
 *  stands against its being overdue, as what was placed in it since; and the first event the stage is then timed from
 *  raises it, if its due day has passed and nothing of that stands against it. What is hidden from the sight is asked
 *  first, since whether an event was off is told only to one who reads its day. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function readAs({ sees, event, day, passed, held, lost }: Sight, rows: readonly Found[]): Told {
  let stands: { readonly position: number; readonly as: string; readonly anchor: Anchor } | null = null;
  const raised = new Set<number>();
  for (const { position, observed } of rows) {
    const from = eachEvent(observed.anchors)
      .flatMap((held) => {
        const anchor = day(held);
        const as = anchor === undefined ? null : event(anchor);
        return anchor === undefined || as === null ? [] : [{ as, anchor }];
      })
      .find(({ anchor }) => !wasOff(anchor, sees));
    const isStill = stands !== null && from?.as === stands.as && countedBy(from.anchor) === countedBy(stands.anchor);
    // What the stage was timed from till it was withdrawn stands against its being overdue by what came after that.
    // canon:8ghvb1 — Undetermined is a first-class answer
    const isOverdue =
      from !== undefined &&
      passed(from.anchor) &&
      !observed.excused &&
      !observed.held.some(held) &&
      !observed.withdrawn?.some((one) => !one.before.includes(foundAs(from.anchor)) && lost(one));
    if (!isStill || !isOverdue) stands = null;
    if (!observed.scanned || !isOverdue || stands !== null) continue;
    stands = { position, ...from };
    raised.add(position);
  }
  if (stands === null) return { raised, stands: new Map() };
  const { position, anchor } = stands;
  const timing = rows.find((row) => row.position === position)?.observed.timing ?? null;
  if (timing === null || anchor.due === null || anchor.when === null) return { raised, stands: new Map() };
  const derivation = { from: anchor.item, fromWhen: anchor.when, timing, due: anchor.due };
  return { raised, stands: new Map([[position, derivation]]) };
}

/** What a call is told of a stage by its rows. Each row is read by what the call sees of what was found then, and by what
 *  its sight could see of that before the document was purged; so neither what is hidden from the call, nor a document
 *  purged since, changes what it is told. */
export function toldOf(state: CalendarState, ctx: CallContext, rows: readonly Found[]): Told {
  const known = new Map<string, boolean>();
  const sees: Sees = (id, to) => {
    const key = canonicalJson([id, to]);
    const seen = known.get(key) ?? seenOrGone(state.time, ctx, id, to);
    known.set(key, seen);
    return seen;
  };
  const standing = new Map<string, string | null>();
  const item = (id: Id<string>): string | null => {
    const held = standing.get(id);
    if (held !== undefined) return held;
    const as = standsAs(state, ctx, id);
    standing.set(id, as);
    return as;
  };
  const stood = new Map<string, boolean>();
  // What was found of an event by placings that the call isn't told of was never found for it.
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  const isThere = (one: Placed & { readonly item: Id<string> }): boolean => {
    const key = canonicalJson([one.item, one.placed ?? null]);
    const is = stood.get(key) ?? wasPlaced(state, ctx, one);
    stood.set(key, is);
    return is;
  };
  // An event that no document held attests any more stands to nobody; to whoever could see the one that gave its day, what
  // was raised by it was raised all the same.
  const event = (one: Anchor): string | null => {
    const { item: id, governing, limited } = one;
    if (!isThere(one)) return null;
    return item(id) ?? (governing !== null && limited !== null && sees(governing, limited) ? id : null);
  };
  // One raised before the attestation was held is read only while its event holds that day.
  const isStated = (one: Anchor): boolean => {
    if (one.governing === null) return one.when !== null && holds(state, ctx, one.item, one.when);
    if (one.limited === null) return attestationSeen(state.time, ctx, one.governing);
    return one.limited.length === 0 || sees(one.governing, one.limited);
  };
  // Of a norm the call may not see nothing is told, that it isn't in force no more than anything else.
  const passed = ({ passed: due, norm }: Anchor): boolean => {
    if (!due || norm === undefined) return due;
    const seen = known.get(norm) ?? normSeen(state, ctx, norm) !== false;
    known.set(norm, seen);
    return !seen;
  };
  const shown = (by: ShownBy): boolean => by.some(({ id, limited }) => sees(id, limited));
  const isFound = ({ found }: Anchor): boolean => found === undefined || shown(found);
  const seenOffs = ({ offs }: Anchor): number =>
    Object.entries(offs?.limited ?? {}).filter(([id, to]) => sees(id as AttestationId, to)).length;
  // Two may be held by one attestation, each with what shows some of its readers whether the event was off: a reader goes
  // by the one of which they see the most, which holds all that they see.
  const day = (of: readonly Anchor[]): Anchor | undefined => {
    const [first, ...rest] = of.filter(isStated);
    if (first === undefined) return undefined;
    const same = rest.filter(({ governing }) => governing === first.governing);
    const own = same.reduce((most, one) => (seenOffs(one) > seenOffs(most) ? one : most), first);
    return isFound(own) ? own : undefined;
  };
  const held = (one: Held): boolean => one.open || (isThere(one) && (item(one.item) !== null || shown(one.by)));
  const lost = (one: Withdrawn): boolean => isThere(one) && shown(one.by) && !shown(one.still);
  const own = readAs({ sees, event, day, passed, held, lost }, rows);
  // A position the call was given once stays good though it has since been shown what it could not see then: so each day
  // that it sees stated is read too, as by whoever sees nothing else that is limited.
  const most = Math.max(1, ...rows.flatMap(({ observed }) => eachEvent(observed.anchors).map(({ length }) => length)));
  const open = Array.from({ length: most }, (_, at) =>
    readAs(
      {
        ...{ sees: () => false, event, passed: (one) => one.passed, held: (one) => one.open },
        day: (of) => {
          const stated = of.filter((one) => isStated(one) && isFound(one));
          return stated[at] ?? stated.at(-1);
        },
        lost: (one) => isThere(one) && !isLimited(one.by) && isLimited(one.still),
      },
      rows,
    ),
  );
  return { stands: own.stands, raised: new Set([own, ...open].flatMap(({ raised }) => [...raised])) };
}

/** Whether an event, as the call now sees it, is on and holds that very when, its paper not found to lack it. */
// canon:m5d9k3 — A stage is timed from the event's own date, never from when the team captured the document
export function holds(state: CalendarState, ctx: CallContext, item: Id<string>, when: When): boolean {
  const event = eventIdOf(item) === null ? null : eventListed(state.time, ctx, item);
  const now = event === null || isDayUnfound(state.time, ctx, event) ? null : dateGiven(event);
  return now !== null && sameWhen(now, when);
}
