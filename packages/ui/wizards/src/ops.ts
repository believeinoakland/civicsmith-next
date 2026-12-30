// The ops these screens ask and press, each named once, with its types from its owner's contract.

import type { ownProjects } from "@civicsmith/kernel-authority";
import type {
  finishWizard,
  listScripts,
  readScript,
  scriptsInUse,
  timesFinished,
} from "@civicsmith/slice-wizard-scripts";
import { type OpRef, opRef, type RefOf } from "@civicsmith/ui-shell";

export const OPS: {
  readonly finishWizard: RefOf<typeof finishWizard>;
  readonly listScripts: RefOf<typeof listScripts>;
  readonly ownProjects: RefOf<typeof ownProjects>;
  readonly readScript: RefOf<typeof readScript>;
  readonly scriptsInUse: RefOf<typeof scriptsInUse>;
  readonly timesFinished: RefOf<typeof timesFinished>;
} = {
  finishWizard: opRef<typeof finishWizard>("finish_wizard"),
  listScripts: opRef<typeof listScripts>("list_wizard_scripts"),
  ownProjects: opRef<typeof ownProjects>("own_projects"),
  readScript: opRef<typeof readScript>("read_wizard_script"),
  scriptsInUse: opRef<typeof scriptsInUse>("wizard_scripts_in_use"),
  timesFinished: opRef<typeof timesFinished>("wizard_times_finished"),
};

/** What an op answers. */
export type Answer<Name extends keyof typeof OPS> =
  (typeof OPS)[Name] extends OpRef<infer _A, infer T, infer _C, infer _N> ? T : never;
