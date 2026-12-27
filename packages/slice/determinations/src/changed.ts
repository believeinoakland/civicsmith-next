// What was changed since a member last looked that bears on whether a norm applies, though the determination stands and
// though it was undone: each change by itself, found by what the norm turns on for the call that asks, and told only
// where the package that made it lets that call hear of it. No two readings are compared, so nothing hidden can hide a
// change, or show one. What a member who looked could not be told of is left over by name, and stays told to whoever
// may hear it.
import { canonicalJson, type Id, type Instant, type JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type BindingPosition, bindingChangesSeen } from "@civicsmith/substrate-norm-binding";
import { type NormsPosition, normChangesSeen } from "@civicsmith/substrate-norms";
import { eventMovesSeen } from "@civicsmith/substrate-time";
import { bodiesOf, readSince, unsteadyBodies } from "./bodies.ts";
import type { Eyes } from "./eyes.ts";
import type { NormChanges } from "./forms.ts";
import { goneFacts, isNews } from "./gone.ts";
import { type Ground, type Grounds, groundsOf, openTo } from "./grounds.ts";
import { type DeterminationKept, type NormKept, type Pinned, stoodOf } from "./kept.ts";
import { type Entry, EVER, type Feed, known, type Mark, type Since, since } from "./moves.ts";
import { eventNow, isOffice, normKey, sameNorm } from "./spelling.ts";
import { type NormPin, pinIn, pinOf } from "./standing.ts";
import type { State } from "./state.ts";
import { readAs } from "./values.ts";

/** One change: the feed that tells it, what it is about there, its place and when it was. That the office came to be read
 *  as another, or a body that the norm was recorded for did, is told by no feed: its place is that of the act, and of
 *  such a body it is about the norm with it. */
type Change = Entry & { readonly feed: ChangeFeed };
const FEEDS = ["norms", "incorporations", "bindings", "benchmarks", "dates"] as const satisfies readonly Feed[];
type ChangeFeed = (typeof FEEDS)[number] | "offices" | "bodies" | "gone";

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

/** What a ground of a norm is changed by. An adoption or an imposition that went with a document is `gone` until the feed
 *  tells of it. */
type Turning = { readonly find: (feeds: Sinces) => readonly Change[]; readonly has: (change: Change) => boolean };
function turning(state: State, kept: DeterminationKept, grounds: readonly Ground[], late: readonly string[]): Turning {
  const isOurs = isOffice(state, kept.office);
  const act = eventNow(state, kept.event);
  const all = (part: "things" | "known" | "events") => new Set(grounds.flatMap((one) => one[part]));
  const [things, knowing] = [all("things"), all("known")];
  // That the act itself moved is told of its event, and not as a change of the rule.
  const events = new Set([...all("events")].filter((one) => eventNow(state, one) !== act));
  const leads = new Set(grounds.map(({ lead }) => lead));
  const facts = new Set(grounds.flatMap((one) => one.facts));
  const isLead = (thing: string): boolean => {
    const [lead = "", body = ""] = thing.split(" ");
    return leads.has(lead) && isOurs(body);
  };
  const has: Readonly<Record<ChangeFeed, (thing: string) => boolean>> = {
    norms: (thing) => things.has(thing) || [...knowing].some((one) => thing.startsWith(`${known(one)} `)),
    incorporations: (thing) => leads.has(thing),
    bindings: isLead,
    benchmarks: isLead,
    dates: (thing) => events.has(thing),
    offices: () => true,
    bodies: (thing) => leads.has(thing.split(" ")[0] ?? ""),
    gone: (thing) => facts.has(thing),
  };
  return {
    has: ({ feed, thing }) => has[feed](thing),
    find: (feeds) => {
      const found: Readonly<Record<(typeof FEEDS)[number], readonly Entry[]>> = {
        norms: [...feeds.norms.entries(things), ...[...knowing].flatMap((one) => feeds.norms.within(known(one)))],
        incorporations: feeds.incorporations.entries(leads),
        // One that was gone by the look, and is told of after it, is no change since.
        bindings: feeds.bindings
          .entries(leads, isOurs)
          .filter(({ position }) => isNews(feeds.bindings, late)(position)),
        benchmarks: feeds.benchmarks.entries(leads, isOurs),
        dates: feeds.dates.entries(events),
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
    const hears = heard(state, ctx, recorded.slice(0, 1)).length > 0;
    known.set(fact, hears);
    return hears;
  };
}

/** Whether the call may be told of each change: as the package that made it answers. How an office is read is nobody's
 *  secret (`officesAsHeld` of `substrate/organisations`); that a norm was recorded for a body is told to whoever sees
 *  that it was. */
// canon:fgqh1e — A norm that changed since a member last looked is marked beside it, though the determination still holds
// canon:m3nb22 — A count is a disclosure
function heard(state: State, ctx: CallContext, changes: readonly Change[]): readonly Change[] {
  const { norms, bindings, time } = state.given;
  const among = (feeds: readonly ChangeFeed[]) => changes.filter(({ feed }) => feeds.includes(feed));
  const [ofNorms, ofBindings, dates] = [
    among(["norms", "incorporations"]),
    among(["bindings", "benchmarks", "gone"]),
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
    ...among(["bodies"]).filter(({ thing }) => {
      const [norm = "", body = ""] = thing.split(" ");
      return bodiesOf(state, ctx, norm).some((one) => one.body === body);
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
  const hears = hearing(state, ctx, ever);
  const sees = (thing: string): boolean => eyes.sees(thing);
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
    if (isStill && left.length === 0 && read.length === 0 && gone.length === 0) continue;
    const now = groundsOf(state, ctx, norm, kept.office);
    const by = joined(now, { ...pin.grounds, grounds: openTo(pin.grounds, norm.norm, hears, sees) });
    const turns = turning(state, kept, by.grounds, pin.gone);
    const found = [...turns.find(feeds), ...read, ...gone.filter(turns.has)].map((change) => ({ change, by }));
    const again = left.flatMap(({ change, was }) => {
      const more = joined(by, { ...was, grounds: openTo(was, norm.norm, hears, sees) });
      return turning(state, kept, more.grounds, []).has(change) ? [{ change, by: more }] : [];
    });
    const may = new Set(
      heard(
        state,
        ctx,
        [...again, ...found].map(({ change }) => change),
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
  return { grounds: each([...one.grounds, ...other.grounds]), steps: each([...one.steps, ...other.steps]) };
};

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
      .map(({ change, by: { grounds, steps } }) => {
        const by = { grounds: grounds.filter((one) => turning(state, kept, [one], []).has(change)), steps };
        return { what: "left" as const, name: changeName(now, change), pin: canonicalJson(by) };
      });
  });
}
