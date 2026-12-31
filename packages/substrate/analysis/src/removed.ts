// What analysis tells of a calculation that went with a letter's old file, or with a document: which, and the day, on the
// line by which `staleSince` tells once that it went. `kernel/passages` says it. A document behind a calculation isn't
// always what it went with: a table may be another's too, and a workbook may be tied to the copy. So what it went with is
// kept as it goes, and no mark is. And what it hands on of the figures that a calculation names, as the packages that hold
// them tell this call now, and which is kept nowhere. One that is no more among those that measured an occurrence, or in a
// list, is told of there too.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type DocumentWent, type FileWent, type RemovedNote, removedNotes, wentAt } from "@civicsmith/kernel-passages";
import { bundlesGaveWay, expungedAt } from "@civicsmith/kernel-record";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { statesOf } from "@civicsmith/substrate-money";
import type { Calculation, InputRef } from "../contract.ts";
import { Beneath, couldSee, keepNames, wentBy } from "./behind.ts";
import { calculationRow, inputsHeld } from "./inputs.ts";
import { goneBehind } from "./noted.ts";
import { text } from "./shapes.ts";
import type { AnalysisState } from "./state.ts";
import { tableTold } from "./states.ts";
import { BEHIND, EXPUNGED } from "./tables.ts";

/** Keeps with the staling that tells that a calculation went what it went with: each letter, and when that file of it
 *  gave way; each document, and when it was expunged. */
export function keepWent(
  state: AnalysisState,
  tx: Transaction,
  staling: string,
  asked: readonly (DocumentWent | FileWent)[],
): void {
  const names = asked.flatMap((one) => {
    const until = one.went === "file" ? one.until : expungedAt(state.record, one.document);
    return until === null ? [] : [`${one.document} ${until}`];
  });
  if (names.length > 0) keepNames(tx, staling, names);
}

/** What the call is told of what a calculation went with, given the staling that tells of one that the call may be told
 *  went (`couldSee`): of several, the last to go, since it stood while that one did where the same table is another
 *  document's too; nothing where any word of one of them is kept from the call. One that the call neither sees nor could
 *  as it went was never needed to see the calculation, and isn't named. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function wentRemoved(
  state: AnalysisState,
  ctx: CallContext,
  { calculation, staling }: { readonly calculation: string; readonly staling: string },
): readonly RemovedNote[] {
  if (bundlesGaveWay(state.record, ctx).size === 0) return [];
  const went = state
    .rows(sql`SELECT ref FROM ${BEHIND} WHERE holder = ${staling} AND ref <> ''`)
    .map(({ ref }) => text(ref).split(" ") as [Id<string>, Instant]);
  return toldOf(state, ctx, calculation, went);
}

/** What the call is told of what is given that a calculation went with. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
function toldOf(
  state: AnalysisState,
  ctx: CallContext,
  calculation: string,
  went: readonly (readonly [Id<string>, Instant])[],
): readonly RemovedNote[] {
  const told = went
    .filter(([document]) => state.saw(ctx, document))
    .sort(([, a], [, b]) => Date.parse(a) - Date.parse(b));
  const last = told.at(-1);
  const keptIn = state.keptFrom(ctx);
  if (last === undefined || told.some(([document]) => keptIn(document) !== null)) return [];
  const { store, record } = state;
  const place = { of: calculation as Id<string>, field: "calculation" };
  const [document, at] = last;
  const rests = [{ readIn: [document], seenBy: [], at }];
  return removedNotes({ store, record, tables: EXPUNGED }, ctx, place, { holds: "one", rests, about: "other" });
}

/** One note for each letter, by its id, with the last day. */
export function oneEach(notes: readonly RemovedNote[]): readonly RemovedNote[] {
  const last = new Map<string, RemovedNote>();
  for (const note of notes) if ((last.get(note.document)?.on ?? "") < note.on) last.set(note.document, note);
  return [...last.values()].sort((a, b) => (a.document < b.document ? -1 : 1));
}

/** What the call is told went of these calculations, given their rows: of each that it is answered no more and could see
 *  all that stood behind. One that the pass which marks what went hasn't come to is judged by the documents found behind it. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:m3nb22 — A count is a disclosure
export function calculationsRemoved(
  state: AnalysisState,
  ctx: CallContext,
  rows: readonly Row[],
): readonly RemovedNote[] {
  const gaveWay = bundlesGaveWay(state.record, ctx);
  if (gaveWay.size === 0) return [];
  const beneath = new Beneath(state);
  return oneEach(
    rows.flatMap((row) => {
      const calculation = text(row.id);
      if (calculationRow(state, ctx, calculation) !== null || !couldSee(state, ctx, calculation)) return [];
      const staling = wentBy(state, calculation);
      if (staling !== null) return wentRemoved(state, ctx, { calculation, staling });
      const made = Date.parse(text(row.made_at));
      const before = goneBehind(state, calculation);
      const went = [...beneath.under(calculation)].flatMap((name): readonly (readonly [Id<string>, Instant])[] => {
        const document = name as Id<string>;
        if (!gaveWay.has(document) || before.includes(document)) return [];
        const gone = wentAt(state.record, document).at(-1);
        const isIts = gone !== undefined && (made <= Date.parse(gone) || expungedAt(state.record, document) !== null);
        return isIts ? [[document, gone]] : [];
      });
      return toldOf(state, ctx, calculation, went);
    }),
  );
}

/** What the call is told went of how settled the figures are that the inputs name, and of their states, by which it is
 *  judged which of them count: of money facts, of a table's data and the editions of its dataset, one of
 *  which may have superseded it, and of those of a calculation that is an input. */
// canon:tnxf4b — The removal of cited material is never silent
export function figuresRemoved(
  state: AnalysisState,
  ctx: CallContext,
  inputs: readonly { readonly ref: InputRef }[],
): Pick<Calculation, "figuresRemoved"> {
  // Where no file ever gave way, those packages have nothing to tell.
  if (bundlesGaveWay(state.record, ctx).size === 0) return { figuresRemoved: [] };
  const facts = inputs.flatMap(({ ref }) => ("moneyFacts" in ref ? ref.moneyFacts : []));
  const held = facts.length === 0 ? [] : statesOf(state.money, ctx, [...new Set(facts)]).held;
  const ofFacts = held.flatMap((one) =>
    one === null ? [] : [...one.removed, ...one.states.flatMap(({ standingRemoved }) => standingRemoved)],
  );
  const ofOthers = inputs.flatMap(({ ref }): readonly RemovedNote[] => {
    if ("table" in ref) {
      const table = tableTold(state, ctx, ref.table);
      return table === null ? [] : [...table.standingRemoved, ...table.editionsRemoved];
    }
    if (!("calculation" in ref) || calculationRow(state, ctx, ref.calculation) === null) return [];
    return figuresRemoved(state, ctx, inputsHeld(state, ref.calculation)).figuresRemoved ?? [];
  });
  return { figuresRemoved: oneEach([...ofFacts, ...ofOthers]) };
}
