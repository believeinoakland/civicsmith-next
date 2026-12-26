// Which documents hold the same data, in an earlier or a later state: worked out at each call, from what members stated.
import type { FigureStanding } from "@civicsmith/found-calc";
import { canonicalExtent } from "@civicsmith/found-passages";
import type { InformationId } from "@civicsmith/intake-capture";
import type { LaterHeld } from "@civicsmith/intake-review";
import { ACQUISITION_PAGE_MAX } from "@civicsmith/intake-text";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { entitiesNamed } from "@civicsmith/substrate-entities";
import { statedOrder } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { keptAt } from "./kept.ts";
import { findsData, measuredIn, wordsFor } from "./measured.ts";
import { isSettled, standingSaid } from "./standings.ts";
import { isTold, State, seesDocument } from "./state.ts";
import { holdsOf, inUse, placeHeld, stillStands } from "./stated.ts";
import { DATA_SAID, STATED } from "./tables.ts";
import { entitiesIn, isWhole, led, meets, type Span, spansOf, uncovered } from "./titled.ts";
import { accept } from "./values.ts";

const STATES_MAX = 100;

/** Whom a subject stands for in this call, `null` where that can't be told; each name is looked up once. */
type Whom = (subject: C.SubjectMeasured) => string | null;
function whomIn({ dimensions }: State, ctx: CallContext): Whom {
  const known = new Map<string, string | null>();
  return (subject) => {
    if ("entity" in subject) return subject.entity;
    const { name } = subject;
    const before = known.get(name);
    if (before !== undefined) return before;
    const named = dimensions === null ? [] : entitiesNamed(dimensions.entities, ctx, [name]);
    const id = named.length === 1 ? (named[0]?.id ?? null) : null;
    known.set(name, id);
    return id;
  };
}
/** The entities that data is of, as one text; `null` where one of them can't be told. */
function subjectsOf(whom: Whom, of: C.DataMeasured["of"]): string | null {
  const ids = of.map(whom);
  return ids.length === 0 || ids.includes(null) ? null : [...new Set(ids)].sort().join(" ");
}

/** A datum as it was stated: what it says, and its number in that reading. */
type Held = { readonly said: C.DataStated; readonly reading: C.StatedReadingId; readonly n: number };
/** Which data of which stated readings, by their numbers there. */
type Wanted = ReadonlyMap<string, ReadonlySet<number>>;
const isWanted = (wanted: Wanted, { reading, n }: Held): boolean => wanted.get(reading)?.has(n) === true;
/** What members stated of a document's data that stands in this call: not withdrawn, and with all its words still there;
 *  all of it, or what is wanted, no words of the rest being looked at. */
function dataOf(state: State, ctx: CallContext, document: string, wanted: Wanted | null): readonly Held[] {
  const rows = state.rows(
    sql`SELECT stated, at FROM ${STATED} WHERE document = ${document} AND of = 'data' AND withdrawn_at IS NULL ORDER BY n`,
  );
  return rows.flatMap(({ stated, at }) => {
    const reading = String(stated) as C.StatedReadingId;
    if (wanted?.has(reading) === false || !isTold(state, ctx, document, String(at))) return [];
    const content = holdsOf(state, reading);
    if (content.of !== "data") return [];
    const held = content.data
      .map((said, n) => ({ said, reading, n }))
      .filter((one) => wanted === null || isWanted(wanted, one));
    const still = stillStands(state, ctx, document, { of: "data", data: held.map(({ said }) => said) }, null);
    return held.filter((_, n) => still[n] === true);
  });
}

/** What is told of a document's standing: the document's words that say so, and their place, only where they are not kept
 *  from the call. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
function tellingOf(state: State, ctx: CallContext): (document: string, standing: C.StandingTold) => C.StandingTold {
  const keptIn = keptAt(state, ctx);
  return (document, told) => {
    if (typeof told === "string" || told.place === null || !keptIn(document)?.(placeHeld(told.place))) return told;
    return { is: told.is, reading: told.reading, place: null, quote: null, membersOnly: true };
  };
}

/** How settled the same data is said to be, by all who stated something of it. */
// canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
function standingIn(data: readonly Held[]): C.StandingTold {
  if (data.length === 0) return "not_read";
  const told = data.flatMap(({ said: { standing }, reading }) => (standing === null ? [] : [{ ...standing, reading }]));
  const [first] = told;
  if (first === undefined) return "not_stated";
  return told.every(({ is }) => is === first.is) ? first : "several";
}

