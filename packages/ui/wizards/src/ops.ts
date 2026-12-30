// The ops these screens ask and press, each named once, with its types from its owner's contract.

import type { ownProjects } from "@civicsmith/kernel-authority";
import type {
  approveScript,
  copyScript,
  expungeScriptWords,
  finishWizard,
  listScripts,
  readScript,
  recordScript,
  retireScript,
  reviseScript,
  scriptHistory,
  scriptsInUse,
  scriptVersions,
  shareScript,
  takeInScript,
  timesFinished,
  useScript,
} from "@civicsmith/slice-wizard-scripts";
import { type Arguments, type OpRef, opRef, type RefOf } from "@civicsmith/ui-shell";

export const OPS: {
  readonly approveScript: RefOf<typeof approveScript>;
  readonly copyScript: RefOf<typeof copyScript>;
  readonly expungeScriptWords: RefOf<typeof expungeScriptWords>;
  readonly finishWizard: RefOf<typeof finishWizard>;
  readonly listScripts: RefOf<typeof listScripts>;
  readonly ownProjects: RefOf<typeof ownProjects>;
  readonly readScript: RefOf<typeof readScript>;
  readonly recordScript: RefOf<typeof recordScript>;
  readonly retireScript: RefOf<typeof retireScript>;
  readonly reviseScript: RefOf<typeof reviseScript>;
  readonly scriptHistory: RefOf<typeof scriptHistory>;
  readonly scriptsInUse: RefOf<typeof scriptsInUse>;
  readonly scriptVersions: RefOf<typeof scriptVersions>;
  readonly shareScript: RefOf<typeof shareScript>;
  readonly takeInScript: RefOf<typeof takeInScript>;
  readonly timesFinished: RefOf<typeof timesFinished>;
  readonly useScript: RefOf<typeof useScript>;
} = {
  approveScript: opRef<typeof approveScript>("approve_wizard_script"),
  copyScript: opRef<typeof copyScript>("copy_wizard_script"),
  expungeScriptWords: opRef<typeof expungeScriptWords>("expunge_wizard_script_words"),
  finishWizard: opRef<typeof finishWizard>("finish_wizard"),
  listScripts: opRef<typeof listScripts>("list_wizard_scripts"),
  ownProjects: opRef<typeof ownProjects>("own_projects"),
  readScript: opRef<typeof readScript>("read_wizard_script"),
  recordScript: opRef<typeof recordScript>("record_wizard_script"),
  retireScript: opRef<typeof retireScript>("retire_wizard_script"),
  reviseScript: opRef<typeof reviseScript>("revise_wizard_script"),
  scriptHistory: opRef<typeof scriptHistory>("wizard_script_history"),
  scriptsInUse: opRef<typeof scriptsInUse>("wizard_scripts_in_use"),
  scriptVersions: opRef<typeof scriptVersions>("wizard_script_versions"),
  shareScript: opRef<typeof shareScript>("share_wizard_script"),
  takeInScript: opRef<typeof takeInScript>("take_in_wizard_script"),
  timesFinished: opRef<typeof timesFinished>("wizard_times_finished"),
  useScript: opRef<typeof useScript>("use_wizard_script"),
};

/** What an op answers. */
export type Answer<Name extends keyof typeof OPS> =
  (typeof OPS)[Name] extends OpRef<infer _A, infer T, infer _C, infer _N> ? T : never;
/** What an op takes, as a screen gives it. */
export type Taken<Name extends keyof typeof OPS> =
  (typeof OPS)[Name] extends OpRef<infer A, infer _T, infer _C, infer _N> ? Arguments<A> : never;
