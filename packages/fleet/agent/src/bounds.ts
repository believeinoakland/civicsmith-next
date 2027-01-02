import type { AiPart } from "@civicsmith/found-ai-gate";
import type { Bound, Bounds } from "../contract.ts";
import { deepFreeze } from "./values.ts";

export const BOUNDS: readonly Bound[] = deepFreeze([
  "minutes",
  "passes",
  "calls",
  "tokens",
  "sent",
  "looks",
  "pages",
  "web",
  "captures",
  "proposals",
]);

/** Well under what the platform gives one alarm, so that a call never outlasts the program that made it. */
export const CALL_MINUTES = 10;

type Figures = readonly [
  minutes: number,
  passes: number,
  calls: number,
  thousandTokens: number,
  megabytes: number,
  looks: number,
  pages: number,
  web: number,
  captures: number,
  proposals: number,
];

const bounds = (figures: Figures): Bounds => {
  const [minutes, passes, calls, thousandTokens, megabytes, looks, pages, web, captures, proposals] = figures;
  const tokens = thousandTokens * 1000;
  const sent = megabytes * 1_000_000;
  return { minutes, passes, calls, tokens, sent, looks, pages, web, captures, proposals };
};
const of = (usual: Figures, most: Figures) => ({ usual: bounds(usual), most: bounds(most) });

/** What is sent grows with the square of a conversation's calls, since each carries the whole of it again, so it is
 *  bounded by itself. No part's most is over what one stretch's own time can write out. */
export const PART_BOUNDS: { readonly [P in AiPart]: { readonly usual: Bounds; readonly most: Bounds } } = deepFreeze({
  ask: of([10, 1, 27, 400, 40, 40, 40, 10, 5, 10], [60, 1, 100, 2000, 200, 150, 200, 50, 20, 40]),
  draft: of([10, 1, 15, 250, 20, 20, 30, 0, 0, 5], [45, 1, 60, 1000, 100, 80, 120, 0, 0, 20]),
  transcribe: of([5, 1, 3, 60, 40, 0, 0, 0, 0, 1], [15, 1, 6, 150, 100, 0, 0, 0, 0, 1]),
  check: of([30, 2, 58, 1000, 100, 100, 100, 0, 0, 20], [120, 5, 250, 5000, 500, 400, 500, 0, 0, 100]),
  interview: of([10, 1, 6, 60, 5, 0, 0, 0, 0, 2], [30, 1, 15, 200, 20, 0, 0, 0, 0, 5]),
  case_account: of([20, 1, 30, 600, 60, 40, 100, 0, 0, 10], [60, 1, 100, 2500, 250, 150, 400, 0, 0, 30]),
  explain_rule: of([5, 1, 11, 150, 12, 15, 20, 0, 0, 3], [30, 1, 50, 800, 80, 60, 80, 0, 0, 10]),
  investigate: of([60, 3, 120, 2500, 250, 200, 200, 40, 20, 30], [480, 8, 500, 12000, 900, 800, 1000, 200, 80, 150]),
  extract: of([30, 3, 60, 1000, 100, 30, 100, 0, 0, 60], [240, 10, 300, 6000, 600, 150, 600, 0, 0, 300]),
  explore: of([30, 1, 60, 1000, 100, 100, 80, 20, 0, 10], [120, 3, 200, 4000, 400, 300, 300, 60, 0, 30]),
});

/** Time, tokens and bytes are those of `ask`. The program looks for itself, so it may look further; it asks the open web
 *  for nothing, and proposes nothing. */
export const EXCHANGE_BOUNDS: { readonly usual: Bounds; readonly most: Bounds } = deepFreeze(
  of([10, 1, 20, 400, 40, 140, 200, 0, 0, 0], [60, 1, 40, 2000, 200, 200, 300, 0, 0, 0]),
);
