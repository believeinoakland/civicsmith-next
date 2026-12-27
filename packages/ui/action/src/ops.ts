// The ops these screens ask and press, each named once, with its types from its owner's contract.

import type * as review from "@civicsmith/intake-review";
import type * as authority from "@civicsmith/kernel-authority";
import type * as instance from "@civicsmith/kernel-instance";
import type * as action from "@civicsmith/slice-action";
import type * as dates from "@civicsmith/slice-action-dates";
import type * as keeping from "@civicsmith/slice-action-keeping";
import type * as determinationsOf from "@civicsmith/slice-determinations";
import type * as find from "@civicsmith/slice-find";
import type * as guides from "@civicsmith/slice-guides";
import type * as inquiry from "@civicsmith/slice-inquiry";
import type * as holds from "@civicsmith/slice-litigation-holds";
import type * as replies from "@civicsmith/slice-plan-replies";
import type * as plans from "@civicsmith/slice-plans";
import type * as stancesOf from "@civicsmith/slice-project-stances";
import type * as questionReading from "@civicsmith/slice-question-reading";
import type * as successes from "@civicsmith/slice-success-records";
import type * as entities from "@civicsmith/substrate-entities";
import type * as organisations from "@civicsmith/substrate-organisations";
import type * as time from "@civicsmith/substrate-time";
import type * as feed from "@civicsmith/ui-feed";
import { type Arguments, type OpRef, opRef, type RefOf } from "@civicsmith/ui-shell";

type Owned = Pick<typeof authority, "joinProject" | "ownProjects"> &
  Pick<typeof instance, "courtNotice" | "teamZone" | "toldOfCourt"> &
  Pick<
    typeof action,
    | "actionKinds"
    | "askFromAction"
    | "changeAction"
    | "changeWithReason"
    | "createAction"
    | "endPromise"
    | "layOutReply"
    | "markReplyPressure"
    | "moveAction"
    | "recordNoResponse"
    | "recordPromise"
    | "recordReceipt"
    | "sayNotQuotable"
    | "suggestOffices"
    | "takeBackEntry"
  > &
  Pick<
    typeof dates,
    | "acceptForAction"
    | "actionHistory"
    | "actions"
    | "actionsAtAGlance"
    | "askAboutAction"
    | "beforeStarting"
    | "clocks"
    | "clocksProposed"
    | "deadlinesFile"
    | "expungeFromAction"
    | "openActionProposals"
    | "proposeForAction"
    | "readAction"
    | "recordReceived"
    | "recordSent"
    | "remindMe"
    | "setActionProposalAside"
    | "settleClock"
    | "stateClock"
  > &
  Pick<typeof determinationsOf, "determinations" | "readDetermination"> &
  Pick<typeof find, "search"> &
  Pick<typeof guides, "procedureGuides"> &
  Pick<typeof holds, "litigationHolds"> &
  Pick<typeof inquiry, "personsNamed"> &
  Pick<typeof keeping, "correspondence" | "projectActions"> &
  Pick<typeof plans, "readActionPlan"> &
  Pick<typeof questionReading, "readQuestion"> &
  Pick<typeof replies, "beforeReply" | "startedByReply"> &
  Pick<typeof review, "heldDocument"> &
  Pick<typeof stancesOf, "whereEvidenceStands"> &
  Pick<typeof successes, "readSuccess" | "successRecords"> &
  Pick<typeof time, "eventsFor"> &
  Pick<typeof entities, "createEntity" | "labelsOf" | "subjectsNamed"> &
  Pick<typeof organisations, "holderAt" | "officesAsHeld"> &
  Pick<typeof feed, "readFeed">;

/** Every op these screens name, each under the name its owner exports it by. */
export const OPS: { readonly [K in keyof Owned]: RefOf<Owned[K]> } = {
  acceptForAction: opRef("accept_for_action"),
  actionHistory: opRef("action_history"),
  actionKinds: opRef("action_kinds"),
  actions: opRef("actions"),
  actionsAtAGlance: opRef("actions_at_a_glance"),
  askAboutAction: opRef("ask_about_action"),
  askFromAction: opRef("ask_from_action"),
  beforeReply: opRef("before_reply"),
  beforeStarting: opRef("before_starting"),
  changeAction: opRef("change_action"),
  changeWithReason: opRef("change_with_reason"),
  clocks: opRef("clocks"),
  clocksProposed: opRef("clocks_proposed"),
  correspondence: opRef("correspondence"),
  courtNotice: opRef("court_notice"),
  createAction: opRef("create_action"),
  createEntity: opRef("create_entity"),
  deadlinesFile: opRef("deadlines_file"),
  determinations: opRef("determinations"),
  endPromise: opRef("end_promise"),
  eventsFor: opRef("events_for"),
  expungeFromAction: opRef("expunge_from_action"),
  heldDocument: opRef("held_document"),
  holderAt: opRef("holder_at"),
  joinProject: opRef("join_project"),
  labelsOf: opRef("labels_of"),
  layOutReply: opRef("lay_out_reply"),
  litigationHolds: opRef("litigation_holds"),
  markReplyPressure: opRef("mark_reply_pressure"),
  moveAction: opRef("move_action"),
  officesAsHeld: opRef("offices_as_held"),
  openActionProposals: opRef("open_action_proposals"),
  ownProjects: opRef("own_projects"),
  personsNamed: opRef("persons_named"),
  procedureGuides: opRef("procedure_guides"),
  projectActions: opRef("project_actions"),
  proposeForAction: opRef("propose_for_action"),
  readAction: opRef("read_action"),
  readActionPlan: opRef("read_action_plan"),
  readDetermination: opRef("read_determination"),
  readFeed: opRef("read_feed"),
  readQuestion: opRef("read_question"),
  readSuccess: opRef("read_success"),
  recordNoResponse: opRef("record_no_response"),
  recordPromise: opRef("record_promise"),
  recordReceipt: opRef("record_receipt"),
  recordReceived: opRef("record_received"),
  recordSent: opRef("record_sent"),
  remindMe: opRef("remind_me"),
  sayNotQuotable: opRef("say_not_quotable"),
  search: opRef("search"),
  setActionProposalAside: opRef("set_action_proposal_aside"),
  settleClock: opRef("settle_clock"),
  startedByReply: opRef("started_by_reply"),
  stateClock: opRef("state_clock"),
  subjectsNamed: opRef("subjects_named"),
  successRecords: opRef("success_records"),
  suggestOffices: opRef("suggest_offices"),
  takeBackEntry: opRef("take_back_entry"),
  teamZone: opRef("team_zone"),
  toldOfCourt: opRef("told_of_court"),
  whereEvidenceStands: opRef("where_evidence_stands"),
};

/** What the op of a name answers; of an act, what it wrote. */
export type Answer<Name extends keyof typeof OPS> =
  (typeof OPS)[Name] extends OpRef<infer _A, infer T, infer _C, infer _N> ? T : never;
/** What the act of a name takes, as a screen gives it. */
export type Taken<Name extends keyof typeof OPS> =
  (typeof OPS)[Name] extends OpRef<infer A, infer _T, infer _C, infer _N> ? Arguments<A> : never;
