// What analysis tells of a calculation that went with a letter's old file: which letter, and the day, on the line by which
// `staleSince` tells once that it went. `kernel/passages` says it. A letter behind a calculation isn't always what it went
// with: a table may be another document's too, and a workbook may be tied to the copy. So the files that it went with are
// kept as it goes, and no mark is. And what it hands on of the figures that a calculation names, as the packages that hold
// them tell this call now, and which is kept nowhere. One that is no more among those that measured an occurrence, or in a
// list, is told of there too.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type FileWent, type RemovedNote, removedNotes } from "@civicsmith/kernel-passages";
import { bundlesGaveWay, originalsGone } from "@civicsmith/kernel-record";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { statesOf } from "@civicsmith/substrate-money";
import type { Calculation, InputRef } from "../contract.ts";
import { Beneath, couldSee, keepNames, wentBy } from "./behind.ts";
import { calculationRow, inputsHeld } from "./inputs.ts";
import { text } from "./shapes.ts";
import type { AnalysisState } from "./state.ts";
import { tableTold } from "./states.ts";
import { BEHIND, EXPUNGED } from "./tables.ts";

/** Keeps with the staling that tells that a calculation went the files that it went with: each letter, and when that file
 *  of it gave way. */
export const keepFiles = (tx: Transaction, staling: string, files: readonly FileWent[]): void => {
  if (files.length > 0)
    keepNames(
      tx,
      staling,
      files.map(({ document, until }) => `${document} ${until}`),
    );
};

/** What the call is told of the file that a calculation went with, given the staling that tells of one that the call may
 *  be told went (`couldSee`): of several, the one that gave way first; nothing where it went with a document that is expunged alone, nor where any word of a document so left
 *  is kept from the call. One behind it that the call doesn't see was never needed to see it, and isn't named. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function wentRemoved(
  state: AnalysisState,
  ctx: CallContext,
  { calculation, staling }: { readonly calculation: string; readonly staling: string },
): readonly RemovedNote[] {
  if (bundlesGaveWay(state.record, ctx).size === 0) return [];
  const files = state
    .rows(sql`SELECT ref FROM ${BEHIND} WHERE holder = ${staling} AND ref <> ''`)
    .map(({ ref }) => text(ref).split(" ") as [Id<string>, Instant]);
  return toldOfFiles(state, ctx, calculation, files);
}

/** What the call is told of the files given that a calculation went with. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
function toldOfFiles(
  state: AnalysisState,
  ctx: CallContext,
  calculation: string,
  went: readonly (readonly [Id<string>, Instant])[],
): readonly RemovedNote[] {
  const files = went
    .filter(([document]) => state.sees(ctx, document))
    .sort(([, a], [, b]) => Date.parse(a) - Date.parse(b));
  const [first] = files;
  const keptIn = state.keptFrom(ctx);
  if (first === undefined || files.some(([document]) => keptIn(document) !== null)) return [];
  const { store, record } = state;
  const place = { of: calculation as Id<string>, field: "calculation" };
  const [document, at] = first;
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
 *  all that stood behind. One that the pass which marks what went hasn't come to is judged by the letters found behind it,
 *  so one that rests on a letter by another package's row alone is told of from that pass on. */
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
      const files = [...beneath.under(calculation)].flatMap((name): readonly (readonly [Id<string>, Instant])[] => {
        const document = name as Id<string>;
        if (!gaveWay.has(document)) return [];
        const gone = originalsGone(state.record, document).find(({ at }) => made <= Date.parse(at));
        return gone === undefined ? [] : [[document, gone.at]];
      });
      return toldOfFiles(state, ctx, calculation, files);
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
