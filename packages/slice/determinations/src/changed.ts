// What was changed since a member last looked that bears on whether a norm applies, though the determination stands and
// though it was undone: each change by itself, found by what the norm turns on for the call that asks, and told only
// where the package that made it lets that call hear of it. No two readings are compared, so nothing hidden can hide a
// change, or show one. What a member who looked could not be told of is left over by name, and stays told to whoever
// may hear it.
import { canonicalJson, type Id, type Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type BindingPosition, bindingChangesSeen } from "@civicsmith/substrate-norm-binding";
import { type NormId, type NormsPosition, normChangesSeen, normOf } from "@civicsmith/substrate-norms";
import { officesReadFor } from "@civicsmith/substrate-organisations";
import { eventMovesSeen } from "@civicsmith/substrate-time";
import type { Eyes } from "./eyes.ts";
import { forceOf, type Own } from "./forces.ts";
import type { NormChanges } from "./forms.ts";
import { type DeterminationKept, type NormKept, type Pinned, stoodOf } from "./kept.ts";
import { DECLARED, type Entry, type Feed, known, type Since, since } from "./moves.ts";
import { actDaySeen, boundBy } from "./norms.ts";
import { eventNow, isOffice, normKey, sameNorm } from "./spelling.ts";
import { type NormPin, pinIn, pinOf } from "./standing.ts";
import type { State } from "./state.ts";
import { readAs } from "./values.ts";

/** One change: the feed that tells it, what it is about there, its place and when it was. That the office came to be read
 *  as another is told by no feed, so its place is which reading it was. */
type Change = Entry & { readonly feed: ChangeFeed };
const FEEDS = ["norms", "incorporations", "bindings", "benchmarks", "dates"] as const satisfies readonly Feed[];
type ChangeFeed = (typeof FEEDS)[number] | "offices";

const changeName = ({ place }: NormKept, { feed, thing, position, at }: Change): string =>
  canonicalJson([place, feed, thing, position, at]);

const placeIn = (name: string): number => readAs<[number]>(name)[0];
function changeIn(name: string): Change {
  const [, feed, thing, position, at] = readAs<[number, ChangeFeed, string, number, string]>(name);
  return { feed, thing, position, at };
}

/** What it turns on whether a norm applies, for one call, by the things the feeds name; `has` whether a change is of one
 *  of them. */
type TurnsOn = { readonly find: (feeds: Sinces) => readonly Change[]; readonly has: (change: Change) => boolean };
type Sinces = Readonly<Record<(typeof FEEDS)[number], Since>>;

/** The key by which a norm's versions are known, as the call reads it, or `null`. */
function instrumentOf(state: State, ctx: CallContext, norm: string): string | null {
  const read = normOf(state.given.norms, ctx, norm as NormId);
  return read.ok && "key" in read.value.instrument ? canonicalJson(read.value.instrument.key) : null;
}
/** What leads to the norm is read in the call's own context, so that a law that reaches it by something hidden is spoken
 *  of to nobody who doesn't see that. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function turnsOn(state: State, ctx: CallContext, kept: DeterminationKept, norm: NormKept): TurnsOn {
  const day = actDaySeen(state, ctx, kept.event) ?? "undated";
  const force = forceOf(state, norm.norm, norm.portion, day, ctx);
  const { by, owns } = boundBy(state, norm, kept, day, ctx);
  const each: readonly Own[] = [force, ...force.overrides, ...owns];
  const leads = new Set<string>([norm.norm, ...by.map((lead) => lead.norm)]);
  const instruments = new Set(each.map((one) => instrumentOf(state, ctx, one.norm)).filter((one) => one !== null));
  const things = new Set(
    each.flatMap((one) => [normKey(one.norm, null), normKey(one.norm, one.path), known(one.norm)]),
  );
  // That the act itself moved is told of its event, and not as a change of the rule.
  const act = eventNow(state, kept.event);
  const events = new Set(
    [
      ...each.flatMap((one) => [...one.events, ...one.later.flatMap((later) => later.events)]),
      ...force.overrides.flatMap(({ ends }) => ends.flatMap((end) => end.events)),
      ...by.flatMap((lead) => lead.events),
    ].filter((one) => eventNow(state, one) !== act),
  );
  const isOurs = isOffice(state, kept.office);
  const isVersion = (thing: string): boolean => {
    if (!thing.startsWith(DECLARED)) return false;
    const key = instrumentOf(state, ctx, thing.slice(DECLARED.length));
    return key !== null && instruments.has(key);
  };
  const isLead = (thing: string): boolean => {
    const [lead = "", body = ""] = thing.split(" ");
    return leads.has(lead) && isOurs(body);
  };
  const has: Readonly<Record<ChangeFeed, (thing: string) => boolean>> = {
    norms: (thing) => things.has(thing) || isVersion(thing),
    incorporations: (thing) => leads.has(thing),
    bindings: isLead,
    benchmarks: isLead,
    dates: (thing) => events.has(thing),
    offices: () => true,
  };
  return {
    has: ({ feed, thing }) => has[feed](thing),
    find: (feeds) => {
      const found: Readonly<Record<(typeof FEEDS)[number], readonly Entry[]>> = {
        norms: [...feeds.norms.entries(things), ...feeds.norms.declared().filter(({ thing }) => isVersion(thing))],
        incorporations: feeds.incorporations.entries(leads),
        bindings: feeds.bindings.entries(leads, isOurs),
        benchmarks: feeds.benchmarks.entries(leads, isOurs),
        dates: feeds.dates.entries(events),
      };
      return FEEDS.flatMap((feed) => found[feed].map((one) => ({ ...one, feed })));
    },
  };
}

/** Whether the call may be told of each change: as the package that made it answers. How an office is read is nobody's
 *  secret (`officesAsHeld` of `substrate/organisations`). */
