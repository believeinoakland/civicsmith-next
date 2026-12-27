// What analysis tells of a calculation that went with a letter's old file: which letter, and the day, on the line by which
// `staleSince` tells once that it went. `kernel/passages` says it. A letter behind a calculation isn't always what it went
// with: a table may be another document's too, and a workbook may be tied to the copy. So the files that it went with are
// kept as it goes, and no mark is. And what it hands on of the figures that a calculation names, as the packages that hold
// them tell this call now, and which is kept nowhere.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type FileWent, type RemovedNote, removedNotes } from "@civicsmith/kernel-passages";
import { bundlesGaveWay } from "@civicsmith/kernel-record";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { statesOf } from "@civicsmith/substrate-money";
import type { Calculation, InputRef } from "../contract.ts";
import { keepNames } from "./behind.ts";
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
    .map(({ ref }) => text(ref).split(" ") as [Id<string>, Instant])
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
