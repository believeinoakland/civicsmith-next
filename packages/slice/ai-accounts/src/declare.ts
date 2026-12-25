// What the package declares: its name, ids and tables, the purpose its secrets are sealed under, and its ops with the
// parsers their arguments enter by. A parser judges only that each argument is of its type; what it holds is the op's.
import type {
  ConnectionName,
  GatewayProvider,
  KeyholderLimit,
  ProgramReturned,
  Receipt,
} from "@civicsmith/fleet-keyholder";
import type { AiPart } from "@civicsmith/found-ai-gate";
import type { ProjectId } from "@civicsmith/kernel-authority";
import { declareSecretPurpose, type SecretPurpose } from "@civicsmith/kernel-credentials";
import { declareIdKind, type Id, type IdKind, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import { type AuthoredNature, declareOp, type LookNature, type Op, type Weight } from "@civicsmith/kernel-ops";
import { type HeadScope, type PackageDeclaration, type PackageName, parsePackageName } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { money } from "./money.ts";
import { accept, must, refuse } from "./outcome.ts";
import { byName, day, either, flag, list, oneOf, orNull, type Read, record, text, whole } from "./shapes.ts";
import { TABLES } from "./tables.ts";
import {
  account,
  aiId,
  CHECKS,
  checkAnswer,
  PAID_USES,
  PARTS,
  planId,
  priceLine,
  recipient,
  teamFact,
  USES,
} from "./words.ts";

const named = (name: string): PackageName => must(parsePackageName(name), `the package name ${name}`);

export const PACKAGE_NAME = named("@civicsmith/slice-ai-accounts");

/** The version every write names as its producer. */
// canon:m86wyg — A write names the version of the component that produced it
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

// canon:dcw5xt — An id carries no count and is never issued again
export const AI_ACCOUNT_ID: IdKind<"AIACCT"> = must(declareIdKind("AIACCT", "opaque", null, false), "an account's id");
export const AI_TEST_ID: IdKind<"AITEST"> = must(declareIdKind("AITEST", "opaque", null, false), "a test's id");

// canon:6f95mq — The head: who is asking, what they may see, and the lists every call needs
export const AI_ACCOUNTS_PACKAGE: PackageDeclaration<HeadScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "head",
  tables: TABLES,
  idKinds: Object.freeze([AI_ACCOUNT_ID, AI_TEST_ID]),
  dependsOn: Object.freeze(
    ["grammar", "store", "ops", "members", "authority", "credentials", "scheduler", "instance"].map((name) =>
      named(`@civicsmith/kernel-${name}`),
    ),
  ),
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
type ProjectGiven = Extract<C.OwnerGiven, { readonly kind: "project" }>;
const team = record<{ readonly kind: "team" }>({ kind: kind("team") });
const oneProject = record<ProjectGiven>({ kind: kind("project"), project });
const teamOrProject = either<Exclude<C.OwnerGiven, { readonly kind: "own" }>>(team, oneProject);
const owner = either<C.OwnerGiven>(team, oneProject, record<{ readonly kind: "own" }>({ kind: kind("own") }));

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
  record<Extract<C.SignInFor, { readonly plan: C.AiPlanId }>>({ owner, plan: planId, name: text }),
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

/** The gateway's name for a custom provider the team told it of. One of the gateway's own is asked by other paths than a
 *  team's own AI has. */
const customProvider: Read<GatewayProvider> = (value) =>
  typeof value === "string" && /^custom-[a-z0-9_-]{1,93}$/.test(value) ? (value as GatewayProvider) : undefined;

type OwnGiven = Omit<C.OwnAi, "ai" | "plan" | "recipient" | "result">;
const own = record<OwnGiven>({
  name: text,
  address: text,
  gateway: orNull(customProvider),
  model: account as Read<string>,
  adapter: text,
  host: account as Read<string>,
  developer: account as Read<string>,
  checks: record<C.OwnAi["checks"]>(byName(CHECKS, () => teamFact(checkAnswer))),
  prices: teamFact<readonly C.PriceLine[]>((value) => {
    const lines = list(priceLine, ITEMS_MAX)(value);
    // Amounts of two currencies are never added, so prices in two could never give what a call cost.
    return lines !== undefined && new Set(lines.map((line) => line.price.currency)).size === 1 ? lines : undefined;
  }),
});
const parts = (value: unknown): readonly AiPart[] | undefined => {
  const read = list(oneOf(PARTS), PARTS.length)(value);
  return read === undefined || read.length === 0 ? undefined : read;
};

// ---- ops ----

/** An op as its contract declares it, with how its arguments are read. */
export type Declared<A, T extends JsonValue, Codes extends string, N extends "look" | "authored"> = {
  readonly op: Op<A, T, Codes, N>;
  readonly parse: (input: unknown) => Outcome<A, C.ArgumentsMalformed>;
};

const parser =
  <A>(read: Read<A>) =>
  (input: unknown): Outcome<A, C.ArgumentsMalformed> => {
    const args = read(input);
    return args === undefined ? refuse("arguments_malformed") : accept(args);
  };

// canon:bw2r6f — An act whose rung is not yet assigned is treated as reasoned
const REASONED: Weight = Object.freeze({ rung: "reasoned", neverUndone: false, effectOutside: false });
// canon:1952m5 — An act whose effect cannot be taken back outside the record opens the full dialog, whatever its rung
const SENT_OUTSIDE: Weight = Object.freeze({ rung: "reasoned", neverUndone: false, effectOutside: true });
// canon:fxwaxk — An act with no rung states one of four grounds: machinery, who may act, your own settings, or an observation
const OWN_SETTINGS: Weight = Object.freeze({
  rung: null,
  ground: "own_settings",
  neverUndone: false,
  effectOutside: false,
});

type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
type AnswerOf<O> = O extends Op<infer _A, infer T, infer _C, infer _N> ? T : never;
type CodesOf<O> = O extends Op<infer _A, infer _T, infer Codes, infer _N> ? Codes : never;

/** Declares an act of a member's in their own session. */
function act<O>(name: string, read: Read<ArgsOf<O>>, weight: Weight = REASONED) {
  const parse = parser(read);
  const op = must(
    declareOp<ArgsOf<O>, "one", AnswerOf<O>, CodesOf<O>, AuthoredNature>({
      owner: PACKAGE_NAME,
      name,
      classes: ["interface"],
      applies: "one",
      target: null,
      dryRun: false,
      nature: "authored",
      weight,
      parse: parse as (input: unknown) => Outcome<ArgsOf<O>, CodesOf<O>>,
    }),
    `the op ${name}`,
  );
  return { op, parse };
}

/** Declares a look in a member's session. */
function look<O>(name: string, read: Read<ArgsOf<O>>) {
  const parse = parser(read);
  const op = must(
    declareOp<ArgsOf<O>, "one", AnswerOf<O>, CodesOf<O>, LookNature>({
      owner: PACKAGE_NAME,
      name,
      classes: ["interface"],
      applies: "one",
      target: null,
      dryRun: false,
      nature: "look",
      parse: parse as (input: unknown) => Outcome<ArgsOf<O>, CodesOf<O>>,
    }),
    `the op ${name}`,
  );
  return { op, parse };
}

const checkId = account as unknown as Read<C.CheckId>;
const teamCheckId = account as unknown as Read<C.TeamCheckId>;
const testId = account as unknown as Read<C.AiTestId>;
const nothing = record<Record<never, never>>({});
const onlyAccount = record<{ readonly account: C.AiAccountId }>({ account });
const onOff = record<{ readonly on: boolean }>({ on: flag });
const ofProject = record<{ readonly project: ProjectId | null }>({ project: orNull(project) });
const password = text;

export const OPS = {
  chooseAssistant: act<typeof C.chooseAssistant>(
    "choose_assistant",
    record({ reach: oneOf(["team", "members", "team_and_members", "none"]) }),
  ),
  connectAccount: act<typeof C.connectAccount>(
    "connect_ai_account",
    record({ owner, plan: planId, name: text, password, given, told, limitsTold }),
  ),
  reconnectAccount: act<typeof C.reconnectAccount>(
    "reconnect_ai_account",
    record({ account, password, given, limitsTold }),
  ),
  confirmKeyEntered: act<typeof C.confirmKeyEntered>("confirm_ai_key_entered", onlyAccount),
  beginSignIn: act<typeof C.beginSignIn>(
    "begin_ai_sign_in",
    record({ for: signInFor, way: signInWay, password, told, limitsTold }),
  ),
  finishSignIn: act<typeof C.finishSignIn>("finish_ai_sign_in", brought),
  removeAccount: act<typeof C.removeAccount>("remove_ai_account", onlyAccount),
  switchAccount: act<typeof C.switchAccount>("switch_ai_account", record({ account, on: flag })),
  acceptWarning: act<typeof C.acceptWarning>("accept_ai_warning", record({ account, version: text })),
  setAccountUses: act<typeof C.setAccountUses>(
    "set_ai_account_uses",
    record({
      account,
      uses: record<{ readonly [U in keyof C.AccountUses]: boolean | null }>(byName(PAID_USES, () => orNull(flag))),
    }),
  ),
  switchSuggestions: act<typeof C.switchSuggestions>("switch_ai_suggestions", onOff, OWN_SETTINGS),
  setExploring: act<typeof C.setExploring>(
    "set_ai_exploring",
    record({ account, exploring: oneOf(["no", "ask_every_day", "yes"]) }),
  ),
  answerExploring: act<typeof C.answerExploring>(
    "answer_ai_exploring",
    record({ account, question: text as Read<Id<string>>, day, explore: flag }),
  ),
  setAccountAis: act<typeof C.setAccountAis>("set_ai_account_ais", record({ account, ais: list(aiId, ITEMS_MAX) })),
  openAccount: act<typeof C.openAccount>(
    "open_ai_account",
    record({ account, to: record<C.OpenedTo>({ projects: flag, members: flag }) }),
  ),
  lendAccount: act<typeof C.lendAccount>(
    "lend_ai_account",
    record({ account, project, limit: record<C.LoanLimit>({ per, amount }), toldTheyPay: flag }),
  ),
  endLoan: act<typeof C.endLoan>("end_ai_account_loan", record({ account, project })),
  clearStop: act<typeof C.clearStop>("clear_ai_account_stop", onlyAccount),
  orderAccounts: act<typeof C.orderAccounts>(
    "order_ai_accounts",
    record({ owner, accounts: list(account, ITEMS_MAX) }),
  ),
  rankAccounts: act<typeof C.rankAccounts>(
    "rank_ai_accounts",
    record({ accounts: orNull(list(account, ITEMS_MAX)) }),
    OWN_SETTINGS,
  ),
  addTeamAccount: act<typeof C.addTeamAccount>("add_team_ai_account", record({ project, account })),
  allowAis: act<typeof C.allowAis>("allow_ais", record({ for: teamOrProject, ais: orNull(list(aiId, ITEMS_MAX)) })),
  preferAi: act<typeof C.preferAi>("prefer_ai", record({ ai: orNull(aiId) }), OWN_SETTINGS),
  requireCheck: act<typeof C.requireCheck>(
    "require_ai_check",
    record({ for: owner, check: checkId, required: flag, acceptsExceptions: flag }),
  ),
  writeCheck: act<typeof C.writeCheck>("write_ai_check", record({ words: text })),
  removeCheck: act<typeof C.removeCheck>("remove_ai_check", record({ check: teamCheckId })),
  answerCheck: act<typeof C.answerCheck>(
    "answer_ai_check",
    record({ check: teamCheckId, ai: aiId, answer: checkAnswer, basis: text }),
  ),
  setLimits: act<typeof C.setLimits>("set_ai_account_limits", record({ account, limits: list(limit, ITEMS_MAX) })),
  payPastFree: act<typeof C.payPastFree>("pay_past_free_ai_amount", record({ account, agree: flag })),
  keepFromAi: act<typeof C.keepFromAi>("keep_from_ai", record({ what: teamOrProject, on: flag, reason: orNull(text) })),
  agreeToRecipient: act<typeof C.agreeToRecipient>("agree_to_ai_recipient", recipient, OWN_SETTINGS),
  markAttentionSeen: act<typeof C.markAttentionSeen>(
    "mark_ai_attention_seen",
    record({ items: list(account as unknown as Read<C.AttentionItem>, ITEMS_MAX) }),
    OWN_SETTINGS,
  ),
  saveOwnAi: act<typeof C.saveOwnAi>("save_own_ai", record({ ai: orNull(aiId), own })),
  removeOwnAi: act<typeof C.removeOwnAi>("remove_own_ai", record({ ai: aiId })),
  startTest: act<typeof C.startTest>(
    "start_ai_test",
    record({ ai: aiId, parts, withKey: flag, ceiling: money, named: orNull(text), limitsTold, password }),
  ),
  stopTest: act<typeof C.stopTest>("stop_ai_test", record({ test: testId })),
  sendTestResults: act<typeof C.sendTestResults>(
    "send_ai_test_results",
    record({ test: testId, send: flag }),
    SENT_OUTSIDE,
  ),
  shareCounts: act<typeof C.shareCounts>("share_ai_counts", onOff, SENT_OUTSIDE),
  switchRetests: act<typeof C.switchRetests>("switch_ai_retests", onOff),
  keptFromAi: look<typeof C.keptFromAi>("kept_from_ai", ofProject),
  aiCatalog: look<typeof C.aiCatalog>("ai_catalog", ofProject),
  aiResults: look<typeof C.aiResults>("ai_results", nothing),
  myAi: look<typeof C.myAi>("my_ai", ofProject),
  ownersAi: look<typeof C.ownersAi>("owners_ai", record({ of: teamOrProject })),
  aiChanges: look<typeof C.aiChanges>(
    "ai_changes",
    record({ of: owner, after: orNull(account as unknown as Read<C.ChangesAfter>), limit: whole(1) }),
  ),
  aiUse: look<typeof C.aiUse>(
    "ai_use",
    record({
      of: either<ArgsOf<typeof C.aiUse>["of"]>(
        record<{ readonly kind: "mine" }>({ kind: kind("mine") }),
        record<{ readonly kind: "account"; readonly account: C.AiAccountId }>({ kind: kind("account"), account }),
      ),
      from: day,
      to: day,
    }),
  ),
  aiAttention: look<typeof C.aiAttention>("ai_attention", nothing),
  estimateTest: look<typeof C.estimateTest>("estimate_ai_test", record({ ai: aiId, parts })),
  aiTests: look<typeof C.aiTests>("ai_tests", nothing),
  aiTestHolds: look<typeof C.aiTestHolds>("ai_test_holds", record({ test: testId })),
};
