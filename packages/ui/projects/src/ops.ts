// The ops these screens ask and press, each named once, with its types from its owner's contract.

import type * as interpretation from "@civicsmith/intake-interpretation";
import type * as review from "@civicsmith/intake-review";
import type * as withholding from "@civicsmith/intake-withholding";
import type * as authority from "@civicsmith/kernel-authority";
import type * as instance from "@civicsmith/kernel-instance";
import type * as members from "@civicsmith/kernel-members";
import type * as actionDates from "@civicsmith/slice-action-dates";
import type * as aspirationsOf from "@civicsmith/slice-aspirations";
import type * as assistant from "@civicsmith/slice-assistant";
import type * as bias from "@civicsmith/slice-bias";
import type * as caseDrafts from "@civicsmith/slice-case-drafts";
import type * as citing from "@civicsmith/slice-citing";
import type * as content from "@civicsmith/slice-content";
import type * as conflicts from "@civicsmith/slice-contradiction-acts";
import type * as packets from "@civicsmith/slice-counsel-packets";
import type * as determinationsOf from "@civicsmith/slice-determinations";
import type * as inbox from "@civicsmith/slice-docket-inbox";
import type * as docketSigning from "@civicsmith/slice-docket-signing";
import type * as find from "@civicsmith/slice-find";
import type * as following from "@civicsmith/slice-following";
import type * as guides from "@civicsmith/slice-guides";
import type * as importLens from "@civicsmith/slice-import-lens";
import type * as inquiry from "@civicsmith/slice-inquiry";
import type * as operations from "@civicsmith/slice-operations";
import type * as replies from "@civicsmith/slice-plan-replies";
import type * as plansOf from "@civicsmith/slice-plans";
import type * as journal from "@civicsmith/slice-project-journal";
import type * as stancesOf from "@civicsmith/slice-project-stances";
import type * as projects from "@civicsmith/slice-projects";
import type * as publicRead from "@civicsmith/slice-public-read";
import type * as reading from "@civicsmith/slice-question-reading";
import type * as registers from "@civicsmith/slice-register-imports";
import type * as stepsOf from "@civicsmith/slice-steps";
import type * as sweeps from "@civicsmith/slice-sweeps";
import type * as understanding from "@civicsmith/slice-understanding";
import type * as scripts from "@civicsmith/slice-wizard-scripts";
import type * as calculations from "@civicsmith/substrate-analysis";
import type * as analysis from "@civicsmith/substrate-analysis-proposals";
import type * as calendar from "@civicsmith/substrate-calendar";
import type * as entities from "@civicsmith/substrate-entities";
import type * as money from "@civicsmith/substrate-money";
import type * as norms from "@civicsmith/substrate-norm-binding";
import type * as rules from "@civicsmith/substrate-norms";
import type * as obligations from "@civicsmith/substrate-obligations";
import type * as officeActs from "@civicsmith/substrate-office-acts";
import type * as organisations from "@civicsmith/substrate-organisations";
import type * as ties from "@civicsmith/substrate-ties";
import type * as time from "@civicsmith/substrate-time";
import type * as feed from "@civicsmith/ui-feed";
import { type Arguments, type OpRef, opRef, type RefOf } from "@civicsmith/ui-shell";

