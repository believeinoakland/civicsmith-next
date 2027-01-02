// The ops these screens ask and press, each named once, with its types from its owner's contract.

import type * as review from "@civicsmith/intake-review";
import type * as authority from "@civicsmith/kernel-authority";
import type * as instance from "@civicsmith/kernel-instance";
import type * as members from "@civicsmith/kernel-members";
import type * as action from "@civicsmith/slice-action";
import type * as dates from "@civicsmith/slice-action-dates";
import type * as keeping from "@civicsmith/slice-action-keeping";
import type * as preparation from "@civicsmith/slice-case-preparation";
import type * as content from "@civicsmith/slice-content";
import type * as packetsOf from "@civicsmith/slice-counsel-packets";
import type * as determinationsOf from "@civicsmith/slice-determinations";
import type * as templatesOf from "@civicsmith/slice-filing-templates";
import type * as filings from "@civicsmith/slice-filings";
import type * as find from "@civicsmith/slice-find";
import type * as guides from "@civicsmith/slice-guides";
import type * as heldCopies from "@civicsmith/slice-held-copies";
import type * as inquiry from "@civicsmith/slice-inquiry";
import type * as holds from "@civicsmith/slice-litigation-holds";
import type * as replies from "@civicsmith/slice-plan-replies";
import type * as plans from "@civicsmith/slice-plans";
import type * as stancesOf from "@civicsmith/slice-project-stances";
import type * as publicRead from "@civicsmith/slice-public-read";
import type * as questionReading from "@civicsmith/slice-question-reading";
import type * as successes from "@civicsmith/slice-success-records";
import type * as entities from "@civicsmith/substrate-entities";
import type * as norms from "@civicsmith/substrate-norms";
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
  Pick<typeof content, "readContent"> &
  Pick<
    typeof packetsOf,
    "askForTheories" | "assemblePacket" | "exportPacket" | "openTheories" | "packets" | "readPacket" | "setTheoryAside"
  > &
  Pick<typeof determinationsOf, "determinations" | "readDetermination"> &
  Pick<typeof find, "search"> &
  Pick<
    typeof filings,
    | "approveText"
    | "askForFilings"
    | "beforePreparing"
    | "calledOutside"
    | "compareCopy"
    | "holdNotice"
    | "openFilingsProposals"
    | "prepareText"
    | "readOutgoing"
    | "recordSignatory"
    | "recordTextSent"
    | "reviseText"
    | "takeBackApproval"
    | "texts"
  > &
  Pick<
    typeof templatesOf,
    "readTemplate" | "retireTemplate" | "reviewTemplate" | "templates" | "useTemplate" | "writeTemplate"
  > &
  Pick<typeof guides, "procedureGuides"> &
  Pick<
    typeof heldCopies,
    | "agreeToLockedCopies"
    | "askForLockedCopies"
    | "expungeFromTaking"
    | "makeMyLawyersFile"
    | "myLawyersFiles"
    | "openTakings"
    | "stopLockedCopies"
    | "stopMyLawyersFile"
    | "stopToldFile"
    | "takingsOf"
    | "toldFiles"
  > &
  Pick<
    typeof holds,
    | "askFromPressure"
    | "beforeReleasing"
    | "holdDispute"
    | "litigationHolds"
    | "markRecordedPressure"
    | "placeHold"
    | "pressures"
    | "recordHoldNotice"
    | "recordPressure"
    | "releaseLitigationHold"
    | "sayNoHoldNeeded"
    | "tellOfHold"
  > &
  Pick<typeof inquiry, "personsNamed"> &
  Pick<typeof members, "membersByHandle"> &
  Pick<typeof keeping, "correspondence" | "projectActions"> &
  Pick<typeof plans, "beforeStartingOption" | "readActionPlan" | "startOption"> &
  Pick<typeof preparation, "preparedCases"> &
  Pick<typeof publicRead, "listCases"> &
  Pick<typeof questionReading, "readQuestion"> &
  Pick<typeof replies, "beforeReply" | "startedByReply"> &
  Pick<typeof review, "heldDocument"> &
  Pick<typeof stancesOf, "whereEvidenceStands"> &
  Pick<typeof successes, "readSuccess" | "successRecords"> &
  Pick<typeof time, "eventsFor"> &
  Pick<typeof entities, "createEntity" | "labelsOf"> &
  Pick<typeof norms, "namesOfNorms" | "normsIn"> &
  Pick<typeof organisations, "holderAt" | "officesAsHeld"> &
  Pick<typeof feed, "readFeed">;

