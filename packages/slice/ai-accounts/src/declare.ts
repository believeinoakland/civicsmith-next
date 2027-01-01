// What the package declares: its ids and tables, the purposes its secrets are sealed under, and its ops with the parsers
// their arguments enter by. A parser judges only that each argument is of its type; what it holds is the op's.
import type { ConnectionName, KeyholderLimit, ProgramReturned, Receipt } from "@civicsmith/fleet-keyholder";
import type { ProjectId } from "@civicsmith/kernel-authority";
import { declareSecretPurpose, type SecretPurpose } from "@civicsmith/kernel-credentials";
import { declareIdKind, type IdKind } from "@civicsmith/kernel-grammar";
import type { HeadScope, PackageDeclaration } from "@civicsmith/kernel-store";
import type * as Catalog from "@civicsmith/slice-ai-catalog";
import type * as C from "../contract.ts";
import { money } from "./money.ts";
import { named, PACKAGE_NAME } from "./names.ts";
import { act, look, OWN_SETTINGS, REVERSIBLE, TERMINAL } from "./ops.ts";
import { must } from "./outcome.ts";
import { byName, either, flag, list, oneOf, orNull, type Read, record, text, whole } from "./shapes.ts";
import { TABLES } from "./tables.ts";
import { account, aiId, PAID_USES, planId, recipient, USES } from "./words.ts";

// canon:dcw5xt — An id carries no count and is never issued again
export const AI_ACCOUNT_ID: IdKind<"AIACCT"> = must(declareIdKind("AIACCT", "opaque", null, false), "an account's id");

// canon:6f95mq — The head: who is asking, what they may see, and the lists every call needs
export const AI_ACCOUNTS_PACKAGE: PackageDeclaration<HeadScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "head",
  tables: TABLES,
  idKinds: Object.freeze([AI_ACCOUNT_ID]),
  dependsOn: Object.freeze([
    ...["grammar", "store", "ops", "members", "authority", "credentials", "scheduler"].map((name) =>
      named(`@civicsmith/kernel-${name}`),
    ),
    named("@civicsmith/slice-ai-catalog"),
  ]),
}) as PackageDeclaration<HeadScope>;

// canon:1yvbjm — The member's account is kept as a secret and used only for their own questions
export const AI_PROGRAM_SIGN_IN_PURPOSE: SecretPurpose = must(
  declareSecretPurpose(PACKAGE_NAME, "ai_program_sign_in", ["interface", "assistant", "scheduler"]),
  "the purpose of what opens a sign-in in a provider's program",
);

// canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
export const AI_PROGRAM_LOAN_PURPOSE: SecretPurpose = must(
  declareSecretPurpose(PACKAGE_NAME, "ai_program_loan", ["interface", "assistant", "scheduler"]),
  "the purpose of the same for those an account is lent to",
);

// ---- arguments ----

/** The most items one argument lists. */
const ITEMS_MAX = 1000;

const project = text as Read<ProjectId>;
const kind = <K extends string>(word: K): Read<K> => oneOf([word]);
type ProjectGiven = Extract<Catalog.OwnerGiven, { readonly kind: "project" }>;
const team = record<{ readonly kind: "team" }>({ kind: kind("team") });
const oneProject = record<ProjectGiven>({ kind: kind("project"), project });
const teamOrProject = either<Exclude<Catalog.OwnerGiven, { readonly kind: "own" }>>(team, oneProject);
const owner = either<Catalog.OwnerGiven>(team, oneProject, record<{ readonly kind: "own" }>({ kind: kind("own") }));

const given = either<C.ConnectionGiven>(
  record<{ readonly way: "key" | "key_at_gateway" }>({
    way: oneOf(["key", "key_at_gateway"]),
  }) as Read<C.ConnectionGiven>,
  record<{ readonly way: "federated"; readonly name: string }>({
    way: kind("federated"),
    name: account as Read<string>,
  }),
  record<{ readonly way: "reference"; readonly reference: C.SecretReference }>({
    way: kind("reference"),
    reference: record<C.SecretReference>({ store: account as Read<string>, name: account as Read<string> }),
  }),
  record<{ readonly way: "built_in" }>({ way: kind("built_in") }),
);
const told = list(recipient, 100);
const limitsTold = list(text as Read<KeyholderLimit>, 100);
const signInFor = either<C.SignInFor>(
  record<Extract<C.SignInFor, { readonly plan: Catalog.AiPlanId }>>({ owner, plan: planId, name: text }),
  record<Extract<C.SignInFor, { readonly account: C.AiAccountId }>>({ account }),
);

const signInWay = oneOf<C.SignInWay>(["program", "program_key", "keyholder", "keyholder_token"]);
const brought = either<C.SignInBrought>(
  record<Extract<C.SignInBrought, { readonly signIn: C.SignInId }>>({
    signIn: account as unknown as Read<C.SignInId>,
  }),
  record<Extract<C.SignInBrought, { readonly inProgram: ProgramReturned["signIn"] }>>({
    inProgram: account as unknown as Read<ProgramReturned["signIn"]>,
  }),
  record<Extract<C.SignInBrought, { readonly receipt: Receipt }>>({
    connection: account as unknown as Read<ConnectionName>,
    receipt: text as Read<Receipt>,
  }),
);

