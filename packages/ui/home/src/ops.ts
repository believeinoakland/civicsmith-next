// The ops these screens ask and press, each named once, with its types from its owner's contract.

import type * as gathering from "@civicsmith/intake-gathering";
import type * as review from "@civicsmith/intake-review";
import type * as authority from "@civicsmith/kernel-authority";
import type * as instance from "@civicsmith/kernel-instance";
import type * as members from "@civicsmith/kernel-members";
import type * as provenance from "@civicsmith/kernel-provenance";
import type * as actionDates from "@civicsmith/slice-action-dates";
import type * as citing from "@civicsmith/slice-citing";
import type * as content from "@civicsmith/slice-content";
import type * as contradictionActs from "@civicsmith/slice-contradiction-acts";
import type * as escalation from "@civicsmith/slice-escalation";
import type * as followReadings from "@civicsmith/slice-follow-readings";
import type * as following from "@civicsmith/slice-following";
import type * as importArrivals from "@civicsmith/slice-import-arrivals";
import type * as inquiry from "@civicsmith/slice-inquiry";
import type * as operations from "@civicsmith/slice-operations";
import type * as projectJournal from "@civicsmith/slice-project-journal";
import type * as questionReading from "@civicsmith/slice-question-reading";
import type * as registerImports from "@civicsmith/slice-register-imports";
import type * as reviewCopies from "@civicsmith/slice-review-copies";
import type * as standingActs from "@civicsmith/slice-standing-acts";
import type * as steps from "@civicsmith/slice-steps";
import type * as understanding from "@civicsmith/slice-understanding";
import type * as watches from "@civicsmith/slice-watches";
import type * as feed from "@civicsmith/ui-feed";
import { type Arguments, type OpRef, opRef, type RefOf } from "@civicsmith/ui-shell";

type Owned = Pick<typeof authority, "agreeOwner" | "answerRequest" | "ownProjects" | "voteOwnerRemoval"> &
  Pick<typeof instance, "courtNotice" | "toldOfCourt"> &
  Pick<typeof members, "confirmExpertise" | "endorseAdministrator" | "membersByHandle" | "voteAdministratorRemoval"> &
  Pick<typeof provenance, "determineAuthority"> &
  Pick<typeof gathering, "retryCaptureRequest" | "takeOverCaptureRequest"> &
  Pick<typeof review, "heldDocument"> &
  Pick<typeof actionDates, "remindMe" | "settleClock"> &
  Pick<typeof citing, "adoptNewerCopy" | "keepCited" | "newerCopiesNoticed"> &
  Pick<typeof content, "readContent"> &
  Pick<typeof contradictionActs, "dismissLead"> &
  Pick<typeof escalation, "answerStage" | "readEscalation" | "takeUpEscalation"> &
  Pick<typeof followReadings, "readFollowNow"> &
  Pick<typeof following, "stopFollow" | "takeOverFollow"> &
  Pick<typeof importArrivals, "readDocketNow" | "stopBringing" | "takeUpBringing" | "watchDocket"> &
  Pick<typeof inquiry, "answerWait" | "personsNamed" | "remindMeOfWait" | "takeUpQuestion"> &
  Pick<typeof operations, "checkNow" | "declineWatch" | "takeVersion"> &
  Pick<typeof projectJournal, "remindMeOfMilestone"> &
  Pick<typeof questionReading, "readQuestion"> &
  Pick<typeof registerImports, "setWatched" | "stopAlert" | "stopReading" | "takeOverStanding"> &
  Pick<typeof reviewCopies, "drawCopy" | "recordReading"> &
  Pick<typeof standingActs, "stopAct" | "takeOverAct"> &
  Pick<typeof steps, "endStep" | "remindMeOfStep" | "setStepAside" | "writeToSharers"> &
  Pick<typeof understanding, "askOfNoticed" | "decideNoticed"> &
  Pick<typeof watches, "answerWatchQuestion" | "markWatched"> &
  Pick<
    typeof feed,
    | "endMute"
    | "endSnooze"
    | "forwardTask"
    | "lookedAtCase"
    | "muteItem"
    | "muteKinds"
    | "openItems"
    | "putTaskAside"
    | "readFeed"
    | "recentlyResolved"
    | "recordCheck"
    | "setItemsAside"
    | "snoozeCase"
    | "takeBackSettingAside"
    | "takeCheck"
    | "whatIAnswered"
    | "whatIQuieted"
  >;

