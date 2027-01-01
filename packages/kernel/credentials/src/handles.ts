// The handle of each of credentials' ops: who it admits, what it is and what it weighs, and the parser its arguments
// enter by. The contract binds each; `startCredentials` provides their handlers.
import { shapes } from "@civicsmith/kernel-ops";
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
  parse: args.unknownArgs("handle", "password", "computer", "device", "browser"),
});

// canon:b6rdve — A member sees where they are signed in, can end each, and is told once of a browser not seen before
export const signIns: typeof C.signIns = lookOp({
  name: "sign_ins",
  classes: SESSION,
  parse: args.noArgs,
});

// canon:b6rdve — A member sees where they are signed in, can end each, and is told once of a browser not seen before
export const endSignIn: typeof C.endSignIn = authoredOp({
  name: "end_sign_in",
  classes: SESSION,
  weight: OWN_SETTINGS,
  parse: args.sessionArg,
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
  asksPassword: true,
  parse: args.memberArg,
});

// canon:2dn2ej — An administrator's powers over membership
export const withdrawResetLink: typeof C.withdrawResetLink = authoredOp({
  name: "withdraw_reset_link",
  classes: SESSION,
  weight: WHO_MAY_ACT,
  parse: args.memberArg,
});

export const administratorLinksUsed: typeof C.administratorLinksUsed = lookOp({
  name: "administrator_links_used",
  classes: SESSION,
  parse: args.rosterArgs,
});

export const resetPassword: typeof C.resetPassword = authoredOp({
  name: "reset_password",
  classes: STRANGER,
  weight: OWN_SETTINGS,
  parse: args.unknownArgs("link", "password", "browser"),
});

export const issueRecoveryCodes: typeof C.issueRecoveryCodes = authoredOp({
  name: "issue_recovery_codes",
  classes: SESSION,
  weight: OWN_SETTINGS,
  asksPassword: true,
  parse: args.noArgs,
});

// canon:btggfk — Recovery codes
export const recoveryCodesLeft: typeof C.recoveryCodesLeft = lookOp({
  name: "recovery_codes_left",
  classes: SESSION,
  parse: args.noArgs,
});

// canon:btggfk — Recovery codes
export const twoHoldRecoveryCodes: typeof C.twoHoldRecoveryCodes = lookOp({
  name: "two_hold_recovery_codes",
  classes: SESSION,
  parse: args.noArgs,
});

export const recover: typeof C.recover = authoredOp({
  name: "recover",
  classes: STRANGER,
  weight: OWN_SETTINGS,
  parse: args.unknownArgs("handle", "code", "password"),
});

// ---- how hard the team is being tried ----

// canon:pe24m0 — Security
export const securityPeriod: typeof C.securityPeriod = lookOp({
  name: "security_period",
  classes: SESSION,
  parse: args.periodArgs,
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
  asksPassword: ({ status }) => status === "approved",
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
  model: {
    purpose: "Check whether a signature under a member's signing key would be accepted as theirs now, and if not, why.",
    args: shapes.record("The member and the key.", {
      member: shapes.text("The member's handle."),
      key: shapes.text("The bare base64 of the public key."),
    }),
  },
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

const YOUR_RUN = shapes.record("Your run.", { run: shapes.text("The run's id, 16 hexadecimal characters.") });

// canon:fxg4qc — Every AI run starts at a member's act, with four exceptions
export const openRun: typeof C.openRun = authoredOp({
  name: "open_run",
  classes: SESSION,
  weight: WHO_MAY_ACT,
  parse: args.openRunArgs,
});

export const runOf: typeof C.runOf = lookOp({
  name: "run_of",
  classes: ["interface", "assistant"],
  parse: args.runArg,
  model: { purpose: "Read your own run: what it is over, when it opened and whether it is closed.", args: YOUR_RUN },
});

// canon:r5nsz0 — A run is driven and closed only by its principal
export const closeRun: typeof C.closeRun = proposeOp({
  name: "close_run",
  classes: ["interface", "assistant"],
  parse: args.runArg,
  model: { purpose: "Close your own run when its work is done. Nothing more can be done under it.", args: YOUR_RUN },
});
