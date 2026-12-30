// To whom it is told that a calculation's figures read otherwise. A document limited to some projects may make them read
// so to those alone, or undo it for them, so each reading is judged by itself (`APART_MAX` of
// `substrate/obligation-forms`), and a mark is kept with the reading that it concerns: that is settled as it is made,
// and whether it still stands is another question.
import { type Id, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import { papersOfTable } from "@civicsmith/substrate-datasets";
import { documentUnder, factOf, standingsPlaced, statesOf } from "@civicsmith/substrate-money";
import { APART_MAX, projectsIn, readingAmong, setsOf } from "@civicsmith/substrate-obligation-forms";
import { eventOf, type LimitedTo, limitedTo } from "@civicsmith/substrate-time";
import type { Threshold } from "../contract.ts";
import { Beneath } from "./behind.ts";
import { CALCULATION_ID } from "./declare.ts";
import { calculationRow, inputsHeld, targetCites } from "./inputs.ts";
import { judgedOtherwise, type ReadOtherwise } from "./judged.ts";
import { json, text, textOrNull } from "./shapes.ts";
import type { AnalysisState } from "./state.ts";
import { CALCULATION } from "./tables.ts";

/** Whom a mark concerns: whoever is in those projects of `among` that `set` names, and in no other of them, `joint` being
 *  each limit of a document to several; and sees each of `papers`, the documents by which that reading reads otherwise,
 *  so that nothing is left of it for whoever comes after once one of these is limited. */
export type Concerned = {
  readonly among: readonly string[];
  readonly set: readonly string[];
  readonly joint: readonly (readonly string[])[];
  readonly papers: readonly string[];
};

/** Whether a mark concerns the call. */
// canon:m3nb22 — A count is a disclosure
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function isConcerned(state: AnalysisState, ctx: CallContext, { among, set, joint, papers }: Concerned): boolean {
  const mine = readingAmong(among, projectsIn({ projects: among, joint }, ctx.sight));
  return mine.join(" ") === set.join(" ") && papers.every((one) => state.sees(ctx, one));
}

/** The call with the sight of whoever is in these projects and no other. */
const within = (ctx: CallContext, projects: readonly string[]): CallContext =>
  ({
    ...ctx,
    sight: { projects: projects as readonly Id<string>[], skeleton: [], administers: false },
  }) as unknown as CallContext;

/** Whether marks of one calculation together concern whoever may see it; not said where more projects than are told apart
 *  tell them apart differently, since whoever is in some of these goes by another part of them in each. */
// canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
export function areAllConcerned(
  state: AnalysisState,
  whole: CallContext,
  calculation: string,
  marks: readonly Concerned[],
): boolean {
  const projects = [...new Set(marks.flatMap(({ among }) => among))];
  if (projects.length > APART_MAX && marks.some(({ among }) => among.join(" ") !== projects.join(" "))) return false;
  const sights = setsOf(projects)
    .map((set) => within(whole, set))
    .filter((ctx) => calculationRow(state, ctx, calculation) !== null);
  return sights.length > 0 && sights.every((ctx) => marks.some((one) => isConcerned(state, ctx, one)));
}

/** Whom the documents that attest an event, or say its status, are limited to. */
function limitsOfEvent(state: AnalysisState, ctx: CallContext, id: string): LimitedTo {
  const event = eventOf(state.time, ctx, id);
  if (!event.ok) return [];
  const { attestations, statusBy } = event.value;
  return [...attestations.map((one) => one.id), ...(statusBy === null ? [] : [statusBy])].flatMap((one) =>
    limitedTo(state.time, one),
  );
}

/** What is limited to some projects, by the ids of what it is seen by: a document by its restriction, an event by its
 *  attestations, and a line by its document and its events. */
function limitsOf(state: AnalysisState, ctx: CallContext, ids: Iterable<string>): LimitedTo {
  const all = new Set(ids);
  const limits: (readonly Id<string>[])[] = [];
  // A set goes on over what is added to it as it is gone through.
  for (const id of all) {
    if (id.startsWith("EVT-")) limits.push(...limitsOfEvent(state, ctx, id));
    else if (id.startsWith("LIN-")) {
      const line = state.lineSeenBy(id as Id<string>);
      for (const one of [...(line?.documents ?? []), ...(line?.events ?? [])]) all.add(one);
    } else limits.push(...limitedTo(state.time, id as Id<string>));
  }
  return limits;
}

/** Whom that is limited to by which somebody may see the calculation or not, down through what it was computed over, with
 *  the hidden projects that any of it was made in and what the targets that it was judged by rest on; and that may tell
 *  somebody something of its tables (`TablePapers`). By the sight of the whole record. */
// canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
function limitsBeneath(state: AnalysisState, whole: CallContext, row: Row): LimitedTo {
  const calculation = text(row.id);
  const beneath = new Beneath(state);
  const ids = new Set(beneath.under(calculation));
  const projects = new Set<string>(beneath.projects);
  for (const { ref } of inputsHeld(state, calculation)) {
    if (!("table" in ref)) continue;
    const papers = papersOfTable(state.datasets, ref.table);
    for (const document of papers.documents) ids.add(document);
    for (const project of papers.projects) projects.add(project);
  }
  const upon = [...ids].filter((id) => parseId(CALCULATION_ID, id).ok);
  for (const one of [row, ...upon.flatMap((id) => state.rows(sql`SELECT * FROM ${CALCULATION} WHERE id = ${id}`))]) {
    const focus = textOrNull(one.focus);
    if (focus !== null) projects.add(focus);
    const threshold = one.threshold === null ? null : json<Threshold>(one.threshold);
    if (threshold !== null && "norm" in threshold)
      for (const { document } of targetCites(state, whole, threshold.norm) ?? []) ids.add(document);
  }
  const outside = within(whole, []);
  return [
    ...limitsOf(state, whole, ids),
    ...[...projects].filter((one) => !state.open(outside, one)).map((one) => [one as Id<string>]),
  ];
}

/** Whom each document is limited to that may tell somebody something of a calculation's money facts: of these, of what
 *  they adjust, of every other state of their figures and of each fact that members said to be one with them or another,
 *  the document it is read in, those that say how settled it is or the table that it is a row of, and what the events and
 *  the lines that it concerns are seen by, since these tell two payments apart. Wider than what one answer turned on,
 *  since what decides nothing beside another document may decide for whoever doesn't see that one. One forgotten here
 *  tells nobody anything: whoever sees it goes by the reading without it. By the sight of the whole record. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function limitsOfMoney(state: AnalysisState, whole: CallContext, row: Row): LimitedTo {
  const facts = new Set<Id<string>>(
    inputsHeld(state, text(row.id)).flatMap(({ ref }) => ("moneyFacts" in ref ? ref.moneyFacts : [])),
  );
  const ids = new Set<string>();
  for (let many = -1; many !== facts.size; ) {
    many = facts.size;
    // A set goes on over what is added to it as it is gone through.
    for (const id of facts) {
      const fact = factOf(state.money, whole, id);
      if (!fact.ok) continue;
      if (fact.value.adjusts !== null) facts.add(fact.value.adjusts);
      for (const one of fact.value.concerns) ids.add(one);
      // The whole record is told the last thing said of a table alone, and somebody else what was said before it.
      if ("tableRow" in fact.value.source)
        for (const one of papersOfTable(state.datasets, fact.value.source.tableRow.table).documents) ids.add(one);
    }
    for (const one of statesOf(state.money, whole, [...facts], "all").held)
      for (const id of [
        ...(one?.states ?? []).map(({ fact }) => fact),
        ...(one?.others ?? []),
        ...(one?.said ?? []).flatMap((said) => said.facts),
      ])
        facts.add(id);
  }
  for (const id of facts)
    for (const one of [
      documentUnder(state.money, whole, id),
      ...standingsPlaced(state.money, whole, id).map(({ document }) => document),
    ])
      if (one !== null) ids.add(one);
  return limitsOf(state, whole, ids);
}

/** A mark that a pass makes: the first input that its reading reads otherwise, and whom it concerns. */
export type Marking = { readonly input: string; readonly reading: Concerned };

/** What a pass makes of a calculation whose figures were judged, given those of its marks that stand and say whom they
 *  concern: which of these stand on, that is those of which everybody whom they concern reads the figures otherwise still;
 *  and a new one for each reading that reads them so and that none of these concerns. `read` is how many readings were
 *  judged.
 *
 *  Only the projects that change an answer tell readings apart, and those that a mark standing names, which keep their
 *  place: a letter of one project beside papers of three others makes one mark. A reading that doesn't see the calculation
 *  is none. Where no reading sees it, since who does can't be told by projects, only whoever is in every one of them is
 *  told, by the whole record: anybody else might learn by it of what they don't see. */
// canon:r2pxqg — When an input changes, the calculation is marked stale and those registered are told once; nothing recomputes by itself
// canon:m3nb22 — A count is a disclosure
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
export function figuresMarked<Mark extends { readonly reading: Concerned }>(
  state: AnalysisState,
  whole: CallContext,
  row: Row,
  standing: readonly Mark[],
): { readonly stay: readonly Mark[]; readonly made: readonly Marking[]; readonly read: number } {
  const calculation = text(row.id);
  if (calculationRow(state, whole, calculation) === null) return { stay: standing, made: [], read: 1 };
  type Judged = { readonly ctx: CallContext; readonly otherwise: ReadOtherwise | null };
  const known = new Map<string, Judged | null>();
  /** How whoever is in the projects reads the figures; `null` where they don't see the calculation. */
  const readBy = (set: readonly string[]): Judged | null => {
    const key = set.toSorted().join(" ");
    const held = known.get(key);
    if (held !== undefined) return held;
    const ctx = within(whole, set);
    const isSeen = calculationRow(state, ctx, calculation) !== null;
    const found = isSeen ? { ctx, otherwise: judgedOtherwise(state, ctx, row) } : null;
    known.set(key, found);
    return found;
  };

  // Every fact of every act on these figures is named to the whole record, so no reading names a document that it doesn't.
  const limits = [...limitsBeneath(state, whole, row), ...limitsOfMoney(state, whole, row)];
  const named = [...new Set(standing.flatMap(({ reading }) => reading.among))];
  const several = [...standing.flatMap(({ reading }) => reading.joint), ...limits.filter((one) => one.length > 1)];

  const answerOf = (set: readonly string[]) => {
    const one = readBy(set);
    return one === null ? "unseen" : one.otherwise !== null;
  };
  let among: readonly string[] = [...new Set([...named, ...limits.flat().sort()])];
  const without = (set: readonly string[], one: string) => set.filter((other) => other !== one);
  /** The first project that changes no answer, of those told apart, whose places the others then take. */
  const idle = () => {
    const sets = setsOf(among);
    return among
      .slice(0, APART_MAX)
      .find(
        (one) =>
          !named.includes(one) &&
          sets.every((set) => !set.includes(one) || answerOf(set) === answerOf(without(set, one))),
      );
  };
  // Whoever is in all of them sees it, if anybody does that is told by projects.
  const isSeen = readBy(among) !== null;
  for (let one = isSeen ? idle() : undefined; one !== undefined; one = idle()) among = without(among, one);
  const readings = isSeen
    ? setsOf(among).flatMap((set) => {
        const one = readBy(set);
        return one === null ? [] : [{ set, ...one }];
      })
    : [{ set: among, ctx: whole, otherwise: judgedOtherwise(state, whole, row) }];
  const stay = standing.filter(({ reading }) => {
    const readers = readings.filter(({ ctx }) => isConcerned(state, ctx, reading));
    return readers.length > 0 && readers.every(({ otherwise }) => otherwise !== null);
  });
  const joint = [...new Map(several.map((one) => [one.join(" "), one])).values()].filter((limit) =>
    limit.some((one) => among.includes(one)),
  );
  const made: Marking[] = [];
  for (const { set, ctx, otherwise } of readings) {
    if (otherwise === null || stay.some(({ reading }) => isConcerned(state, ctx, reading))) continue;
    made.push({ input: otherwise.input, reading: { among, set, joint, papers: otherwise.papers() } });
  }
  return { stay, made, read: Math.max(known.size, 1) };
}
