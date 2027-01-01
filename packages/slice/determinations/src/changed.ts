// What was changed since a member last looked that bears on whether a norm applies, though the determination stands and
// though it was undone: each change by itself, found by what the norm turns on for the call that asks, and told only
// where the package that made it lets that call hear of it. No two readings are compared, so nothing hidden can hide a
// change, or show one. What a member who looked could not be told of is left over by name, and stays told to whoever
// may hear it.
import { canonicalJson, type Id, type Instant, type JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type BindingPosition, bindingChangesSeen, outsideAll } from "@civicsmith/substrate-norm-binding";
import { type NormId, type NormsPosition, normChangesSeen, normOf } from "@civicsmith/substrate-norms";
import { type EventRelationPosition, eventMovesSeen, eventRelationChangesSeen } from "@civicsmith/substrate-time";
import { heardOf, hearsLine as hearsLineOf, type Upward, upwardOf } from "./above.ts";
import { bodiesOf, isAnySince, readSince, turnedSince, unsteadyBodies } from "./bodies.ts";
import type { Eyes } from "./eyes.ts";
import { reaching, votesOf } from "./forces.ts";
import type { NormChanges } from "./forms.ts";
import { goneFacts, isNews } from "./gone.ts";
import { type Ground, type Grounds, groundsOf, holdersOf, openTo } from "./grounds.ts";
import { type DeterminationKept, type NormKept, type Pinned, stoodOf } from "./kept.ts";
import {
  carried,
  type Entry,
  EVER,
  editionOf,
  type Feed,
  known,
  lastOf,
  type Mark,
  partsOf,
  type Since,
  since,
  WITHDRAWN,
} from "./moves.ts";
import { eventNow, isOffice, knewEvent, normKey, officeNow, sameNorm } from "./spelling.ts";
import { type NormPin, pinIn, pinOf } from "./standing.ts";
import type { State } from "./state.ts";
import { readAs } from "./values.ts";

/** One change: the feed that tells it, what it is about there, its place and when it was. That a line by which the office is
 *  part of a body was recorded, withdrawn or shown on another day is told by no feed: it is about the line, and has no
 *  place. That the office came to be read
 *  as another, or a body that the norm was recorded for did, is told by no feed: its place is that of the act, and of
 *  such a body it is about the norm with it, and with the body that the two were compared for: one above the office, or,
 *  with the record that says so after it, one all of whose norms the office or one above it is outside of. */
type Change = Entry & { readonly feed: ChangeFeed };
const FEEDS = [
  "norms",
  "incorporations",
  "bindings",
  "benchmarks",
  "dates",
  "reversals",
] as const satisfies readonly Feed[];
type ChangeFeed = (typeof FEEDS)[number] | "offices" | "bodies" | "gone" | "lines";

const changeName = ({ place }: NormKept, { feed, thing, position, at }: Change): string =>
  canonicalJson([place, feed, thing, position, at]);

const placeIn = (name: string): number => readAs<[number]>(name)[0];
function changeIn(name: string): Change {
  const [, feed, thing, position, at] = readAs<[number, ChangeFeed, string, number, string]>(name);
  return { feed, thing, position, at };
}

type Sinces = Readonly<Record<(typeof FEEDS)[number], Since>>;
const sincesOf = (state: State, mark: Mark | typeof EVER): Sinces =>
  Object.fromEntries(FEEDS.map((feed) => [feed, since(state, feed, mark)])) as Sinces;

/** The norm and the portion that a thing of `norms` names by `normKey`, `null` for one that names no such. */
const keyIn = (thing: string): readonly [string, string | null] | null =>
  thing.startsWith("[") ? readAs<[string, string | null]>(thing) : null;
const PARTS = partsOf("");
/** Whether a thing of `dates` tells that something of an event was withdrawn, or brought back. */
const isWithdrawal = (thing: string): boolean => thing.startsWith(`${WITHDRAWN} `);
/** What a ground of a norm is changed by. An adoption or an imposition that went with a document is `gone` until the feed
 *  tells of it. */
