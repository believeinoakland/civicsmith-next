// The ops these screens ask and press, each named once, with its types from its owner's contract.

import type * as gathering from "@civicsmith/intake-gathering";
import type * as review from "@civicsmith/intake-review";
import type * as text from "@civicsmith/intake-text";
import type * as authority from "@civicsmith/kernel-authority";
import type * as credentials from "@civicsmith/kernel-credentials";
import type * as instance from "@civicsmith/kernel-instance";
import type * as members from "@civicsmith/kernel-members";
import type * as provenance from "@civicsmith/kernel-provenance";
import type * as action from "@civicsmith/slice-action";
import type * as actionDates from "@civicsmith/slice-action-dates";
import type * as aiAccounts from "@civicsmith/slice-ai-accounts";
import type * as citing from "@civicsmith/slice-citing";
import type * as content from "@civicsmith/slice-content";
import type * as contradictionActs from "@civicsmith/slice-contradiction-acts";
import type * as escalation from "@civicsmith/slice-escalation";
import type * as find from "@civicsmith/slice-find";
import type * as followReadings from "@civicsmith/slice-follow-readings";
import type * as following from "@civicsmith/slice-following";
import type * as guides from "@civicsmith/slice-guides";
import type * as importArrivals from "@civicsmith/slice-import-arrivals";
import type * as inquiry from "@civicsmith/slice-inquiry";
import type * as operations from "@civicsmith/slice-operations";
import type * as projectJournal from "@civicsmith/slice-project-journal";
import type * as projects from "@civicsmith/slice-projects";
import type * as publicRead from "@civicsmith/slice-public-read";
import type * as questionReading from "@civicsmith/slice-question-reading";
import type * as registerImports from "@civicsmith/slice-register-imports";
import type * as reviewCopies from "@civicsmith/slice-review-copies";
import type * as standingActs from "@civicsmith/slice-standing-acts";
import type * as steps from "@civicsmith/slice-steps";
import type * as understanding from "@civicsmith/slice-understanding";
import type * as watches from "@civicsmith/slice-watches";
import type * as obligations from "@civicsmith/substrate-obligations";
import type * as feed from "@civicsmith/ui-feed";
import { type Arguments, type OpRef, opRef, type RefOf } from "@civicsmith/ui-shell";

type Owned = Pick<
  typeof authority,
  | "agreeOwner"
  | "answerRequest"
  | "createProject"
  | "directory"
  | "joinProject"
  | "ownProjects"
  | "participants"
  | "requestToJoin"
  | "roster"
  | "voteOwnerRemoval"
  | "withdrawRequest"
