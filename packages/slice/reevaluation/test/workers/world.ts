// The world the cases run in: everything this package is built on, really started, with callers known by name; the
// docket, another team's cases and the steps over it; and this package, last.
import { registerRestingReader } from "@civicsmith/intake-withholding";
import { DOCKET_PACKAGE, restingReader as docketResting, startDocket } from "@civicsmith/slice-docket";
import { DOCKET_DOCUMENTS_PACKAGE, startDocketDocuments } from "@civicsmith/slice-docket-documents";
import { DOCKET_SIGNING_ITEMS, DOCKET_SIGNING_PACKAGE, startDocketSigning } from "@civicsmith/slice-docket-signing";
import { IMPORT_PACKAGE, startImport } from "@civicsmith/slice-import";
import { IMPORT_ARRIVALS_PACKAGE, IMPORT_ITEMS, startImportArrivals } from "@civicsmith/slice-import-arrivals";
import { IMPORT_KEEPING_PACKAGE, importsResting, startImportKeeping } from "@civicsmith/slice-import-keeping";
import {
  STEP_WORK,
  STEPS_ITEMS,
  STEPS_PACKAGE,
  startSteps,
  restingReader as stepsResting,
} from "@civicsmith/slice-steps";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { REEVALUATION_ITEMS, REEVALUATION_PACKAGE, startReevaluation } from "../../contract.ts";
import { aboveOf, startBeneath } from "./beneath.ts";
import { value } from "./callers.ts";
import { using } from "./using.ts";

export { actor, at, DUES, id, MINE, TIPS, value } from "./callers.ts";

const PIECES = [
  DOCKET_PACKAGE,
  DOCKET_SIGNING_PACKAGE,
  IMPORT_KEEPING_PACKAGE,
  IMPORT_PACKAGE,
  IMPORT_ARRIVALS_PACKAGE,
  STEPS_PACKAGE,
];

export async function world(state: DurableObjectState, env: CasesEnv) {
  const beneath = await startBeneath(state, env, {
    above: aboveOf([...PIECES, REEVALUATION_PACKAGE]),
    resting: [DOCKET_PACKAGE.name, IMPORT_KEEPING_PACKAGE.name, STEPS_PACKAGE.name],
  });
  const { gives, more, holds, recordOf, workOf, itemsOf, withholding } = beneath;
  const documents = startDocketDocuments({
    ...gives,
    docket: gives.publicDocket,
    record: recordOf(DOCKET_DOCUMENTS_PACKAGE),
  });
  const docket = value(
    startDocket({
      ...gives,
      ...holds(DOCKET_PACKAGE),
      record: recordOf(DOCKET_PACKAGE),
      documents,
      docket: gives.publicDocket,
    }),
  );
  value(registerRestingReader(withholding, DOCKET_PACKAGE.name, docketResting(docket)));
  const signing = value(
    startDocketSigning({
      ...gives,
      ...holds(DOCKET_SIGNING_PACKAGE),
      record: recordOf(DOCKET_SIGNING_PACKAGE),
      items: itemsOf(DOCKET_SIGNING_PACKAGE, DOCKET_SIGNING_ITEMS),
      docket,
    }),
  );
  const both = { ...gives, ...more };
  const { held, writing } = value(
    startImportKeeping({
      ...both,
      ...holds(IMPORT_KEEPING_PACKAGE),
      record: recordOf(IMPORT_KEEPING_PACKAGE),
    }),
  );
  const { importing, within } = value(
    startImport({
      ...both,
      ...holds(IMPORT_PACKAGE),
      record: recordOf(IMPORT_PACKAGE),
      held,
      writing,
    }),
  );
  value(
    startImportArrivals({
      ...both,
      ...holds(IMPORT_ARRIVALS_PACKAGE),
      items: itemsOf(IMPORT_ARRIVALS_PACKAGE, IMPORT_ITEMS),
      held,
      writing,
      within,
    }),
  );
  value(registerRestingReader(withholding, IMPORT_KEEPING_PACKAGE.name, importsResting(held)));
  const steps = value(
    startSteps({
      ...both,
      ...holds(STEPS_PACKAGE),
      record: recordOf(STEPS_PACKAGE),
      work: workOf(STEPS_PACKAGE, [STEP_WORK]),
      items: itemsOf(STEPS_PACKAGE, STEPS_ITEMS),
    }),
  );
  value(registerRestingReader(withholding, STEPS_PACKAGE.name, stepsResting(steps)));
  const own = holds(REEVALUATION_PACKAGE);
  const reevaluating = value(
    startReevaluation({
      ...both,
      ...own,
      record: recordOf(REEVALUATION_PACKAGE),
      items: itemsOf(REEVALUATION_PACKAGE, REEVALUATION_ITEMS),
      published: gives.publicDocket,
      docket,
      signing,
      importing,
      steps,
    }),
  );
  await beneath.open();
  return { ...beneath, ...using(beneath), docket, signing, reevaluating };
}
export type World = Awaited<ReturnType<typeof world>>;
