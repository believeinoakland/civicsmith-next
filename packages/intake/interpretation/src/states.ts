// Which documents hold the same data, in an earlier or a later state: worked out at each call, from what members stated.
import type { FigureStanding } from "@civicsmith/found-calc";
import { canonicalExtent } from "@civicsmith/found-passages";
import type { InformationId } from "@civicsmith/intake-capture";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { entitiesNamed } from "@civicsmith/substrate-entities";
import { statedOrder } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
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

export const standingOfData: typeof C.standingOfData = (interpreting, ctx, document) => {
  const state = State.of(interpreting);
  const use = inUse(state, ctx, document);
  if (!use.ok) return use;
  const data = dataOf(state, ctx, document, null);
  const whom = whomIn(state, ctx);
  const told = data.filter(({ said }) => said.standing !== null);
  // Of other data than what has its standing told, nothing is said, so the document isn't as settled as that one is.
  const isUntold = ({ said }: Held) => said.standing === null && !told.some((one) => areSame(whom, said, one.said));
  return accept(told.length > 0 && data.some(isUntold) ? "several" : standingIn(data));
};

type Same = Pick<C.StatesOfData, "measures" | "period"> & { readonly subjects: string; readonly data: readonly Held[] };
/** Data by the same thing measured of the same days; what can't be compared is left out. */
function sameIn(whom: Whom, data: readonly Held[]): readonly Same[] {
  const found = new Map<string, Same>();
  for (const held of data) {
    const { measures, period } = held.said;
    const subjects = measures === null ? null : subjectsOf(whom, measures.of);
    if (measures === null || period === null || subjects === null) continue;
    const key = `${subjects}\n${findsData(measures, period)}`;
    const { what, of } = measures;
    const { unit, start, end } = period;
    const one = found.get(key) ?? { measures: { what, of }, period: { unit, start, end }, subjects, data: [] };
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
/** The other documents that the call sees and that were said to hold the same data, the last to enter the record first. */
function holding(state: State, whom: Whom, sees: (document: string) => boolean, same: Same, asked: string | null) {
  const rows = state.rows(
    sql`SELECT document, stated, n, subjects, standing FROM ${DATA_SAID} WHERE find = ${findsData(same.measures, same.period)} AND document IS NOT ${asked} ORDER BY entered DESC, document DESC`,
  );
  const found = new Map<string, Holder>();
  for (const { document, stated, n, subjects, standing } of rows) {
    if (subjectsOf(whom, JSON.parse(String(subjects))) !== same.subjects) continue;
    const id = String(document) as InformationId;
    const one = found.get(id) ?? { document: id, wanted: new Map(), standings: new Set() };
    found.set(id, one);
    one.wanted.set(String(stated), (one.wanted.get(String(stated)) ?? new Set()).add(Number(n)));
    if (standing !== null) one.standings.add(String(standing) as FigureStanding);
  }
  // canon:m3nb22 — A count is a disclosure
  return [...found.values()].filter(({ document }) => sees(document));
}

/** An answer kept for as long as one call lasts. */
function once<T>(answer: (document: string) => T): (document: string) => T {
  const known = new Map<string, { readonly is: T }>();
  return (document) => {
    const one = known.get(document) ?? { is: answer(document) };
    known.set(document, one);
    return one.is;
  };
}

/** The states of each thing measured, `mine` being whether the one asked of is settled. A document that holds several of
 *  them is seen, dated and has its words looked at once for all. */
function statesOf(
  state: State,
  ctx: CallContext,
  whom: Whom,
  asked: Id<string> | null,
  things: readonly { readonly same: Same; readonly mine: boolean | null }[],
): readonly C.StatesOfData[] {
  const sees = once((document) => seesDocument(state, ctx, document));
  const each = things.map(({ same, mine }) => ({ same, mine, holders: holding(state, whom, sees, same, asked) }));
  const wantedOf = new Map<InformationId, Map<string, Set<number>>>();
  for (const { document, wanted } of each.flatMap(({ holders }) => holders)) {
    const all = wantedOf.get(document) ?? new Map<string, Set<number>>();
    wantedOf.set(document, all);
    for (const [reading, numbers] of wanted) all.set(reading, new Set([...(all.get(reading) ?? []), ...numbers]));
  }
  const heldBy = once((document) => dataOf(state, ctx, document, wantedOf.get(document as InformationId) ?? new Map()));
  const { time } = state.dimensions ?? {};
  const order =
    asked === null || time === undefined || wantedOf.size === 0
      ? null
      : statedOrder(time, ctx, [asked, ...wantedOf.keys()]);
  const datedOf = (document: InformationId): Told =>
    asked === null ? "undetermined" : (order?.(document, asked) ?? "undetermined");

  return each.map(({ same: { measures, period }, mine, holders }) => {
    const [may, not]: [Holder[], Holder[]] = [[], []];
    for (const one of holders) {
      const dated = datedOf(one.document);
      const mayBeLater = [...one.standings].some((is) => stateBy(mine, isSettled(is), dated) === "later");
      (mayBeLater ? may : not).push(one);
    }
    const later: C.DataState[] = [];
    const others = new Map<Holder, C.DataState>();
    const look = (one: Holder): void => {
      const { document, wanted } = one;
      const standing = standingIn(heldBy(document).filter((held) => isWanted(wanted, held)));
      if (standing === "not_read") return;
      const dated = datedOf(document);
      const told = { document, state: stateBy(mine, isSettled(standing), dated), dated, standing };
      if (told.state === "later") later.push(told);
      else others.set(one, told);
    };
    // Whoever may hold a later state is looked at first, so that none of them is left out for one that doesn't.
    for (const one of may) if (later.length <= STATES_MAX) look(one);
    for (const one of not) if (later.length + others.size <= STATES_MAX) look(one);
    const all = [...later, ...holders.flatMap((one) => others.get(one) ?? [])];
    return { measures, period, states: all.slice(0, STATES_MAX), more: all.length > STATES_MAX };
  });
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

// canon:b7098j — What a search or a standing request finds is listed, not brought in, where the team holds the same data in a later or more final state
export const statesOfData: typeof C.statesOfData = (interpreting, ctx, asked) => {
  const state = State.of(interpreting);
  if (ctx.sight.projects === "all")
    throw new TypeError("interpretation: a call that sees every project asks for nobody");
  const whom = whomIn(state, ctx);
  if ("document" in asked) {
    const { document } = asked;
    const use = inUse(state, ctx, document);
    if (!use.ok) return use;
    const own = sameIn(whom, dataOf(state, ctx, document, null));
    const things = own.map((same) => ({ same, mine: isSettled(standingIn(same.data)) }));
    return accept(statesOf(state, ctx, whom, document, things));
  }
  if ("titled" in asked) return accept(statesOf(state, ctx, whom, null, namedBy(state, ctx, whom, asked.titled)));
  const { measures, period, standing } = asked.described;
  const subjects = measures === null ? null : subjectsOf(whom, measures.of);
  if (measures === null || period === null || subjects === null) return accept([]);
  const same = { measures, period, subjects, data: [] };
  return accept(statesOf(state, ctx, whom, null, [{ same, mine: isSettled(standing) }]));
};
