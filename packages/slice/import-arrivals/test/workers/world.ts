// The world the cases run in: `slice/import-keeping`, `slice/import` and this package on them, as the composition root
// starts them, over what stands beneath the family.

import { registerRestingReader } from "@civicsmith/intake-withholding";
import {
  acceptedFindings,
  IMPORT_PACKAGE,
  type ImportStart,
  registerWrittenOn,
  startImport,
} from "@civicsmith/slice-import";
import {
  IMPORT_KEEPING_PACKAGE,
  type ImportKeepingStart,
  importsResting,
  startImportKeeping,
} from "@civicsmith/slice-import-keeping";
import { type CasesEnv, startBeneathImport, value } from "@civicsmith/world-imported";
import {
  IMPORT_ARRIVALS_PACKAGE,
  IMPORT_ITEMS,
  type ImportArrivalsStart,
  startImportArrivals,
} from "../../contract.ts";

export type Options = {
  /** What the three are given in place of what the world gives. */
  readonly start?: Partial<ImportArrivalsStart & ImportStart & ImportKeepingStart>;
  /** What is done with what this package is given before it starts. */
  readonly before?: (start: ImportArrivalsStart) => void;
};

export async function world(state: DurableObjectState, env: CasesEnv, options: Options = {}) {
  const w = await startBeneathImport(state, env, {
    packages: [IMPORT_KEEPING_PACKAGE, IMPORT_PACKAGE, IMPORT_ARRIVALS_PACKAGE],
    resting: [IMPORT_KEEPING_PACKAGE],
  });
  const given = { ...w.gives, ...options.start };
  const { held, writing } = value(startImportKeeping({ ...given, ...w.holdsOf(IMPORT_KEEPING_PACKAGE) }));
  const { importing, within } = value(startImport({ ...given, ...w.holdsOf(IMPORT_PACKAGE), held, writing }));
  // Nothing is written on an edition above here.
  value(registerWrittenOn(within, () => null));
  const start: ImportArrivalsStart = {
    ...given,
    ...w.holdsOf(IMPORT_ARRIVALS_PACKAGE),
    items: w.itemsOf(IMPORT_ARRIVALS_PACKAGE, IMPORT_ITEMS),
    held,
    writing,
    within,
  };
  options.before?.(start);
  const arrivals = value(startImportArrivals(start));
  value(registerRestingReader(w.withholding, IMPORT_KEEPING_PACKAGE.name, importsResting(held)));
  await w.open();
  return Object.assign(w, { held, writing, start, importing, arrivals, accepted: acceptedFindings(importing) });
}
