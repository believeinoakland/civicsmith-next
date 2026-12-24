// One turn's hold on a reading: what every step, landing and end of it is given.
import type { LocalReader } from "@civicsmith/found-reading";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Transaction } from "@civicsmith/kernel-store";
import type { DocumentRow } from "../documents.ts";
import { mayLand, standDown } from "../landing.ts";
import { goOn, type Held, takeBackTry } from "../queue.ts";
import type { Measured, RequestRow } from "../requests.ts";
import type { InUse } from "../standing.ts";
import type { State } from "../state.ts";
import { accept } from "../values.ts";
import type { FileRead } from "./file.ts";
import type { Pdf } from "./pdf.ts";
import { isCurrent, type Ladder } from "./saved.ts";

/** What a turn found owed: the document's row as it then stood, and the request, `null` for a first reading. */
export type Owed = { readonly row: DocumentRow; readonly request: RequestRow | null };
export type Run = Owed & {
  readonly state: State;
  readonly ctx: CallContext;
  readonly held: Held;
  readonly until: number;
  readonly file: FileRead;
  readonly reader: LocalReader;
  /** The file open for its pages, for a PDF whose pages were asked for in this turn; and since when the file is open. */
  pdf: Pdf | null;
  openedAt: number;
  ladder: Ladder;
  /** The step begun whose answer no transaction has kept yet: it stays a try until one does. */
  open: {
    readonly step: string;
    readonly isPaid: boolean;
    readonly took: { readonly work: Measured; readonly pieces: number; readonly milliseconds: number } | null;
  } | null;
};
/** Does the work of a landing in one transaction, once it may land and the ladder in hand is the one stored; else moves
 *  the row as is due and answers `null`. `step` is the one under way, given back where the document went out of use. */
export function landing<T>(
  run: Pick<Run, "state" | "ctx" | "held"> & { readonly ladder: Pick<Ladder, "revision"> },
  step: string | null,
  work: (tx: Transaction, document: InUse) => T,
): T | null {
  const { state, ctx, held } = run;
  const done = state.transact(null, (tx) => {
    const may = mayLand(state, ctx, held);
    if (!may.may) {
      standDown(state, tx, held, may.why, step);
      return accept<T | null>(null);
    }
    return accept<T | null>(isCurrent(state, held.document, run.ladder) ? work(tx, may.document) : null);
  });
  return done.ok ? done.value : null;
}
/** Gives a step's try back where the document went out of use as it was asked for. In use again by now, nothing was asked
 *  for, and it is asked for anew. */
export function giveBack(run: Parameters<typeof landing>[0], step: string): null {
  landing(run, step, (tx) => {
    takeBackTry(tx, run.held, step);
    goOn(run.state, tx, run.held);
  });
  return null;
}
