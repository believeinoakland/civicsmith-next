// Whose calendar governs for an office that has none of its own: that of the nearest office that it is part of, up the
// governing lines. Of some lines it isn't known whether they hold on the day counted, as of one with no end stated, so
// it is asked with each of those and without it, and every office that may be the nearest is answered.
import type { Office } from "@civicsmith/found-civil-time";
import type { RelationshipId } from "@civicsmith/kernel-dimension";
import { canonicalJson, type Id, type Instant, type JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { EntityId } from "@civicsmith/substrate-entities";
import { DEPTH_DEFAULT, walk } from "@civicsmith/substrate-traverse";
import type { OfficeRead } from "../contract.ts";
import { givenBy } from "./local-facts.ts";
import { isObject } from "./shapes.ts";
import type { CalendarState } from "./state.ts";

export type Loose = { readonly [key: string]: unknown };

/** How many sets of lines not known to hold are gone up by; where there are more, whose calendar governs isn't told. */
const WAYS_MAX = 200;

/** The office to read in an office's place, and the profile's entry that one was made from. */
const readAs = (state: CalendarState, ctx: CallContext, office: Id<string>): OfficeRead =>
  state.slots.offices?.(ctx, office as EntityId) ?? { office: office as EntityId, rule: null };

/** The profiles' entry that the office was made from, or `null` where it was made from none that they hold, or from one
 *  they give in several ways. Its name tells nothing: every city has a clerk and a finance department. That of a body it
 *  is part of isn't taken for its own: a body may be part of one at another level. */
// canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
// canon:8ghvb1 — Undetermined is a first-class answer
export function entryOf(state: CalendarState, ctx: CallContext, office: Id<string>): Loose | null {
  const { rule } = readAs(state, ctx, office);
  const parties = state.jurisdiction().view.counterparties;
  const [entry, ...others] = (Array.isArray(parties) ? parties : [])
    .filter(isObject)
    .filter((one) => rule?.entry === `counterparties/${one.role}/${one.body}` && givenBy(one, rule.profile));
  return entry === undefined || others.length > 0 ? null : entry;
}

/** A line up from a body, and whether it is known to hold at the moment asked. */
type Up = { readonly id: RelationshipId; readonly to: Id<string>; readonly isSure: boolean };
/** An office with a calendar, and the lines up to it. */
type Found = { readonly entry: Loose; readonly way: readonly Up[] };
/** How far one goes up by some of the lines: how each body reached was, and the nearest offices with a calendar, by what
 *  the profiles name them, all as many steps up (`steps`). */
type Climb = {
  readonly ways: ReadonlyMap<Id<string>, readonly Up[]>;
  readonly found: ReadonlyMap<string, Found>;
  readonly steps: number;
};
/** One that came to a body whose lines couldn't be read whole, or that was cut short, with every line gone up by. */
type Unread = { readonly unread: readonly RelationshipId[] };

/** Whose calendar may govern: `null` stands for the jurisdiction's own.
 *  - `nearest`: that of the office nearest by all the lines, those not known to hold among them; more than one where some
 *    are equally near, and not all of them by lines known to hold.
 *  - `others`: those that would govern if some of these lines don't hold.
 *  - `alike`: offices equally near, each by lines known to hold, between which nothing settles it.
 *  - `unread`: what the office is part of couldn't be read whole.
 *  And the lines by which all these were found. */
export type Governing = { readonly lines: readonly RelationshipId[] } & (
  | { readonly nearest: readonly [Loose | null, ...(Loose | null)[]]; readonly others: readonly (Loose | null)[] }
  | { readonly alike: readonly Office[] }
  | { readonly unread: true }
);

const linesIn = (ways: Iterable<readonly Up[]>): readonly RelationshipId[] => [
  ...new Set([...ways].flatMap((way) => way.map(({ id }) => id))),
];

/** What the profiles call offices: their roles, with the body where two have one role. */
function namesOf(entries: readonly Loose[]): readonly Office[] {
  const areRolesApart = new Set(entries.map(({ role }) => role)).size === entries.length;
  return entries.map(({ role, body }) => (areRolesApart ? String(role) : `${role}, ${body}`));
}

/** Whose calendar may govern for the office, as of the instant the date counted from begins, by the governing lines that
 *  the call sees, read through traverse: its own, where the profiles have one, else as `Governing` says. It goes up level
 *  by level, from a part to what it is part of alone: one walk of every level goes down a line too, and so would come by
 *  the body above to an office beside this one. */
// canon:qe1kkf — A body's time duty is an obligation; this dimension supplies its due date and the calendar
// canon:n8z056 — A line carries validity in the common form; a missing end date is "not stated", never "current"
// canon:8ghvb1 — Undetermined is a first-class answer
export function governingOffices(state: CalendarState, ctx: CallContext, office: EntityId, at: Instant): Governing {
  const own = entryOf(state, ctx, office);
  const kinds = state.slots.lines;
  if (own !== null || kinds === null || kinds.length === 0) return { nearest: [own], others: [], lines: [] };
  const from = readAs(state, ctx, office).office as Id<string>;
  const read = new Map<Id<string>, readonly Up[] | null>();
  /** The lines up from a body, those known to hold first; `null` where they couldn't be read whole. */
  const upFrom = (body: Id<string>): readonly Up[] | null => {
    const known = read.get(body);
    if (known !== undefined) return known;
    const walked = walk(state.traverse, ctx, { from: body, to: null, kinds, at, depth: 1 });
    const isWhole = walked.ok && walked.value.truncated === null && walked.value.hubs.length === 0;
    const all = !isWhole
      ? null
      : walked.value.paths
          .flatMap(({ hops }) => hops)
          .filter(({ forward }) => forward)
          .map((hop): Up => ({ id: hop.id, to: hop.reaches, isSure: !hop.undetermined }));
    const ups = all && [...all.filter(({ isSure }) => isSure), ...all.filter(({ isSure }) => !isSure)];
    read.set(body, ups);
    return ups;
  };
  const climb = (goesBy: (line: Up) => boolean): Climb | Unread => {
    /** Each body reached, with the lines by which it was first. */
    const ways = new Map<Id<string>, readonly Up[]>([[from, []]]);
    let level: readonly Id<string>[] = [from];
    for (let steps = 1; steps <= DEPTH_DEFAULT && level.length > 0; steps++) {
      const above: Id<string>[] = [];
      for (const body of level) {
        const ups = upFrom(body);
        if (ups === null) return { unread: linesIn(ways.values()) };
        for (const line of ups) {
          if (!goesBy(line) || ways.has(line.to)) continue;
          ways.set(line.to, [...(ways.get(body) ?? []), line]);
          above.push(line.to);
        }
      }
      const found = new Map<string, Found>();
      for (const body of above) {
        const entry = entryOf(state, ctx, body);
        const key = entry === null ? null : canonicalJson([entry.role, entry.body] as JsonValue);
        if (entry !== null && key !== null && !found.has(key)) found.set(key, { entry, way: ways.get(body) ?? [] });
      }
      if (found.size > 0) return { ways, found, steps };
      level = above;
    }
    return level.length > 0 ? { unread: linesIn(ways.values()) } : { ways, found: new Map(), steps: DEPTH_DEFAULT };
  };

  const all = climb(() => true);
  if ("unread" in all) return { unread: true, lines: all.unread };
  const [first, ...alike] = all.found.values();
  // Where none is found by all the lines, none is by some of them.
  if (first === undefined) return { nearest: [null], others: [], lines: [] };
  const nearest = [first, ...alike] as const;
  const isDoubted = [...read.values()].some((ups) => ups?.some(({ isSure }) => !isSure) === true);
  const sure = isDoubted ? climb(({ isSure }) => isSure) : all;
  if ("unread" in sure) return { unread: true, lines: [...new Set([...linesIn(all.ways.values()), ...sure.unread])] };
  const lines = linesIn(nearest.map(({ way }) => way));
  if (sure.found.size > 1 && sure.steps === all.steps)
    return { alike: namesOf(nearest.map(({ entry }) => entry)), lines };

  // Whichever is nearest by some of the lines not known to hold is so by those of its own way alone, since fewer lines
  // bring no other nearer. So they are taken up as each way goes on, and not in every set that there is.
  const others = new Map<string, Found>();
  const sets: (readonly RelationshipId[])[] = isDoubted ? [[]] : [];
  const asked = new Set<string>([""]);
  // An array is gone through to those added meanwhile.
  for (const held of sets) {
    const by = held.length === 0 ? sure : climb(({ id, isSure }) => isSure || held.includes(id));
    if ("unread" in by || sets.length > WAYS_MAX) {
      const seen = "unread" in by ? by.unread : linesIn(by.ways.values());
      return { unread: true, lines: [...new Set([...linesIn(all.ways.values()), ...seen])] };
    }
    for (const [key, one] of by.found) if (!all.found.has(key) && !others.has(key)) others.set(key, one);
    for (const [body, way] of by.ways) {
      // From the bodies as far up as the nearest office nobody goes on, and another set has those that don't take all of this.
      if (by.found.size > 0 && way.length >= by.steps) continue;
      if (way.filter(({ isSure }) => !isSure).length !== held.length) continue;
      for (const { id, to, isSure } of upFrom(body) ?? []) {
        const reached = by.ways.get(to);
        if (isSure || held.includes(id) || (reached !== undefined && reached.length <= way.length + 1)) continue;
        const next = [...held, id].sort();
        if (asked.has(next.join(" "))) continue;
        asked.add(next.join(" "));
        sets.push(next);
      }
    }
  }
  const isPlaces = isDoubted && sure.found.size === 0;
  return {
    nearest: [first.entry, ...alike.map(({ entry }) => entry)],
    others: [...[...others.values()].map(({ entry }) => entry), ...(isPlaces ? [null] : [])],
    lines: [...new Set([...lines, ...linesIn([...others.values()].map(({ way }) => way))])],
  };
}
