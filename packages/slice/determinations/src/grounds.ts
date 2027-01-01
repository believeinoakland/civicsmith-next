// On what a norm's application turns, whatever day the act was on: each thing by whose change it may apply otherwise,
// with the facts that lead from it to the norm. Read in a call's own context, it holds what that call sees. Read by the
// whole record's sight at a look, it is pinned, since what was withdrawn or went with a document since is in no read;
// and a call is told by it only as far as it may hear of every fact and see every norm on the way.
import type { PortionPath } from "@civicsmith/found-passages";
import { canonicalJson } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { adoptionsOf, bindingTurnsOn } from "@civicsmith/substrate-norm-binding";
import { type Norm, type NormId, normOf, overridesAt } from "@civicsmith/substrate-norms";
import { lineSeenBy } from "@civicsmith/substrate-organisations";
import { aboveOf, heardOf, type Upward, upwardOf } from "./above.ts";
import type { Holder } from "./bodies.ts";
import { actingOn } from "./forces.ts";
import type { NormKept } from "./kept.ts";
import { declared, EVER, imposing, lastOf, partsOf, since, versionOf } from "./moves.ts";
import { incorporationsOf } from "./norms.ts";
import { isOffice, normKey, officeNow } from "./spelling.ts";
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
  /** The body above the office by which this bears, and a line on a way there; `null` for what is the office's own. */
  readonly through: { readonly body: string; readonly line: string } | null;
};
/** A standing incorporation, by which whatever binds under `from` binds under `to`. */
type Step = { readonly fact: string; readonly from: string; readonly to: string };
/** With them, the lines from the office upward that they go by. */
export type Grounds = {
  readonly grounds: readonly Ground[];
  readonly steps: readonly Step[];
  readonly upward: Upward;
};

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
  ...{ things: [], known: [], events: [], through: null, ...what },
});
/** The kinds of norm that hold for no part of a body because that body issued them. */
const NOT_CARRIED: readonly string[] = ["standard", "court", "agency"];
/** The bodies by which a norm holds for their parts, as a call sees them: whoever issued it, or adopted it, or did so with
 *  one that incorporates it; and whoever issued the standard asked about, by which it holds for no part, but which an
 *  office may be outside all of. */
// canon:nyrt0k — A policy holds for the whole of the body that issued it, its departments included
// canon:kbbgga — A law that a body passed and a standard that it adopted hold for its departments too, on the same terms as its policies
export function holdersOf(state: State, ctx: CallContext, norm: string): readonly Holder[] {
  const { norms, bindings } = state.given;
  const holders = new Map<string, Holder>();
  const add = (body: string, kind: Norm["kind"], forParts = true) => {
    const its = `${kind} ${body}`;
    holders.set(its, { body, kind, forParts: forParts || holders.get(its)?.forParts === true });
  };
  const leading = new Set([norm as NormId]);
  // Those found on the way are gone through too: a set gives what is added to it while it is read.
  for (const id of leading) {
    const its = normOf(norms, ctx, id);
    if (!its.ok) continue;
    const { kind, issuer } = its.value;
    if ("entity" in issuer) {
      if (!NOT_CARRIED.includes(kind)) add(issuer.entity, kind);
      else if (id === norm && kind === "standard") add(issuer.entity, kind, false);
    }
    const adopted = kind === "court" || kind === "agency" ? null : adoptionsOf(bindings, ctx, id);
    for (const { adoption } of adopted?.ok ? adopted.value : []) add(adoption.body, kind);
    for (const { from } of incorporationsOf(state, id, ctx)) leading.add(from.norm);
  }
  return [...holders.values()];
}
/** An override is listed by its owner whether or not it displaces the portion on the day asked. */
const ANY_DAY = "2000-01-01";

