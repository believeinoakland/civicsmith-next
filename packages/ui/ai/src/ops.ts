// The ops these screens ask and press, each named once, with its types from its owner's contract.

import type * as review from "@civicsmith/intake-review";
import type * as authority from "@civicsmith/kernel-authority";
import type * as instance from "@civicsmith/kernel-instance";
import type { Op } from "@civicsmith/kernel-ops";
import type * as accounts from "@civicsmith/slice-ai-accounts";
import type * as catalog from "@civicsmith/slice-ai-catalog";
import type * as use from "@civicsmith/slice-ai-use";
import type * as assistant from "@civicsmith/slice-assistant";
import type * as determinations from "@civicsmith/slice-determinations";
import type * as litigationHolds from "@civicsmith/slice-litigation-holds";
import type * as publicRead from "@civicsmith/slice-public-read";
import type * as questionReading from "@civicsmith/slice-question-reading";
import type * as stepsOf from "@civicsmith/slice-steps";
import type * as webSearch from "@civicsmith/slice-web-search";
import type * as entities from "@civicsmith/substrate-entities";
import type * as binding from "@civicsmith/substrate-norm-binding";
import type * as time from "@civicsmith/substrate-time";
import { opRef, type RefOf } from "@civicsmith/ui-shell";

type Owned = Pick<typeof authority, "ownProjects" | "projectStanding"> &
  Pick<typeof instance, "courtNotice" | "teamZone" | "toldOfCourt"> &
  Pick<typeof review, "heldDocument"> &
  Pick<
    typeof assistant,
    | "answerRunWait"
    | "answerTaken"
    | "attendRun"
    | "finds"
    | "judgeAnswer"
    | "quoteRun"
    | "readRun"
    | "runLog"
    | "runProgress"
    | "runs"
    | "setFindAside"
    | "startRun"
    | "stopRun"
    | "testConnection"
  > &
  Pick<typeof determinations, "readDetermination"> &
  Pick<typeof entities, "readEntity"> &
  Pick<typeof binding, "readNorm"> &
  Pick<typeof time, "readEvent"> &
  Pick<typeof litigationHolds, "litigationHolds"> &
  Pick<typeof publicRead, "listCases" | "readCaseWords"> &
  Pick<typeof stepsOf, "steps"> &
  Pick<
    typeof accounts,
    | "acceptWarning"
    | "addTeamAccount"
    | "agreeToRecipient"
    | "aiChanges"
    | "beginKeyStore"
    | "beginSignIn"
    | "clearStop"
    | "confirmKeyEntered"
    | "connectAccount"
    | "endLoan"
    | "finishSignIn"
    | "lendAccount"
    | "openAccount"
    | "orderAccounts"
    | "ownersAi"
    | "payPastFree"
    | "preferAi"
    | "rankAccounts"
    | "reconnectAccount"
    | "removeAccount"
    | "removeKeyStore"
    | "setAccountAis"
    | "setAccountUses"
    | "setExploring"
    | "setLimits"
    | "switchAccount"
    | "switchSuggestions"
    | "teamsKeyStore"
  > &
  Pick<
    typeof catalog,
    | "aiCatalog"
    | "aiResults"
    | "aiTestHolds"
    | "aiTests"
    | "allowAis"
    | "answerCheck"
    | "estimateTest"
    | "keepFromAi"
    | "keepTestResults"
    | "removeCheck"
    | "removeOwnAi"
    | "requireCheck"
    | "saveOwnAi"
    | "sendTestResults"
    | "startTest"
    | "stopTest"
    | "switchRetests"
    | "writeCheck"
  > &
  Pick<
    typeof use,
    | "aiAttention"
    | "aiLooksCost"
    | "aiUse"
    | "answerExploring"
    | "markAttentionSeen"
    | "myAi"
    | "shareCounts"
    | "stopSharingCounts"
  > &
  Pick<typeof questionReading, "readQuestion"> &
  Pick<
    typeof webSearch,
    "beginSearchKey" | "chooseSearch" | "finishSearchKey" | "removeSearchKey" | "searchSettings" | "setTeamSearch"
  >;

