// What this Civicsmith declares of its own packages: each one's declaration and readings, which hold material back that
// rests on a document, and what each does over its tables once a team's copy is put back.
import {
  ACQUISITION_PACKAGE,
  ACQUISITION_READINGS,
  type Acquiring,
  acquisitionRebuild,
} from "@civicsmith/intake-acquisition";
import { ATTESTATIONS_PACKAGE, ATTESTATIONS_READINGS } from "@civicsmith/intake-attestations";
import { CAPTURE_PACKAGE, CAPTURE_READINGS, type Capturing, captureRebuild } from "@civicsmith/intake-capture";
import {
  CAPTURED_FILES_PACKAGE,
  CAPTURED_FILES_READINGS,
  capturedFilesRebuild,
  type FileKeeping,
} from "@civicsmith/intake-captured-files";
import { FETCH_PACKAGE, FETCH_READINGS } from "@civicsmith/intake-fetch";
import { FILE_SAFETY_PACKAGE, FILE_SAFETY_READINGS } from "@civicsmith/intake-file-safety";
import { FILE_TOOLS_PACKAGE, FILE_TOOLS_READINGS } from "@civicsmith/intake-file-tools";
import { GATHERING_PACKAGE, GATHERING_READINGS, type Gathering, gatheringRebuild } from "@civicsmith/intake-gathering";
import { INBOX_PACKAGE, INBOX_READINGS } from "@civicsmith/intake-inbox";
import {
  INTERPRETATION_PACKAGE,
  INTERPRETATION_READINGS,
  type Interpreting,
  interpretationRebuild,
} from "@civicsmith/intake-interpretation";
import { MEMBER_SIGN_INS_PACKAGE } from "@civicsmith/intake-member-sign-ins";
import { REVIEW_PACKAGE, REVIEW_READINGS, type Reviewing, reviewRebuild } from "@civicsmith/intake-review";
import { SAFE_VIEWS_PACKAGE, SAFE_VIEWS_READINGS } from "@civicsmith/intake-safe-views";
import { SOURCE_PARTS_PACKAGE, SOURCE_PARTS_READINGS } from "@civicsmith/intake-source-parts";
import { SOURCES_PACKAGE, SOURCES_READINGS } from "@civicsmith/intake-sources";
import { TEXT_PACKAGE, TEXT_READINGS, type TextKeeping, textRebuild } from "@civicsmith/intake-text";
import { WITHHOLDING_PACKAGE, WITHHOLDING_READINGS } from "@civicsmith/intake-withholding";
import { AUTHORITY_PACKAGE, AUTHORITY_READINGS, type EveryProjectReader } from "@civicsmith/kernel-authority";
import { CREDENTIALS_PACKAGE, CREDENTIALS_READINGS } from "@civicsmith/kernel-credentials";
import { INSTANCE_PACKAGE, INSTANCE_READINGS } from "@civicsmith/kernel-instance";
import { MEMBERS_PACKAGE, MEMBERS_READINGS, type MembersRoot, membersRebuild } from "@civicsmith/kernel-members";
import { PROVENANCE_PACKAGE, PROVENANCE_READINGS } from "@civicsmith/kernel-provenance";
import { RECORD_PACKAGE, RECORD_READINGS, recordRebuild } from "@civicsmith/kernel-record";
import {
  type EveryScopeStores,
  type OwnerReadings,
  type OwnerRebuild,
  type PackageDeclaration,
  parsePackageName,
  type Randomness,
  type Scope,
} from "@civicsmith/kernel-store";
import { ACTION_PACKAGE, ACTION_READINGS, type Actions, actionRebuild } from "@civicsmith/slice-action";
import {
  ACTION_DATES_PACKAGE,
  ACTION_DATES_READINGS,
  type ActionDates,
  actionDatesRebuild,
} from "@civicsmith/slice-action-dates";
import {
  ACTION_KEEPING_PACKAGE,
  ACTION_KEEPING_READINGS,
  actionKeepingRebuild,
} from "@civicsmith/slice-action-keeping";
import { AI_ACCOUNTS_PACKAGE, AI_ACCOUNTS_READINGS } from "@civicsmith/slice-ai-accounts";
import { AI_CATALOG_PACKAGE, AI_CATALOG_READINGS } from "@civicsmith/slice-ai-catalog";
import { AI_USE_PACKAGE, AI_USE_READINGS } from "@civicsmith/slice-ai-use";
import {
  ASPIRATIONS_PACKAGE,
  ASPIRATIONS_READINGS,
  type Aspiring,
  aspirationsRebuild,
} from "@civicsmith/slice-aspirations";
import { ASSISTANT_PACKAGE, ASSISTANT_READINGS } from "@civicsmith/slice-assistant";
import { BIAS_PACKAGE, BIAS_READINGS, type Bias, biasRebuild } from "@civicsmith/slice-bias";
import {
  BREACH_EFFECTS_PACKAGE,
  BREACH_EFFECTS_READINGS,
  type BreachEffects,
  breachEffectsRebuild,
} from "@civicsmith/slice-breach-effects";
import {
  CASE_CHECKS_PACKAGE,
  CASE_CHECKS_READINGS,
  type Checking,
  caseChecksRebuild,
} from "@civicsmith/slice-case-checks";
import { CASE_DRAFTS_PACKAGE, CASE_DRAFTS_READINGS } from "@civicsmith/slice-case-drafts";
import {
  CASE_EVIDENCE_PACKAGE,
  CASE_EVIDENCE_READINGS,
  caseEvidenceRebuild,
  type Evidencing,
} from "@civicsmith/slice-case-evidence";
import {
  CASE_PREPARATION_PACKAGE,
  CASE_PREPARATION_READINGS,
  casePreparationRebuild,
  type Preparing,
} from "@civicsmith/slice-case-preparation";
import {
  CASE_SIGNING_PACKAGE,
  CASE_SIGNING_READINGS,
  type CaseSigning,
  caseSigningRebuild,
} from "@civicsmith/slice-case-signing";
import { CITING_PACKAGE, CITING_READINGS, type Citing, citingRebuild } from "@civicsmith/slice-citing";
import { CONTENT_PACKAGE, CONTENT_READINGS, type Contents, contentRebuild } from "@civicsmith/slice-content";
import { CONTRADICTION_PACKAGE, CONTRADICTION_READINGS } from "@civicsmith/slice-contradiction";
import {
  CONTRADICTION_ACTS_PACKAGE,
  CONTRADICTION_ACTS_READINGS,
  CONTRADICTION_REBUILD,
} from "@civicsmith/slice-contradiction-acts";
import {
  COUNSEL_PACKETS_PACKAGE,
  COUNSEL_PACKETS_READINGS,
  type CounselPackets,
  counselPacketsRebuild,
} from "@civicsmith/slice-counsel-packets";
import {
  DETERMINATIONS_PACKAGE,
  DETERMINATIONS_READINGS,
  type Determinations,
  determinationsRebuild,
} from "@civicsmith/slice-determinations";
import { DOCKET_PACKAGE, DOCKET_READINGS } from "@civicsmith/slice-docket";
import { DOCKET_DOCUMENTS_PACKAGE } from "@civicsmith/slice-docket-documents";
import { DOCKET_INBOX_PACKAGE, DOCKET_INBOX_READINGS } from "@civicsmith/slice-docket-inbox";
import { DOCKET_SIGNING_PACKAGE, DOCKET_SIGNING_READINGS } from "@civicsmith/slice-docket-signing";
import { ESCALATION_PACKAGE, ESCALATION_READINGS } from "@civicsmith/slice-escalation";
import { carriedAs, EXPORT_PACKAGE, EXPORT_READINGS, type TableExpected } from "@civicsmith/slice-export";
import { FILING_FACTS_PACKAGE } from "@civicsmith/slice-filing-facts";
import { FILING_TEMPLATES_PACKAGE, FILING_TEMPLATES_READINGS } from "@civicsmith/slice-filing-templates";
import { FILINGS_PACKAGE, FILINGS_READINGS, type Filings, filingsRebuild } from "@civicsmith/slice-filings";
import { FIND_PACKAGE, type Finding, findRebuild } from "@civicsmith/slice-find";
import {
  FOLLOW_READINGS_PACKAGE,
  FOLLOW_READINGS_READINGS,
  type FollowReadings,
  followReadingsRebuild,
} from "@civicsmith/slice-follow-readings";
import { FOLLOWING_PACKAGE, FOLLOWING_READINGS, type Following, followingRebuild } from "@civicsmith/slice-following";
import { GUIDES_PACKAGE, GUIDES_READINGS, type Guides, guidesRebuild } from "@civicsmith/slice-guides";
import {
  HELD_COPIES_PACKAGE,
  HELD_COPIES_READINGS,
  type HeldCopies,
  heldCopiesRebuild,
} from "@civicsmith/slice-held-copies";
import { IMPORT_PACKAGE, IMPORT_READINGS } from "@civicsmith/slice-import";
import { IMPORT_ARRIVALS_PACKAGE, IMPORT_ARRIVALS_READINGS } from "@civicsmith/slice-import-arrivals";
import { IMPORT_KEEPING_PACKAGE, IMPORT_KEEPING_READINGS } from "@civicsmith/slice-import-keeping";
import { IMPORT_LENS_PACKAGE, IMPORT_LENS_READINGS } from "@civicsmith/slice-import-lens";
import { INQUIRY_PACKAGE, INQUIRY_READINGS, type Inquiries, inquiryRebuild } from "@civicsmith/slice-inquiry";
import {
  LITIGATION_HOLDS_PACKAGE,
  LITIGATION_HOLDS_READINGS,
  type LitigationHolds,
  litigationHoldsRebuild,
} from "@civicsmith/slice-litigation-holds";
import { LOOKS_PACKAGE, LOOKS_READINGS, type Looks, looksRebuild } from "@civicsmith/slice-looks";
import { NETWORK_PACKAGE, NETWORK_READINGS, NETWORK_REBUILD } from "@civicsmith/slice-network";
import {
  NORM_ANSWERS_PACKAGE,
  NORM_ANSWERS_READINGS,
  type NormAnswers,
  normAnswersRebuild,
} from "@civicsmith/slice-norm-answers";
import {
  OPERATIONS_PACKAGE,
  OPERATIONS_READINGS,
  type Operating,
  operationsRebuild,
} from "@civicsmith/slice-operations";
import { PLAN_REPLIES_PACKAGE, PLAN_REPLIES_READINGS } from "@civicsmith/slice-plan-replies";
import { PLANS_PACKAGE, PLANS_READINGS, type Plans, plansRebuild } from "@civicsmith/slice-plans";
import {
  PROJECT_JOURNAL_PACKAGE,
  PROJECT_JOURNAL_READINGS,
  type ProjectJournal,
  projectJournalRebuild,
} from "@civicsmith/slice-project-journal";
import {
  PROJECT_STANCES_PACKAGE,
  PROJECT_STANCES_READINGS,
  type ProjectStances,
  projectStancesRebuild,
} from "@civicsmith/slice-project-stances";
import { PROJECTS_PACKAGE, PROJECTS_READINGS, type Projects, projectsRebuild } from "@civicsmith/slice-projects";
import {
  PUBLIC_DOCKET_PACKAGE,
  PUBLIC_DOCKET_READINGS,
  type PublicDocket,
  publicDocketRebuild,
} from "@civicsmith/slice-public-docket";
import {
  PUBLIC_READ_PACKAGE,
  PUBLIC_READ_READINGS,
  type PublicRead,
  publicReadRebuild,
} from "@civicsmith/slice-public-read";
import {
  PUBLICATION_PACKAGE,
  PUBLICATION_READINGS,
  type Publication,
  publicationRebuild,
} from "@civicsmith/slice-publication";
import {
  type HeldQuestions,
  QUESTION_KEEPING_PACKAGE,
  QUESTION_KEEPING_READINGS,
  questionKeepingRebuild,
} from "@civicsmith/slice-question-keeping";
import {
  QUESTION_READING_PACKAGE,
  QUESTION_READING_READINGS,
  type QuestionReading,
  questionReadingRebuild,
} from "@civicsmith/slice-question-reading";
import {
  REEVALUATION_PACKAGE,
  REEVALUATION_READINGS,
  type Reevaluating,
  reevaluationRebuild,
} from "@civicsmith/slice-reevaluation";
import {
  REGISTER_IMPORTS_PACKAGE,
  REGISTER_IMPORTS_READINGS,
  type RegisterImports,
  registerImportsRebuild,
} from "@civicsmith/slice-register-imports";
import {
  REGISTER_LIST_PACKAGE,
  REGISTER_LIST_READINGS,
  type RegisterList,
  registerListRebuild,
} from "@civicsmith/slice-register-list";
import { REGISTERS_PACKAGE, REGISTERS_READINGS, type Registers, registersRebuild } from "@civicsmith/slice-registers";
import { RENDITIONS_PACKAGE, RENDITIONS_READINGS } from "@civicsmith/slice-renditions";
import { RESTORE_PACKAGE, RESTORE_READINGS } from "@civicsmith/slice-restore";
import {
  REVIEW_COPIES_PACKAGE,
  REVIEW_COPIES_READINGS,
  type ReviewCopies,
  reviewCopiesRebuild,
} from "@civicsmith/slice-review-copies";
import { RUN_WEB_PACKAGE, RUN_WEB_READINGS } from "@civicsmith/slice-run-web";
import { STANDING_PACKAGE } from "@civicsmith/slice-standing";
import {
  STANDING_ACTS_PACKAGE,
  STANDING_ACTS_READINGS,
  type StandingActs,
  standingActsRebuild,
} from "@civicsmith/slice-standing-acts";
import { STEPS_PACKAGE, STEPS_READINGS } from "@civicsmith/slice-steps";
import {
  SUCCESS_RECORDS_PACKAGE,
  SUCCESS_RECORDS_READINGS,
  type Successes,
  successRecordsRebuild,
} from "@civicsmith/slice-success-records";
import { SWEEPS_PACKAGE, SWEEPS_READINGS, type Sweeps, sweepsRebuild } from "@civicsmith/slice-sweeps";
import {
  UNDERSTANDING_PACKAGE,
  UNDERSTANDING_READINGS,
  type Understanding,
  understandingRebuild,
} from "@civicsmith/slice-understanding";
import { WATCHES_PACKAGE, WATCHES_READINGS, type Watches, watchesRebuild } from "@civicsmith/slice-watches";
import { WEB_SEARCH_PACKAGE, WEB_SEARCH_READINGS } from "@civicsmith/slice-web-search";
import {
  WIZARD_SCRIPTS_PACKAGE,
  WIZARD_SCRIPTS_READINGS,
  type WizardScripts,
  wizardScriptsRebuild,
} from "@civicsmith/slice-wizard-scripts";
import { ANALYSIS_PACKAGE, ANALYSIS_READINGS } from "@civicsmith/substrate-analysis";
import { ANALYSIS_PROPOSALS_PACKAGE, ANALYSIS_PROPOSALS_READINGS } from "@civicsmith/substrate-analysis-proposals";
import { CALENDAR_PACKAGE, CALENDAR_READINGS, type Calendar, calendarRebuild } from "@civicsmith/substrate-calendar";
import { CONTRACTS_PACKAGE, CONTRACTS_READINGS } from "@civicsmith/substrate-contracts";
import { DATASETS_PACKAGE, DATASETS_READINGS } from "@civicsmith/substrate-datasets";
import { ENTITIES_PACKAGE, ENTITIES_READINGS } from "@civicsmith/substrate-entities";
import { INTEREST_CHECKS_PACKAGE, INTEREST_CHECKS_READINGS } from "@civicsmith/substrate-interest-checks";
import { JUDGMENTS_PACKAGE, JUDGMENTS_READINGS } from "@civicsmith/substrate-judgments";
import { LAW_PACKAGE } from "@civicsmith/substrate-law";
import { LIKE_CASES_PACKAGE } from "@civicsmith/substrate-like-cases";
import { MONEY_PACKAGE, MONEY_READINGS } from "@civicsmith/substrate-money";
import { MONEY_SUMS_PACKAGE, MONEY_SUMS_READINGS } from "@civicsmith/substrate-money-sums";
import { NORM_BINDING_PACKAGE, NORM_BINDING_READINGS } from "@civicsmith/substrate-norm-binding";
import { NORMS_PACKAGE, NORMS_READINGS } from "@civicsmith/substrate-norms";
import { OBLIGATIONS_PACKAGE, OBLIGATIONS_READINGS } from "@civicsmith/substrate-obligations";
import { OFFICE_ACTS_PACKAGE, OFFICE_ACTS_READINGS } from "@civicsmith/substrate-office-acts";
import {
  ORGANISATIONS_PACKAGE,
  ORGANISATIONS_READINGS,
  type Organisations,
  organisationsRebuild,
} from "@civicsmith/substrate-organisations";
import { PATTERNS_PACKAGE, PATTERNS_READINGS } from "@civicsmith/substrate-patterns";
import { PEOPLE_PACKAGE, PEOPLE_READINGS, type People, peopleRebuild } from "@civicsmith/substrate-people";
import { POLICIES_PACKAGE } from "@civicsmith/substrate-policies";
import { STANDARDS_PACKAGE } from "@civicsmith/substrate-standards";
import { TIES_PACKAGE, TIES_READINGS } from "@civicsmith/substrate-ties";
import { TIME_PACKAGE, TIME_READINGS, type Time, timeRebuild } from "@civicsmith/substrate-time";
import { TRAVERSE_PACKAGE } from "@civicsmith/substrate-traverse";
import { type OwnCivicsmith } from "@civicsmith/tool-team-copy";
import { FEED_PACKAGE, FEED_READINGS } from "@civicsmith/ui-feed";