type Turning = { readonly find: (feeds: Sinces) => readonly Change[]; readonly has: (change: Change) => boolean };
function turning(
  { state, ctx }: Pick<Eyes, "state" | "ctx">,
  kept: DeterminationKept,
  { grounds, upward }: Pick<Grounds, "grounds" | "upward">,
  late: readonly string[],
): Turning {
  const isOurs = isOffice(state, kept.office);
  const above = new Set(upward.lines.map(({ to }) => to));
  const isAbove = (body: string): boolean => above.has(officeNow(state, body)) && !isOurs(body);
  const lines = new Set(grounds.flatMap(({ through }) => through?.line ?? []));
  const act = eventNow(state, kept.event);
  const all = (part: "things" | "known" | "events") => new Set(grounds.flatMap((one) => one[part]));
  const [things, knowing] = [all("things"), all("known")];
  // That the act itself moved is told of its event, and not as a change of the rule.
  const events = new Set([...all("events")].filter((one) => eventNow(state, one) !== act));
  // A vote bears by what it decided, though it is the act itself: of each event, and of each norm on the way as the call
  // reads it.
  let votes: ReadonlySet<string> | null = null;
  const voted = (): ReadonlySet<string> => {
    if (votes !== null) return votes;
    const on = new Set([...knowing, ...grounds.flatMap(({ seen }) => seen)]);
    votes = new Set([...all("events"), ...[...on].flatMap((one) => votesOf(state, one, ctx))]);
    return votes;
  };
  const leads = new Set(grounds.map(({ lead }) => lead));
  const facts = new Set(grounds.flatMap((one) => one.facts));
  const isLead = (thing: string): boolean => {
    const [lead = "", body = ""] = thing.split(" ");
    return leads.has(lead) && isOurs(body);
  };
  // A change of section 5 is one of 5(a) too: each portion is asked for with those that hold it or lie in it.
  const portions = [...things].flatMap((thing) => {
    if (thing.startsWith(PARTS)) return [{ norm: lastOf(thing), reaches: () => true }];
    const [norm, path] = keyIn(thing) ?? ["", null];
    return path === null ? [] : [{ norm, reaches: reaching(state, norm, path) }];
  });
  const isReached = (thing: string): boolean => {
    const [norm, path] = keyIn(thing) ?? ["", null];
    return path !== null && portions.some((one) => one.norm === norm && one.reaches(path));
  };
  const further = new Set([...leads].map(carried));
  const editions = new Set([...leads].map(editionOf));
  const isEither = (body: string): boolean => isOurs(body) || isAbove(body);
  const isFurther = (thing: string): boolean => {
    const named = thing.slice(0, thing.lastIndexOf(" "));
    return (
      facts.has(thing) ||
      (further.has(named) && isAbove(lastOf(thing))) ||
      (editions.has(named) && isEither(lastOf(thing)))
    );
  };
  const has: Readonly<Record<ChangeFeed, (thing: string) => boolean>> = {
    norms: (thing) =>
      things.has(thing) || isReached(thing) || [...knowing].some((one) => thing.startsWith(`${known(one)} `)),
    incorporations: (thing) => leads.has(thing),
    bindings: (thing) => isLead(thing) || isFurther(thing),
    benchmarks: isLead,
    // One withdrawn may be a vote that took back what enacted a rule, and is told over that one as over itself.
    dates: (thing) => (isWithdrawal(thing) ? voted().has(lastOf(thing)) : events.has(thing)),
    reversals: (thing) => voted().has(thing),
    offices: () => true,
    bodies: (thing) => {
      const [lead = "", , body, fact] = thing.split(" ");
      return (
        leads.has(lead) && (body === undefined || fact !== undefined || upward.lines.some(({ to }) => to === body))
      );
    },
    gone: (thing) => facts.has(thing),
    lines: (thing) => lines.has(thing),
  };
  return {
    has: ({ feed, thing }) => has[feed](thing),
    find: (feeds) => {
      const found: Readonly<Record<(typeof FEEDS)[number], readonly Entry[]>> = {
        norms: [
          ...feeds.norms.entries(things),
          ...[...new Set(portions.map(({ norm }) => norm))]
            .flatMap((norm) => feeds.norms.ofPortions(norm))
            .filter(({ thing }) => !things.has(thing) && isReached(thing)),
          ...[...knowing].flatMap((one) => feeds.norms.within(known(one))),
        ],
        incorporations: feeds.incorporations.entries(leads),
        // One that was gone by the look, and is told of after it, is no change since.
        bindings: [
          ...feeds.bindings.entries(leads, isOurs),
          ...feeds.bindings.entries(further, isAbove),
          ...feeds.bindings.entries(editions, isEither),
          ...feeds.bindings.entries(facts),
        ].filter(({ position }) => isNews(feeds.bindings, late)(position)),
        benchmarks: feeds.benchmarks.entries(leads, isOurs),
        dates: [
          ...feeds.dates.entries(events),
          ...feeds.dates.within(WITHDRAWN).filter(({ thing }) => voted().has(lastOf(thing))),
        ],
        reversals: feeds.reversals.any ? feeds.reversals.entries(voted()) : [],
      };
      return FEEDS.flatMap((feed) => found[feed].map((one) => ({ ...one, feed })));
    },
  };
}
/** The adoptions and impositions that a look pinned and no read gives any more, though the feed tells nothing of them:
 *  the documents they rest on are gone. Each stands at the place at which it was recorded. */
