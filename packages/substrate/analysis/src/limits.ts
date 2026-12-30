// Whom all that a calculation rests on is limited to: the one list of it, by which `read-apart.ts` finds the projects that
// readers of the calculation are told apart by. What comes to stand behind a calculation is added here and nowhere else.
import { type Id, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import { papersOfTable, type TableKey } from "@civicsmith/substrate-datasets";
import { factOf, MONEY_FACT_ID, type MoneyFactId, standingsPlaced, statesOf } from "@civicsmith/substrate-money";
import { OBLIGATION_ID, obligationRests } from "@civicsmith/substrate-obligations";
import { EVENT_ID, eventOf, type LimitedTo, limitedTo } from "@civicsmith/substrate-time";
import type { Threshold } from "../contract.ts";
import { Beneath } from "./behind.ts";
import { CALCULATION_ID } from "./declare.ts";
import { behindOf } from "./documents.ts";
import { inputsHeld, targetCites } from "./inputs.ts";
import { json, text, textOrNull } from "./shapes.ts";
import type { AnalysisState } from "./state.ts";
import { CALCULATION } from "./tables.ts";

/** The call with the sight of whoever is in these projects and no other. */
export const within = (ctx: CallContext, projects: readonly string[]): CallContext =>
  ({
    ...ctx,
    sight: { projects: projects as readonly Id<string>[], skeleton: [], administers: false },
  }) as unknown as CallContext;

/** The money facts by which the figures of a calculation are judged, for one reader or another: those that it names, what
 *  they adjust, every other state of their figures, and each fact that members said to be one with them or another. An act
 *  that some reader sees, the whole record sees, so none is named to anybody that isn't here. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function moneyUnder(state: AnalysisState, whole: CallContext, calculation: string): ReadonlySet<MoneyFactId> {
  const facts = new Set(
    inputsHeld(state, calculation).flatMap(({ ref }) => ("moneyFacts" in ref ? ref.moneyFacts : [])),
  );
  for (let many = -1; many !== facts.size; ) {
    many = facts.size;
    // A set goes on over what is added to it as it is gone through.
    for (const id of facts) {
      const fact = factOf(state.money, whole, id);
      if (fact.ok && fact.value.adjusts !== null) facts.add(fact.value.adjusts);
    }
    for (const one of statesOf(state.money, whole, [...facts], "all").held)
      for (const id of [
        ...(one?.states ?? []).map(({ fact }) => fact),
        ...(one?.others ?? []),
        ...(one?.said ?? []).flatMap((said) => said.facts),
      ])
        facts.add(id);
  }
  return facts;
}

/** Whom all of it is limited to by which somebody may see a calculation or not, or may read its figures otherwise than
 *  another: wider than what one answer turned on, since what decides nothing beside another document may decide for
 *  whoever doesn't see that one. It goes down from the calculation and its money facts, through each table, set, draw and
 *  calculation, to the documents, and to the hidden projects that any of these was made in. An id of a kind that isn't
 *  taken apart here gives no limit: where one hides the calculation, no reading is found that sees it, and
 *  `figuresMarked` tells nobody. By the sight of the whole record. */
// canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function limitsUnder(state: AnalysisState, whole: CallContext, row: Row): LimitedTo {
  const calculation = text(row.id);
  const beneath = new Beneath(state);
  const projects = new Set<string>();
  /** The documents by which readers may be told different things of a table's data, and the projects it was declared in. */
  const ofTable = (table: TableKey): readonly string[] => {
    const papers = papersOfTable(state.datasets, table);
    for (const project of papers.projects) projects.add(project);
    return papers.documents;
  };
  /** What a calculation is seen by beside its inputs: its project, and the norm of its threshold with what that norm's
   *  target rests on. */
  const ofCalculation = (id: string): readonly string[] => {
    const [one] = state.rows(sql`SELECT focus, threshold FROM ${CALCULATION} WHERE id = ${id}`);
    const focus = textOrNull(one?.focus ?? null);
    if (focus !== null) projects.add(focus);
    const threshold = one === undefined || one.threshold === null ? null : json<Threshold>(one.threshold);
    if (threshold === null || !("norm" in threshold)) return [];
    const { norm } = threshold;
    return [norm, ...(targetCites(state, whole, norm) ?? []).map(({ document }) => document)];
  };
  /** What an id is seen by, where that is more than a restriction of its own. */
  const under = (id: string): Iterable<string> => {
    if (parseId(CALCULATION_ID, id).ok) return ofCalculation(id);
    // Its document, or its table, with each crosswalk that this is read through.
    if (parseId(MONEY_FACT_ID, id).ok) return beneath.behind(behindOf(state, whole, { ids: [id] }));
    if (parseId(EVENT_ID, id).ok) {
      const event = eventOf(state.time, whole, id);
      return event.ok ? [...event.value.attestations.map((one) => one.id), ...[event.value.statusBy ?? []].flat()] : [];
    }
    // As its versions stand now: a later one may rest on what the first didn't.
    if (parseId(OBLIGATION_ID, id).ok) {
      const rests = obligationRests(state.obligations, whole, id);
      return rests.ok ? rests.value.on : [];
    }
    if (!id.startsWith("LIN-")) return [];
    const line = state.lineSeenBy(id as Id<string>);
    return line === null ? [] : [...line.documents, ...line.events];
  };

  const ids = new Set([calculation, ...beneath.under(calculation)]);
  for (const { ref } of inputsHeld(state, calculation))
    if ("table" in ref) for (const one of ofTable(ref.table)) ids.add(one);
  for (const id of moneyUnder(state, whole, calculation)) {
    ids.add(id);
    const fact = factOf(state.money, whole, id);
    if (!fact.ok) continue;
    // What it concerns tells two payments apart.
    for (const one of fact.value.concerns) ids.add(one);
    // The whole record is told the last thing said of a table alone, and somebody else what was said before it.
    if ("tableRow" in fact.value.source) for (const one of ofTable(fact.value.source.tableRow.table)) ids.add(one);
    for (const { document } of standingsPlaced(state.money, whole, id)) if (document !== null) ids.add(document);
  }
  const limits: (readonly Id<string>[])[] = [];
  // A set goes on over what is added to it as it is gone through.
  for (const id of ids) {
    limits.push(...limitedTo(state.time, id as Id<string>));
    for (const one of under(id)) ids.add(one);
  }
  const outside = within(whole, []);
  const hidden = [...new Set([...projects, ...beneath.projects])].filter((one) => !state.open(outside, one));
  return [...limits, ...hidden.map((one) => [one as Id<string>])];
}
