// The handle of each of credentials' ops: who it admits, what it is and what it weighs, and the parser its arguments
// enter by. The contract binds each; `startCredentials` provides their handlers.
import type * as C from "../contract.ts";
import * as args from "./args.ts";
import { authoredOp, lookOp, OWN_SETTINGS, proposeOp, WHO_MAY_ACT } from "./declare.ts";

const SESSION = ["interface"] as const;
const STRANGER = ["stranger"] as const;

// ---- sessions and passwords ----

export const signIn: typeof C.signIn = authoredOp({
  name: "sign_in",
  classes: STRANGER,
  weight: OWN_SETTINGS,
  parse: args.unknownArgs("handle", "password"),
});

export const signOut: typeof C.signOut = authoredOp({
  name: "sign_out",
  classes: SESSION,
  weight: OWN_SETTINGS,
  parse: args.noArgs,
});

export const signOutEverywhere: typeof C.signOutEverywhere = authoredOp({
  name: "sign_out_everywhere",
  classes: SESSION,
  weight: OWN_SETTINGS,
  parse: args.noArgs,
});

export const changePassword: typeof C.changePassword = authoredOp({
  name: "change_password",
  classes: SESSION,
  weight: OWN_SETTINGS,
  parse: args.unknownArgs("current", "password"),
});

// canon:2dn2ej — An administrator's powers over membership
export const issueResetLink: typeof C.issueResetLink = authoredOp({
  name: "issue_reset_link",
  classes: SESSION,
  weight: WHO_MAY_ACT,
  parse: args.memberArg,
});

// canon:2dn2ej — An administrator's powers over membership
export const withdrawResetLink: typeof C.withdrawResetLink = authoredOp({
  name: "withdraw_reset_link",
  classes: SESSION,
  weight: WHO_MAY_ACT,
  parse: args.memberArg,
});

export const resetPassword: typeof C.resetPassword = authoredOp({
  name: "reset_password",
  classes: STRANGER,
  weight: OWN_SETTINGS,
  parse: args.unknownArgs("link", "password"),
});

export const issueRecoveryCodes: typeof C.issueRecoveryCodes = authoredOp({
  name: "issue_recovery_codes",
  classes: SESSION,
  weight: OWN_SETTINGS,
  parse: args.noArgs,
});

// canon:btggfk — Recovery codes
export const recoveryCodesLeft: typeof C.recoveryCodesLeft = lookOp({
  name: "recovery_codes_left",
  classes: SESSION,
  parse: args.noArgs,
});

export const recover: typeof C.recover = authoredOp({
  name: "recover",
  classes: STRANGER,
  weight: OWN_SETTINGS,
  parse: args.unknownArgs("handle", "code", "password"),
});

// ---- signing keys ----

export const registerOwnKey: typeof C.registerOwnKey = authoredOp({
  name: "register_own_key",
  classes: SESSION,
  weight: WHO_MAY_ACT,
  parse: args.unknownArgs("key"),
});

// canon:hsk2aa — The operator's bearer token may still do some custodial acts, recorded as the operator's
export const registerMemberKey: typeof C.registerMemberKey = authoredOp({
  name: "register_member_key",
  classes: ["operator"],
  weight: WHO_MAY_ACT,
  parse: args.memberAndKey,
});

export const revokeOwnKey: typeof C.revokeOwnKey = authoredOp({
  name: "revoke_own_key",
  classes: SESSION,
  weight: WHO_MAY_ACT,
  parse: args.keyArg,
});

// canon:hsk2aa — The operator's bearer token may still do some custodial acts, recorded as the operator's
export const setKeyStatus: typeof C.setKeyStatus = authoredOp({
  name: "set_key_status",
  classes: ["interface", "operator"],
  weight: WHO_MAY_ACT,
  parse: args.keyStatusArgs,
});

export const keyRoster: typeof C.keyRoster = lookOp({
  name: "key_roster",
  classes: SESSION,
  parse: args.rosterArgs,
});

export const keyStanding: typeof C.keyStanding = lookOp({
  name: "key_standing",
  classes: ["interface", "assistant", "scheduler", "operator"],
  parse: args.standingArgs,
});

// ---- AI credentials ----

// canon:b9vgvb — Minting a credential for the assistant is a member's act, never an AI's
export const mintAiCredential: typeof C.mintAiCredential = authoredOp({
  name: "mint_ai_credential",
  classes: SESSION,
  weight: WHO_MAY_ACT,
  parse: args.mintArgs,
});

export const revokeAiCredential: typeof C.revokeAiCredential = authoredOp({
  name: "revoke_ai_credential",
  classes: SESSION,
  weight: WHO_MAY_ACT,
  parse: args.credentialArg,
});

export const aiCredentials: typeof C.aiCredentials = lookOp({
  name: "ai_credentials",
  classes: SESSION,
  parse: args.noArgs,
});

// ---- runs ----

export const openRun: typeof C.openRun = proposeOp({
  name: "open_run",
  classes: ["assistant"],
  parse: args.contextArg,
});

export const runOf: typeof C.runOf = lookOp({
  name: "run_of",
  classes: ["interface", "assistant"],
  parse: args.runArg,
});

// canon:r5nsz0 — A run is driven and closed only by its principal
export const closeRun: typeof C.closeRun = proposeOp({
  name: "close_run",
  classes: ["interface", "assistant"],
  parse: args.runArg,
});