const count: Read<number> = (value) => (typeof value === "number" && Number.isFinite(value) ? value : undefined);
const amount = either<C.Amount>(
  record<Extract<C.Amount, { readonly in: "money" }>>({ in: kind("money"), most: money }),
  record<Exclude<C.Amount, { readonly in: "money" }>>({ in: oneOf(["tokens", "calls"]), most: count }),
);
const per = oneOf<C.AccountLimit["per"]>(["day", "month"]);
const limit = record<C.AccountLimit>({
  covers: either<C.AccountLimit["covers"]>(kind("all"), oneOf(USES)),
  counts: oneOf(["everyone", "each_member"]),
  per,
  amount,
  does: oneOf(["stop", "alert"]),
});

// ---- ops ----

// canon:7gsw18 — Connect an AI
const CONNECTS = [REVERSIBLE, true] as const;

const onlyAccount = record<{ readonly account: C.AiAccountId }>({ account });
const nothing = record<Record<string, never>>({});
const onOff = record<{ readonly on: boolean }>({ on: flag });

export const OPS = {
  chooseAssistant: act<typeof C.chooseAssistant>(
    "choose_assistant",
    record({ reach: oneOf(["team", "members", "team_and_members", "none"]) }),
    TERMINAL,
  ),
  connectAccount: act<typeof C.connectAccount>(
    "connect_ai_account",
    record({ owner, plan: planId, name: text, given, told, limitsTold }),
    ...CONNECTS,
  ),
  reconnectAccount: act<typeof C.reconnectAccount>(
    "reconnect_ai_account",
    record({ account, given, limitsTold }),
    ...CONNECTS,
  ),
  confirmKeyEntered: act<typeof C.confirmKeyEntered>("confirm_ai_key_entered", onlyAccount, REVERSIBLE),
  teamsKeyStore: look<typeof C.teamsKeyStore>("teams_ai_key_store", nothing),
  beginKeyStore: act<typeof C.beginKeyStore>("begin_ai_key_store", nothing, ...CONNECTS),
  removeKeyStore: act<typeof C.removeKeyStore>("remove_ai_key_store", nothing, TERMINAL, true),
  beginSignIn: act<typeof C.beginSignIn>(
    "begin_ai_sign_in",
    record({ for: signInFor, way: signInWay, told, limitsTold }),
    ...CONNECTS,
  ),
  finishSignIn: act<typeof C.finishSignIn>("finish_ai_sign_in", brought, REVERSIBLE),
  removeAccount: act<typeof C.removeAccount>("remove_ai_account", onlyAccount, TERMINAL),
  switchAccount: act<typeof C.switchAccount>("switch_ai_account", record({ account, on: flag }), REVERSIBLE),
  acceptWarning: act<typeof C.acceptWarning>("accept_ai_warning", record({ account, version: text }), REVERSIBLE),
  setAccountUses: act<typeof C.setAccountUses>(
    "set_ai_account_uses",
    record({
      account,
      uses: record<{ readonly [U in keyof C.AccountUses]: boolean | null }>(byName(PAID_USES, () => orNull(flag))),
    }),
    REVERSIBLE,
  ),
  switchSuggestions: act<typeof C.switchSuggestions>("switch_ai_suggestions", onOff, OWN_SETTINGS),
  setExploring: act<typeof C.setExploring>(
    "set_ai_exploring",
    record({ account, exploring: oneOf(["no", "ask_every_day", "yes"]) }),
    REVERSIBLE,
  ),
  setAccountAis: act<typeof C.setAccountAis>(
    "set_ai_account_ais",
    record({ account, ais: list(aiId, ITEMS_MAX) }),
    REVERSIBLE,
  ),
  openAccount: act<typeof C.openAccount>(
    "open_ai_account",
    record({ account, to: record<C.OpenedTo>({ projects: flag, members: flag }) }),
    REVERSIBLE,
  ),
  lendAccount: act<typeof C.lendAccount>(
    "lend_ai_account",
    record({ account, project, limit: record<C.LoanLimit>({ per, amount }), toldTheyPay: flag }),
    REVERSIBLE,
  ),
  endLoan: act<typeof C.endLoan>("end_ai_account_loan", record({ account, project }), REVERSIBLE),
  clearStop: act<typeof C.clearStop>("clear_ai_account_stop", onlyAccount, REVERSIBLE),
  orderAccounts: act<typeof C.orderAccounts>(
    "order_ai_accounts",
    record({ owner, accounts: list(account, ITEMS_MAX) }),
    REVERSIBLE,
  ),
  rankAccounts: act<typeof C.rankAccounts>(
    "rank_ai_accounts",
    record({ accounts: orNull(list(account, ITEMS_MAX)) }),
    OWN_SETTINGS,
  ),
  addTeamAccount: act<typeof C.addTeamAccount>("add_team_ai_account", record({ project, account }), REVERSIBLE),
  preferAi: act<typeof C.preferAi>("prefer_ai", record({ ai: orNull(aiId) }), OWN_SETTINGS),
  setLimits: act<typeof C.setLimits>(
    "set_ai_account_limits",
    record({ account, limits: list(limit, ITEMS_MAX) }),
    REVERSIBLE,
  ),
  payPastFree: act<typeof C.payPastFree>("pay_past_free_ai_amount", record({ account, agree: flag }), REVERSIBLE),
  agreeToRecipient: act<typeof C.agreeToRecipient>("agree_to_ai_recipient", recipient, OWN_SETTINGS),
  ownersAi: look<typeof C.ownersAi>("owners_ai", record({ of: teamOrProject })),
  aiChanges: look<typeof C.aiChanges>(
    "ai_changes",
    record({ of: owner, after: orNull(account as unknown as Read<C.ChangesAfter>), limit: whole(1) }),
  ),
};
