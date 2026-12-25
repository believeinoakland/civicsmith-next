// The AIs an account that may pay serves, as the catalog has them.

import type * as Accounts from "@civicsmith/slice-ai-accounts";
import type * as Catalog from "@civicsmith/slice-ai-catalog";

/** An AI as an account asks it, where it is said how. */
export type ServingAi = Catalog.AskedAi & { readonly form: NonNullable<Catalog.AskedAi["form"]> };
export const isAsked = (one: Catalog.AskedAi): one is ServingAi => one.form !== null;

/** An account as the catalog is asked of it: its plan and the way it is connected. */
export const onPlan = ({ line, way }: Accounts.AccountToPay): Catalog.OnPlan => ({ plan: line.plan, way });

/** The AIs an account serves, each as it asks it, in its order. */
export function servedBy(catalog: Catalog.CatalogNow, pay: Accounts.AccountToPay): readonly Catalog.AskedAi[] {
  const reached = catalog.asked(onPlan(pay));
  return pay.line.ais.flatMap((id) => reached.find((one) => one.ai === id) ?? []);
}
