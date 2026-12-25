// How settled data is said to be: which standing is the more final, and the words by which a title says one.
import type { FigureStanding } from "@civicsmith/found-calc";
import type * as C from "../contract.ts";
import { type Span, spansOf, uncovered } from "./titled.ts";

/** Whether data of each standing is settled; `null` where none is told. */
const SETTLED: Readonly<Record<FigureStanding | Extract<C.StandingTold, string>, boolean | null>> = {
  partial: false,
  preliminary: false,
  final: true,
  amended: true,
  undetermined: null,
  several: null,
  not_stated: null,
  not_read: null,
};
export const isSettled = (standing: C.StandingTold | FigureStanding): boolean | null =>
  SETTLED[typeof standing === "string" ? standing : standing.is];

/** The words by which a title says each standing, and nothing else. */
const SAYS: Readonly<Record<Exclude<FigureStanding, "undetermined">, readonly string[]>> = {
  partial: ["partial", "incomplete"],
  preliminary: [
    "preliminary",
    "unofficial",
    "provisional",
    "unaudited",
    "uncertified",
    "not certified",
    "not yet certified",
    "not final",
    "not yet final",
  ],
  final: ["final", "certified", "audited"],
  amended: ["amended", "revised", "corrected", "restated"],
};
/** The one standing that a title says, and where; `undetermined` where it says none, or two. */
// canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
export function standingSaid(title: string): { readonly is: FigureStanding; readonly at: readonly Span[] } {
  const all = Object.entries(SAYS).flatMap(([is, says]) =>
    says.flatMap((words) => spansOf(title, words).map((at) => ({ is: is as FigureStanding, at }))),
  );
  const said = uncovered(all);
  const [first] = said;
  const isOne = first !== undefined && said.every(({ is }) => is === first.is);
  return { is: isOne ? first.is : "undetermined", at: said.map(({ at }) => at) };
}