/** Whether two data of one document are the same: they measure the same of the same days; or they are of the same part,
 *  where what one of them leaves out is all that they differ in. */
function areSame(whom: Whom, a: C.DataStated, b: C.DataStated): boolean {
  const measured = ({ measures }: C.DataStated) =>
    measures === null
      ? null
      : JSON.stringify([
          wordsFor(measures.what),
          subjectsOf(whom, measures.of) ?? measures.of.map((one) => whom(one) ?? one).map((one) => JSON.stringify(one)),
        ]);
  const over = ({ period }: C.DataStated) => (period === null ? null : `${period.start}/${period.end}`);
  const part = ({ part: place }: C.DataStated) => (place === null ? null : canonicalExtent(placeHeld(place)));
  const both = [
    [measured(a), measured(b)],
    [over(a), over(b)],
  ] as const;
  if (both.some(([one, other]) => one !== null && other !== null && one !== other)) return false;
  return part(a) === part(b) || both.every((pair) => !pair.includes(null));
}

/** How settled a document says that its data is, all of it. */
function standingAmong(whom: Whom, data: readonly Held[]): C.StandingTold {
  const told = data.filter(({ said }) => said.standing !== null);
  // Of other data than what has its standing told, nothing is said, so the document isn't as settled as that one is.
  const isUntold = ({ said }: Held) => said.standing === null && !told.some((one) => areSame(whom, said, one.said));
  return told.length > 0 && data.some(isUntold) ? "several" : standingIn(data);
}
export const standingOfData: typeof C.standingOfData = (interpreting, ctx, document) => {
  const state = State.of(interpreting);
  const use = inUse(state, ctx, document);
  if (!use.ok) return use;
  return accept(tellingOf(state, ctx)(document, standingAmong(whomIn(state, ctx), dataOf(state, ctx, document, null))));
};

/** One thing measured, `key` telling it from every other. */
type Same = Pick<C.StatesOfData, "measures" | "period"> & {
  readonly key: string;
  readonly subjects: string;
  readonly data: readonly Held[];
};
const keyOf = (subjects: string, { measures, period }: Pick<Same, "measures" | "period">): string =>
  `${subjects}\n${findsData(measures, period)}`;
/** Data by the same thing measured of the same days; what can't be compared is left out. */
function sameIn(whom: Whom, data: readonly Held[]): readonly Same[] {
  const found = new Map<string, Same>();
  for (const held of data) {
    const { measures, period } = held.said;
    const subjects = measures === null ? null : subjectsOf(whom, measures.of);
    if (measures === null || period === null || subjects === null) continue;
    const key = keyOf(subjects, { measures, period });
    const { what, of } = measures;
    const { unit, start, end } = period;
    const one = found.get(key) ?? { measures: { what, of }, period: { unit, start, end }, key, subjects, data: [] };
    found.set(key, { ...one, data: [...one.data, held] });
  }
  return [...found.values()];
}

type Told = C.DataState["state"];
/** How another document's state stands to the one asked of, which is settled as `mine` says: settled data is the more
 *  final, whatever the dates say, and the dates decide where both are settled or neither is. */
// canon:9pvqmf — A document less final than one already held is brought in with a reason, and never refused
function stateBy(mine: boolean | null, theirs: boolean | null, dated: Told): Told {
  if (mine === null || theirs === null) return "undetermined";
  if (mine === theirs) return dated;
  return theirs ? "later" : "earlier";
}

type Holder = {
  readonly document: InformationId;
  readonly wanted: Map<string, Set<number>>;
  /** What was found of its standing, whether or not the words still stand. */
  readonly standings: Set<FigureStanding>;
};
/** The documents said to hold data that `find` finds, by whom or what it is of, the last to enter the record first. */
function heldAs(state: State, whom: Whom, find: string): ReadonlyMap<string, ReadonlyMap<string, Holder>> {
  const rows = state.rows(
    sql`SELECT document, stated, n, subjects, standing FROM ${DATA_SAID} WHERE find = ${find} ORDER BY entered DESC, document DESC`,
  );
  const found = new Map<string, Map<string, Holder>>();
  for (const { document, stated, n, subjects, standing } of rows) {
    const of = subjectsOf(whom, JSON.parse(String(subjects)));
    if (of === null) continue;
    const holders = found.get(of) ?? new Map<string, Holder>();
    found.set(of, holders);
    const id = String(document) as InformationId;
    const one = holders.get(id) ?? { document: id, wanted: new Map(), standings: new Set() };
    holders.set(id, one);
    one.wanted.set(String(stated), (one.wanted.get(String(stated)) ?? new Set()).add(Number(n)));
    if (standing !== null) one.standings.add(String(standing) as FigureStanding);
  }
  return found;
}