// canon:tnxf4b — The removal of cited material is never silent
function goneOf(state: State, kept: DeterminationKept, pinned: Grounds): readonly Change[] {
  const facts = new Set(pinned.grounds.flatMap((one) => one.facts));
  const leads = [...new Set(pinned.grounds.map(({ lead }) => lead))];
  return goneFacts(state, kept.office, leads)
    .filter(({ thing }) => facts.has(thing))
    .map((one) => ({ ...one, feed: "gone" }));
}
/** Whether a call may hear of each fact that leads to a norm: as it may of its recording, which tells no more. */
function hearing(state: State, ctx: CallContext, ever: () => Sinces): (fact: string) => boolean {
  const known = new Map<string, boolean>();
  return (fact) => {
    const before = known.get(fact);
    if (before !== undefined) return before;
    const recorded = (["bindings", "norms", "incorporations"] as const).flatMap((feed) =>
      ever()
        [feed].entries(new Set([fact]))
        .slice(0, 1)
        .map((one) => ({ ...one, feed })),
    );
    const nothing = { hears: () => false, hearsLine: () => false };
    const hears = heard(state, ctx, recorded.slice(0, 1), nothing).length > 0;
    known.set(fact, hears);
    return hears;
  };
}

/** Whether the call may be told of each change: as the package that made it answers. How an office is read is nobody's
 *  secret (`officesAsHeld` of `substrate/organisations`); that a norm was recorded for a body is told to whoever sees
 *  that it was. */
// canon:fgqh1e — A norm that changed since a member last looked is marked beside it, though the determination still holds
// canon:m3nb22 — A count is a disclosure
function heard(
  state: State,
  ctx: CallContext,
  changes: readonly Change[],
  { hears, hearsLine }: Readonly<Record<"hears" | "hearsLine", (thing: string) => boolean>>,
): readonly Change[] {
  const { norms, bindings, time } = state.given;
  const among = (feeds: readonly ChangeFeed[]) => changes.filter(({ feed }) => feeds.includes(feed));
  const [ofNorms, ofBindings, dates, reversals] = [
    among(["norms", "incorporations"]),
    among(["bindings", "benchmarks", "gone"]),
    among(["dates"]),
    among(["reversals"]),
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
            dates.map(({ thing, at }) => ({
              ...{ source: lastOf(thing) as Id<string>, at: at as Instant },
              cause: isWithdrawal(thing) ? ("event_withdrawn" as const) : ("date_moved" as const),
            })),
          ),
    ),
    ...seen(
      reversals,
      reversals.length === 0
        ? []
        : eventRelationChangesSeen(
            time,
            ctx,
            reversals.map(({ position }) => position as EventRelationPosition),
          ),
    ),
    ...among(["lines"]).filter(({ thing }) => hearsLine(thing)),
    ...among(["offices"]),
    ...among(["bodies"]).filter(({ thing }) => {
      const [norm = "", body = "", compared, fact] = thing.split(" ");
      return compared === undefined
        ? bodiesOf(state, ctx, norm).some((one) => one.body === body)
        : (fact === undefined || hears(fact)) &&
            holdersOf(state, ctx, norm).some((one) => one.body === body && (fact !== undefined || one.forParts));
    }),
  ];
}

/** Something that was changed of a norm, and all by which it bears on that. */
type Bears = { readonly change: Change; readonly by: Grounds };