> &
  Pick<
    typeof instance,
    | "courtNotice"
    | "deadlineRules"
    | "heldPlaces"
    | "recordsHelp"
    | "instanceReport"
    | "placesToTurnTo"
    | "teamDescription"
    | "toldOfCourt"
  > &
  Pick<typeof members, "confirmExpertise" | "invitations" | "membersByHandle" | "voteAdministratorRemoval"> &
  Pick<typeof provenance, "determineAuthority"> &
  Pick<typeof gathering, "retryCaptureRequest" | "takeOverCaptureRequest"> &
  Pick<typeof review, "heldCaptures" | "heldDocument"> &
  Pick<typeof text, "readText"> &
  Pick<typeof actionDates, "actionsAtAGlance" | "remindMe" | "settleClock"> &
  Pick<typeof citing, "adoptNewerCopy" | "keepCited" | "newerCopiesNoticed"> &
  Pick<typeof content, "readContent"> &
  Pick<typeof contradictionActs, "dismissLead"> &
  Pick<typeof escalation, "answerStage" | "readEscalation" | "takeUpEscalation"> &
  Pick<typeof followReadings, "readFollowNow"> &
  Pick<typeof following, "follows" | "stopFollow" | "takeOverFollow"> &
  Pick<typeof importArrivals, "readDocketNow" | "stopBringing" | "takeUpBringing" | "watchDocket"> &
  Pick<typeof inquiry, "answerWait" | "personsNamed" | "remindMeOfWait" | "takeUpQuestion"> &
  Pick<typeof operations, "checkNow" | "declineWatch" | "readWatch" | "takeVersion"> &
  Pick<typeof projectJournal, "remindMeOfMilestone"> &
  Pick<typeof questionReading, "readQuestion"> &
  Pick<typeof registerImports, "setWatched" | "stopAlert" | "stopReading" | "takeOverStanding"> &
  Pick<typeof reviewCopies, "drawCopy" | "recordReading"> &
  Pick<typeof standingActs, "stopAct" | "takeOverAct"> &
  Pick<typeof action, "actionKinds"> &
  Pick<typeof guides, "procedureGuides"> &
  Pick<typeof steps, "endStep" | "remindMeOfStep" | "setStepAside" | "writeToSharers"> &
  Pick<typeof understanding, "askOfNoticed" | "decideNoticed" | "noticedFindings"> &
  Pick<typeof obligations, "namesOfObligations"> &
  Pick<typeof watches, "answerWatchQuestion" | "markWatched"> &
  Pick<typeof credentials, "securityPeriod"> &
  Pick<typeof aiAccounts, "ownersAi"> &
  Pick<typeof find, "browse"> &
  Pick<typeof publicRead, "identitySettings" | "listCases"> &
  Pick<typeof projects, "readProject"> &
  Pick<
    typeof feed,
    | "endMute"
    | "endSnooze"
    | "forwardAsked"
    | "forwardTask"
    | "letGoAsked"
    | "lookedAtCase"
    | "markItemsDone"
    | "muteItem"
    | "muteKinds"
    | "openItems"
    | "putTaskAside"
    | "readFeed"
    | "recentlyResolved"
    | "recordCheck"
    | "setItemsAside"
    | "snoozeCase"
    | "startAssistantOn"
    | "takeBackDone"
    | "takeBackSettingAside"
    | "takeAsked"
    | "takeCheck"
    | "whatIAnswered"
    | "whatIQuieted"
  >;