/** An answer kept for as long as one call lasts. */
function once<K, T>(answer: (of: K) => T): (of: K) => T {
  const known = new Map<K, { readonly is: T }>();
  return (of) => {
    const one = known.get(of) ?? { is: answer(of) };
    known.set(of, one);
    return one.is;
  };
}

/** Which of any two of some documents is the later, by their own dates: the dates are read once, and each pair is judged
 *  once, whichever of the two is asked about. */
function datesOf({ dimensions }: State, ctx: CallContext, documents: readonly InformationId[]) {
  const order = dimensions === null || documents.length === 0 ? null : statedOrder(dimensions.time, ctx, documents);
  const known = new Map<string, Told>();
  return (one: InformationId, other: InformationId): Told => {
    if (order === null) return "undetermined";
    const before = known.get(`${one} ${other}`);
    if (before !== undefined) return before;
    const dated = order(one, other);
    known.set(`${one} ${other}`, dated);
    known.set(`${other} ${one}`, dated === "later" ? "earlier" : dated === "earlier" ? "later" : dated);
    return dated;
  };
}

/** The things whose states are asked: a document's, or of no document; `mine` is whether the asker's data is settled. */
type Asking = {
  readonly asked: InformationId | null;
  readonly things: readonly { readonly same: Same; readonly mine: boolean | null }[];
};
/** The states of each thing measured, for each that asks. However many ask, each document is seen, dated and has its
 *  words looked at once for all, and the holders of what is measured over the same days are looked up once, whoever it is
 *  of: what is done for each pair reads nothing. `read` has the data of the documents asked about, whole, and `null` for
 *  one that may not be told of. */
// canon:56px7a — No test depends on load, and load on a copy never causes an error
function statesOf(
  state: State,
  ctx: CallContext,
  whom: Whom,
  asking: readonly Asking[],
  read: ReadonlyMap<string, readonly Held[] | null>,
): readonly (readonly C.StatesOfData[])[] {
  const sees = once((document: string) =>
    read.has(document) ? read.get(document) !== null : seesDocument(state, ctx, document),
  );
  const found = once((find: string) => heldAs(state, whom, find));
  const holdersOf = new Map<string, readonly Holder[]>();
  for (const { same } of asking.flatMap(({ things }) => things)) {
    if (holdersOf.has(same.key)) continue;
    const holders = found(findsData(same.measures, same.period)).get(same.subjects)?.values() ?? [];
    // canon:m3nb22 — A count is a disclosure
    holdersOf.set(
      same.key,
      [...holders].filter(({ document }) => sees(document)),
    );
  }
  const wantedOf = new Map<string, Map<string, Set<number>>>();
  for (const { document, wanted } of [...holdersOf.values()].flat()) {
    if (read.has(document)) continue;
    const all = wantedOf.get(document) ?? new Map<string, Set<number>>();
    wantedOf.set(document, all);
    for (const [reading, numbers] of wanted) all.set(reading, new Set([...(all.get(reading) ?? []), ...numbers]));
  }
  const heldBy = once(
    (document: string) => read.get(document) ?? dataOf(state, ctx, document, wantedOf.get(document) ?? new Map()),
  );
  const tell = tellingOf(state, ctx);
  const standingOf = once(({ document, wanted }: Holder) =>
    tell(document, standingIn(heldBy(document).filter((held) => isWanted(wanted, held)))),
  );

  const each = asking.map(({ asked, things }) => ({
    asked,
    things: things.map(({ same, mine }) => ({
      same,
      mine,
      holders: (holdersOf.get(same.key) ?? []).filter(({ document }) => document !== asked),
    })),
  }));
  const compared = new Set<InformationId>();
  for (const { asked, things } of each)
    for (const { holders } of things)
      if (asked !== null && holders.length > 0)
        for (const { document } of [{ document: asked }, ...holders]) compared.add(document);
  const dates = datesOf(state, ctx, [...compared]);
  /** What is told of each holder, one object for all who are told the same: they may be a million. */
  const tellings = new Map<Holder, Map<string, C.DataState>>();
  const telling = (one: Holder, told: Pick<C.DataState, "state" | "dated" | "standing">): C.DataState => {
    const known = tellings.get(one) ?? new Map<string, C.DataState>();
    tellings.set(one, known);
    const key = `${told.state} ${told.dated}`;
    const is = known.get(key) ?? { document: one.document, ...told };
    known.set(key, is);
    return is;
  };

  return each.map(({ asked, things }) =>
    things.map(({ same: { measures, period }, mine, holders }) => {
      const datedOf = (document: InformationId): Told => (asked === null ? "undetermined" : dates(document, asked));
      const [may, not]: [Holder[], Holder[]] = [[], []];
      for (const one of holders) {
        const dated = datedOf(one.document);
        const mayBeLater = [...one.standings].some((is) => stateBy(mine, isSettled(is), dated) === "later");
        (mayBeLater ? may : not).push(one);
      }
      const later: C.DataState[] = [];
      const others = new Map<Holder, C.DataState>();
      const look = (one: Holder): void => {
        const standing = standingOf(one);
        if (standing === "not_read") return;
        const dated = datedOf(one.document);
        const told = telling(one, { state: stateBy(mine, isSettled(standing), dated), dated, standing });
        if (told.state === "later") later.push(told);
        else others.set(one, told);
      };
      // Whoever may hold a later state is looked at first, so that none of them is left out for one that doesn't.
      for (const one of may) if (later.length <= STATES_MAX) look(one);
      for (const one of not) if (later.length + others.size <= STATES_MAX) look(one);
      const all = [...later, ...holders.flatMap((one) => others.get(one) ?? [])];
      return { measures, period, states: all.slice(0, STATES_MAX), more: all.length > STATES_MAX };
    }),
  );
}