/** Every op of these screens, by the name its contract exports it under. */
export const OPS: { readonly [Name in keyof Owned]: RefOf<Owned[Name]> } = {
  adoptNewerCopy: opRef("adopt_newer_copy"),
  agreeOwner: opRef("agree_owner"),
  answerRequest: opRef("answer_request"),
  answerStage: opRef("answer_stage"),
  answerWait: opRef("answer_wait"),
  answerWatchQuestion: opRef("answer_watch_question"),
  askOfNoticed: opRef("ask_of_noticed"),
  checkNow: opRef("check_now"),
  confirmExpertise: opRef("confirm_expertise"),
  courtNotice: opRef("court_notice"),
  decideNoticed: opRef("decide_noticed"),
  declineWatch: opRef("decline_watch"),
  determineAuthority: opRef("determine_authority"),
  dismissLead: opRef("dismiss_lead"),
  drawCopy: opRef("draw_review_copy"),
  endMute: opRef("end_mute"),
  endSnooze: opRef("end_snooze"),
  endStep: opRef("end_step"),
  endorseAdministrator: opRef("endorse_administrator"),
  forwardTask: opRef("forward_task"),
  heldDocument: opRef("held_document"),
  keepCited: opRef("keep_cited"),
  lookedAtCase: opRef("looked_at_case"),
  markWatched: opRef("mark_watched"),
  membersByHandle: opRef("members_by_handle"),
  muteItem: opRef("mute_item"),
  muteKinds: opRef("mute_kinds"),
  newerCopiesNoticed: opRef("newer_copies_noticed"),
  openItems: opRef("open_items"),
  ownProjects: opRef("own_projects"),
  personsNamed: opRef("persons_named"),
  putTaskAside: opRef("put_task_aside"),
  readContent: opRef("read_content"),
  readDocketNow: opRef("read_docket_now"),
  readEscalation: opRef("read_escalation"),
  readFeed: opRef("read_feed"),
  readFollowNow: opRef("read_follow_now"),
  readQuestion: opRef("read_question"),
  recentlyResolved: opRef("recently_resolved"),
  recordCheck: opRef("record_check"),
  recordReading: opRef("record_review_reading"),
  remindMe: opRef("remind_me"),
  remindMeOfMilestone: opRef("remind_me_of_milestone"),
  remindMeOfStep: opRef("remind_me_of_step"),
  remindMeOfWait: opRef("remind_me_of_wait"),
  retryCaptureRequest: opRef("retry_capture_request"),
  setItemsAside: opRef("set_items_aside"),
  setStepAside: opRef("set_step_aside"),
  setWatched: opRef("set_register_import_watched"),
  settleClock: opRef("settle_clock"),
  snoozeCase: opRef("snooze_case"),
  stopAct: opRef("stop_act"),
  stopAlert: opRef("stop_register_alert"),
  stopBringing: opRef("stop_bringing"),
  stopFollow: opRef("stop_follow"),
  stopReading: opRef("stop_register_reading"),
  takeBackSettingAside: opRef("take_back_setting_aside"),
  takeCheck: opRef("take_check"),
  takeOverAct: opRef("take_over_act"),
  takeOverCaptureRequest: opRef("take_over_capture_request"),
  takeOverFollow: opRef("take_over_follow"),
  takeOverStanding: opRef("take_over_register_standing"),
  takeUpBringing: opRef("take_up_bringing"),
  takeUpEscalation: opRef("take_up_escalation"),
  takeUpQuestion: opRef("take_up_question"),
  takeVersion: opRef("take_version"),
  toldOfCourt: opRef("told_of_court"),
  voteAdministratorRemoval: opRef("vote_administrator_removal"),
  voteOwnerRemoval: opRef("vote_owner_removal"),
  watchDocket: opRef("watch_docket"),
  whatIAnswered: opRef("what_i_answered"),
  whatIQuieted: opRef("what_i_quieted"),
  writeToSharers: opRef("write_to_sharers"),
};

/** What the op of a name answers; of an act, what it wrote. */
export type Answer<Name extends keyof typeof OPS> =
  (typeof OPS)[Name] extends OpRef<infer _A, infer T, infer _C, infer _N> ? T : never;
/** What the act of a name takes, as a screen gives it. */
export type Taken<Name extends keyof typeof OPS> =
  (typeof OPS)[Name] extends OpRef<infer A, infer _T, infer _C, infer _N> ? Arguments<A> : never;
