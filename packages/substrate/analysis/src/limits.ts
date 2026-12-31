// Whom all that a calculation rests on is limited to: the one list of it, by which `read-apart.ts` finds the projects that
// readers of the calculation are told apart by. What comes to stand behind a calculation is added here and nowhere else.
import type { Id, IdKind } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { bundleHeld } from "@civicsmith/kernel-record";
import { sql } from "@civicsmith/kernel-store";
import type * as Datasets from "@civicsmith/substrate-datasets";
import { papersOfTable, type TableKey } from "@civicsmith/substrate-datasets";
import type * as Entities from "@civicsmith/substrate-entities";
import type * as Money from "@civicsmith/substrate-money";
import { factOf, type MoneyFactId, standingsPlaced, statesOf } from "@civicsmith/substrate-money";
import type * as Bindings from "@civicsmith/substrate-norm-binding";
import type * as Norms from "@civicsmith/substrate-norms";
import type * as Obligations from "@civicsmith/substrate-obligations";
import { obligationRests } from "@civicsmith/substrate-obligations";
import type * as Policies from "@civicsmith/substrate-policies";
import type * as Time from "@civicsmith/substrate-time";
import { eventAttestedOnce, type LimitedTo, limitedTo } from "@civicsmith/substrate-time";
import type { TargetReading, Threshold } from "../contract.ts";
import { Beneath } from "./behind.ts";
import { limitTurnsOn } from "./compute.ts";
import type { CALCULATION_ID } from "./declare.ts";
import { behindOf } from "./documents.ts";
import { heldAs, heldOrNone } from "./held.ts";
import { inputsHeld, targetCites } from "./inputs.ts";
import { withdrawnBy } from "./otherwise.ts";
import type { EvaluationRead } from "./settings.ts";
import { json, textOrNull } from "./shapes.ts";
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

/** The prefix of every id kind that a package's contract gives. */
type KindsOf<Contract> = Contract extends unknown
  ? {
      [Name in keyof Contract]: Contract[Name] extends IdKind<infer Prefix extends string> ? Prefix : never;
    }[keyof Contract]
  : never;
/** Every kind of id of the packages beneath: a kind that one of them comes to give doesn't compile in `limitsUnder` before
 *  it is said there what an id of it is seen by. A line's kind stands by itself, since `lineSeenBy` is given at startup. */
type Kind =
  | KindsOf<typeof Entities | typeof Money | typeof Bindings | typeof Norms | typeof Obligations | typeof Policies>
  | KindsOf<typeof Datasets | typeof Time | { readonly own: typeof CALCULATION_ID }>
  | "LIN";
/** What an id is seen by beside a restriction of its own; or that this can't be told here. */
type SeenBy = ((id: string) => Iterable<string>) | "untold";

/** Seen by its own restriction alone, where it has one. */
const ITSELF: SeenBy = () => [];

/** Whom all of it is limited to by which somebody may see a calculation or not, or may read its figures or its target
 *  otherwise than another: wider than what one answer turned on, since what decides nothing beside another document may decide for
 *  whoever doesn't see that one. It goes down from the calculation and its money facts, through each table, set, draw and
 *  calculation, to the documents, and to the hidden projects that any of these was made in. By the sight of the whole
 *  record.
 *
 *  `null` where it rests on something that not everybody sees and of which nothing here tells whom it is limited to: an
 *  identity claim, a person fact, a participant, a fact about a norm or a slice's row in a frozen set. Such an id moves no
 *  figure, since a set's ids never change and are only counted, but whom a mark would tell isn't known. */
// canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:m3nb22 — A count is a disclosure
export function limitsUnder(state: AnalysisState, whole: CallContext, calculation: string): LimitedTo | null {
  const beneath = new Beneath(state);
  const outside = within(whole, []);
  const projects = new Set<string>();
  /** The documents by which readers may be told different things of a table's data, and the projects it was declared in. */
  const ofTable = (table: TableKey): readonly string[] => {
    const papers = papersOfTable(state.datasets, table);
    for (const project of papers.projects) projects.add(project);
    return papers.documents;
  };
  /** What a calculation is seen by beside its inputs: its project; what states whether its target binds, asked by its own
   *  ids, since who made it may not have been shown all that an event is seen by; and its threshold's passage, or its norm
   *  with what that norm's target rests on, and all by which it may be read otherwise whether it stands for the body, or
   *  whether the portion named was withdrawn. */
  const ofCalculation = (id: string): readonly string[] => {
    const [one] = state.rows(sql`SELECT focus, threshold, target, period FROM ${CALCULATION} WHERE id = ${id}`);
    if (one === undefined) return [];
    const focus = textOrNull(one.focus);
    if (focus !== null) projects.add(focus);
    const binding = heldOrNone<EvaluationRead>(state, heldAs.read(id))?.binding?.flat(2) ?? [];
    if (one.threshold === null) return binding;
    const threshold = json<Threshold>(one.threshold);
    if ("value" in threshold) return [...binding, threshold.cites.document];
    const { norm } = threshold;
    const target = one.target === null ? null : json<TargetReading>(one.target);
    return [
      ...[...binding, norm, ...(targetCites(state, whole, norm) ?? []).map(({ document }) => document)],
      ...(target === null ? [] : [target.body, ...limitTurnsOn(state, whole, target, json(one.period))]),
      ...withdrawnBy(state, whole, threshold),
    ];
  };
  const seenBy: { readonly [Prefix in Kind]: SeenBy } = {
    CALC: ofCalculation,
    // Its document, or its table, with each crosswalk that this is read through.
    MNY: (id) => beneath.behind(behindOf(state, whole, { ids: [id] })),
    // Whoever sees one of its attestations sees it, one whose when is being worked out again too.
    EVT: (id) => eventAttestedOnce(state.time, id as Id<string>).flat(),
    // As its versions stand now: a later one may rest on what the first didn't.
    DUT: (id) => {
      const rests = obligationRests(state.obligations, whole, id);
      return rests.ok ? rests.value.on : [];
    },
    LIN: (id) => {
      const line = state.lineSeenBy(id as Id<string>);
      return line === null ? [] : [...line.documents, ...line.events];
    },
    STD: ITSELF,
    ENT: ITSELF,
    // No id of these is a row of the record, so none is ever asked for.
    MSR: ITSELF,
    REL: ITSELF,
    NRF: "untold",
    NBF: "untold",
  };
  const how = (id: string): SeenBy => {
    const [prefix = ""] = id.split("-", 1);
    if (Object.hasOwn(seenBy, prefix)) return seenBy[prefix as Kind];
    return bundleHeld(state.record, id as Id<string>) ? ITSELF : "untold";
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
    const by = how(id);
    if (by !== "untold") for (const one of by(id)) ids.add(one);
    // One that everybody sees, or nobody any more, tells no two readers apart.
    else if (state.sees(whole, id) && !state.sees(outside, id)) return null;
  }
  const hidden = [...new Set([...projects, ...beneath.projects])].filter((one) => !state.open(outside, one));
  return [...limits, ...hidden.map((one) => [one as Id<string>])];
}