type Owned = Pick<typeof actionDates, "actions"> &
  Pick<typeof review, "dismissedSuggestions" | "heldCaptures" | "heldDocument" | "releaseDocuments"> &
  Pick<typeof withholding, "limitedDocuments"> &
  Pick<
    typeof authority,
    | "agreeOwner"
    | "answerRequest"
    | "askToLeave"
    | "createProject"
    | "declareKindsOfWork"
    | "declareStake"
    | "directory"
    | "expungeWords"
    | "forkProject"
    | "inviteToProject"
    | "joinProject"
    | "joinRequests"
    | "leaveAsOwner"
    | "ownProjects"
    | "participants"
    | "projectHistory"
    | "projectMarks"
    | "projectOrigin"
    | "projectStanding"
    | "removeParticipant"
    | "requestToJoin"
    | "rescueProject"
    | "setCounselMatter"
    | "setProjectSight"
    | "voteOwnerRemoval"
    | "withdrawRequest"
  > &
  Pick<typeof members, "memberFacts" | "membersByHandle"> &
  Pick<typeof instance, "courtNotice" | "teamZone" | "toldOfCourt"> &
  Pick<
    typeof aspirationsOf,
    | "aspirationWords"
    | "aspirations"
    | "closeGoal"
    | "contacts"
    | "declareAspiration"
    | "declareGoal"
    | "departFromAspiration"
    | "expungeFromAspirations"
    | "goals"
    | "judgeContact"
    | "linkObjective"
    | "pursuit"
    | "recordDeadEnd"
    | "retireAspiration"
    | "reviseAspiration"
    | "reviseGoal"
  > &
  Pick<typeof bias, "openStatementProposals" | "readLens"> &
  Pick<typeof caseDrafts, "drafts"> &
  Pick<typeof determinationsOf, "determinations"> &
  Pick<typeof docketSigning, "docketOwes"> &
  Pick<typeof find, "search"> &
  Pick<typeof importLens, "pairFinding" | "readRerun" | "reruns"> &
  Pick<typeof inquiry, "openQuestion" | "personsNamed" | "takeUpQuestion"> &
  Pick<
    typeof journal,
    | "accounts"
    | "changeSelection"
    | "ifTheyLeave"
    | "keepInterview"
    | "keepReport"
    | "milestones"
    | "projectSkeleton"
    | "recordClaim"
    | "remindMeOfMilestone"
    | "reports"
    | "selection"
    | "setMilestone"
    | "shareNote"
    | "takeOffMilestone"
    | "tieToClaim"
    | "withdrawAccount"
  > &
  Pick<typeof rules, "namesOfNorms"> &
  Pick<typeof plansOf, "plans" | "readActionPlan" | "whereItStands"> &
  Pick<typeof stancesOf, "declareBar" | "drawOn" | "projectBar" | "stances" | "whereEvidenceStands"> &
  Pick<
    typeof projects,
    | "caseReadiness"
    | "closeProject"
    | "draftReport"
    | "expungeFromProject"
    | "flagsOn"
    | "gapsOf"
    | "instancesOf"
    | "lookedAtFlag"
    | "objectiveHistory"
    | "projectLife"
    | "readProject"
    | "reopenProject"
    | "setCondition"
    | "startFrom"
    | "stateObjective"
    | "watchWork"
    | "wordsKept"
  > &
  Pick<typeof publicRead, "listCases" | "readTeamPage"> &
  Pick<typeof reading, "questions" | "readQuestion"> &
  Pick<typeof stepsOf, "acceptStep" | "alikeSteps" | "declineStep" | "openStepProposals" | "steps"> &
  Pick<
    typeof understanding,
    "askOfNoticed" | "decideNoticed" | "notes" | "noticedFindings" | "openHypothesisProposals"
  > &
  Pick<typeof entities, "labelsOf"> &
  Pick<typeof citing, "adoptNewerCopy" | "keepCited" | "newerCopiesNoticed" | "openSuggestedVersions"> &
  Pick<typeof content, "readContent"> &
  Pick<typeof calendar, "readProgression"> &
  Pick<typeof time, "openTimeProposals" | "timeline"> &
  Pick<typeof feed, "readFeed"> &
  Pick<typeof interpretation, "openReadingProposals"> &
  Pick<typeof assistant, "finds"> &
  Pick<typeof conflicts, "openRecommendations"> &
  Pick<typeof packets, "openTheories"> &
  Pick<typeof inbox, "openSuggestedResponses"> &
  Pick<typeof following, "openFollowProposals"> &
  Pick<typeof guides, "openGuideProposals"> &
  Pick<typeof operations, "proposedWatches"> &
  Pick<typeof replies, "optionProposals"> &
  Pick<typeof registers, "openRegisterProposals"> &
  Pick<typeof sweeps, "openStandingProposals"> &
  Pick<typeof scripts, "openScriptProposals"> &
  Pick<typeof calculations, "calculationsOf"> &
  Pick<typeof analysis, "openAnalysisProposals"> &
  Pick<typeof money, "openMoneyProposals"> &
  Pick<typeof norms, "proposals"> &
  Pick<typeof obligations, "openObligationsProposals"> &
  Pick<typeof officeActs, "openOfficeActsProposals"> &
  Pick<typeof organisations, "disclosedTies" | "openOrganisationsProposals"> &
  Pick<
    typeof ties,
    | "acceptThemeProposal"
    | "declareTheme"
    | "openThemeProposals"
    | "placeInTheme"
    | "readTheme"
    | "themes"
    | "withdrawFromTheme"
  >;

