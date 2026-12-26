// On what a norm's application turns, whatever day the act was on: each thing by whose change it may apply otherwise,
// with the facts that lead from it to the norm. Read in a call's own context, it holds what that call sees. Read by the
// whole record's sight at a look, it is pinned, since what was withdrawn or went with a document since is in no read;
// and a call is told by it only as far as it may hear of every fact and see every norm on the way.
import type { PortionPath } from "@civicsmith/found-passages";
import { canonicalJson } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { adoptionsOf, bindingTurnsOn } from "@civicsmith/substrate-norm-binding";
import { type Norm, type NormId, normOf, overridesAt } from "@civicsmith/substrate-norms";
import { actingOn } from "./forces.ts";
import type { NormKept } from "./kept.ts";
import { declared, EVER, imposing, lastOf, since, versionOf } from "./moves.ts";
import { incorporationsOf } from "./norms.ts";
import { isOffice, normKey } from "./spelling.ts";
import type { State } from "./state.ts";

/** One thing it turns on, reached from the norm `lead` by the facts named. `seen` is what else must be seen for it to be
 *  told to bear: each norm on the way, and the document by which a copy is current only through a day. `things` are as the
 *  feed of norms names them, `known` the versions whose known-through records count, and `events` by their ids. */
export type Ground = {
  readonly lead: string;
  readonly facts: readonly string[];
  readonly seen: readonly string[];
  readonly things: readonly string[];
  readonly known: readonly string[];
  readonly events: readonly string[];
};
/** A standing incorporation, by which whatever binds under `from` binds under `to`. */
type Step = { readonly fact: string; readonly from: string; readonly to: string };
export type Grounds = { readonly grounds: readonly Ground[]; readonly steps: readonly Step[] };

const eventsIn = (...bounds: readonly (object | null)[]): readonly string[] =>
  bounds.flatMap((bound) => (bound !== null && "event" in bound ? [String(bound.event)] : []));

/** The way by which a thing is reached. */
type Way = Pick<Ground, "lead" | "facts" | "seen">;
const further = (way: Way, facts: readonly string[], seen: readonly string[]): Way => ({
  lead: way.lead,
  facts: [...way.facts, ...facts],
  seen: [...new Set([...way.seen, ...seen])],
});
const on = (way: Way, what: Partial<Omit<Ground, keyof Way>>): Ground => ({
  ...way,
  ...{ things: [], known: [], events: [], ...what },
});
/** An override is listed by its owner whether or not it displaces the portion on the day asked. */
const ANY_DAY = "2000-01-01";