import { kept } from "./bound.ts";

type Declared = Pick<PackageDeclaration, "name" | "tables">;

/** Every package started here that keeps tables or could, but the record, which keeps a set in every scope. */
export const PACKAGES: readonly PackageDeclaration[] = [
  INSTANCE_PACKAGE,
  MEMBERS_PACKAGE,
  AUTHORITY_PACKAGE,
  CREDENTIALS_PACKAGE,
  AI_CATALOG_PACKAGE,
  AI_ACCOUNTS_PACKAGE,
  AI_USE_PACKAGE,
  WEB_SEARCH_PACKAGE,
  PROVENANCE_PACKAGE,
  LOOKS_PACKAGE,
  ENTITIES_PACKAGE,
  TRAVERSE_PACKAGE,
  TIES_PACKAGE,
  TIME_PACKAGE,
  CALENDAR_PACKAGE,
  FETCH_PACKAGE,
  MEMBER_SIGN_INS_PACKAGE,
  ATTESTATIONS_PACKAGE,
  CAPTURED_FILES_PACKAGE,
  CAPTURE_PACKAGE,
  GATHERING_PACKAGE,
  REVIEW_PACKAGE,
  WITHHOLDING_PACKAGE,
  FILE_SAFETY_PACKAGE,
  FILE_TOOLS_PACKAGE,
  SAFE_VIEWS_PACKAGE,
  TEXT_PACKAGE,
  INTERPRETATION_PACKAGE,
  ACQUISITION_PACKAGE,
  CONTENT_PACKAGE,
  RENDITIONS_PACKAGE,
  INBOX_PACKAGE,
  SOURCES_PACKAGE,
  SOURCE_PARTS_PACKAGE,
  MONEY_PACKAGE,
  MONEY_SUMS_PACKAGE,
  CONTRACTS_PACKAGE,
  ORGANISATIONS_PACKAGE,
  PEOPLE_PACKAGE,
  INTEREST_CHECKS_PACKAGE,
  NORMS_PACKAGE,
  NORM_BINDING_PACKAGE,
  LAW_PACKAGE,
  STANDARDS_PACKAGE,
  JUDGMENTS_PACKAGE,
  POLICIES_PACKAGE,
  OBLIGATIONS_PACKAGE,
  OFFICE_ACTS_PACKAGE,
  DATASETS_PACKAGE,
  ANALYSIS_PACKAGE,
  LIKE_CASES_PACKAGE,
  ANALYSIS_PROPOSALS_PACKAGE,
  PATTERNS_PACKAGE,
  BIAS_PACKAGE,
  PUBLIC_DOCKET_PACKAGE,
  PUBLICATION_PACKAGE,
  NETWORK_PACKAGE,
  PUBLIC_READ_PACKAGE,
  QUESTION_KEEPING_PACKAGE,
  INQUIRY_PACKAGE,
  QUESTION_READING_PACKAGE,
  CITING_PACKAGE,
  CONTRADICTION_PACKAGE,
  CONTRADICTION_ACTS_PACKAGE,
  STEPS_PACKAGE,
  UNDERSTANDING_PACKAGE,
  ASPIRATIONS_PACKAGE,
  STANDING_ACTS_PACKAGE,
  OPERATIONS_PACKAGE,
  SWEEPS_PACKAGE,
  FOLLOW_READINGS_PACKAGE,
  FOLLOWING_PACKAGE,
  WATCHES_PACKAGE,
  REGISTER_LIST_PACKAGE,
  REGISTERS_PACKAGE,
  REGISTER_IMPORTS_PACKAGE,
  FIND_PACKAGE,
  STANDING_PACKAGE,
  IMPORT_KEEPING_PACKAGE,
  IMPORT_PACKAGE,
  IMPORT_LENS_PACKAGE,
  IMPORT_ARRIVALS_PACKAGE,
  DOCKET_DOCUMENTS_PACKAGE,
  DOCKET_PACKAGE,
  DOCKET_INBOX_PACKAGE,
  DOCKET_SIGNING_PACKAGE,
  REEVALUATION_PACKAGE,
  PROJECT_STANCES_PACKAGE,
  NORM_ANSWERS_PACKAGE,
  DETERMINATIONS_PACKAGE,
  BREACH_EFFECTS_PACKAGE,
  SUCCESS_RECORDS_PACKAGE,
  ACTION_KEEPING_PACKAGE,
  ACTION_PACKAGE,
  PROJECT_JOURNAL_PACKAGE,
  CASE_DRAFTS_PACKAGE,
  PROJECTS_PACKAGE,
  REVIEW_COPIES_PACKAGE,
  CASE_EVIDENCE_PACKAGE,
  CASE_CHECKS_PACKAGE,
  CASE_PREPARATION_PACKAGE,
  CASE_SIGNING_PACKAGE,
  LITIGATION_HOLDS_PACKAGE,
  HELD_COPIES_PACKAGE,
  ACTION_DATES_PACKAGE,
  ESCALATION_PACKAGE,
  FILING_TEMPLATES_PACKAGE,
  FILING_FACTS_PACKAGE,
  FILINGS_PACKAGE,
  COUNSEL_PACKETS_PACKAGE,
  PLANS_PACKAGE,
  PLAN_REPLIES_PACKAGE,
  GUIDES_PACKAGE,
  WIZARD_SCRIPTS_PACKAGE,
  RUN_WEB_PACKAGE,
  ASSISTANT_PACKAGE,
  EXPORT_PACKAGE,
  RESTORE_PACKAGE,
  FEED_PACKAGE,
];