/** How settled a title says that data is, `null` where it doesn't name that data whole, or says anything more. What is
 *  measured, whom or what it is of, the period and the standing each stand apart: no word tells two of them. */
// canon:47tz5j — A figure is held as its source wrote it, with what it measures, its own period and its standing
function namedAs(title: string, whom: Whom, names: ReadonlyMap<string, readonly Span[]>, { measures, period }: Asked) {
  if (measures === null || period === null) return null;
  const of = new Set(measures.of.map(whom));
  const parts = [
    spansOf(title, wordsFor(measures.what)),
    spansOf(title, wordsFor(period.quote)).map((span) => led(title, span)),
    ...[...of].map((id) => names.get(id ?? "") ?? []),
  ].map((spans, part) => spans.map((at) => ({ at, part })));
  const apart = uncovered(parts.flat());
  if (!parts.every((_, one) => apart.some(({ part }) => part === one))) return null;
  if (apart.some((a) => apart.some((b) => a.part !== b.part && meets(a.at, b.at)))) return null;
  const at = apart.map((one) => one.at);
  const others = [...names].filter(([id]) => !of.has(id)).flatMap(([, spans]) => spans);
  if (others.some((other) => !at.some((one) => meets(one, other)))) return null;
  const said = standingSaid(title, at);
  return isWhole(title, [...at, ...said.at]) ? said.is : null;
}
type Asked = Pick<C.DataStated, "measures" | "period">;

/** What a title names whole of the data that documents the call sees were said to hold, `mine` being whether it says that
 *  the data is settled. */
function namedBy(state: State, ctx: CallContext, whom: Whom, words: string) {
  const title = wordsFor(words);
  const { entities } = state.dimensions ?? {};
  const rows = entities === undefined ? [] : measuredIn(state, title);
  if (entities === undefined || rows.length === 0) return [];
  const names = entitiesIn(entities, ctx, title);
  const wanted = new Map<string, Map<string, Set<number>>>();
  for (const { document, stated, n, subjects } of rows) {
    const of: C.DataMeasured["of"] = JSON.parse(String(subjects));
    if (!of.every((one) => (names.get(whom(one) ?? "") ?? []).length > 0)) continue;
    const readings = wanted.get(String(document)) ?? new Map<string, Set<number>>();
    wanted.set(String(document), readings);
    readings.set(String(stated), (readings.get(String(stated)) ?? new Set()).add(Number(n)));
  }
  const named = [...wanted]
    // canon:m3nb22 — A count is a disclosure
    .filter(([document]) => seesDocument(state, ctx, document))
    .flatMap(([document, readings]) => dataOf(state, ctx, document, readings))
    .flatMap((held) => {
      const is = namedAs(title, whom, names, held.said);
      return is === null ? [] : [{ held, is }];
    });
  const saidOf = new Map(named.map(({ held, is }) => [held, isSettled(is)]));
  return sameIn(whom, [...saidOf.keys()]).map((same) => {
    const [mine = null, ...rest] = new Set(same.data.map((held) => saidOf.get(held) ?? null));
    return { same, mine: rest.length > 0 ? null : mine };
  });
}

