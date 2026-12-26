// The world the cases run in: `slice/import-keeping` and this package on it, as the composition root starts them, over
// what stands beneath the family.

import { registerRestingReader } from "@civicsmith/intake-withholding";
import {
  IMPORT_KEEPING_PACKAGE,
  type ImportKeepingStart,
  importsResting,
  startImportKeeping,
} from "@civicsmith/slice-import-keeping";
import { type CasesEnv, startBeneathImport, value } from "@civicsmith/world-imported";
import {
  acceptedFindings,
  IMPORT_ITEMS,
  IMPORT_PACKAGE,
  type ImportStart,
  registerWrittenOn,
  startImport,
  type WrittenOnEdition,
} from "../../contract.ts";

export type Options = {
  /** What both are given in place of what the world gives. */
  readonly start?: Partial<ImportStart & ImportKeepingStart>;
  /** What is done with what import is given before it starts. */
  readonly before?: (start: ImportStart) => void;
  /** What the package above removes with an edition, `null` where none has said: nothing, unless it is given. */
  readonly writtenOn?: WrittenOnEdition | null;
};

export async function world(state: DurableObjectState, env: CasesEnv, options: Options = {}) {
  const w = await startBeneathImport(state, env, {
    packages: [IMPORT_KEEPING_PACKAGE, IMPORT_PACKAGE],
    resting: [IMPORT_KEEPING_PACKAGE],
  });
  const given = { ...w.gives, ...options.start };
  const { held, writing } = value(startImportKeeping({ ...given, ...w.holdsOf(IMPORT_KEEPING_PACKAGE) }));
  const start: ImportStart = {
    ...given,
    ...w.holdsOf(IMPORT_PACKAGE),
    items: w.itemsOf(IMPORT_PACKAGE, IMPORT_ITEMS),
    held,
    writing,
  };
  options.before?.(start);
  const { importing, within } = value(startImport(start));
  const { writtenOn = () => null } = options;
  if (writtenOn !== null) value(registerWrittenOn(within, writtenOn));
  value(registerRestingReader(w.withholding, IMPORT_KEEPING_PACKAGE.name, importsResting(held)));
  await w.open();
  return Object.assign(w, { held, writing, start, importing, within, accepted: acceptedFindings(importing) });
}
