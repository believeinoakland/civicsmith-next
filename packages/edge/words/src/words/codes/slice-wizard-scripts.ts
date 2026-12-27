// The words of `slice/wizard-scripts`'s codes.

import type * as WizardScripts from "@civicsmith/slice-wizard-scripts";
import { type At, type Codes, vocabulary } from "../../bind.ts";

export const wizardScripts = vocabulary<Codes<WizardScripts.ScriptState>>()({
  awaiting: "From another team, not approved yet",
  draft: "Draft",
  in_use: "In use",
  retired: "Retired",
});
export const wizardScriptsShown = vocabulary<Codes<WizardScripts.ScriptsShown>>()({
  in_use: "In use",
  drafts: "Drafts",
  awaiting: "Waiting for approval",
  retired: "Retired",
});
export const wizardScriptsBeginning = vocabulary<Codes<At<WizardScripts.ScriptBeginning, "how">>>()({
  recorded: "Recorded by a member",
  revised: "Changed from an earlier version",
  copied: "Copied from another wizard of your team's",
  copied_from_civicsmith: "Copied from one of Civicsmith's",
  taken_in: "Brought in from another team",
  proposed: "Taken up from a proposal",
});
export const wizardScriptsUsed = vocabulary<Codes<At<WizardScripts.VersionHead, "used">>>()({
  now: "In use now",
  once: "Used earlier",
  never: "Never used",
});
export const wizardScriptsAct = vocabulary<Codes<At<WizardScripts.ScriptAct, "did">>>()({
  recorded: "Recorded",
  revised: "Changed",
  copied: "Copied",
  taken_in: "Brought in",
  proposal_taken_up: "Taken up from a proposal",
  approved: "Approved",
  used: "Put in use",
  retired: "Retired",
  shared: "Shared",
  text_expunged: "Words were removed for good.",
});
export const wizardScriptsFault = vocabulary<Codes<WizardScripts.ScriptFaultCode>>()({
  screen_unknown: "This step is on a screen that Civicsmith doesn't have.",
  act_unknown: "This step leads to an act that Civicsmith doesn't have.",
  step_unexplained: "This step doesn't say what it is, or why it is needed.",
  step_concludes: "This step offers words where the member alone has to judge.",
  trip_unknown: "This step leads to a wizard that isn't offered.",
  trip_never_returns: "This side trip leads back to this same script.",
});
