// How settled data is said to be: which standing is the more final, and the words by which a title says one.
import type { FigureStanding } from "@civicsmith/found-calc";
import type * as C from "../contract.ts";
import { meets, type Span, spansOf, uncovered } from "./titled.ts";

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
/** Those that may as well tell a kind of what is counted, as "provisional ballots" or "uncertified teachers". */
const TELLS_KIND: ReadonlySet<string> = new Set([
  ...SAYS.partial,
  ...SAYS.preliminary.filter((words) => !["unofficial", "not final", "not yet final"].includes(words)),
]);
/** What follows a word that tells of the figures, and not of what is counted: a word for them, a mark, or the end. */
const OF_FIGURES =
  /^ ?(?:$|[^\p{L}\p{M}\p{N}\p{Pd} ]|\p{Pd} |(?:results?|report|statement|summary|figures)(?![\p{L}\p{M}\p{N}\p{Pd}]))/u;
/** The one standing that a title says beside the data it names, which stands at some spans of it, and where;
 *  `undetermined` where it says none, or two. */
// canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
export function standingSaid(
  title: string,
  named: readonly Span[],
): { readonly is: FigureStanding; readonly at: readonly Span[] } {
  const all = Object.entries(SAYS).flatMap(([is, says]) =>
    says.flatMap((words) => spansOf(title, words).map((at) => ({ is: is as FigureStanding, at, words }))),
  );
  const said = uncovered(all).filter(
    ({ at, words }) =>
      !named.some((one) => meets(one, at)) && (!TELLS_KIND.has(words) || OF_FIGURES.test(title.slice(at[1]))),
  );
  const [first] = said;
  const isOne = first !== undefined && said.every(({ is }) => is === first.is);
  return { is: isOne ? first.is : "undetermined", at: said.map(({ at }) => at) };
}
