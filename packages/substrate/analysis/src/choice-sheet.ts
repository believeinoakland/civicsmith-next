// The sheet of an exported calculation that says what was chosen of its figures, and names those its result was made
// from and those left out of it, with why.
import type { PeriodOver } from "@civicsmith/found-calc";
import type { WriteCell } from "@civicsmith/found-formats";
import type { FiguresChosen, FigureTold, InputFigures } from "../contract.ts";
import { periodText } from "./states.ts";

/** A code in plain words. */
const plain = (code: string): string => code.replaceAll("_", " ");

const overText = (over: PeriodOver): string => {
  if (over.unit === "named") return `${over.start} to ${over.end}`;
  if (over.unit === "fiscal_year") return over.body === "*" ? "fiscal year" : `fiscal year of ${over.body}`;
  return over.unit;
};

/** What was chosen of a calculation's figures, a line for each part. */
function chosenLines({ resolution, combining, states, named }: FiguresChosen): readonly (readonly string[])[] {
  const which = states === null ? "nothing chosen" : states.by === "latest" ? "the latest" : plain(states.standing);
  return [
    [
      "period combined over",
      ...(resolution.by === "natural" ? ["each figure's own"] : [overText(resolution.over), resolution.by]),
    ],
    ["way of combining", combining ?? "none"],
    ["counts where sources differ", which],
    ...named.map((one) => ["chosen by itself", one]),
  ];
}

/** Which figure of its input one is. */
const whichOf = ({ of }: FigureTold): string => (of === null ? "all of it" : "fact" in of ? of.fact : `row ${of.row}`);

/** The sheet's rows. */
// canon:h8fhyy — Resolution, way of combining and standing are chosen for each calculation, and show with its result
// canon:rwz6hm — A coarser figure is never turned into finer ones
export function choiceSheet(chosen: FiguresChosen | null, figures: readonly InputFigures[]): WriteCell[][] {
  const lines: (readonly string[])[] = chosen === null ? [] : [...chosenLines(chosen)];
  for (const { input, chosen: own } of figures)
    if (own !== null) lines.push(...chosenLines(own).map(([part = "", ...said]) => [`${input}: ${part}`, ...said]));
  lines.push([], ["input", "figure", "period", "standing", "in the result"]);
  for (const { input, count, listed, leftOut } of figures) {
    const line = (one: FigureTold, what: string) =>
      lines.push([input, whichOf(one), periodText(one.period) ?? "undetermined", plain(one.standing), what]);
    for (const one of listed) line(one, "counted");
    if (count > listed.length) lines.push([input, `${count - listed.length} more`, "", "", "counted"]);
    for (const one of leftOut.listed) line(one, `left out: ${plain(one.why)}`);
    const more = leftOut.count - leftOut.listed.length;
    if (more > 0) lines.push([input, `${more} more`, "", "", "left out"]);
  }
  return lines.map((line) => line.map((text) => ({ text })));
}