/** What the rows that travel name, of every package whose rows do. The rest have tables whose rows never leave, or
 *  leave only locked, or none. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const READINGS: readonly OwnerReadings[] = [
  RECORD_READINGS,
  INSTANCE_READINGS,
  MEMBERS_READINGS,
  AUTHORITY_READINGS,
  CREDENTIALS_READINGS,
  AI_CATALOG_READINGS,
  AI_ACCOUNTS_READINGS,
  AI_USE_READINGS,
  WEB_SEARCH_READINGS,
  PROVENANCE_READINGS,
  LOOKS_READINGS,
  ENTITIES_READINGS,
  TIES_READINGS,
  TIME_READINGS,
  CALENDAR_READINGS,
  FETCH_READINGS,
  ATTESTATIONS_READINGS,
  CAPTURED_FILES_READINGS,
  CAPTURE_READINGS,
  GATHERING_READINGS,
  REVIEW_READINGS,
  WITHHOLDING_READINGS,
  FILE_SAFETY_READINGS,
  FILE_TOOLS_READINGS,
  SAFE_VIEWS_READINGS,
  TEXT_READINGS,
  INTERPRETATION_READINGS,
  ACQUISITION_READINGS,
  CONTENT_READINGS,
  RENDITIONS_READINGS,
  INBOX_READINGS,
  SOURCES_READINGS,
  SOURCE_PARTS_READINGS,
  MONEY_READINGS,
  MONEY_SUMS_READINGS,
  CONTRACTS_READINGS,
  ORGANISATIONS_READINGS,
  PEOPLE_READINGS,
  INTEREST_CHECKS_READINGS,
  NORMS_READINGS,
  NORM_BINDING_READINGS,
  JUDGMENTS_READINGS,
  OBLIGATIONS_READINGS,
  OFFICE_ACTS_READINGS,
  DATASETS_READINGS,
  ANALYSIS_READINGS,
  ANALYSIS_PROPOSALS_READINGS,
  PATTERNS_READINGS,
  BIAS_READINGS,
  PUBLIC_DOCKET_READINGS,
  PUBLICATION_READINGS,
  NETWORK_READINGS,
  PUBLIC_READ_READINGS,
  QUESTION_KEEPING_READINGS,
  INQUIRY_READINGS,
  QUESTION_READING_READINGS,
  CITING_READINGS,
  CONTRADICTION_READINGS,
  CONTRADICTION_ACTS_READINGS,
  STEPS_READINGS,
  UNDERSTANDING_READINGS,
  ASPIRATIONS_READINGS,
  STANDING_ACTS_READINGS,
  OPERATIONS_READINGS,
  SWEEPS_READINGS,
  FOLLOW_READINGS_READINGS,
  FOLLOWING_READINGS,
  WATCHES_READINGS,
  REGISTER_LIST_READINGS,
  REGISTERS_READINGS,
  REGISTER_IMPORTS_READINGS,
  IMPORT_KEEPING_READINGS,
  IMPORT_READINGS,
  IMPORT_LENS_READINGS,
  IMPORT_ARRIVALS_READINGS,
  DOCKET_READINGS,
  DOCKET_INBOX_READINGS,
  DOCKET_SIGNING_READINGS,
  REEVALUATION_READINGS,
  PROJECT_STANCES_READINGS,
  NORM_ANSWERS_READINGS,
  DETERMINATIONS_READINGS,
  BREACH_EFFECTS_READINGS,
  SUCCESS_RECORDS_READINGS,
  ACTION_KEEPING_READINGS,
  ACTION_READINGS,
  PROJECT_JOURNAL_READINGS,
  PROJECTS_READINGS,
  CASE_DRAFTS_READINGS,
  REVIEW_COPIES_READINGS,
  CASE_EVIDENCE_READINGS,
  CASE_CHECKS_READINGS,
  CASE_PREPARATION_READINGS,
  CASE_SIGNING_READINGS,
  LITIGATION_HOLDS_READINGS,
  HELD_COPIES_READINGS,
  ACTION_DATES_READINGS,
  ESCALATION_READINGS,
  FILING_TEMPLATES_READINGS,
  FILINGS_READINGS,
  COUNSEL_PACKETS_READINGS,
  PLANS_READINGS,
  PLAN_REPLIES_READINGS,
  GUIDES_READINGS,
  WIZARD_SCRIPTS_READINGS,
  RUN_WEB_READINGS,
  ASSISTANT_READINGS,
  EXPORT_READINGS,
  RESTORE_READINGS,
  FEED_READINGS,
];

/** The packages that say what of theirs rests on a document about to be limited to some projects. */
export const RESTING: readonly Declared[] = [
  ENTITIES_PACKAGE,
  TIES_PACKAGE,
  TIME_PACKAGE,
  CALENDAR_PACKAGE,
  MONEY_PACKAGE,
  MONEY_SUMS_PACKAGE,
  ORGANISATIONS_PACKAGE,
  PEOPLE_PACKAGE,
  NORMS_PACKAGE,
  NORM_BINDING_PACKAGE,
  JUDGMENTS_PACKAGE,
  CONTRACTS_PACKAGE,
  OBLIGATIONS_PACKAGE,
  OFFICE_ACTS_PACKAGE,
  DATASETS_PACKAGE,
  ANALYSIS_PACKAGE,
  PUBLICATION_PACKAGE,
  OPERATIONS_PACKAGE,
  FOLLOW_READINGS_PACKAGE,
  REGISTERS_PACKAGE,
  REGISTER_IMPORTS_PACKAGE,
  INQUIRY_PACKAGE,
  STEPS_PACKAGE,
  UNDERSTANDING_PACKAGE,
  CONTRADICTION_PACKAGE,
  IMPORT_KEEPING_PACKAGE,
  DOCKET_PACKAGE,
  CASE_DRAFTS_PACKAGE,
  REVIEW_COPIES_PACKAGE,
  NORM_ANSWERS_PACKAGE,
  ACTION_KEEPING_PACKAGE,
  CASE_PREPARATION_PACKAGE,
  LITIGATION_HOLDS_PACKAGE,
  ACTION_DATES_PACKAGE,
  FILINGS_PACKAGE,
  COUNSEL_PACKETS_PACKAGE,
  PLANS_PACKAGE,
  PLAN_REPLIES_PACKAGE,
];

