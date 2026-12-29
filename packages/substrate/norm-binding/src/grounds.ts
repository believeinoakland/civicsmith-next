// One ground on which a norm may bind a body by itself.
import type * as C from "../contract.ts";

/** What the answer names, and whether it holds on the date, or why that can't be told. */
export type Ground = {
  readonly basis: C.BindingBasis;
  readonly holds: boolean;
  readonly unsure: C.BindingUndetermined | null;
};