/** Reads all that it turns on, for one call. */
export function groundsOf(
  state: State,
  ctx: CallContext,
  { norm, portion }: Pick<NormKept, "norm" | "portion">,
  office: string,
): Grounds {
  const { norms, bindings, organisations } = state.given;
  const isOurs = isOffice(state, office);
  const upward = upwardOf(state, ctx, office);
  const above = aboveOf(state, ctx, office);
  const heard = heardOf(upward, () => true);
  const ever = since(state, "norms", EVER);
  const held = (id: string): Norm | null => {
    const read = normOf(norms, ctx, id as NormId);
    return read.ok ? read.value : null;
  };
  /** What bounds a version, the whole or a portion of it; and, `asRule`, what was done to any portion of a whole by which
   *  something is judged. */
  const bounding = (way: Way, id: NormId, path: string | null, asRule = false): readonly Ground[] => {
    const period = held(id)?.period;
    const itself = {
      things: [normKey(id, null), normKey(id, path), ...(path === null && asRule ? [partsOf(id)] : [])],
      known: [id],
      events: period === undefined ? [] : eventsIn(period.start, period.end),
    };
    return [
      on(way, itself),
      ...actingOn(state, id, path, ctx, asRule).map((one) =>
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
    asRule = false,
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
        decide: () => [...bounding(by, other, path, asRule), ...overriding(by, other, path, asRule)],
        end: () => bounding(by, other, null),
        nothing: () => (current === null ? [] : bounding(further(by, [], [current.cites.document]), other, null)),
      };
      return [on(by, { things: [declared(other)] }), ...bounds[what]()];
    });
  };
  const overriding = (way: Way, id: NormId, path: string | null, asRule = false): readonly Ground[] => {
    if (path === null && !asRule) return [];
    const read = overridesAt(norms, ctx, { norm: id, path: path as PortionPath | null, date: ANY_DAY });
    return (read.ok ? read.value : []).flatMap(({ override: { id: fact, by, until } }) => {
      const over = further(way, [fact], [by.norm]);
      return [
        on(over, { events: eventsIn(until) }),
        ...bounding(over, by.norm, by.path),
        ...versions(over, by.norm, null, "revision" in until ? "end" : "nothing"),
      ];
    });
  };

  /** Each that superseded a version, one after another: a correction says for it whether it had ended. */
  const superseding = (way: Way, id: NormId): readonly Ground[] => {
    const next = held(id)?.supersededBy ?? null;
    if (next === null || held(next) === null) return [];
    const by = further(way, [], [next]);
    return [on(by, { things: [declared(next)] }), ...bounding(by, next, null), ...superseding(by, next)];
  };

  const own: Way = { lead: norm, facts: [], seen: [norm] };
  const isWhole = portion === null;
  const grounds: Ground[] = [
    ...bounding(own, norm, portion, isWhole),
    ...overriding(own, norm, portion, isWhole),
    ...versions(own, norm, portion, "decide", isWhole),
  ];
  const steps: Step[] = [];
  const laws = since(state, "bindings", EVER);
  /** An adoption by its id, of whichever norm: the feed names that one first where it was recorded. */
  const adoptionBy = (fact: string) => {
    const [recorded] = laws.entries(new Set([fact]));
    const named =
      recorded === undefined ? [] : laws.at(recorded.position).map(({ thing }) => thing.split(" ")[0] ?? "");
    const of = named.find((one) => one.startsWith("STD-"));
    const read = of === undefined ? null : adoptionsOf(bindings, ctx, of as NormId);
    return read?.ok === true ? read.value.find(({ adoption }) => adoption.id === fact)?.adoption : undefined;
  };
  const leading = new Set<NormId>([norm]);
  // Those found on the way are gone through too: a set gives what is added to it while it is read.
  for (const id of leading) {
    const way: Way = { lead: id, facts: [], seen: [id] };
    if (id !== norm) grounds.push(...bounding(way, id, null), ...versions(way, id, null, "nothing"));
    const adopted = adoptionsOf(bindings, ctx, id);
    const adoptions = new Map((adopted.ok ? adopted.value : []).map(({ adoption }) => [adoption.id, adoption]));
    const turns = bindingTurnsOn(bindings, ctx, id, isOurs, above);
    const lead = (turns.ok ? turns.value : []).find((one) => one.norm === id);
    const facts = lead?.facts ?? [];
    const dated = new Map(
      facts.flatMap(({ fact, is }) => {
        // One of another edition, by which one of these may have ended, is held under that one.
        const adoption = is === "adoption" ? (adoptions.get(fact) ?? adoptionBy(fact)) : undefined;
        return adoption === undefined ? [] : [[fact, eventsIn(adoption.act, adoption.from)] as const];
      }),
    );
    const dating = (fact: (typeof facts)[number]["fact"]): readonly string[] => dated.get(fact) ?? [];
    /** What bounds the section by which a law imposes one, a norm takes it in or an act adopted it, what displaces that, and
     *  what may have followed it: from then on it isn't known whether that says so still. */
    const saidBy = (by: Way, one: NormId): readonly Ground[] => [
      ...(lead?.provisions ?? [])
        .filter((provision) => provision.norm === one)
        .flatMap(({ path }) => [
          ...bounding(by, one, path, path === null),
          ...overriding(by, one, path, path === null),
        ]),
      ...versions(by, one, null, "end"),
      ...superseding(by, one),
    ];
    // The decisions of reliances, and the votes that took an adoption back: what turns on an event that dates no adoption.
    const ofAdoptions = new Set([...dated.values()].flat());
    const decisions = (lead?.events ?? []).filter((event) => !ofAdoptions.has(event));
    const relied = facts.filter(({ is }) => is === "reliance").map(({ fact }) => fact);
    if (relied.length > 0) grounds.push(on(further(way, relied, []), { events: decisions }));
    // That a vote took one back is told by that adoption's own events. That such a vote moved is told by what the call
    // itself sees now, and not pinned, since the relation is a document's, and goes with it.
    else if (decisions.length > 0 && ctx !== state.given.whole()) grounds.push(on(way, { events: decisions }));
    const throughs = (body: string) =>
      upward.lines
        .filter(({ line }) => heard.leads(line, body) && lead?.lines.some((one) => one === line))
        .map(({ line }) => ({
          through: { body, line },
          bounds: lineSeenBy(organisations, line as never)?.events ?? [],
        }));
    const its = held(id);
    const issuer = its !== null && "entity" in its.issuer ? officeNow(state, its.issuer.entity) : null;
    // That an office is outside all of a body bears on what that body issued, and else by its adoptions alone: whoever
    // may not hear of one isn't told by the record that there is one.
    const madeBy = (allOf: string | null): readonly (readonly (typeof facts)[number]["fact"][])[] => {
      const of = allOf === null ? null : officeNow(state, allOf);
      if (of === null || of === issuer) return [[]];
      return facts.flatMap(({ fact, is, body }) =>
        is === "adoption" && officeNow(state, body) === of ? [[fact]] : [],
      );
    };
    for (const { fact, is, body, allOf } of facts) {
      const by = further(way, [fact], []);
      if (is === "adoption" || is === "outside")
        for (const adopting of madeBy(allOf)) {
          const both = further(by, adopting, []);
          const events = [fact, ...adopting].flatMap(dating);
          grounds.push(
            ...(isOurs(body)
              ? [on(both, { events })]
              : throughs(officeNow(state, body)).map(({ through, bounds }) =>
                  on(both, { events: [...events, ...bounds], through }),
                )),
          );
        }
      const act = adoptions.get(fact)?.act;
      if (act !== undefined && "norm" in act) {
        const said = saidBy(further(by, [], [act.norm]), act.norm);
        const ways = isOurs(body) ? [null] : throughs(officeNow(state, body)).map(({ through }) => through);
        grounds.push(...ways.flatMap((through) => said.map((one) => ({ ...one, through }))));
      }
      if (is !== "imposition") continue;
      grounds.push(on(by, {}));
      for (const law of new Set(laws.within(imposing(fact)).map(({ thing }) => lastOf(thing) as NormId))) {
        const byLaw = further(by, [], [law]);
        grounds.push(...bounding(byLaw, law, null), ...saidBy(byLaw, law));
      }
    }
    if (its !== null && issuer !== null && !NOT_CARRIED.includes(its.kind))
      for (const { through, bounds } of throughs(issuer)) grounds.push(on(way, { events: bounds, through }));
    for (const { id: fact, from } of incorporationsOf(state, id, ctx)) {
      steps.push({ fact, from: from.norm, to: id });
      grounds.push(...saidBy(further(way, [fact], [from.norm]), from.norm));
      leading.add(from.norm);
    }
  }
  return { grounds, steps, upward };
}

/** Those of some grounds that a call may be told by: whose every fact it may hear of, of which it sees all that must be
 *  seen, and to whose body, where that is above the office, it hears of a way by the line named. An event that bounds a
 *  version itself is no fact, so of each the call is told that it bears only where it `knew` that of the version. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function openTo(
  { grounds, steps, upward }: Grounds,
  norm: string,
  {
    hears,
    sees,
    hearsLine,
    knew,
  }: Readonly<Record<"hears" | "sees" | "hearsLine", (thing: string) => boolean>> & {
    readonly knew: (version: string, event: string) => boolean;
  },
): readonly Ground[] {
  const reached = new Set([norm]);
  for (const one of reached)
    for (const { fact, from, to } of steps) if (to === one && sees(from) && hears(fact)) reached.add(from);
  const heard = heardOf(upward, hearsLine);
  return grounds
    .filter(
      ({ lead, facts, seen, through }) =>
        reached.has(lead) &&
        facts.every(hears) &&
        seen.every(sees) &&
        (through === null || heard.leads(through.line, through.body)),
    )
    .map((one) => {
      const [version] = one.known;
      return version === undefined ? one : { ...one, events: one.events.filter((event) => knew(version, event)) };
    });
}