/** The root's own name to the record and to ops, through which it reads whether a document is held and seen, and what the
 *  feed is told of things (`above.ts`). It keeps nothing. */
export const PLANE_PACKAGE: PackageDeclaration<"meaning"> = Object.freeze({
  name: kept(parsePackageName("@civicsmith/app-plane")),
  scope: "meaning",
  tables: Object.freeze([]),
  idKinds: Object.freeze([]),
  dependsOn: Object.freeze([
    AI_USE_PACKAGE.name,
    ASSISTANT_PACKAGE.name,
    AUTHORITY_PACKAGE.name,
    BIAS_PACKAGE.name,
    CONTRADICTION_PACKAGE.name,
    CONTRADICTION_ACTS_PACKAGE.name,
    FOLLOWING_PACKAGE.name,
    IMPORT_PACKAGE.name,
    JUDGMENTS_PACKAGE.name,
    NORM_BINDING_PACKAGE.name,
    QUESTION_READING_PACKAGE.name,
    TIES_PACKAGE.name,
    WIZARD_SCRIPTS_PACKAGE.name,
  ]),
});
/** Its name to the record in the projects' own scope, through which it reads what a project's bundles cite. */
export const PLANE_PROJECTS: PackageDeclaration<"project"> = Object.freeze({
  name: kept(parsePackageName("@civicsmith/app-plane-projects")),
  scope: "project",
  tables: Object.freeze([]),
  idKinds: Object.freeze([]),
  dependsOn: Object.freeze([]),
});

