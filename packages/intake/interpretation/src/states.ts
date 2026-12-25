// Which documents hold the same data, in an earlier or a later state: worked out at each call, from what members stated.
import { figureStandings } from "@civicsmith/found-calc";
import type { InformationId } from "@civicsmith/intake-capture";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { entitiesNamed } from "@civicsmith/substrate-entities";
import { statedOrder } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { findsData } from "./measured.ts";
import { isTold, State, seesDocument } from "./state.ts";
import { holdsOf, inUse, stillStands } from "./stated.ts";
import { DATA_SAID, STATED } from "./tables.ts";
import { accept } from "./values.ts";

const STATES_MAX = 100;

type Held = { readonly said: C.DataStated; readonly reading: C.StatedReadingId };
/** What members stated of a document's data that stands in this call: not withdrawn, and with all its words still there. */
function dataOf(state: State, ctx: CallContext, document: string): readonly Held[] {
  const rows = state.rows(
    sql`SELECT stated, at FROM ${STATED} WHERE document = ${document} AND of = 'data' AND withdrawn_at IS NULL ORDER BY n`,
  );
  return rows.flatMap(({ stated, at }) => {
    if (!isTold(state, ctx, document, String(at))) return [];
    const reading = String(stated) as C.StatedReadingId;
    const content = holdsOf(state, reading);
    if (content.of !== "data") return [];
    const still = stillStands(state, ctx, document, content, null);
    return content.data.flatMap((said, n) => (still[n] === true ? [{ said, reading }] : []));
  });
}

/** How settled some data of one document is said to be. */
// canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
function standingIn(data: readonly Held[]): C.StandingTold {
  if (data.length === 0) return "not_read";
  const told = data.flatMap(({ said: { standing }, reading }) => (standing === null ? [] : [{ ...standing, reading }]));
  const [first] = told;
  if (first === undefined) return "not_stated";
  return told.every(({ is }) => is === first.is) ? first : "several";
}

export const standingOfData: typeof C.standingOfData = (interpreting, ctx, document) => {
  const state = State.of(interpreting);
  const use = inUse(state, ctx, document);
  return use.ok ? accept(standingIn(dataOf(state, ctx, document))) : use;
};

/** The entities that data is of, as one text; `null` where one of them can't be told. */
function subjectsOf(state: State, ctx: CallContext, { of }: C.DataMeasured): string | null {
  const ids = of.map((subject) => {
    if ("entity" in subject) return subject.entity;
    const named = state.dimensions === null ? [] : entitiesNamed(state.dimensions.entities, ctx, [subject.name]);
    return named.length === 1 ? (named[0]?.id ?? null) : null;
  });
  return ids.length === 0 || ids.includes(null) ? null : [...new Set(ids)].sort().join(" ");
}

type Same = Pick<C.StatesOfData, "measures" | "period"> & {
  readonly find: string;
  readonly subjects: string;
  readonly data: readonly Held[];
};
/** Data by the same thing measured of the same days; what can't be compared is left out. */
function sameIn(state: State, ctx: CallContext, data: readonly Held[]): readonly Same[] {
  const found = new Map<string, Same>();
  for (const held of data) {
    const { measures, period } = held.said;
    const subjects = measures === null ? null : subjectsOf(state, ctx, measures);
    if (measures === null || period === null || subjects === null) continue;
    const find = findsData(measures, period);
    const key = `${subjects}\n${find}`;
    const { what, of } = measures;
    const { unit, start, end } = period;
    const one = found.get(key) ?? { measures: { what, of }, period: { unit, start, end }, find, subjects, data: [] };
    found.set(key, { ...one, data: [...one.data, held] });
  }
  return [...found.values()];
}

type Told = C.DataState["state"];
const placeOf = (standing: C.StandingTold): number | null =>
  typeof standing === "string" ? null : figureStandings.indexOf(standing.is);
/** How another document's state stands to the one asked of, whose own standing is `mine`; `dated` is `null` for data that
 *  is only described. */
// canon:9pvqmf — A document less final than one already held is brought in with a reason, and never refused
function stateBy(mine: number | null, theirs: number | null, dated: Told | null): Told {
  if (mine === null || theirs === null || dated === "undetermined") return "undetermined";
  if (mine === theirs) return dated ?? "undetermined";
  const settled = theirs > mine ? "later" : "earlier";
  return dated === null || dated === settled ? settled : "undetermined";
}

/** The other documents that the call sees and that hold the same data, the last to enter the record first. */
function* holding(state: State, ctx: CallContext, same: Same, asked: string | null) {
  const rows = state.rows(
    sql`SELECT DISTINCT entered, document FROM ${DATA_SAID} WHERE find = ${same.find} AND document IS NOT ${asked} ORDER BY entered DESC, document DESC`,
  );
  for (const row of rows) {
    const document = String(row.document) as InformationId;
    // canon:m3nb22 — A count is a disclosure
    if (!seesDocument(state, ctx, document)) continue;
    const theirs = sameIn(state, ctx, dataOf(state, ctx, document));
    const one = theirs.find(({ find, subjects }) => find === same.find && subjects === same.subjects);
    if (one !== undefined) yield { document, standing: standingIn(one.data) };
  }
}

function statesOf(state: State, ctx: CallContext, same: Same, asked: Id<string> | null, mine: number | null) {
  const found: { readonly document: InformationId; readonly standing: C.StandingTold }[] = [];
  for (const one of holding(state, ctx, same, asked)) if (found.push(one) > STATES_MAX) break;
  const shown = found.slice(0, STATES_MAX);
  const { time } = state.dimensions ?? {};
  const order =
    asked === null || time === undefined || shown.length === 0
      ? null
      : statedOrder(time, ctx, [asked, ...shown.map(({ document }) => document)]);
  const states = shown.map(({ document, standing }): C.DataState => {
    const dated = asked === null ? null : (order?.(document, asked) ?? "undetermined");
    return { document, state: stateBy(mine, placeOf(standing), dated), dated: dated ?? "undetermined", standing };
  });
  return { measures: same.measures, period: same.period, states, more: found.length > shown.length };
}

// canon:b7098j — What a search or a standing request finds is listed, not brought in, where the team holds the same data in a later or more final state
export const statesOfData: typeof C.statesOfData = (interpreting, ctx, asked) => {
  const state = State.of(interpreting);
  if (ctx.sight.projects === "all")
    throw new TypeError("interpretation: a call that sees every project asks for nobody");
  if ("document" in asked) {
    const { document } = asked;
    const use = inUse(state, ctx, document);
    if (!use.ok) return use;
    const own = sameIn(state, ctx, dataOf(state, ctx, document));
    return accept(own.map((same) => statesOf(state, ctx, same, document, placeOf(standingIn(same.data)))));
  }
  const { measures, period, standing } = asked.described;
  const subjects = measures === null ? null : subjectsOf(state, ctx, measures);
  if (measures === null || period === null || subjects === null) return accept([]);
  const same = { measures, period, find: findsData(measures, period), subjects, data: [] };
  const mine = standing === "undetermined" ? null : figureStandings.indexOf(standing);
  return accept([statesOf(state, ctx, same, null, mine)]);
};