// canon:fgqh1e — A norm that changed since a member last looked is marked beside it, though the determination still holds
// canon:m3nb22 — A count is a disclosure
function heard(state: State, ctx: CallContext, changes: readonly Change[]): readonly Change[] {
  const { norms, bindings, time } = state.given;
  const among = (feeds: readonly ChangeFeed[]) => changes.filter(({ feed }) => feeds.includes(feed));
  const [ofNorms, ofBindings, dates] = [
    among(["norms", "incorporations"]),
    among(["bindings", "benchmarks"]),
    among(["dates"]),
  ];
  const seen = <T>(asked: readonly T[], told: readonly ("seen" | "withheld")[]): readonly T[] =>
    asked.filter((_, n) => told[n] === "seen");
  return [
    ...seen(
      ofNorms,
      ofNorms.length === 0
        ? []
        : normChangesSeen(
            norms,
            ctx,
            ofNorms.map(({ position }) => position as NormsPosition),
          ),
    ),
    ...seen(
      ofBindings,
      ofBindings.length === 0
        ? []
        : bindingChangesSeen(
            bindings,
            ctx,
            ofBindings.map(({ position }) => position as BindingPosition),
          ),
    ),
    ...seen(
      dates,
      dates.length === 0
        ? []
        : eventMovesSeen(
            time,
            ctx,
            dates.map(({ thing, at }) => ({ source: thing as Id<string>, at: at as Instant })),
          ),
    ),
    ...among(["offices"]),
  ];
}

/** Of each norm by its place, the names of the changes since the last look that bear on it for these eyes, and that they
 *  may hear of; those that an earlier look left over among them. Most of the time nothing was changed anywhere, and then
 *  nothing further is asked. */
// canon:fgqh1e — A norm that changed since a member last looked is marked beside it, though the determination still holds
export const normChanges: NormChanges = (eyes, kept) => {
  const { state, ctx } = eyes;
  const pins = stoodOf(state, kept.determination)?.pins ?? [];
  const told = new Map<number, readonly string[]>();
  const stood = kept.norms.flatMap((norm) => {
    const pin = pinOf(pins, "norm", normKey(norm.norm, norm.portion));
    return pin === null ? [] : [{ norm, pin: pinIn<NormPin>(pin) }];
  });
  const [first] = stood;
  if (first === undefined) return told;
  const feeds = Object.fromEntries(FEEDS.map((feed) => [feed, since(state, feed, first.pin.mark)])) as Sinces;
  const isStill = FEEDS.every((feed) => !feeds[feed].any);
  const offices = officesReadFor(state.given.organisations, kept.office);
  for (const { norm, pin } of stood) {
    if (!eyes.sees(norm.norm)) continue;
    const left = pins
      .filter(({ what, name }) => what === "left" && placeIn(name) === norm.place)
      .map(({ name }) => changeIn(name));
    const read = offices
      .slice(pin.offices)
      .map((office, n): Change => ({ feed: "offices", thing: office, position: pin.offices + n, at: "" }));
    if (isStill && left.length === 0 && read.length === 0) continue;
    const bearing = turnsOn(state, ctx, kept, norm);
    const changes = [...left.filter(bearing.has), ...bearing.find(feeds), ...read];
    const names = new Set(heard(state, ctx, changes).map((one) => changeName(norm, one)));
    if (names.size > 0) told.set(norm.place, [...names].sort());
  }
  return told;
};

/** What a look, or a determination made in the place of another, leaves to be told: each change that bears on a norm by
 *  the whole record's sight and that these eyes are not told of, by name, on the same norm among `norms`. One that nobody
 *  can hear of any more is not among them. */
// canon:fgqh1e — A norm that changed since a member last looked is marked beside it, though the determination still holds
export function leftByLook(
  eyes: Eyes,
  whole: Eyes,
  kept: DeterminationKept,
  norms: readonly NormKept[] = kept.norms,
): readonly Pinned[] {
  const shown = new Set([...normChanges(eyes, kept).values()].flat());
  return [...normChanges(whole, kept)].flatMap(([at, names]) => {
    const was = kept.norms.find(({ place }) => place === at);
    const now = was === undefined ? undefined : norms.find((one) => sameNorm(one, was));
    if (now === undefined) return [];
    return names
      .filter((name) => !shown.has(name))
      .map((name) => ({ what: "left" as const, name: changeName(now, changeIn(name)), pin: "" }));
  });
}
