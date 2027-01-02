// Whether a line that an AI says another replaces wholly may be told so, in the AI's word. The program can't prove that it is so, and
// sees only that it can't be: what only proposes replaces nothing, and no paper replaces a later one. Falling only weakens: the line
// then stands as one to be read with the other, and nobody is told that it fell.

import type { RecordPaper } from "../contract.ts";
import { daysIn } from "./days.ts";

/** Lines that answer, those without which they would be taken for something else, and which of these one of the first replaces wholly. */
export type Beside = {
  readonly lines: readonly string[];
  readonly needs: readonly string[];
  readonly replaced: readonly string[];
};
/** Words by which a line, or a whole paper by its title, only proposes; what an agenda or a staff report has before a vote reads like
 *  what was voted. A true mark lost by one of them costs nothing. */
const PROPOSES =
  /\b(?:draft|propos|recommend|request|consider|reject|intend|agenda|staff report|plan(?:s|ned|ning)? to\b|if (?:approv|adopt|authori)|(?:would|should)\b)/i;
/** The earliest day of some papers, of those that have one. A meeting's is one too. */
const earliestOf = (papers: readonly RecordPaper[]): string | null =>
  papers.flatMap(({ day }) => (day === null ? [] : daysIn(day).map((one) => one.day))).sort()[0] ?? null;

/** The same with the marks that may stand: those lines that may replace one in an entry of their own, where others need it too. Of a
 *  line that several papers have the earliest day counts, since a later report may repeat an old term. `besideOf` gives what else a line
 *  is to be read with: of a recommendation that doesn't say itself that it is one, the line that shows it stands there. */
// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
export function mayReplace(
  { lines, needs, replaced }: Beside,
  papersOf: (line: string) => readonly RecordPaper[],
  besideOf: (line: string) => readonly string[],
): readonly Beside[] {
  const able = lines.filter(
    (line) =>
      ![line, ...besideOf(line)].some((one) => PROPOSES.test(one)) &&
      !papersOf(line).every(({ title }) => PROPOSES.test(title)),
  );
  const days = able.flatMap((line) => earliestOf(papersOf(line)) ?? []);
  const old = replaced.filter((line) => {
    const day = earliestOf(papersOf(line));
    return able.length > 0 && (day === null || days.length === 0 || days.some((one) => day <= one));
  });
  if (old.length === 0) return [{ lines, needs, replaced: [] }];
  const others = lines.filter((line) => !able.includes(line));
  return [
    { lines: able, needs, replaced: old },
    ...(others.length === 0 ? [] : [{ lines: others, needs, replaced: [] }]),
  ];
}