/** Reads all that it turns on, for one call. */
export function groundsOf(
  state: State,
  ctx: CallContext,
  { norm, portion }: Pick<NormKept, "norm" | "portion">,
  office: string,
): Grounds {
  const { norms, bindings } = state.given;
  const isOurs = isOffice(state, office);
  const ever = since(state, "norms", EVER);
  const held = (id: string): Norm | null => {
    const read = normOf(norms, ctx, id as NormId);
    return read.ok ? read.value : null;
  };
  /** What bounds a version, the whole or a portion of it. */
  const bounding = (way: Way, id: NormId, path: string | null): readonly Ground[] => {
    const period = held(id)?.period;
    const itself = {
      things: [normKey(id, null), normKey(id, path)],
      known: [id],
      events: period === undefined ? [] : eventsIn(period.start, period.end),
    };
    return [
      on(way, itself),
      ...actingOn(state, id, path, ctx).map((one) =>
        on(further(way, [one.id], [one.from.norm]), { events: eventsIn(one.effective) }),
      ),
    ];
  };
  /** The other versions of a norm's instrument: that one was declared; and, by `what` they bear on it, what bounds each
   *  that may decide in its place, with what overrides that, or that may end it. */
  const versions = (
    way: Way,
    id: NormId,
    path: string | null,
    what: "decide" | "end" | "nothing",
  ): readonly Ground[] => {
    const one = held(id);
    if (one === null || !("key" in one.instrument)) return [];
    const key = canonicalJson(one.instrument.key);
    // One past the day its codifier's copy is current through is in force by a version that starts later.
    const current = one.copy.declared === "codifier" ? one.copy.currentThrough : null;
    return ever.within(versionOf(key)).flatMap(({ thing }) => {
      const other = lastOf(thing) as NormId;
      const its = other === id ? null : held(other);
      if (its === null) return [];
      const by = further(way, [], [other]);
      const bounds = {
        decide: () => [...bounding(by, other, path), ...overriding(by, other, path)],
        end: () => bounding(by, other, null),
        nothing: () => (current === null ? [] : bounding(further(by, [], [current.cites.document]), other, null)),
      };
      return [on(by, { things: [declared(other)] }), ...bounds[what]()];
    });
  };
  const overriding = (way: Way, id: NormId, path: string | null): readonly Ground[] => {
    if (path === null) return [];
    const read = overridesAt(norms, ctx, { norm: id, path: path as PortionPath, date: ANY_DAY });
    return (read.ok ? read.value : []).flatMap(({ override: { id: fact, by, until } }) => {
      const over = further(way, [fact], [by.norm]);
      return [
        on(over, { events: eventsIn(until) }),
        ...bounding(over, by.norm, by.path),
        ...versions(over, by.norm, null, "revision" in until ? "end" : "nothing"),
      ];
    });
  };

  const own: Way = { lead: norm, facts: [], seen: [norm] };
  const grounds: Ground[] = [
    ...bounding(own, norm, portion),
    ...overriding(own, norm, portion),
    ...versions(own, norm, portion, "decide"),
  ];
  const steps: Step[] = [];
  const laws = since(state, "bindings", EVER);
  const leading = new Set<NormId>([norm]);
  // Those found on the way are gone through too: a set gives what is added to it while it is read.
  for (const id of leading) {
    const way: Way = { lead: id, facts: [], seen: [id] };
    if (id !== norm) grounds.push(...bounding(way, id, null), ...versions(way, id, null, "nothing"));
    const adopted = adoptionsOf(bindings, ctx, id);
    const adoptions = (adopted.ok ? adopted.value : []).filter(({ adoption }) => isOurs(adoption.body));
    for (const { adoption } of adoptions)
      grounds.push(on(further(way, [adoption.id], []), { events: eventsIn(adoption.act, adoption.from) }));
    const turns = bindingTurnsOn(bindings, ctx, id, isOurs);
    const facts = (turns.ok ? turns.value : []).find((lead) => lead.norm === id)?.facts ?? [];
    for (const fact of facts.filter((one) => adoptions.every(({ adoption }) => adoption.id !== one))) {
      const imposed = further(way, [fact], []);
      grounds.push(on(imposed, {}));
      for (const law of new Set(laws.within(imposing(fact)).map(({ thing }) => lastOf(thing) as NormId))) {
        const by = further(imposed, [], [law]);
        grounds.push(...bounding(by, law, null), ...versions(by, law, null, "nothing"));
      }
    }
    for (const { id: fact, from } of incorporationsOf(state, id, ctx)) {
      steps.push({ fact, from: from.norm, to: id });
      leading.add(from.norm);
    }
  }
  return { grounds, steps };
}

/** Those of some grounds that a call may be told by: whose every fact it may hear of, and of which it sees all that must
 *  be seen. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function openTo(
  { grounds, steps }: Grounds,
  norm: string,
  hears: (fact: string) => boolean,
  sees: (thing: string) => boolean,
): readonly Ground[] {
  const reached = new Set([norm]);
  for (const one of reached)
    for (const { fact, from, to } of steps) if (to === one && sees(from) && hears(fact)) reached.add(from);
  return grounds.filter(({ lead, facts, seen }) => reached.has(lead) && facts.every(hears) && seen.every(sees));
}
