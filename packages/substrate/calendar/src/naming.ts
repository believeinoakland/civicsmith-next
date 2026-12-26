// Which meeting each expected day names. The instances and the meetings are matched as a whole, never one instance after
// another, so that a meeting is left unnamed only where no choice would name it beside the others.

/** Gives `one` a place among those it may take, moving who sits there to another where it must. Whoever had a place
 *  keeps one. */
function seat<A, B>(one: A, may: (one: A) => readonly B[], at: Map<B, A>, tried = new Set<B>()): boolean {
  for (const place of may(one)) {
    if (tried.has(place)) continue;
    tried.add(place);
    const there = at.get(place);
    if (there !== undefined && !seat(there, may, at, tried)) continue;
    at.set(place, one);
    return true;
  }
  return false;
}

/** How a meeting is read against the expected days: the day it is held on in a zone, those it was to be on and isn't,
 *  and its rank, the lowest named first where not all can be (`left`: whether it left an expected day). */
export type Reading<M> = {
  readonly heldOn: (meeting: M, zone: string) => string | null;
  readonly daysLeft: (meeting: M, zone: string) => readonly string[];
  readonly rank: (meeting: M, left: boolean) => number;
};

/** The meeting named at each instance, in their order, with whether it was held on that day, `null` where none was held
 *  or to be on it; and every meeting named. As many instances as can be name a meeting held on their day, each another;
 *  as many meetings as can be are named; what is left names one again. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
// canon:1c53r8 — Absence is never an event
export function nameMeetings<M>(
  instances: readonly { readonly day: string; readonly zone: string }[],
  meetings: readonly M[],
  { heldOn, daysLeft, rank }: Reading<M>,
): { readonly named: readonly ({ meeting: M; held: boolean } | null)[]; readonly placed: ReadonlySet<M> } {
  const held: M[][] = instances.map(() => []);
  const left: M[][] = instances.map(() => []);
  const zones = new Set(instances.map((one) => one.zone));
  for (const meeting of meetings)
    for (const zone of zones) {
      const day = heldOn(meeting, zone);
      const old = new Set(daysLeft(meeting, zone));
      instances.forEach((one, i) => {
        if (one.zone !== zone) return;
        if (one.day === day) held[i]?.push(meeting);
        else if (old.has(one.day)) left[i]?.push(meeting);
      });
    }
  const all = [...instances.keys()];

  // The instances that name a meeting held on their day.
  const first = new Map<M, number>();
  for (const i of all) seat(i, (at) => held[at] ?? [], first);
  const holding = new Set(first.values());
  const may = (i: number): readonly M[] => (holding.has(i) ? held[i] : left[i]) ?? [];

  // Then the meetings, each at one instance, held or not, so that one with a single place has it.
  const places = new Map<M, number[]>(meetings.map((one) => [one, []]));
  for (const i of all) for (const meeting of may(i)) places.get(meeting)?.push(i);
  const leaving = new Set(left.flat());
  const ranked = meetings
    .map((meeting) => ({ meeting, rank: rank(meeting, leaving.has(meeting)) }))
    .sort((a, b) => a.rank - b.rank);
  const at = new Map<number, M>();
  for (const { meeting } of ranked) seat(meeting, (one) => places.get(one) ?? [], at);
  const placed = new Set(at.values());

  // A moved meeting is named at the days it left and at the day it was held on alike, so each kind is filled by itself.
  const named: ({ meeting: M; held: boolean } | null)[] = instances.map(() => null);
  for (const isHeld of [true, false]) {
    const own = all.filter((i) => holding.has(i) === isHeld);
    const by = new Map<M, number>();
    for (const i of own) {
      const meeting = at.get(i);
      if (meeting !== undefined) by.set(meeting, i);
    }
    for (const i of own) if (!at.has(i)) seat(i, may, by);
    for (const [meeting, i] of by) named[i] = { meeting, held: isHeld };
  }

  // What is left names a meeting not yet named for that day, else one held on it, else one that was to be on it.
  const dayOf = (i: number) => `${instances[i]?.zone} ${instances[i]?.day}`;
  const told = new Map<string, Set<M>>(all.map((i) => [dayOf(i), new Set()]));
  named.forEach((one, i) => {
    if (one !== null) told.get(dayOf(i))?.add(one.meeting);
  });
  for (const i of all) {
    if (named[i] !== null) continue;
    const untold = left[i]?.find((one) => !told.get(dayOf(i))?.has(one));
    const again = untold === undefined ? held[i]?.[0] : undefined;
    const meeting = again ?? untold ?? left[i]?.[0];
    if (meeting === undefined) continue;
    named[i] = { meeting, held: again !== undefined };
    told.get(dayOf(i))?.add(meeting);
  }
  return { named, placed };
}
