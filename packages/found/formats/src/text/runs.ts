// A long piece of text cut into runs a stretch at a time, the same runs as if it were cut whole.

import type { TextRun, Unit } from "../../contract.ts";
import { isVisible, paraPlace, textRuns } from "../units.ts";

/** What the runs after a seam need of what stands before it: the next run's number, the words before the seam, and
 * whether a word may go on over it. */
export type Seam = { readonly run: number; readonly lead: string; readonly inWord: boolean };
export const NO_SEAM: Seam = Object.freeze({ run: 0, lead: "", inWord: false });

/** The runs of a stretch that begins at `seam`, and the characters they take. All of it when it `ends` the piece; else
 * all but the last run, whose end is not known, and which begins the next stretch. */
export function runsOf(
  text: string,
  ends: boolean,
  seam: Seam,
): { readonly runs: readonly TextRun[]; readonly used: number; readonly next: Seam } {
  const all = textRuns(text);
  const given = ends ? all : all.slice(0, -1);
  const runs: TextRun[] = [];
  let used = 0;
  let { lead, inWord } = seam;
  let shown = false;
  for (const run of given) {
    const goesOn = runs.length === 0 && inWord && /^\S/.test(run.text);
    runs.push({ text: run.text, lead: shown ? run.lead : seam.lead, words: run.words - (goesOn ? 1 : 0) });
    shown ||= /\S/.test(run.text);
    used += run.text.length;
  }
  const last = given.at(-1);
  if (last !== undefined) inWord = /\S$/.test(last.text);
  if (shown) lead = all[given.length]?.lead ?? "";
  return { runs, used, next: { run: seam.run + runs.length, lead, inWord } };
}

/** The unit of a run of the paragraph `para`; `run` is null for a paragraph that is one run. A run that shows nothing
 * is none. */
export function runUnit(
  run: TextRun,
  number: number | null,
  of: Pick<Unit, "seq" | "kind" | "level"> & { readonly para: number },
): Unit | null {
  if (!isVisible(run.text)) return null;
  return {
    seq: of.seq,
    kind: of.kind,
    place: paraPlace(of.para, number),
    text: run.text,
    lead: run.lead,
    words: run.words,
    hidden: false,
    level: of.level,
    cell: null,
    anchor: null,
    lineRows: null,
  };
}