/** A call's sight is a member's: what every project holds would tell one of a document that they may not see. */
function askedForMember(ctx: CallContext): void {
  if (ctx.sight.projects === "all")
    throw new TypeError("interpretation: a call that sees every project asks for nobody");
}

/** The states of the data of each of some documents, all of them read together. */
function statesAmong(state: State, ctx: CallContext, documents: readonly Id<string>[]) {
  askedForMember(ctx);
  const whom = whomIn(state, ctx);
  const useOf = once((document: Id<string>) => inUse(state, ctx, document));
  const read = new Map(
    [...new Set(documents)].map((one) => [one as InformationId, useOf(one).ok ? dataOf(state, ctx, one, null) : null]),
  );
  const asking = [...read].map(([asked, data]) => ({
    asked,
    things: sameIn(whom, data ?? []).map((same) => ({ same, mine: isSettled(standingIn(same.data)) })),
  }));
  const states = statesOf(state, ctx, whom, asking, read);
  const tell = tellingOf(state, ctx);
  const told = new Map<string, readonly C.StatesOfData[]>(asking.map(({ asked }, n) => [asked, states[n] ?? []]));
  return {
    useOf,
    standingOf: once((document: Id<string>) =>
      tell(document, standingAmong(whom, read.get(document as InformationId) ?? [])),
    ),
    statesOf: (document: Id<string>) => told.get(document) ?? [],
  };
}

export const statesOfDocuments: typeof C.statesOfDocuments = (interpreting, ctx, documents) => {
  if (documents.length > ACQUISITION_PAGE_MAX)
    throw new TypeError(`interpretation: ${documents.length} documents in one call`);
  const among = statesAmong(State.of(interpreting), ctx, documents);
  return documents.map((document) => {
    const use = among.useOf(document);
    return use.ok ? accept({ standing: among.standingOf(document), states: among.statesOf(document) }) : use;
  });
};

export const laterAmong: typeof C.laterAmong = (told) => {
  if (told.length === 0) return null;
  const later = new Map<string, LaterHeld>();
  for (const { document, state, standing } of told.flatMap(({ states }) => states))
    if (state === "later" && typeof standing !== "string")
      later.set(`${document} ${standing.is} ${standing.quote}`, {
        document,
        standing: standing.is,
        words: standing.quote,
      });
  // The later states come first, so where another state is told too, no later one was left out.
  const more = told.some((one) => one.more && one.states.every(({ state }) => state === "later"));
  return { later: [...later.values()], more };
};

// canon:b7098j — What a search or a standing request finds is listed, not brought in, where the team holds the same data in a later or more final state
export const statesOfData: typeof C.statesOfData = (interpreting, ctx, asked) => {
  const state = State.of(interpreting);
  if ("document" in asked) {
    const among = statesAmong(state, ctx, [asked.document]);
    const use = among.useOf(asked.document);
    return use.ok ? accept(among.statesOf(asked.document)) : use;
  }
  askedForMember(ctx);
  const whom = whomIn(state, ctx);
  const statesOfThings = (things: Asking["things"]) =>
    accept(statesOf(state, ctx, whom, [{ asked: null, things }], new Map())[0] ?? []);
  if ("titled" in asked) return statesOfThings(namedBy(state, ctx, whom, asked.titled));
  const { measures, period, standing } = asked.described;
  const subjects = measures === null ? null : subjectsOf(whom, measures.of);
  if (measures === null || period === null || subjects === null) return accept([]);
  const same = { measures, period, key: keyOf(subjects, { measures, period }), subjects, data: [] };
  return statesOfThings([{ same, mine: isSettled(standing) }]);
};