/** Every op of these screens, by the name its contract exports it under. */
export const OPS: { readonly [Name in keyof Owned]: RefOf<Owned[Name]> } = {
  actions: opRef("actions"),
  acceptStep: opRef("accept_step"),
  acceptThemeProposal: opRef("accept_theme_proposal"),
  accounts: opRef("accounts"),
  adoptNewerCopy: opRef("adopt_newer_copy"),
  agreeOwner: opRef("agree_owner"),
  alikeSteps: opRef("alike_steps"),
  answerRequest: opRef("answer_request"),
  askOfNoticed: opRef("ask_of_noticed"),
  askToLeave: opRef("ask_to_leave"),
  aspirationWords: opRef("aspiration_words"),
  aspirations: opRef("aspirations"),
  calculationsOf: opRef("calculations_of"),
  caseReadiness: opRef("case_readiness"),
  changeSelection: opRef("change_selection"),
  closeGoal: opRef("close_goal"),
  closeProject: opRef("close_project"),
  contacts: opRef("contacts"),
  courtNotice: opRef("court_notice"),
  createProject: opRef("create_project"),
  decideNoticed: opRef("decide_noticed"),
  declareAspiration: opRef("declare_aspiration"),
  declareBar: opRef("declare_bar"),
  declareGoal: opRef("declare_goal"),
  declareKindsOfWork: opRef("declare_kinds_of_work"),
  declareStake: opRef("declare_stake"),
  declareTheme: opRef("declare_theme"),
  declineStep: opRef("decline_step"),
  departFromAspiration: opRef("depart_from_aspiration"),
  determinations: opRef("determinations"),
  directory: opRef("directory"),
  disclosedTies: opRef("disclosed_ties"),
  dismissedSuggestions: opRef("dismissed_suggestions"),
  docketOwes: opRef("docket_owes"),
  draftReport: opRef("draft_report"),
  drafts: opRef("case_drafts"),
  drawOn: opRef("draw_on_question"),
  expungeFromAspirations: opRef("expunge_from_aspirations"),
  expungeFromProject: opRef("expunge_from_project"),
  expungeWords: opRef("expunge_words"),
  finds: opRef("finds"),
  flagsOn: opRef("flags_on"),
  forkProject: opRef("fork_project"),
  gapsOf: opRef("gaps_of"),
  goals: opRef("goals"),
  heldCaptures: opRef("held_captures"),
  heldDocument: opRef("held_document"),
  ifTheyLeave: opRef("if_they_leave"),
  instancesOf: opRef("instances_of"),
  inviteToProject: opRef("invite_to_project"),
  joinProject: opRef("join_project"),
  joinRequests: opRef("join_requests"),
  judgeContact: opRef("judge_contact"),
  keepCited: opRef("keep_cited"),
  keepInterview: opRef("keep_interview"),
  keepReport: opRef("keep_report"),
  labelsOf: opRef("labels_of"),
  leaveAsOwner: opRef("leave_as_owner"),
  linkObjective: opRef("link_objective"),
  limitedDocuments: opRef("limited_documents"),
  listCases: opRef("list_cases"),
  lookedAtFlag: opRef("looked_at_flag"),
  memberFacts: opRef("member_facts"),
  membersByHandle: opRef("members_by_handle"),
  milestones: opRef("milestones"),
  namesOfNorms: opRef("names_of_norms"),
  newerCopiesNoticed: opRef("newer_copies_noticed"),
  notes: opRef("notes"),
  noticedFindings: opRef("noticed_findings"),
  objectiveHistory: opRef("objective_history"),
  openAnalysisProposals: opRef("open_analysis_proposals"),
  openFollowProposals: opRef("open_follow_proposals"),
  openGuideProposals: opRef("open_guide_proposals"),
  openHypothesisProposals: opRef("open_hypothesis_proposals"),
  openMoneyProposals: opRef("open_money_proposals"),
  openObligationsProposals: opRef("open_obligations_proposals"),
  openOfficeActsProposals: opRef("open_office_acts_proposals"),
  openOrganisationsProposals: opRef("open_organisations_proposals"),
  openQuestion: opRef("open_question"),
  openReadingProposals: opRef("open_reading_proposals"),
  openRecommendations: opRef("open_recommendations"),
  openRegisterProposals: opRef("open_register_proposals"),
  openScriptProposals: opRef("open_wizard_script_proposals"),
  openStandingProposals: opRef("open_standing_proposals"),
  openStatementProposals: opRef("open_statement_proposals"),
  openStepProposals: opRef("open_step_proposals"),
  openSuggestedResponses: opRef("open_suggested_responses"),
  openSuggestedVersions: opRef("open_suggested_versions"),
  openThemeProposals: opRef("open_theme_proposals"),
  openTheories: opRef("open_theories"),
  openTimeProposals: opRef("open_time_proposals"),
  optionProposals: opRef("option_proposals"),
  ownProjects: opRef("own_projects"),
  pairFinding: opRef("pair_finding"),
  participants: opRef("participants"),
  personsNamed: opRef("persons_named"),
  placeInTheme: opRef("place_in_theme"),
  plans: opRef("plans"),
  projectBar: opRef("project_bar"),
  projectHistory: opRef("project_history"),
  projectLife: opRef("project_life"),
  projectMarks: opRef("project_marks"),
  projectOrigin: opRef("project_origin"),
  projectSkeleton: opRef("project_skeleton"),
  projectStanding: opRef("project_standing"),
  proposals: opRef("norm_proposals"),
  proposedWatches: opRef("proposed_watches"),
  pursuit: opRef("pursuit"),
  questions: opRef("questions"),
  readActionPlan: opRef("read_action_plan"),
  readContent: opRef("read_content"),
  readFeed: opRef("read_feed"),
  readLens: opRef("read_lens"),
  readProgression: opRef("read_progression"),
  readProject: opRef("read_project"),
  readQuestion: opRef("read_question"),
  readRerun: opRef("read_rerun"),
  readTeamPage: opRef("read_team_page"),
  readTheme: opRef("read_theme"),
  recordClaim: opRef("record_claim"),
  recordDeadEnd: opRef("record_dead_end"),
  remindMeOfMilestone: opRef("remind_me_of_milestone"),
  releaseDocuments: opRef("release_documents"),
  removeParticipant: opRef("remove_participant"),
  reopenProject: opRef("reopen_project"),
  reports: opRef("reports"),
  requestToJoin: opRef("request_to_join"),
  reruns: opRef("reruns"),
  rescueProject: opRef("rescue_project"),
  retireAspiration: opRef("retire_aspiration"),
  reviseAspiration: opRef("revise_aspiration"),
  reviseGoal: opRef("revise_goal"),
  search: opRef("search"),
  selection: opRef("selection"),
  setCondition: opRef("set_condition"),
  setCounselMatter: opRef("set_counsel_matter"),
  setMilestone: opRef("set_milestone"),
  setProjectSight: opRef("set_project_sight"),
  shareNote: opRef("share_note"),
  stances: opRef("project_stances"),
  startFrom: opRef("start_from"),
  stateObjective: opRef("state_objective"),
  steps: opRef("steps"),
  takeOffMilestone: opRef("take_off_milestone"),
  takeUpQuestion: opRef("take_up_question"),
  teamZone: opRef("team_zone"),
  themes: opRef("themes"),
  tieToClaim: opRef("tie_to_claim"),
  timeline: opRef("timeline"),
  toldOfCourt: opRef("told_of_court"),
  voteOwnerRemoval: opRef("vote_owner_removal"),
  watchWork: opRef("watch_work"),
  whereEvidenceStands: opRef("where_evidence_stands"),
  withdrawAccount: opRef("withdraw_account"),
  withdrawFromTheme: opRef("withdraw_from_theme"),
  withdrawRequest: opRef("withdraw_request"),
  wordsKept: opRef("words_kept"),
  whereItStands: opRef("where_it_stands"),
};

/** What the op of a name answers; of an act, what it wrote. */
export type Answer<Name extends keyof typeof OPS> =
  (typeof OPS)[Name] extends OpRef<infer _A, infer T, infer _C, infer _N> ? T : never;
/** What the act of a name takes, as a screen gives it. */
export type Taken<Name extends keyof typeof OPS> =
  (typeof OPS)[Name] extends OpRef<infer A, infer _T, infer _C, infer _N> ? Arguments<A> : never;