/** What is done over each package's own tables once a team's copy is put back. `slice/restore` orders them by what each
 *  is made from. */
export const rebuildsOf = (made: {
  readonly scopes: EveryScopeStores;
  readonly everyProject: EveryProjectReader;
  readonly randomness: Randomness;
  readonly members: MembersRoot;
  readonly time: Time;
  readonly organisations: Organisations;
  readonly people: People;
  readonly calendar: Calendar;
  readonly looks: Looks;
  readonly keeping: FileKeeping;
  readonly capturing: Capturing;
  readonly gathering: Gathering;
  readonly reviewing: Reviewing;
  readonly text: TextKeeping;
  readonly interpreting: Interpreting;
  readonly acquiring: Acquiring;
  readonly contents: Contents;
  readonly bias: Bias;
  readonly publicDocket: PublicDocket;
  readonly publication: Publication;
  readonly publicRead: PublicRead;
  readonly held: HeldQuestions;
  readonly inquiries: Inquiries;
  readonly reading: QuestionReading;
  readonly citing: Citing;
  readonly reviewCopies: ReviewCopies;
  readonly guides: Guides;
  readonly scripts: WizardScripts;
  readonly understanding: Understanding;
  readonly aspiring: Aspiring;
  readonly acts: StandingActs;
  readonly operating: Operating;
  readonly sweeping: Sweeps;
  readonly readings: FollowReadings;
  readonly following: Following;
  readonly watches: Watches;
  readonly list: RegisterList;
  readonly registers: Registers;
  readonly bringingIn: RegisterImports;
  readonly finding: Finding;
  readonly reevaluating: Reevaluating;
  readonly stances: ProjectStances;
  readonly answering: NormAnswers;
  readonly determining: Determinations;
  readonly effects: BreachEffects;
  readonly successes: Successes;
  readonly actions: Actions;
  readonly evidencing: Evidencing;
  readonly checking: Checking;
  readonly journal: ProjectJournal;
  readonly preparing: Preparing;
  readonly litigation: LitigationHolds;
  readonly lockedCopies: HeldCopies;
  readonly dates: ActionDates;
  readonly filings: Filings;
  readonly packets: CounselPackets;
  readonly plans: Plans;
  readonly pursued: Projects;
  readonly signingCases: CaseSigning;
}): readonly OwnerRebuild[] => [
  recordRebuild(made.scopes, made.everyProject, made.randomness),
  membersRebuild(made.members),
  timeRebuild(made.time),
  organisationsRebuild(made.organisations),
  peopleRebuild(made.people),
  calendarRebuild(made.calendar),
  looksRebuild(made.looks),
  capturedFilesRebuild(made.keeping),
  captureRebuild(made.capturing),
  gatheringRebuild(made.gathering),
  reviewRebuild(made.reviewing),
  textRebuild(made.text),
  interpretationRebuild(made.interpreting),
  acquisitionRebuild(made.acquiring),
  contentRebuild(made.contents),
  biasRebuild(made.bias),
  publicDocketRebuild(made.publicDocket),
  publicationRebuild(made.publication),
  publicReadRebuild(made.publicRead),
  questionKeepingRebuild(made.held),
  inquiryRebuild(made.inquiries),
  questionReadingRebuild(made.reading),
  citingRebuild(made.citing),
  reviewCopiesRebuild(made.reviewCopies),
  guidesRebuild(made.guides),
  wizardScriptsRebuild(made.scripts),
  understandingRebuild(made.understanding),
  aspirationsRebuild(made.aspiring),
  standingActsRebuild(made.acts),
  operationsRebuild(made.operating),
  sweepsRebuild(made.sweeping),
  followingRebuild(made.following),
  followReadingsRebuild(made.readings),
  watchesRebuild(made.watches),
  registerListRebuild(made.list),
  registersRebuild(made.registers),
  registerImportsRebuild(made.bringingIn),
  findRebuild(made.finding),
  reevaluationRebuild(made.reevaluating),
  projectStancesRebuild(made.stances),
  normAnswersRebuild(made.answering),
  determinationsRebuild(made.determining),
  breachEffectsRebuild(made.effects),
  successRecordsRebuild(made.successes),
  actionKeepingRebuild(made.actions),
  actionRebuild(made.actions),
  caseEvidenceRebuild(made.evidencing),
  caseChecksRebuild(made.checking),
  projectJournalRebuild(made.journal),
  casePreparationRebuild(made.preparing),
  litigationHoldsRebuild(made.litigation),
  heldCopiesRebuild(made.lockedCopies),
  actionDatesRebuild(made.dates),
  filingsRebuild(made.filings),
  counselPacketsRebuild(made.packets),
  plansRebuild(made.plans),
  projectsRebuild(made.pursued),
  caseSigningRebuild(made.signingCases),
  NETWORK_REBUILD,
  CONTRADICTION_REBUILD,
];

const SCOPES: readonly Scope[] = ["head", "corpus", "meaning", "project", "published"];

export function ownCivicsmith(): OwnCivicsmith {
  const stated = (scope: Scope, { name: owner, tables }: Declared): readonly TableExpected[] =>
    tables.map((declared) => ({ scope, owner, table: declared.name, ...carriedAs(declared) }));
  const tables = [
    ...SCOPES.flatMap((scope) => stated(scope, RECORD_PACKAGE)),
    ...PACKAGES.flatMap((declaration) => stated(declaration.scope, declaration)),
  ];
  return { readings: READINGS, tables };
}