export const OPS: { readonly [K in keyof Owned]: RefOf<Owned[K]> } = {
  acceptWarning: opRef("accept_ai_warning"),
  addTeamAccount: opRef("add_team_ai_account"),
  agreeToRecipient: opRef("agree_to_ai_recipient"),
  aiAttention: opRef("ai_attention"),
  aiCatalog: opRef("ai_catalog"),
  aiChanges: opRef("ai_changes"),
  aiLooksCost: opRef("ai_looks_cost"),
  aiResults: opRef("ai_results"),
  aiTestHolds: opRef("ai_test_holds"),
  aiTests: opRef("ai_tests"),
  aiUse: opRef("ai_use"),
  allowAis: opRef("allow_ais"),
  answerCheck: opRef("answer_ai_check"),
  answerExploring: opRef("answer_ai_exploring"),
  answerRunWait: opRef("answer_run_wait"),
  answerTaken: opRef("answer_taken"),
  attendRun: opRef("attend_run"),
  beginKeyStore: opRef("begin_ai_key_store"),
  beginSearchKey: opRef("begin_web_search_key"),
  beginSignIn: opRef("begin_ai_sign_in"),
  chooseSearch: opRef("choose_web_search"),
  clearStop: opRef("clear_ai_account_stop"),
  confirmKeyEntered: opRef("confirm_ai_key_entered"),
  connectAccount: opRef("connect_ai_account"),
  courtNotice: opRef("court_notice"),
  endLoan: opRef("end_ai_account_loan"),
  estimateTest: opRef("estimate_ai_test"),
  finds: opRef("finds"),
  finishSearchKey: opRef("finish_web_search_key"),
  finishSignIn: opRef("finish_ai_sign_in"),
  heldDocument: opRef("held_document"),
  judgeAnswer: opRef("judge_answer"),
  keepFromAi: opRef("keep_from_ai"),
  keepTestResults: opRef("keep_ai_test_results"),
  lendAccount: opRef("lend_ai_account"),
  listCases: opRef("list_cases"),
  litigationHolds: opRef("litigation_holds"),
  markAttentionSeen: opRef("mark_ai_attention_seen"),
  myAi: opRef("my_ai"),
  openAccount: opRef("open_ai_account"),
  orderAccounts: opRef("order_ai_accounts"),
  ownersAi: opRef("owners_ai"),
  ownProjects: opRef("own_projects"),
  payPastFree: opRef("pay_past_free_ai_amount"),
  preferAi: opRef("prefer_ai"),
  projectStanding: opRef("project_standing"),
  quoteRun: opRef("quote_run"),
  rankAccounts: opRef("rank_ai_accounts"),
  readCaseWords: opRef("read_case_words"),
  readDetermination: opRef("read_determination"),
  readEntity: opRef("read_entity"),
  readEvent: opRef("read_event"),
  readNorm: opRef("read_norm"),
  readQuestion: opRef("read_question"),
  readRun: opRef("read_run"),
  reconnectAccount: opRef("reconnect_ai_account"),
  removeAccount: opRef("remove_ai_account"),
  removeCheck: opRef("remove_ai_check"),
  removeKeyStore: opRef("remove_ai_key_store"),
  removeOwnAi: opRef("remove_own_ai"),
  removeSearchKey: opRef("remove_web_search_key"),
  requireCheck: opRef("require_ai_check"),
  runLog: opRef("run_log"),
  runProgress: opRef("run_progress"),
  runs: opRef("runs"),
  saveOwnAi: opRef("save_own_ai"),
  searchSettings: opRef("web_search_settings"),
  sendTestResults: opRef("send_ai_test_results"),
  setAccountAis: opRef("set_ai_account_ais"),
  setAccountUses: opRef("set_ai_account_uses"),
  setExploring: opRef("set_ai_exploring"),
  setFindAside: opRef("set_find_aside"),
  setLimits: opRef("set_ai_account_limits"),
  setTeamSearch: opRef("set_team_web_search"),
  shareCounts: opRef("share_ai_counts"),
  startRun: opRef("start_run"),
  startTest: opRef("start_ai_test"),
  steps: opRef("steps"),
  stopRun: opRef("stop_run"),
  stopSharingCounts: opRef("stop_sharing_ai_counts"),
  stopTest: opRef("stop_ai_test"),
  switchAccount: opRef("switch_ai_account"),
  switchRetests: opRef("switch_ai_retests"),
  switchSuggestions: opRef("switch_ai_suggestions"),
  teamsKeyStore: opRef("teams_ai_key_store"),
  teamZone: opRef("team_zone"),
  testConnection: opRef("test_connection"),
  toldOfCourt: opRef("told_of_court"),
  writeCheck: opRef("write_ai_check"),
};

/** What an op answers, by its name here. */
export type Answer<K extends keyof Owned> = Owned[K] extends Op<infer _A, infer T, infer _C, infer _N> ? T : never;