/** Every op these screens name, each under the name its owner exports it by. */
export const OPS: { readonly [K in keyof Owned]: RefOf<Owned[K]> } = {
  acceptForAction: opRef("accept_for_action"),
  actionHistory: opRef("action_history"),
  actionKinds: opRef("action_kinds"),
  actions: opRef("actions"),
  actionsAtAGlance: opRef("actions_at_a_glance"),
  agreeToLockedCopies: opRef("agree_to_locked_copies"),
  approveText: opRef("approve_text"),
  askAboutAction: opRef("ask_about_action"),
  askForFilings: opRef("ask_for_filings"),
  askForLockedCopies: opRef("ask_for_locked_copies"),
  askForTheories: opRef("ask_for_theories"),
  askFromAction: opRef("ask_from_action"),
  askFromPressure: opRef("ask_from_pressure"),
  assemblePacket: opRef("assemble_packet"),
  beforePreparing: opRef("before_preparing"),
  beforeReleasing: opRef("before_releasing"),
  beforeReply: opRef("before_reply"),
  beforeStarting: opRef("before_starting"),
  beforeStartingOption: opRef("before_starting_option"),
  calledOutside: opRef("called_outside"),
  changeAction: opRef("change_action"),
  changeWithReason: opRef("change_with_reason"),
  clocks: opRef("clocks"),
  clocksProposed: opRef("clocks_proposed"),
  compareCopy: opRef("compare_copy"),
  correspondence: opRef("correspondence"),
  courtNotice: opRef("court_notice"),
  createAction: opRef("create_action"),
  createEntity: opRef("create_entity"),
  deadlinesFile: opRef("deadlines_file"),
  determinations: opRef("determinations"),
  endPromise: opRef("end_promise"),
  eventsFor: opRef("events_for"),
  exportPacket: opRef("export_packet"),
  expungeFromAction: opRef("expunge_from_action"),
  heldDocument: opRef("held_document"),
  holderAt: opRef("holder_at"),
  holdNotice: opRef("hold_notice"),
  joinProject: opRef("join_project"),
  labelsOf: opRef("labels_of"),
  layOutReply: opRef("lay_out_reply"),
  listCases: opRef("list_cases"),
  holdDispute: opRef("hold_dispute"),
  tellOfHold: opRef("tell_of_hold"),
  membersByHandle: opRef("members_by_handle"),
  litigationHolds: opRef("litigation_holds"),
  markRecordedPressure: opRef("mark_recorded_pressure"),
  markReplyPressure: opRef("mark_reply_pressure"),
  moveAction: opRef("move_action"),
  namesOfNorms: opRef("names_of_norms"),
  normsIn: opRef("norms_in"),
  officesAsHeld: opRef("offices_as_held"),
  openActionProposals: opRef("open_action_proposals"),
  openFilingsProposals: opRef("open_filings_proposals"),
  expungeFromTaking: opRef("expunge_from_taking"),
  makeMyLawyersFile: opRef("make_my_lawyers_file"),
  myLawyersFiles: opRef("my_lawyers_files"),
  openTakings: opRef("locked_copies_under_way"),
  openTheories: opRef("open_theories"),
  ownProjects: opRef("own_projects"),
  packets: opRef("packets"),
  personsNamed: opRef("persons_named"),
  placeHold: opRef("place_hold"),
  preparedCases: opRef("prepared_cases"),
  prepareText: opRef("prepare_text"),
  pressures: opRef("pressures"),
  procedureGuides: opRef("procedure_guides"),
  projectActions: opRef("project_actions"),
  proposeForAction: opRef("propose_for_action"),
  readAction: opRef("read_action"),
  readActionPlan: opRef("read_action_plan"),
  readContent: opRef("read_content"),
  readDetermination: opRef("read_determination"),
  readFeed: opRef("read_feed"),
  readOutgoing: opRef("read_outgoing"),
  readPacket: opRef("read_packet"),
  readQuestion: opRef("read_question"),
  readSuccess: opRef("read_success"),
  readTemplate: opRef("read_template"),
  recordHoldNotice: opRef("record_hold_notice"),
  recordNoResponse: opRef("record_no_response"),
  recordPressure: opRef("record_pressure"),
  recordPromise: opRef("record_promise"),
  recordReceipt: opRef("record_receipt"),
  recordReceived: opRef("record_received"),
  recordSent: opRef("record_sent"),
  recordSignatory: opRef("record_signatory"),
  recordTextSent: opRef("record_text_sent"),
  releaseLitigationHold: opRef("release_litigation_hold"),
  remindMe: opRef("remind_me"),
  retireTemplate: opRef("retire_template"),
  reviewTemplate: opRef("review_template"),
  reviseText: opRef("revise_text"),
  sayNoHoldNeeded: opRef("say_no_hold_needed"),
  sayNotQuotable: opRef("say_not_quotable"),
  search: opRef("search"),
  setActionProposalAside: opRef("set_action_proposal_aside"),
  setTheoryAside: opRef("set_theory_aside"),
  settleClock: opRef("settle_clock"),
  startedByReply: opRef("started_by_reply"),
  startOption: opRef("start_option"),
  stateClock: opRef("state_clock"),
  successRecords: opRef("success_records"),
  stopLockedCopies: opRef("stop_locked_copies"),
  stopMyLawyersFile: opRef("stop_my_lawyers_file"),
  stopToldFile: opRef("stop_told_lawyers_file"),
  suggestOffices: opRef("suggest_offices"),
  takeBackApproval: opRef("take_back_approval"),
  takeBackEntry: opRef("take_back_entry"),
  takingsOf: opRef("locked_copies_taken"),
  teamZone: opRef("team_zone"),
  templates: opRef("templates"),
  texts: opRef("outgoing_texts"),
  toldFiles: opRef("told_lawyers_files"),
  toldOfCourt: opRef("told_of_court"),
  useTemplate: opRef("use_template"),
  whereEvidenceStands: opRef("where_evidence_stands"),
  writeTemplate: opRef("write_template"),
};

/** What the op of a name answers; of an act, what it wrote. */
export type Answer<Name extends keyof typeof OPS> =
  (typeof OPS)[Name] extends OpRef<infer _A, infer T, infer _C, infer _N> ? T : never;
/** What the act of a name takes, as a screen gives it. */
export type Taken<Name extends keyof typeof OPS> =
  (typeof OPS)[Name] extends OpRef<infer A, infer _T, infer _C, infer _N> ? Arguments<A> : never;