/** Every op of these screens, by the name its contract exports it under. */
export const OPS: { readonly [Name in keyof Owned]: RefOf<Owned[Name]> } = {
  actionKinds: opRef("action_kinds"),
  actionsAtAGlance: opRef("actions_at_a_glance"),
  adoptNewerCopy: opRef("adopt_newer_copy"),
  agreeOwner: opRef("agree_owner"),
  answerRequest: opRef("answer_request"),
  answerStage: opRef("answer_stage"),
  answerWait: opRef("answer_wait"),
  answerWatchQuestion: opRef("answer_watch_question"),
  askOfNoticed: opRef("ask_of_noticed"),
  browse: opRef("browse"),
  checkNow: opRef("check_now"),
  confirmExpertise: opRef("confirm_expertise"),
  courtNotice: opRef("court_notice"),
  createProject: opRef("create_project"),
  deadlineRules: opRef("deadline_rules"),
  decideNoticed: opRef("decide_noticed"),
  declineWatch: opRef("decline_watch"),
  determineAuthority: opRef("determine_authority"),
  directory: opRef("directory"),
  dismissLead: opRef("dismiss_lead"),
  drawCopy: opRef("draw_review_copy"),
  endMute: opRef("end_mute"),
  endSnooze: opRef("end_snooze"),
  endStep: opRef("end_step"),
  follows: opRef("follows"),
  forwardAsked: opRef("forward_asked"),
  forwardTask: opRef("forward_task"),
  heldCaptures: opRef("held_captures"),
  heldDocument: opRef("held_document"),
  heldPlaces: opRef("held_places"),
  identitySettings: opRef("identity_settings"),
  instanceReport: opRef("instance_report"),
  invitations: opRef("invitations"),
  joinProject: opRef("join_project"),
  keepCited: opRef("keep_cited"),
  letGoAsked: opRef("let_go_asked"),
  listCases: opRef("list_cases"),
  lookedAtCase: opRef("looked_at_case"),
  markItemsDone: opRef("mark_items_done"),
  markWatched: opRef("mark_watched"),
  membersByHandle: opRef("members_by_handle"),
  muteItem: opRef("mute_item"),
  muteKinds: opRef("mute_kinds"),
  namesOfObligations: opRef("names_of_obligations"),
  newerCopiesNoticed: opRef("newer_copies_noticed"),
  noticedFindings: opRef("noticed_findings"),
  openItems: opRef("open_items"),
  ownProjects: opRef("own_projects"),
  ownersAi: opRef("owners_ai"),
  participants: opRef("participants"),
  personsNamed: opRef("persons_named"),
  placesToTurnTo: opRef("places_to_turn_to"),
  procedureGuides: opRef("procedure_guides"),
  putTaskAside: opRef("put_task_aside"),
  readContent: opRef("read_content"),
  readDocketNow: opRef("read_docket_now"),
  readEscalation: opRef("read_escalation"),
  readFeed: opRef("read_feed"),
  readFollowNow: opRef("read_follow_now"),
  readProject: opRef("read_project"),
  readQuestion: opRef("read_question"),
  readText: opRef("read_text"),
  readWatch: opRef("read_watch"),
  recentlyResolved: opRef("recently_resolved"),
  recordCheck: opRef("record_check"),
  recordReading: opRef("record_review_reading"),
  recordsHelp: opRef("records_help"),
  remindMe: opRef("remind_me"),
  remindMeOfMilestone: opRef("remind_me_of_milestone"),
  remindMeOfStep: opRef("remind_me_of_step"),
  remindMeOfWait: opRef("remind_me_of_wait"),
  requestToJoin: opRef("request_to_join"),
  retryCaptureRequest: opRef("retry_capture_request"),
  roster: opRef("roster"),
  securityPeriod: opRef("security_period"),
  setItemsAside: opRef("set_items_aside"),
  setStepAside: opRef("set_step_aside"),
  setWatched: opRef("set_register_import_watched"),
  settleClock: opRef("settle_clock"),
  snoozeCase: opRef("snooze_case"),
  startAssistantOn: opRef("start_assistant_on"),
  stopAct: opRef("stop_act"),
  stopAlert: opRef("stop_register_alert"),
  stopBringing: opRef("stop_bringing"),
  stopFollow: opRef("stop_follow"),
  stopReading: opRef("stop_register_reading"),
  takeBackDone: opRef("take_back_done"),
  takeBackSettingAside: opRef("take_back_setting_aside"),
  takeAsked: opRef("take_asked"),
  takeCheck: opRef("take_check"),
  takeOverAct: opRef("take_over_act"),
  takeOverCaptureRequest: opRef("take_over_capture_request"),
  takeOverFollow: opRef("take_over_follow"),
  takeOverStanding: opRef("take_over_register_standing"),
  takeUpBringing: opRef("take_up_bringing"),
  takeUpEscalation: opRef("take_up_escalation"),
  takeUpQuestion: opRef("take_up_question"),
  takeVersion: opRef("take_version"),
  teamDescription: opRef("team_description"),
  toldOfCourt: opRef("told_of_court"),
  voteAdministratorRemoval: opRef("vote_administrator_removal"),
  voteOwnerRemoval: opRef("vote_owner_removal"),
  watchDocket: opRef("watch_docket"),
  whatIAnswered: opRef("what_i_answered"),
  whatIQuieted: opRef("what_i_quieted"),
  withdrawRequest: opRef("withdraw_request"),
  writeToSharers: opRef("write_to_sharers"),
};

/** What the op of a name answers; of an act, what it wrote. */
export type Answer<Name extends keyof typeof OPS> =
  (typeof OPS)[Name] extends OpRef<infer _A, infer T, infer _C, infer _N> ? T : never;
/** What the act of a name takes, as a screen gives it. */
export type Taken<Name extends keyof typeof OPS> =
  (typeof OPS)[Name] extends OpRef<infer A, infer _T, infer _C, infer _N> ? Arguments<A> : never;