/** Of each norm by its place, the changes since the last look that bear on it for these eyes, and that they may hear of;
 *  those that an earlier look left over among them. A thing bears on a norm by what leads from it now, or did as the look
 *  pinned it. Most of the time nothing was changed anywhere, and then nothing further is asked than whether the pinned
 *  adoptions and impositions still stand. */
// canon:fgqh1e — A norm that changed since a member last looked is marked beside it, though the determination still holds
function bearing(eyes: Eyes, kept: DeterminationKept): ReadonlyMap<number, readonly Bears[]> {
  const { state, ctx } = eyes;
  const pins = stoodOf(state, kept.determination)?.pins ?? [];
  const told = new Map<number, readonly Bears[]>();
  const stood = kept.norms.flatMap((norm) => {
    const pin = pinOf(pins, "norm", normKey(norm.norm, norm.portion));
    return pin === null ? [] : [{ norm, pin: pinIn<NormPin>(pin) }];
  });
  const [first] = stood;
  if (first === undefined) return told;
  const feeds = sincesOf(state, first.pin.mark);
  let all: Sinces | null = null;
  const ever = (): Sinces => {
    all ??= sincesOf(state, EVER);
    return all;
  };
  const isStill = FEEDS.every((feed) => !feeds[feed].any);
  const upward = upwardOf(state, state.given.whole(), kept.office);
  const hears = hearing(state, ctx, ever);
  const sees = (thing: string): boolean => eyes.sees(thing);
  /** Of a version that nothing holds now, whether the call knew the event before any joining. */
  const knew = (version: string, event: string): boolean => {
    const its = normOf(state.given.norms, state.given.whole(), version as NormId);
    return knewEvent(eyes, event, its.ok ? its.value.at : null);
  };
  const open = { hears, sees, hearsLine: hearsLineOf({ state, ctx, sees }), knew };
  for (const { norm, pin } of stood) {
    if (!eyes.sees(norm.norm)) continue;
    const left = pins
      .filter(({ what, name }) => what === "left" && placeIn(name) === norm.place)
      .map((one) => ({ change: changeIn(one.name), was: JSON.parse(one.pin) as Grounds }));
    const read = [
      ...readSince(state, kept.office, pin.offices.act).map(
        ({ office, act }): Change => ({ feed: "offices", thing: office, position: act, at: "" }),
      ),
      ...unsteadyBodies(state, kept.office, norm.norm, pin.offices).flatMap(({ body, acts }) =>
        acts.map((act): Change => ({ feed: "bodies", thing: `${norm.norm} ${body}`, position: act, at: "" })),
      ),
    ];
    const gone = goneOf(state, kept, pin.grounds);
    const isSameUpward = canonicalJson(pin.grounds.upward) === canonicalJson(upward);
    // The one that made the norm may have been corrected to a body above, or to one that something here is outside all of.
    const isRead =
      isAnySince(state, pin.offices.act) &&
      (pin.grounds.upward.lines.length > 0 || outsideAll(state.given.bindings, ctx).length > 0);
    if (isStill && isSameUpward && !isRead && left.length === 0 && read.length === 0 && gone.length === 0) continue;
    const now = groundsOf(state, ctx, norm, kept.office);
    const then = opened(pin.grounds, norm.norm, open);
    const by = joined(now, then);
    const turns = turning(eyes, kept, by, pin.gone);
    const lines = isSameUpward && isStill ? [] : linesMoved(pin.grounds.upward, then, now);
    const above = new Set(then.upward.lines.map(({ to }) => to));
    const holders = () => holdersOf(state, ctx, norm.norm);
    const turned = turnedSince(eyes, kept.office, above, holders, pin.offices.act).flatMap((one) =>
      one.acts.map((act): Change => {
        const thing = [norm.norm, one.body, one.with, ...(one.fact === null ? [] : [one.fact])].join(" ");
        return { feed: "bodies", thing, position: act, at: "" };
      }),
    );
    const found = [...turns.find(feeds), ...read, ...turned, ...lines, ...gone.filter(turns.has)].map((change) => ({
      change,
      by,
    }));
    const again = left.flatMap(({ change, was }) => {
      const more = joined(by, opened(was, norm.norm, open));
      return turning(eyes, kept, more, []).has(change) ? [{ change, by: more }] : [];
    });
    const may = new Set(
      heard(
        state,
        ctx,
        [...again, ...found].map(({ change }) => change),
        open,
      ),
    );
    const bears = new Map(
      [...again, ...found].filter(({ change }) => may.has(change)).map((one) => [changeName(norm, one.change), one]),
    );
    if (bears.size > 0)
      told.set(
        norm.place,
        [...bears].sort(([a], [b]) => (a < b ? -1 : 1)).map(([, one]) => one),
      );
  }
  return told;
}
const joined = (one: Grounds, other: Grounds): Grounds => {
  const each = <T>(all: readonly T[]): readonly T[] => [
    ...new Map(all.map((its) => [canonicalJson(its as JsonValue), its])).values(),
  ];
  const { office } = one.upward;
  return {
    grounds: each([...one.grounds, ...other.grounds]),
    steps: each([...one.steps, ...other.steps]),
    upward: { office, lines: each([...one.upward.lines, ...other.upward.lines]) },
  };
};
/** What a look pinned, as far as a call may be told by it. */
const opened = (was: Grounds, norm: string, open: Parameters<typeof openTo>[2]): Grounds => {
  const heard = heardOf(was.upward, open.hearsLine);
  const lines = was.upward.lines.filter(({ line, to }) => open.hearsLine(line) && heard.has(to));
  return { ...was, grounds: openTo(was, norm, open), upward: { ...was.upward, lines } };
};
/** The lines by which the norm bears on the office for a call that differ since a look: one that led to a body then and does
 *  no more, one that does and wasn't there at all, and one shown on another day. Each is judged by what this call hears
 *  of, then and now, so that a line it may not see neither tells of one that it may, nor is told. A line that was recorded
 *  and withdrawn again between two looks is in neither, and nothing says whom that could be told to. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function linesMoved(pinned: Upward, then: Grounds, now: Grounds): readonly Change[] {
  const by = ({ grounds, upward: { lines } }: Grounds) => {
    const on = new Set(grounds.flatMap(({ through }) => through?.line ?? []));
    return new Map(lines.filter(({ line }) => on.has(line)).map(({ line, day }) => [line, day]));
  };
  const [was, is] = [by(then), by(now)];
  const all = new Set(pinned.lines.map(({ line }) => line));
  const moved = [
    ...[...was].filter(([line, day]) => is.get(line) !== day).map(([line]) => line),
    ...[...is.keys()].filter((line) => !all.has(line)),
  ];
  return moved.map((line) => ({ feed: "lines", thing: line, position: 0, at: is.get(line) ?? "" }));
}

export const normChanges: NormChanges = (eyes, kept) =>
  new Map(
    [...bearing(eyes, kept)].flatMap(([at, bears]) => {
      const norm = kept.norms.find(({ place }) => place === at);
      return norm === undefined ? [] : [[at, bears.map(({ change }) => changeName(norm, change))] as const];
    }),
  );

/** What a look, or a determination made in the place of another, leaves to be told: each change that bears on a norm by
 *  the whole record's sight and that these eyes are not told of, by name, on the same norm among `norms`; with that by
 *  which it bears, since a later look finds no more of what led to it and was withdrawn. One that nobody can hear of any
 *  more is not among them. */
// canon:fgqh1e — A norm that changed since a member last looked is marked beside it, though the determination still holds
export function leftByLook(
  eyes: Eyes,
  whole: Eyes,
  kept: DeterminationKept,
  norms: readonly NormKept[] = kept.norms,
): readonly Pinned[] {
  const { state } = eyes;
  const shown = new Set([...normChanges(eyes, kept).values()].flat());
  return [...bearing(whole, kept)].flatMap(([at, bears]) => {
    const was = kept.norms.find(({ place }) => place === at);
    const now = was === undefined ? undefined : norms.find((one) => sameNorm(one, was));
    if (was === undefined || now === undefined) return [];
    return bears
      .filter(({ change }) => !shown.has(changeName(was, change)))
      .map(({ change, by: { grounds, steps, upward } }) => {
        const bears = (one: Ground) => turning(whole, kept, { grounds: [one], upward }, []).has(change);
        const by = { grounds: grounds.filter(bears), steps, upward };
        return { what: "left" as const, name: changeName(now, change), pin: canonicalJson(by) };
      });
  });
}
