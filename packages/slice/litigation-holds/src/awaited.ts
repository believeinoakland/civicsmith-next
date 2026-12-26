// What this package calls of packages that have only their contracts yet, each by the one stand-in here. Once the package
// named has its code, its item is imported in the stand-in's place, and the stand-in goes; with the last, this file.
import type * as Action from "@civicsmith/slice-action";
import type * as Preparation from "@civicsmith/slice-case-preparation";

/** Stands in for `ACTION_TEXT_MAX` of `slice/action`, with the figures its contract states. */
export const ACTION_TEXT_MAX: typeof Action.ACTION_TEXT_MAX = Object.freeze({ long: 2000, note: 500, name: 200 });

/** What whoever starts this package without `slice/case-preparation` gives in place of its handle. */
export type PreparingStandIn = {
  readonly registerHolds: (holds: Parameters<typeof Preparation.registerPreparationHolds>[1]) => void;
  readonly released: (project: Parameters<typeof Preparation.preparationHoldReleased>[1]) => void;
};
const standing = (handle: Preparation.Preparing) => handle as unknown as PreparingStandIn;
export const registerPreparationHolds: typeof Preparation.registerPreparationHolds = (preparing, holds) => {
  standing(preparing).registerHolds(holds);
  return { ok: true, value: true };
};
export const preparationHoldReleased: typeof Preparation.preparationHoldReleased = (preparing, project) =>
  standing(preparing).released(project);
