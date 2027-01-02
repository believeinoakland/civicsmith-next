// The whole object put together: every package started over one store, each after those it depends on, and then every
// slot one package offers filled with what another makes for it. There is no rule here: what each part does is its
// package's, and a line that is missing leaves a slot empty, which its owner refuses by.
//
// A package is added in two places: its start among the others, with its slots below, and its line in `own.ts`.
import { listSource, sendToService } from "@civicsmith/dist-ai-list";
import { ADAPTERS } from "@civicsmith/fleet-agent";
import { PASS_MARKS } from "@civicsmith/found-ai-gate";
import { localDay } from "@civicsmith/found-civil-time";
import { contactFinder, type ProfileId, publicRegisters } from "@civicsmith/found-jurisdictions";
import { partLocks } from "@civicsmith/found-part-locks";
import { accusingWords } from "@civicsmith/found-rule-questions";
import {
  ACQUISITION_ITEMS,
  ACQUISITION_PACKAGE,
  registerWorkOrder as acquisitionOrder,
  liveCalibration,
  startAcquisition,
} from "@civicsmith/intake-acquisition";
import { ATTESTATIONS_PACKAGE, startAttestations } from "@civicsmith/intake-attestations";
import {
  CAPTURE_PACKAGE,
  captureHold,
  captureLocked,
  holdingOf,
  INFORMATION,
  startCapture,
  waitingFiles,
} from "@civicsmith/intake-capture";
import { CAPTURED_FILES_PACKAGE, fileHold, rawFiles, startCapturedFiles } from "@civicsmith/intake-captured-files";
import { FETCH_PACKAGE, startFetch } from "@civicsmith/intake-fetch";
import {
  captureReader,
  FILE_SAFETY_ITEMS,
  FILE_SAFETY_PACKAGE,
  type FileKeyReader,
  startFileSafety,
  useReader,
  viewedFiles,
} from "@civicsmith/intake-file-safety";
import { FILE_TOOLS_ITEMS, FILE_TOOLS_PACKAGE, startFileTools, TOOL_KEY } from "@civicsmith/intake-file-tools";
import {
  GATHERING_ITEMS,
  GATHERING_PACKAGE,
  registerHeldLater,
  registerReasonKept,
  startGathering,
} from "@civicsmith/intake-gathering";
import {
  INBOX_PACKAGE,
  inboxLocked,
  itemsKnown,
  SOURCES_ITEMS,
  startInbox,
  waitingFile,
} from "@civicsmith/intake-inbox";
import {
  INTERPRETATION_PACKAGE,
  laterAmong,
  READING_WORK,
  registerDimensions,
  registerPurposeWords,
  startInterpretation,
  statesOfData,
  statesOfDocuments,
} from "@civicsmith/intake-interpretation";
import { forgetMemberSignIns, MEMBER_SIGN_INS_PACKAGE, startMemberSignIns } from "@civicsmith/intake-member-sign-ins";
import {
  keepReasonBroughtIn,
  newerDocuments,
  originReader,
  REVIEW_PACKAGE,
  type Reviewing,
  registerContested,
  registerLaterHeld,
  registerWatchedReader,
  reviewLocked,
  startReview,
} from "@civicsmith/intake-review";
import { forgetWaiting, registerWaitingFiles, SAFE_VIEWS_PACKAGE, startSafeViews } from "@civicsmith/intake-safe-views";
import {
  registerLockedOwner,
  SOURCE_PARTS_ITEMS,
  SOURCE_PARTS_PACKAGE,
  startSourceParts,
} from "@civicsmith/intake-source-parts";
import {
  giveOffice,
  isSourceUnnamed,
  mayTellHanded,
  officeGiven,
  SOURCES_PACKAGE,
  sourceReader,
  sourcesLocked,
  startSources,
  WITHDRAWAL_ITEMS,
} from "@civicsmith/intake-sources";
import {
  keptFrom,
  registerKeptTexts,
  registerRegisterFiles,
  startText,
  TEXT_PACKAGE,
  textReader,
} from "@civicsmith/intake-text";
import {
  heldInConfidence,
  heldInProject,
  passageToldOf,
  type RestingReader,
  registerDocumentForgetter,
  registerPublishedReader,
  registerRestingReader,
  startWithholding,
  WITHHOLDING_ITEMS,
  WITHHOLDING_PACKAGE,
} from "@civicsmith/intake-withholding";
import {
  AUTHORITY_PACKAGE,
  activeProjectReader,
  counselMatterReader,
  everyProjectReader,
  hiddenReader,
  invitationsWaitingReader,
  joinedReader,
  joinedSinceReader,
  lastJoinedReader,
  lifecycleReader,
  materialForAi,
  ownerAdditionBallotsReader,
  ownerlessProjectsReader,
  ownerRemovalBallotsReader,
  ownMatterReader,
  positionReader,
  projectFence,
  projectReader,
  registerKeepAway,
  registerStakeWatcher,
  requestsAnsweredReader,
  requestsWaitingReader,
  stakeReader,
  startAuthority,
} from "@civicsmith/kernel-authority";
import {
  attemptCounter,
  attemptFigures,
  attemptsWaiting,
  awayCredentials,
  bindSecretsPackage,
  CREDENTIALS_PACKAGE,
  exploringRuns,
  firstEntry,
  liveToken,
  ownerKeyReader,
  pendingKeysReader,
  registerQuestionCheck,
  registerSecurityItems,
  runBearers,
  runSubjectOf,
  SECURITY_ITEMS,
  sessionReader,
  startCredentials,
} from "@civicsmith/kernel-credentials";
import { dimensionsReader } from "@civicsmith/kernel-dimension";
import { type Id, type Instant, parseId, parseTeamSlug } from "@civicsmith/kernel-grammar";
import {
  INSTANCE_PACKAGE,
  installInstance,
  PLACE_ITEMS,
  profilesReader,
  recordTeamAtClaim,
  registerPlaceItems,
  startInstance,
  teamDefaultBarReader,
  teamDescriptionReader,
  teamFiscalYearReader,
  teamReader,
  teamZoneReader,
} from "@civicsmith/kernel-instance";
import {
  ACCESS_ITEMS,
  ADMINISTRATOR_ENDED_ITEMS,
  activeMemberReader,
  activeMembersReader,
  administratorBallotsReader,
  administratorSinceReader,
  COVER_GIVEN_ITEMS,
  contributeReader,
  coverReader,
  custodyReader,
  departureWithinReader,
  installClaim,
  lastDepartureReader,
  MEMBERS_PACKAGE,
  memberContributesReader,
  memberSinceReader,
  membersLocked,
  membersRebuild,
  memberThenReader,
  registerAccessItems,
  registerAdministratorEndedItems,
  registerConfidentialReader,
  registerCoverGivenItems,
  registerDemandKinds,
  registerDepartureWatcher,
  registerFoundingAct,
  registerMemberSecrets,
  registerPauseReader,
  startMembers,
  unconfirmedExpertiseReader,
} from "@civicsmith/kernel-members";
import { itemReader } from "@civicsmith/kernel-notice";
import {
  admitCaller,
  type CallContext,
  offered,
  registerClassResolver,
  registerPasswordCheck,
  registerSightProducer,
  registerSourceKey,
} from "@civicsmith/kernel-ops";
import {
  type OutsideReader,
  readPassage,
  registerNewerDocumentsReader,
  registerPassageReader,
  registerWentReader,
  standsOutside,
} from "@civicsmith/kernel-passages";
import { PROVENANCE_PACKAGE, provenanceLocked, startProvenance } from "@civicsmith/kernel-provenance";
import {
  type BundleType,
  heldAndVisible,
  openProjector,
  registerEveryProjectReader,
  registerProjectReader as registerRecordProjects,
  registerTeamReader,
  registerUseReader,
} from "@civicsmith/kernel-record";
import { arm, bindSchedulerPackage, parsePhase, registerConsumer } from "@civicsmith/kernel-scheduler";
import {
  fileKey,
  nameExporter,
  nameLockedReader,
  nameRestorer,
  type PackageDeclaration,
  registerHoldCheck,
  registerLocks,
  writesSoFar,
} from "@civicsmith/kernel-store";
import { leftWordsTakers, registerRoute, registerRunQuestions, wordsForgetters } from "@civicsmith/kernel-work";
import { ACTION_ITEMS, ACTION_PACKAGE, actionKindReader, startActions } from "@civicsmith/slice-action";
import {
  ACTION_DATES_ITEMS,
  ACTION_DATES_PACKAGE,
  ACTION_WORK,
  datesResting,
  registerDayReader as registerDayInDates,
  registerReplyFollower,
  startActionDates,
} from "@civicsmith/slice-action-dates";
import {
  ACTION_KEEPING_PACKAGE,
  ACTION_TEAM_TEXTS,
  ACTION_TYPES,
  actionsResting,
  actionTimeline,
  noneExistsReader,
  ownActsReader,
  ownSendingCheck,
  requestsPursued,
  requestsSent,
  startActionKeeping,
} from "@civicsmith/slice-action-keeping";
import {
  AI_ACCOUNTS_PACKAGE,
  AI_PROGRAM_LOAN_PURPOSE,
  AI_PROGRAM_SIGN_IN_PURPOSE,
  exploringAccounts,
  type FederatedAccount,
  gatewayKeys,
  startAiAccounts,
  suggestionsReader,
} from "@civicsmith/slice-ai-accounts";
import { AI_CATALOG_PACKAGE, keepAwayReader, startAiCatalog } from "@civicsmith/slice-ai-catalog";
import { AI_USE_ITEMS, AI_USE_PACKAGE, accountsForWork, startAiUse } from "@civicsmith/slice-ai-use";
import { guideRules } from "@civicsmith/slice-answer-check";
import {
  ASPIRATIONS_PACKAGE,
  type AspirationPosition,
  type Aspiring,
  aspirationsChangedAfter,
  registerOpenGaps,
  registerPursuitSource,
  startAspirations,
  workServes,
} from "@civicsmith/slice-aspirations";
import {
  ASSISTANT_ITEMS,
  ASSISTANT_PACKAGE,
  type Assistant,
  type AssistantStart,
  assistantDesk,
  findsAgainst,
  proposalsRead,
  requestJudge,
  runInstructions,
  runMember,
  startAssistant,
} from "@civicsmith/slice-assistant";
import {
  BIAS_BUNDLE,
  BIAS_PACKAGE,
  registerWorkOrder as biasOrder,
  biasSetText,
  POLICY_STATEMENTS_WORK,
  registerMeasure,
  registerTeamDescription,
  registerWorkProducts,
  startBias,
} from "@civicsmith/slice-bias";
import {
  BREACH_EFFECTS_PACKAGE,
  BREACH_EFFECTS_TEAM_TEXTS,
  BREACH_EFFECTS_TYPES,
  startBreachEffects,
} from "@civicsmith/slice-breach-effects";
import {
  CASE_CHECKS_PACKAGE,
  registerDeterminations,
  registerDraftCheck,
  startCaseChecks,
} from "@civicsmith/slice-case-checks";
import {
  CASE_DRAFTS_PACKAGE,
  type CaseDrafts,
  DRAFTING_WORK,
  type DraftFeedPosition,
  draftsResting,
  draftsWorkedAfter,
  startCaseDrafts,
} from "@civicsmith/slice-case-drafts";
import { CASE_EVIDENCE_ITEMS, CASE_EVIDENCE_PACKAGE, startCaseEvidence } from "@civicsmith/slice-case-evidence";
import {
  CASE_PREPARATION_ITEMS,
  CASE_PREPARATION_PACKAGE,
  draftCheck,
  preparationsResting,
  startCasePreparation,
} from "@civicsmith/slice-case-preparation";
import { CASE_SIGNING_ITEMS, CASE_SIGNING_PACKAGE, startCaseSigning } from "@civicsmith/slice-case-signing";
import { bindQuestionOpener, CITING_ITEMS, CITING_PACKAGE, startCiting, VERSION_WORK } from "@civicsmith/slice-citing";
import {
  CONTENT_PACKAGE,
  memberAccounts,
  OBSERVATION,
  OBSERVATION_ID,
  observationText,
  passageReader,
  registerCited,
  registerRowPlaces,
  startContent,
} from "@civicsmith/slice-content";
import {
  CONTRADICTION_PACKAGE,
  contestedReader,
  restingReader as contradictionResting,
  startContradiction,
  UNSEEN_ITEMS,
} from "@civicsmith/slice-contradiction";
import {
  CONTRADICTION_ACTS_PACKAGE,
  CONTRADICTION_ITEMS,
  CONTRADICTION_WORK,
  startContradictionActs,
} from "@civicsmith/slice-contradiction-acts";
import {
  actionOfPacket,
  COUNSEL_PACKETS_ITEMS,
  COUNSEL_PACKETS_PACKAGE,
  COUNSEL_PACKETS_TYPES,
  packetsResting,
  startCounselPackets,
  THEORIES_WORK,
} from "@civicsmith/slice-counsel-packets";
import {
  COMPARISON_WORK,
  DETERMINATIONS_ITEMS,
  DETERMINATIONS_PACKAGE,
  DETERMINATIONS_TEAM_TEXTS,
  DETERMINATIONS_TYPES,
  type Determinations,
  determinationsChangedAfter,
  type HeldCases,
  startDeterminations,
} from "@civicsmith/slice-determinations";
import { DOCKET_PACKAGE, restingReader as docketResting, startDocket } from "@civicsmith/slice-docket";
import { DOCKET_DOCUMENTS_PACKAGE, startDocketDocuments } from "@civicsmith/slice-docket-documents";
import { DOCKET_INBOX_PACKAGE, DOCKET_ITEMS, RESPONSE_WORK, startDocketInbox } from "@civicsmith/slice-docket-inbox";
import {
  DOCKET_SIGNING_ITEMS,
  DOCKET_SIGNING_PACKAGE,
  publishedLane,
  startDocketSigning,
} from "@civicsmith/slice-docket-signing";
import { ESCALATION_ITEMS, ESCALATION_PACKAGE, ESCALATION_TYPES, startEscalation } from "@civicsmith/slice-escalation";
import {
  EXPORT_ITEMS,
  EXPORT_PACKAGE,
  registerBeforeExport,
  registerLeftOut,
  registerOwnerReadings,
  startExport,
} from "@civicsmith/slice-export";
import { FILING_FACTS_PACKAGE, startFilingFacts } from "@civicsmith/slice-filing-facts";
import {
  FILING_TEMPLATES_PACKAGE,
  FILING_TEMPLATES_TEAM_TEXTS,
  FILING_TEMPLATES_TYPES,
  startFilingTemplates,
} from "@civicsmith/slice-filing-templates";
import {
  FILINGS_ITEMS,
  FILINGS_PACKAGE,
  FILINGS_TEAM_TEXTS,
  FILINGS_TYPES,
  FILINGS_WORK,
  startFilings,
  textsResting,
} from "@civicsmith/slice-filings";
import {
  FIND_PACKAGE,
  registerFocus,
  registerMarks,
  registerTeamText,
  startFind,
  subjectsIn,
  type TeamText,
} from "@civicsmith/slice-find";
import {
  FOLLOW_READINGS_PACKAGE,
  watchedReader as followingWatched,
  followsResting,
  interestTurns,
  registerFollowOrder,
  registerInterestSource,
  startFollowReadings,
} from "@civicsmith/slice-follow-readings";
import {
  FOLLOW_BUNDLE,
  FOLLOW_TEAM_TEXT,
  FOLLOW_WORK,
  FOLLOWING_ITEMS,
  FOLLOWING_PACKAGE,
  standingBehind as followingBehind,
  startFollowing,
} from "@civicsmith/slice-following";
import { GUIDE_WORK_KINDS, GUIDES_PACKAGE, registerRulesCheck, startGuides } from "@civicsmith/slice-guides";
import {
  HELD_COPIES_ITEMS,
  HELD_COPIES_PACKAGE,
  HELD_COPIES_READS,
  startHeldCopies,
} from "@civicsmith/slice-held-copies";
import { IMPORT_PACKAGE, outcomesAccepted, startImport } from "@civicsmith/slice-import";
import {
  IMPORT_ARRIVALS_PACKAGE,
  IMPORT_ITEMS,
  importsStandingBehind,
  startImportArrivals,
} from "@civicsmith/slice-import-arrivals";
import { IMPORT_KEEPING_PACKAGE, importsResting, startImportKeeping } from "@civicsmith/slice-import-keeping";
import { IMPORT_LENS_PACKAGE, registerProjects, startImportLens } from "@civicsmith/slice-import-lens";
import {
  INQUIRY_ITEMS,
  INQUIRY_PACKAGE,
  INQUIRY_TYPES,
  type Inquiries,
  type InstanceNamer,
  registerWorkOrder as inquiryOrder,
  questionBegun,
  startInquiry,
} from "@civicsmith/slice-inquiry";
import {
  holdCheck,
  holdsResting,
  LITIGATION_HOLDS_ITEMS,
  LITIGATION_HOLDS_PACKAGE,
  lockJudge,
  registerBundleAction,
  registerLeftWordsTakers,
  registerRemovedUnderHold,
  startLitigationHolds,
} from "@civicsmith/slice-litigation-holds";
import {
  forgetLookWords,
  LOOKS_PACKAGE,
  leadsLeftOut,
  registerAuthority,
  registerEntityReader,
  registerFrontierSource,
  registerKeptReader as registerKeptInLooks,
  startLooks,
} from "@civicsmith/slice-looks";
import {
  gatherWorked,
  NETWORK_PACKAGE,
  type PreparationsWorked,
  type RowsWorked,
  startNetwork,
} from "@civicsmith/slice-network";
import { NORM_ANSWERS_PACKAGE, normAnswersResting, startNormAnswers } from "@civicsmith/slice-norm-answers";
import {
  actsResting,
  OPERATIONS_ITEMS,
  OPERATIONS_PACKAGE,
  watchedReader as operationsWatched,
  registerRestingSources,
  startOperations,
} from "@civicsmith/slice-operations";
import {
  PLAN_REPLIES_ITEMS,
  PLAN_REPLIES_PACKAGE,
  PLAN_WORK,
  proposalsResting,
  replyFollower,
  startPlanReplies,
} from "@civicsmith/slice-plan-replies";
import {
  mattersOutside,
  PLAN_ITEMS,
  PLAN_TEAM_TEXTS,
  PLAN_TYPES,
  PLANS_PACKAGE,
  plansResting,
  startPlans,
} from "@civicsmith/slice-plans";
import {
  PROJECT_JOURNAL_ITEMS,
  PROJECT_JOURNAL_PACKAGE,
  PROJECT_JOURNAL_TEAM_TEXTS,
  PROJECT_JOURNAL_TYPES,
  projectsTimeline,
  registerConfidential,
  startProjectJournal,
} from "@civicsmith/slice-project-journal";
import {
  findingsUnderLens,
  importReader,
  PROJECT_STANCES_ITEMS,
  PROJECT_STANCES_PACKAGE,
  PROJECT_STANCES_TYPES,
  startProjectStances,
} from "@civicsmith/slice-project-stances";
import {
  concernsReader,
  factsReader,
  focusReader,
  measurements,
  objectiveReader,
  openGapReader,
  PROJECTS_ITEMS,
  PROJECTS_PACKAGE,
  PROJECTS_TEAM_TEXTS,
  PROJECTS_TYPES,
  projectPurposeWords,
  restingReader as projectsResting,
  registerNoneExists,
  stakeWatcher,
  standingReader,
  startProjects,
} from "@civicsmith/slice-projects";
import { PUBLIC_DOCKET_PACKAGE, startPublicDocket } from "@civicsmith/slice-public-docket";
import {
  claimedHost,
  displayNameOf,
  PUBLIC_READ_ITEMS,
  PUBLIC_READ_PACKAGE,
  type PublicRead,
  publicAddressOf,
  startPublicRead,
} from "@civicsmith/slice-public-read";
import {
  casesResting,
  PUBLICATION_PACKAGE,
  publishedPlaces,
  readPosition,
  restingDocuments,
  startPublication,
} from "@civicsmith/slice-publication";
import { QUESTION_KEEPING_PACKAGE, registerRaisedFor, startQuestionKeeping } from "@civicsmith/slice-question-keeping";
import {
  citedReader,
  restingReader as inquiryResting,
  purposeWordsReader,
  QUESTION_READING_PACKAGE,
  questionCheck,
  questionMarkable,
  startQuestionReading,
} from "@civicsmith/slice-question-reading";
import { REEVALUATION_ITEMS, REEVALUATION_PACKAGE, startReevaluation } from "@civicsmith/slice-reevaluation";
import {
  ALERT_KEY,
  interestSource,
  REGISTER_IMPORTS_BUNDLES,
  REGISTER_IMPORTS_PACKAGE,
  REGISTER_WORK,
  REGISTERS_ITEMS,
  registerImportsResting,
  registerInterestTurns,
  registerProjectFacts,
  standingBehind as registersBehind,
  startRegisterImports,
} from "@civicsmith/slice-register-imports";
import { REGISTER_LIST_PACKAGE, REGISTERS_BUNDLES, startRegisterList } from "@civicsmith/slice-register-list";
import { filesRead, REGISTERS_PACKAGE, registersResting, rowPlaces, startRegisters } from "@civicsmith/slice-registers";
import { RENDITIONS_PACKAGE, type Renditions, startRenditions, wasPublic } from "@civicsmith/slice-renditions";
import {
  RESTORE_ITEMS,
  RESTORE_PACKAGE,
  registerOwnerRebuild,
  registerRestoredReadings,
  restorationUnderway,
  startRestore,
} from "@civicsmith/slice-restore";
import {
  CASE_DRAFTS_ITEMS,
  copiesResting,
  REVIEW_COPIES_PACKAGE,
  startReviewCopies,
  wasLetOut,
} from "@civicsmith/slice-review-copies";
import { placesProposed, RUN_WEB_PACKAGE, startRunWeb } from "@civicsmith/slice-run-web";
import { STANDING_ITEMS, STANDING_PACKAGE, standingWatches, startStanding } from "@civicsmith/slice-standing";
import {
  standingBehind as actsBehind,
  registerWorkOrder as actsOrder,
  OPERATIONS_BUNDLES,
  OPERATIONS_TEAM_TEXTS,
  registerProjectStanding,
  STANDING_ACTS_ITEMS,
  STANDING_ACTS_PACKAGE,
  startStandingActs,
} from "@civicsmith/slice-standing-acts";
import {
  registerStepOrder,
  STEP_WORK,
  STEPS_ITEMS,
  STEPS_PACKAGE,
  type StepPosition,
  type Steps,
  startSteps,
  stepsChangedAfter,
  restingReader as stepsResting,
  stepTimeline,
} from "@civicsmith/slice-steps";
import {
  determinationsForCases,
  registerOwnActs,
  SUCCESS_RECORDS_PACKAGE,
  SUCCESS_RECORDS_TEAM_TEXTS,
  SUCCESS_RECORDS_TYPES,
  startSuccessRecords,
} from "@civicsmith/slice-success-records";
import { STANDING_WORK, SWEEPS_ITEMS, SWEEPS_PACKAGE, startSweeps } from "@civicsmith/slice-sweeps";
import {
  HYPOTHESIS_WORK,
  restingReader as hypothesesResting,
  isHypothesis,
  startUnderstanding,
  UNDERSTANDING_ITEMS,
  UNDERSTANDING_PACKAGE,
  type Understanding,
  type UnderstandingPosition,
  understandingChangedAfter,
} from "@civicsmith/slice-understanding";
import {
  marksReader,
  registerGovernmentReader,
  registerLimitedLooker,
  registerMarkable,
  registerStandingQuestions,
  registerSubjectsReader,
  startWatches,
  WATCHES_ITEMS,
  WATCHES_PACKAGE,
} from "@civicsmith/slice-watches";
import { startWebSearch, WEB_SEARCH_PACKAGE } from "@civicsmith/slice-web-search";
import {
  SCRIPT_ITEMS,
  SCRIPT_WORK,
  startWizardScripts,
  WIZARD_SCRIPTS_PACKAGE,
} from "@civicsmith/slice-wizard-scripts";
import {
  ANALYSIS_PACKAGE,
  analysesResting,
  registerHypothesisTest as analysisHypotheses,
  calculationsOutside,
  occurrenceEvidence,
  registerAccountTest,
  staleAgain,
  startAnalysis,
} from "@civicsmith/substrate-analysis";
import {
  ANALYSIS_PROPOSALS_PACKAGE,
  ANALYSIS_WORK_KINDS,
  analysisWorkStands,
  registerSuggestionsReader,
  startAnalysisProposals,
} from "@civicsmith/substrate-analysis-proposals";
import {
  CALENDAR_PACKAGE,
  correctedDays,
  LATE_STAGE,
  lateStage,
  registerGoverningLines,
  registerInForceResolver,
  registerLiveDeadlines,
  registerOfficeReader,
  registerTimeItems,
  stagesResting,
  startCalendar,
  TIME_ITEMS,
} from "@civicsmith/substrate-calendar";
import {
  CONTRACT_BUNDLE,
  CONTRACTS_PACKAGE,
  contractsFollowExpunged,
  contractsResting,
  registerMoneyReader,
  registerPartyReader,
  startContracts,
} from "@civicsmith/substrate-contracts";
import {
  bindingResolver,
  DATASETS_PACKAGE,
  registerHypothesisTest as datasetsHypotheses,
  datasetsResting,
  rosterSource,
  startDatasets,
  tableSources,
} from "@civicsmith/substrate-datasets";
import {
  ENTITIES_PACKAGE,
  entitiesResting,
  entityOf,
  entitySeen,
  registerEntitiesExpunged,
  registerEntityRows,
  registerKeptReader,
  registerPassageJudge,
  startEntities,
} from "@civicsmith/substrate-entities";
import {
  registerPositionReader as checksPositions,
  INTEREST_CHECKS_PACKAGE,
  startInterestChecks,
} from "@civicsmith/substrate-interest-checks";
import {
  JUDGMENTS_PACKAGE,
  judgmentsFollowExpunged,
  proceedingOf,
  proceedingsResting,
  startJudgments,
} from "@civicsmith/substrate-judgments";
import { LAW_PACKAGE, startLaw } from "@civicsmith/substrate-law";
import { LIKE_CASES_PACKAGE, startLikeCases } from "@civicsmith/substrate-like-cases";
import {
  factsOutside,
  factsResting,
  MONEY_PACKAGE,
  MONEY_WORK_KINDS,
  registerHypothesisTest as moneyHypotheses,
  moneyLane,
  registerBindingResolver,
  registerFigureReader,
  registerKeptReader as registerKeptInMoney,
  registerLineReader,
  registerMoneyExpunged,
  startMoney,
} from "@civicsmith/substrate-money";
import {
  contractMoneyReader,
  MONEY_SUMS_PACKAGE,
  parametersResting,
  startMoneySums,
  registerPositionReader as sumsPositions,
} from "@civicsmith/substrate-money-sums";
import {
  bindingResting,
  bindingsFollowExpunged,
  NORM_BINDING_PACKAGE,
  NORMS_WORK_KIND,
  type PartsReader,
  registerCommitmentsReader,
  startNormBinding,
} from "@civicsmith/substrate-norm-binding";
import {
  inForceResolver,
  keptTexts,
  NORM_BUNDLE,
  NORMS_PACKAGE,
  normsFollowExpunged,
  normsResting,
  openNorms,
  registerLimitReader,
  startNorms,
  takenBackBy,
} from "@civicsmith/substrate-norms";
import {
  bindingReader,
  commitmentsReader,
  dutiesOutside,
  dutiesResting,
  liveDeadlines,
  OBLIGATIONS_PACKAGE,
  OBLIGATIONS_WORK_KINDS,
  obligationOf,
  registerHypothesisTest as obligationsHypotheses,
  registerDayReader as registerDayInObligations,
  registerOccurrenceEvidence,
  registerProceedingReader,
  registerTextReader as registerTextInObligations,
  registerTriggerSource,
  startObligations,
} from "@civicsmith/substrate-obligations";
import {
  OFFICE_ACTS_PACKAGE,
  OFFICE_ACTS_WORK_KIND,
  officeActsFollowExpunged,
  officeActsResting,
  officeActsWorkStands,
  registerKeptReader as registerKeptInOfficeActs,
  registerTextReader as registerTextInOfficeActs,
  startOfficeActs,
} from "@civicsmith/substrate-office-acts";
import {
  type LinesConcerning,
  lineKinds,
  lineReader,
  lineSeenBy,
  linesConcerning,
  linesOutside,
  linesResting,
  ORGANISATIONS_PACKAGE,
  ORGANISATIONS_WORK_KINDS,
  officeReadAs,
  officesReadAlike,
  registerHypothesisTest as organisationsHypotheses,
  registerPositionReader as organisationsPositions,
  overlapKinds,
  partyReader,
  registerProjectConcerns,
  registerRosterSource,
  registerTieItems,
  seededOffice,
  startOrganisations,
  TIE_ITEMS,
} from "@civicsmith/substrate-organisations";
import { PATTERNS_PACKAGE, startPatterns } from "@civicsmith/substrate-patterns";
import {
  PEOPLE_ITEMS,
  PEOPLE_PACKAGE,
  peopleLocked,
  peopleOutside,
  peopleResting,
  registerBindingReader,
  registerPeopleExpunged,
  registerPeopleItems,
  registerSourceReader,
  registerStatedReader,
  startPeople,
} from "@civicsmith/substrate-people";
import { POLICIES_PACKAGE, registerTextOriginCheck, startPolicies } from "@civicsmith/substrate-policies";
import { STANDARDS_PACKAGE, startStandards } from "@civicsmith/substrate-standards";
import {
  connectionsResting,
  linksTo,
  registerKeptReader as registerKeptInTies,
  registerOverlapKinds,
  registerTextMarkReader,
  registerTextReader,
  startTies,
  THEME_PLACEMENT_WORK,
  TIES_PACKAGE,
  registerHypothesisTest as tiesHypotheses,
} from "@civicsmith/substrate-ties";
import {
  daysStated,
  eventKinds,
  registerHypothesisTest as eventsHypotheses,
  eventsOutside,
  eventsResting,
  knownBy,
  ownDaysOf,
  registerDayReader,
  registerTimelineSource,
  startTime,
  TIME_PACKAGE,
  TIME_WORK_KIND,
} from "@civicsmith/substrate-time";
import { startTraverse, TRAVERSE_PACKAGE } from "@civicsmith/substrate-traverse";
import { askerOf, FEED_ITEMS, FEED_PACKAGE, type Feed, memberRoute, startFeed } from "@civicsmith/ui-feed";

import type { Installed, Release } from "../contract.ts";
import { aboveReader, instanceNamer, nameReader } from "./above.ts";
import { askedReader, assertAsked, mayBeAskedReader, sharedWithReader } from "./asked.ts";
import { askedRunReader, assistsReader } from "./asked-runs.ts";
import {
  assistantReaders,
  DRAFTED,
  explorersOf,
  handOverJudge,
  knownIds,
  OFFERED,
  plannedOf,
  requestConcerns,
  suggestionsIn,
  WORK_TAKEN,
} from "./assisting.ts";
import { type AlarmStorage, bindKernel, kept } from "./bound.ts";
import { curesWorked } from "./cures.ts";
import { actionsWorked, datesReaders, datesWorked } from "./dates.ts";
import { DRAFTED as WIZARD_DRAFTED } from "./drafted.ts";
import { escalationReaders } from "./escalating.ts";
import { doorOf } from "./event-names.ts";
import { filingsReaders, passagesRemoved } from "./filings.ts";
import { governmentReader } from "./governments.ts";
import { aloneIn, casesOf, hasPublished, publishedRemoved, removedFrom, wasTextSent } from "./holds.ts";
import { figureReader, limitReader } from "./in-figures.ts";
import { clauseReader, dayGiven, dayReader, namesReader, statedReader } from "./in-text.ts";
import { heldFiles, holdSeenBy, type LawyersGiven, memberAway } from "./lawyers-file.ts";
import { LIBRARY } from "./library.ts";
import { limitedLooks, looksTested } from "./limited-looks.ts";
import {
  checkerOf,
  fleetOf,
  lawyersPageOf,
  ownHosts,
  ownNetwork,
  partsProbe,
  redactorOf,
  sheetEngine,
} from "./outside.ts";
import { PACKAGES, PLANE_PACKAGE, PLANE_PROJECTS, READINGS, RESTING, rebuildsOf } from "./own.ts";
import { plansReaders, shortReader } from "./planning.ts";
import { casesStating, heldCasesOf, preparationsWorked } from "./prepared.ts";
import { jurisdictionOf } from "./profiles.ts";
import { archivesHolding, digestsOfDocuments } from "./published.ts";
import { SCREENS } from "./screens.ts";
import { Strangers } from "./strangers.ts";
import { textMarkReader } from "./text-mark.ts";
import { toolsGiven } from "./tools.ts";
import { watchedByAny } from "./watched.ts";

/** What an op answers at the door, as `slice/assistant` reads it. */
type Answered = Awaited<ReturnType<AssistantStart["door"]>>;

export type Instance = Awaited<ReturnType<typeof compose>>;

/** What a package is given before what gives it has started: it throws where it is asked too early, which no start does. */
function later<A extends readonly unknown[], T>(what: () => ((...given: A) => T) | undefined): (...given: A) => T {
  return (...given) => {
    const made = what();
    if (made === undefined) throw new Error("app/plane: a reader was asked before its package had started");
    return made(...given);
  };
}

/** What was done on steps, and on a project's drafts, as whoever counts the weeks of work reads it. */
const stepsWorked =
  (steps: Steps): RowsWorked =>
  (after, limit) =>
    stepsChangedAfter(steps, after as StepPosition | null, limit).changes.map(({ step, ...done }) => ({
      ...done,
      row: step,
    }));
const draftsWorked =
  (drafts: CaseDrafts, project: Id<string>): RowsWorked =>
  (after, limit) =>
    draftsWorkedAfter(drafts, project, after as DraftFeedPosition | null, limit).worked.map((one) => ({
      position: one.position,
      row: one.draft,
      project,
      at: one.at,
      byMember: true,
    }));

/** What was done on hypotheses and on what was noticed. A decision on something noticed has no id, so its place in the
 *  feed names it. */
const understandingWorked =
  (understanding: Understanding): RowsWorked =>
  (after, limit) =>
    understandingChangedAfter(understanding, after as UnderstandingPosition | null, limit).changes.map(
      ({ at, by, of, position, project }) => ({
        position,
        row: of ?? `decision/${position}`,
        project,
        at,
        byMember: by !== null,
      }),
    );

/** What an act by which the system fetches serves: a gap it was made for by its own id, or what the thing it is over
 *  serves, the stronger answer standing. */
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
const actServes = (aspiring: Aspiring, act: Id<string>, over: Id<string> | null, project: Id<string> | null) => {
  const answers = [act, ...(over === null ? [] : [over])].map((one) => workServes(aspiring, one, project));
  return answers.find((one) => one === "objective_gap") ?? answers.find((one) => one !== null) ?? null;
};

/** What members did on aspirations and goals. */
const aspirationsWorked =
  (aspiring: Aspiring): RowsWorked =>
  (after, limit) =>
    aspirationsChangedAfter(aspiring, after as AspirationPosition | null, limit).changes.map(
      ({ at, of, position, project }) => ({ position, row: of, project, at, byMember: true }),
    );

/** The fewest characters of the key outside secrets are sealed under. `kernel/credentials` starts with a shorter one and
 *  refuses each secret as it is given, long after the installation that lost the key. */
const SEAL_KEY_LEAST = 32;

const jsonOf = <T>(text: string | undefined, none: T): T => (text === undefined ? none : (JSON.parse(text) as T));

/** Takes the object's storage, what the installation bound and what the release fixes, and starts every package. It
 *  serves nothing and sets no alarm. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export async function compose(storage: AlarmStorage, env: Installed, release: Release) {
  if (!liveToken(env.SEAL_KEY) || env.SEAL_KEY.length < SEAL_KEY_LEAST) kept({ ok: false, code: "seal_key_missing" });
  const clock = { now: () => Date.now() };
  const randomness = { fill: (bytes: Uint8Array) => void crypto.getRandomValues(bytes as Uint8Array<ArrayBuffer>) };
  const bound = await bindKernel(storage, env, clock, randomness, PACKAGES);
  const { ops, record, holds, recordOf, dimensionOf, itemsOf, workOf, opsOf, storeOf, derivedOf, filesOf } = bound;
  const fleet = fleetOf(env);

  // ---- the head: which team, who its members are, and who is asking ----

  const instance = kept(
    startInstance(storeOf(INSTANCE_PACKAGE), opsOf(INSTANCE_PACKAGE), partsProbe(env, release, fleet), clock),
  );
  const { root: members, asked } = kept(
    startMembers(storeOf(MEMBERS_PACKAGE), opsOf(MEMBERS_PACKAGE), clock, randomness),
  );
  const authority = kept(
    startAuthority(storeOf(AUTHORITY_PACKAGE), opsOf(AUTHORITY_PACKAGE), clock, randomness, asked),
  );
  const projects = authority.root;
  const credentials = kept(
    startCredentials(
      storeOf(CREDENTIALS_PACKAGE),
      opsOf(CREDENTIALS_PACKAGE),
      clock,
      randomness,
      env.OPERATOR_TOKEN,
      env.SEAL_KEY,
    ),
  );
  kept(registerClassResolver(ops, credentials.resolver));
  kept(registerSightProducer(ops, authority.sight));
  kept(registerSourceKey(ops, env.SOURCE_KEY));
  kept(registerPasswordCheck(ops, credentials.confirmPassword));
  kept(registerMemberSecrets(members, credentials.secrets));
  // The team is the short name it was installed under, recorded as its founder claims the copy. Never at a start: until
  // then a copy holds nothing, so that a team's copy can be put back into it, and an update never records it.
  // canon:462r48 — Where an older copy still owes recording which team produces its record, an update says so and never performs the act
  const installedAs = kept(parseTeamSlug(env.STORE_NAME));
  kept(
    registerFoundingAct(members, (claiming, founder) => recordTeamAtClaim(instance, claiming, installedAs, founder)),
  );
  // Nothing works by itself until every package has started.
  let works = (): boolean => false;
  bound.schedule(credentials.scheduler, () => works());
  // Refused attempts whose country waits are settled within the hour, where nobody uses the site to do it sooner.
  const waiting = attemptsWaiting(credentials.root);
  const attempts = kept(bindSchedulerPackage(bound.schedulerNow(), CREDENTIALS_PACKAGE));
  kept(
    registerConsumer(attempts, {
      name: "sign-in-attempts",
      phase: kept(parsePhase(0)),
      wake: waiting.due,
      due: waiting.due,
      run: async () => {
        waiting.settle();
        return { endedRows: true };
      },
      holdsItself: false,
    }),
  );
  kept(registerPlaceItems(instance, itemsOf(INSTANCE_PACKAGE, PLACE_ITEMS)));
  const memberItems = itemsOf(MEMBERS_PACKAGE, [...ACCESS_ITEMS, ...ADMINISTRATOR_ENDED_ITEMS, ...COVER_GIVEN_ITEMS]);
  kept(registerAccessItems(members, memberItems));
  kept(registerAdministratorEndedItems(members, memberItems));
  kept(registerCoverGivenItems(members, memberItems));
  kept(registerSecurityItems(credentials.root, itemsOf(CREDENTIALS_PACKAGE, SECURITY_ITEMS)));

  // ---- what is given to many ----

  const team = teamReader(instance);
  kept(registerTeamReader(record, team));
  const profiles = jurisdictionOf(profilesReader(instance), teamZoneReader(instance));
  const position = positionReader(projects);
  const owners = projectReader(projects);
  kept(registerRecordProjects(record, owners));
  // The scheduler's own context, which sees the whole record: admitted once everything here has started.
  let whole: CallContext | null = null;
  /** The day of an instant where the team is, by UTC while it has no time zone. */
  const teamDay = (at: string): string => {
    // A local day is asked of an instant in whole seconds.
    const day = localDay(at.replace(/\.\d+Z$/, "Z"), profiles.zone() ?? "UTC");
    return typeof day === "string" ? day : at.slice(0, 10);
  };
  const common = {
    contribute: contributeReader(members),
    position,
    owners,
    activeMember: activeMemberReader(members),
    everyProject: everyProjectReader(projects),
    activeProject: activeProjectReader(projects),
    joined: joinedReader(projects),
    joinedSince: joinedSinceReader(projects),
    lastJoined: lastJoinedReader(projects),
    custody: custodyReader(members),
    fence: projectFence(projects),
    hidden: hiddenReader(projects),
    ownMatter: ownMatterReader(projects),
    counselMatter: counselMatterReader(projects),
    cover: coverReader(members),
    jurisdiction: profiles.jurisdiction,
    view: profiles.view,
    zone: profiles.zone,
    demandKnown: profiles.demandKnown,
    demandKinds: profiles.demandKinds,
    whole: (): CallContext => {
      if (whole === null) throw new Error("app/plane: the whole record was read before the program had started");
      return whole;
    },
  };
  const { everyProject, jurisdiction } = common;
  kept(registerEveryProjectReader(record, everyProject));

  // ---- what the head keeps for the assistant and for searches ----

  const service =
    env.SERVICE_ADDRESS === undefined
      ? null
      : { address: env.SERVICE_ADDRESS, fetch: (address: string, init: RequestInit) => fetch(address, init) };
  const send = service === null ? null : sendToService(service);
  const aiCatalog = kept(
    startAiCatalog({
      ...holds(AI_CATALOG_PACKAGE),
      confirmPassword: credentials.confirmPassword,
      reach: {
        fetchList: service === null ? null : listSource(service),
        gateway: fleet.keyholder,
        tester: fleet.tester,
        send,
      },
      // With no adapter no AI is offered for any work, as where no worker is there to ask one.
      adapters: env.AGENT === undefined ? [] : ADAPTERS.map(({ name, version }) => ({ name, version })),
      marks: PASS_MARKS,
      listKeys: release.listKeys,
      shippedList: release.list,
    }),
  );
  const aiAccounts = kept(
    startAiAccounts({
      ...holds(AI_ACCOUNTS_PACKAGE),
      ...common,
      catalog: aiCatalog,
      projects: owners,
      secrets: kept(
        bindSecretsPackage(credentials.sealed, AI_ACCOUNTS_PACKAGE.name, [
          AI_PROGRAM_SIGN_IN_PURPOSE,
          AI_PROGRAM_LOAN_PURPOSE,
        ]),
      ),
      reach: {
        keys: fleet.keyholder === null ? null : gatewayKeys(fleet.keyholder),
        programs: fleet.programs,
        keyholder: fleet.keyholder,
        federated: jsonOf<readonly FederatedAccount[]>(env.FEDERATED_ACCOUNTS, []),
        references: null,
      },
    }),
  );
  const aiUse = kept(
    startAiUse({
      ...holds(AI_USE_PACKAGE),
      ...common,
      catalog: aiCatalog,
      accounts: aiAccounts,
      projects: owners,
      send,
      items: itemsOf(AI_USE_PACKAGE, AI_USE_ITEMS),
      questionWords: async (ctx, question) => {
        const found = await named(ctx, question);
        return found?.kind === "question" ? found.title : null;
      },
      looksTested,
    }),
  );
  kept(registerKeepAway(projects, keepAwayReader(aiCatalog)));
  const hosting =
    env.AI === undefined || env.SEARCH_GATEWAY === undefined ? null : { search: env.AI, gateway: env.SEARCH_GATEWAY };
  const search = kept(startWebSearch({ ...holds(WEB_SEARCH_PACKAGE), reach: { hosting, keyholder: fleet.keyholder } }));

  // ---- the registries that what is captured leans on ----

  const provenance = kept(
    startProvenance(storeOf(PROVENANCE_PACKAGE), recordOf(PROVENANCE_PACKAGE), opsOf(PROVENANCE_PACKAGE), clock),
  );
  const hasJoined = (ctx: CallContext, project: Id<string>): boolean =>
    ctx.session !== null && ["joined", "owner"].includes(position(ctx, project) ?? "");
  const looks = kept(
    startLooks({ ...holds(LOOKS_PACKAGE), ...common, record: recordOf(LOOKS_PACKAGE), provenance, joined: hasJoined }),
  );
  const own = recordOf(PLANE_PACKAGE);
  const ownOps = opsOf(PLANE_PACKAGE);
  const sees = (ctx: CallContext, document: Id<string>): boolean => heldAndVisible(own, ctx, document).ok;
  // canon:4d7cme — A run names its context: a question, a project, or the team's record alone
  kept(
    registerRunQuestions(bound.work, {
      over: (by) => {
        const subject = runSubjectOf(credentials.root, by);
        return subject?.kind === "question" ? subject.item : null;
      },
      sees,
    }),
  );
  const entities = kept(
    startEntities(
      storeOf(ENTITIES_PACKAGE),
      opsOf(ENTITIES_PACKAGE),
      dimensionOf(ENTITIES_PACKAGE),
      jurisdiction,
      sees,
      clock,
    ),
  );
  const entitiesRecord = recordOf(ENTITIES_PACKAGE);
  kept(registerEntityRows(entities, entitiesRecord));
  kept(
    registerEntitiesExpunged(
      entities,
      kept(bindSchedulerPackage(bound.schedulerNow(), ENTITIES_PACKAGE)),
      entitiesRecord,
      randomness,
    ),
  );
  kept(registerEntityReader(looks, (ctx, entity) => entitySeen(entities, ctx, entity)));
  kept(
    registerPassageJudge(
      entities,
      async (ctx, passage) => {
        const said = await readPassage(own, ctx, passage, null);
        return said.ok ? { ok: true, value: { bounds: said.value.bounds } } : said;
      },
      (ctx, document) => {
        const held = heldAndVisible(own, ctx, document);
        return held.ok && held.value.held === "bundle"
          ? { inUse: held.value.inUse, heldFor: held.value.heldFor }
          : { inUse: false, heldFor: null };
      },
    ),
  );
  const dimensions = dimensionsReader(bound.dimensions);
  const traverse = kept(startTraverse(opsOf(TRAVERSE_PACKAGE), dimensions));
  /** The holds of a package that keeps a dimension, with the work it asks for. */
  const dimensional = <P extends PackageDeclaration>(
    declaration: P,
    kinds: readonly unknown[],
    types?: readonly BundleType[],
  ) => ({
    ...holds(declaration),
    dimension: dimensionOf(declaration),
    record: recordOf(declaration, types),
    work: workOf(declaration, kinds),
    entities,
    traverse,
  });
  let reviewingMade: Reviewing | null = null;
  const ties = kept(
    startTies({
      ...dimensional(TIES_PACKAGE, [THEME_PLACEMENT_WORK]),
      ...common,
      origin: later(() => (reviewingMade === null ? undefined : originReader(reviewingMade))),
    }),
  );
  const time = kept(startTime({ ...dimensional(TIME_PACKAGE, [TIME_WORK_KIND]), ...common }));
  const calendar = kept(
    startCalendar({
      ...holds(CALENDAR_PACKAGE),
      dimension: dimensionOf(CALENDAR_PACKAGE),
      record: recordOf(CALENDAR_PACKAGE),
      ...common,
      entities,
      time,
      traverse,
    }),
  );
  kept(registerTimeItems(calendar, itemsOf(CALENDAR_PACKAGE, TIME_ITEMS)));

  // ---- intake: what is fetched, given, scanned and read ----

  let publicReadMade: PublicRead | null = null;
  const fetching = kept(
    startFetch({
      ...holds(FETCH_PACKAGE),
      ...common,
      memberContributes: memberContributesReader(members),
      ownHosts: () => ownHosts(env, () => (publicReadMade === null ? null : claimedHost(publicReadMade))),
      locale: profiles.locale,
      browser: fleet.browser,
      ownNetwork,
      settings: { appetitePerMinute: env.FETCH_APPETITE === undefined ? undefined : Number(env.FETCH_APPETITE) },
    }),
  );
  const signIns = kept(
    startMemberSignIns({
      ...holds(MEMBER_SIGN_INS_PACKAGE),
      ...common,
      fetching,
      lastDeparture: lastDepartureReader(members),
      browser: fleet.browser,
    }),
  );
  const attesting = kept(
    startAttestations({
      ...holds(ATTESTATIONS_PACKAGE),
      ...common,
      provenance,
      fetching,
      signIns,
      signingKey: env.SIGNING_KEY,
    }),
  );
  const keyOf: FileKeyReader = (files, digest) =>
    files === "derived"
      ? fileKey(bound.name, files, digest, FILE_SAFETY_PACKAGE.name)
      : fileKey(bound.name, files, digest);
  const keeping = kept(startCapturedFiles({ ...holds(CAPTURED_FILES_PACKAGE), files: filesOf("captured") }));
  const capturing = kept(
    startCapture({
      ...holds(CAPTURE_PACKAGE),
      ...common,
      fileHold: fileHold(keeping),
      record: recordOf(CAPTURE_PACKAGE, [INFORMATION]),
      provenance,
      attesting,
    }),
  );
  /** What the three packages that work on captured documents are given, and no other is. */
  const documents = { fileHold: fileHold(keeping), capturing, captureHold: captureHold(capturing), provenance, looks };
  const gathering = kept(
    startGathering({
      ...holds(GATHERING_PACKAGE),
      ...common,
      ...documents,
      record: recordOf(GATHERING_PACKAGE),
      items: itemsOf(GATHERING_PACKAGE, GATHERING_ITEMS),
      fetching,
      signIns,
      largeArchives:
        fleet.archives === null ? null : { worker: fleet.archives, keyOf: (capture) => keyOf("captured", capture) },
    }),
  );
  const reviewing = kept(
    startReview({
      ...holds(REVIEW_PACKAGE),
      ...common,
      ...documents,
      derived: derivedOf(REVIEW_PACKAGE),
      record: recordOf(REVIEW_PACKAGE),
      work: workOf(REVIEW_PACKAGE, []),
      fetching,
      attesting,
      gathering,
      linksTo: linksTo(ties),
      systemOf: profiles.systemOf,
      systemKnown: profiles.systemKnown,
      systemsNamed: profiles.systemsNamed,
    }),
  );
  reviewingMade = reviewing;
  kept(registerNewerDocumentsReader(record, newerDocuments(reviewing)));
  // Each keeps something of a document and removes it as the document goes: until all have said how, none is removed.
  const forgetters = [
    LOOKS_PACKAGE,
    FILE_SAFETY_PACKAGE,
    FILE_TOOLS_PACKAGE,
    SAFE_VIEWS_PACKAGE,
    INTERPRETATION_PACKAGE,
    ACQUISITION_PACKAGE,
    TEXT_PACKAGE,
    CONTENT_PACKAGE,
    RENDITIONS_PACKAGE,
    OPERATIONS_PACKAGE,
    SWEEPS_PACKAGE,
    FOLLOW_READINGS_PACKAGE,
    WATCHES_PACKAGE,
    // It asks the package after it what the document was.
    REGISTER_IMPORTS_PACKAGE,
    REGISTERS_PACKAGE,
    FIND_PACKAGE,
    STANDING_PACKAGE,
  ].map(({ name }) => name);
  // These name a document and hold nothing that its file says, so a passage that goes from one is none of theirs.
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  const namesAlone = [OPERATIONS_PACKAGE, STANDING_PACKAGE].map(({ name }) => name);
  let renditionsMade: Renditions | null = null;
  const withholding = kept(
    startWithholding({
      ...holds(WITHHOLDING_PACKAGE),
      ...common,
      ...documents,
      record: recordOf(WITHHOLDING_PACKAGE),
      items: itemsOf(WITHHOLDING_PACKAGE, WITHHOLDING_ITEMS),
      work: workOf(WITHHOLDING_PACKAGE, []),
      attesting,
      gathering,
      reviewing,
      // Until it is known, no document counts as public, and none does by what somebody says of it.
      redactor: redactorOf((document) => renditionsMade !== null && wasPublic(renditionsMade, document, "record")),
      forgetters,
      namesAlone,
      resting: RESTING.map(({ name }) => name),
    }),
  );
  // Withholding stands on the log of looks, so the log can't register this itself.
  kept(
    registerDocumentForgetter(withholding, LOOKS_PACKAGE.name, (tx, document, ground, by, hold) => {
      kept(forgetLookWords(looks, tx, document, ground, by, hold));
    }),
  );
  const safety = kept(
    startFileSafety({
      ...holds(FILE_SAFETY_PACKAGE),
      ...common,
      keeping,
      capturing,
      withholding,
      raw: rawFiles(keeping),
      derived: derivedOf(FILE_SAFETY_PACKAGE),
      keyOf,
      scanner: fleet.scanner,
      record: recordOf(FILE_SAFETY_PACKAGE),
      items: itemsOf(FILE_SAFETY_PACKAGE, FILE_SAFETY_ITEMS),
      provenance,
    }),
  );
  // The door by which file safety reaches a tool: it stands before any work of file safety's can run.
  kept(
    startFileTools({
      ...holds(FILE_TOOLS_PACKAGE),
      ...common,
      safety,
      withholding,
      scanner: fleet.scanner,
      record: recordOf(FILE_TOOLS_PACKAGE),
      secrets: kept(bindSecretsPackage(credentials.sealed, FILE_TOOLS_PACKAGE.name, [TOOL_KEY])),
      items: itemsOf(FILE_TOOLS_PACKAGE, FILE_TOOLS_ITEMS),
      figures: attemptFigures(credentials.root),
    }),
  );
  kept(registerUseReader(record, useReader(safety)));
  // The files as they are go to the package that draws safe views, and to no other.
  const views = kept(
    startSafeViews({
      ...holds(SAFE_VIEWS_PACKAGE),
      ...common,
      safety,
      files: viewedFiles(safety),
      withholding,
      derived: derivedOf(SAFE_VIEWS_PACKAGE),
      scanner: fleet.scanner,
    }),
  );
  const { text, landing } = kept(
    startText({
      ...holds(TEXT_PACKAGE),
      ...common,
      capturing,
      withholding,
      safety,
      ocr: fleet.ocr !== null,
      record: recordOf(TEXT_PACKAGE),
    }),
  );
  const { interpreting, kinds } = kept(
    startInterpretation({
      ...holds(INTERPRETATION_PACKAGE),
      ...common,
      capturing,
      reviewing,
      withholding,
      safety,
      text,
      looks,
      record: recordOf(INTERPRETATION_PACKAGE),
      work: workOf(INTERPRETATION_PACKAGE, [READING_WORK]),
    }),
  );
  kept(registerDimensions(interpreting, { entities, time }));
  // Of a document out of use, or of whose data nobody said what it measures and when, nothing can be told: that no later
  // state is held least of all.
  kept(
    registerLaterHeld(reviewing, (ctx, documents) =>
      statesOfDocuments(interpreting, ctx, documents).map((told) => (told.ok ? laterAmong(told.value.states) : null)),
    ),
  );
  const away = awayCredentials(credentials.root);
  kept(
    registerHeldLater(gathering, async (whom, words) => {
      // canon:xrdpye — A member's standing question that runs without a member's act only reads
      const asking = typeof whom === "string" ? await admitCaller(ops, away(whom)) : { ok: true as const, value: whom };
      // One who has left sees nothing, so nothing is held back for them.
      const told = asking.ok ? statesOfData(interpreting, asking.value, { titled: words }) : asking;
      return told.ok ? (laterAmong(told.value)?.later ?? []) : [];
    }),
  );
  kept(
    registerReasonKept(gathering, (tx, document, reason, by, at) =>
      keepReasonBroughtIn(reviewing, tx, document, reason, by, at),
    ),
  );
  // The two holds by which a reading is landed go to this package and to no other.
  const acquiring = kept(
    startAcquisition({
      ...holds(ACQUISITION_PACKAGE),
      ...common,
      capturing,
      reviewing,
      withholding,
      safety,
      looks,
      text,
      landing,
      kinds,
      pdf: fleet.pdf,
      ocr: fleet.ocr,
      build: release.build,
      record: recordOf(ACQUISITION_PACKAGE),
      items: itemsOf(ACQUISITION_PACKAGE, ACQUISITION_ITEMS),
    }),
  );
  kept(registerTextReader(ties, textReader(text)));
  kept(registerDayReader(time, dayReader(text, common.view)));
  kept(registerTextMarkReader(ties, textMarkReader(text)));
  kept(registerKeptInTies(ties, (ctx) => keptFrom(text, ctx)));
  kept(
    registerKeptInLooks(looks, (ctx) => {
      const keptIn = keptFrom(text, ctx);
      return (document) => keptIn(document) !== null;
    }),
  );
  const contents = kept(
    startContent({
      ...holds(CONTENT_PACKAGE),
      ...common,
      record: recordOf(CONTENT_PACKAGE, [OBSERVATION]),
      reviewing,
      withholding,
      safety,
      text,
      acquiring,
      provenance,
      ties,
      // Each keeps the ids of members' accounts here: until all have said how they forget one, none is expunged.
      forgetters: [STANDING_PACKAGE.name],
    }),
  );
  const renditions = kept(
    startRenditions({
      ...holds(RENDITIONS_PACKAGE),
      ...common,
      derived: derivedOf(RENDITIONS_PACKAGE),
      contents,
      capturing,
      reviewing,
      withholding,
      safety,
      text,
    }),
  );
  renditionsMade = renditions;
  kept(registerPassageReader(record, passageReader(contents)));
  kept(registerWentReader(record, (ctx, letter, until) => passageToldOf(withholding, ctx, letter, until)));
  const inbox = kept(
    startInbox({
      ...holds(INBOX_PACKAGE),
      ...common,
      waiting: waitingFiles(capturing),
      forgetWaiting: (tx, item) => forgetWaiting(views, tx, item),
      record: recordOf(INBOX_PACKAGE),
      items: itemsOf(INBOX_PACKAGE, SOURCES_ITEMS),
      capturing,
      gathering,
      withholding,
      secretKey: env.KNOCK_KEY,
    }),
  );
  const sources = kept(
    startSources({
      ...holds(SOURCES_PACKAGE),
      ...common,
      inbox,
      record: recordOf(SOURCES_PACKAGE),
      provenance,
      items: itemsOf(SOURCES_PACKAGE, WITHDRAWAL_ITEMS),
      capturing,
      withholding,
      localDay: teamDay,
    }),
  );
  kept(registerWaitingFiles(views, (ctx, item) => waitingFile(inbox, ctx, item)));

  // ---- the substrate ----

  const fiscalYear = teamFiscalYearReader(instance);
  const moneyHolds = dimensional(MONEY_PACKAGE, MONEY_WORK_KINDS);
  const money = kept(startMoney({ ...moneyHolds, ...common, time, fiscalYear }));
  kept(registerMoneyExpunged(money, moneyHolds.scheduler));
  kept(registerKeptInMoney(money, (ctx) => keptFrom(text, ctx)));
  kept(registerFigureReader(money, figureReader(text, common.view)));
  const moneySums = kept(
    startMoneySums({
      ...holds(MONEY_SUMS_PACKAGE),
      ...common,
      record: recordOf(MONEY_SUMS_PACKAGE),
      money,
      entities,
      time,
      traverse,
      fiscalYear,
    }),
  );
  const contracts = kept(
    startContracts(
      storeOf(CONTRACTS_PACKAGE),
      opsOf(CONTRACTS_PACKAGE),
      recordOf(CONTRACTS_PACKAGE, [CONTRACT_BUNDLE]),
      dimensionOf(CONTRACTS_PACKAGE),
      entities,
      jurisdiction,
      clock,
    ),
  );
  kept(contractsFollowExpunged(contracts, kept(bindSchedulerPackage(bound.schedulerNow(), CONTRACTS_PACKAGE))));
  const organisations = kept(
    startOrganisations({
      ...dimensional(ORGANISATIONS_PACKAGE, ORGANISATIONS_WORK_KINDS),
      ...common,
      time,
      money,
      randomness,
    }),
  );
  kept(registerTieItems(organisations, itemsOf(ORGANISATIONS_PACKAGE, TIE_ITEMS)));
  const peopleHolds = holds(PEOPLE_PACKAGE);
  const people = kept(
    startPeople({
      ...peopleHolds,
      ...common,
      dimension: dimensionOf(PEOPLE_PACKAGE),
      record: recordOf(PEOPLE_PACKAGE),
      entities,
      time,
      organisations,
      linkKey: env.LINK_KEY,
      memberSince: memberSinceReader(members),
    }),
  );
  kept(registerPeopleExpunged(people, peopleHolds.scheduler));
  kept(registerPeopleItems(people, itemsOf(PEOPLE_PACKAGE, PEOPLE_ITEMS)));
  kept(registerStatedReader(people, statedReader(text, common.view)));
  const locks = partLocks(randomness);
  const parts = kept(
    startSourceParts({
      ...holds(SOURCE_PARTS_PACKAGE),
      items: itemsOf(SOURCE_PARTS_PACKAGE, SOURCE_PARTS_ITEMS),
      away,
      activeMember: common.activeMember,
      activeMembers: activeMembersReader(members),
      locks,
    }),
  );
  // What a part holds is put back in this order, so that each finds what it rests on; the last four rest on
  // nothing locked.
  // canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
  const [fromInbox, fromSources, fromPeople] = [inboxLocked(inbox), sourcesLocked(sources), peopleLocked(people)];
  for (const owner of [
    fromInbox,
    fromSources,
    fromPeople,
    captureLocked(capturing),
    reviewLocked(reviewing),
    provenanceLocked(provenance),
    membersLocked(members),
  ])
    kept(registerLockedOwner(parts, owner));
  const checks = kept(
    startInterestChecks({
      ...holds(INTEREST_CHECKS_PACKAGE),
      ...common,
      record: recordOf(INTEREST_CHECKS_PACKAGE),
      entities,
      time,
      money,
      organisations,
    }),
  );
  const normsHolds = holds(NORMS_PACKAGE);
  const norms = kept(
    startNorms({
      ...normsHolds,
      ...common,
      dimension: dimensionOf(NORMS_PACKAGE),
      record: recordOf(NORMS_PACKAGE, [NORM_BUNDLE]),
      provenance,
      entities,
      time,
      takenBackBy: takenBackBy(time, dimensions),
    }),
  );
  kept(registerLimitReader(norms, limitReader(text, common.view)));
  kept(normsFollowExpunged(norms, normsHolds.scheduler));
  /** The lines by which a body, or any that is one with it, is part of others, each with the own day of the document it was
   *  read in. */
  const partsOf: PartsReader = (ctx, body) => {
    const pages = officesReadAlike(organisations, body).flatMap((office) => {
      const each: LinesConcerning[] = [];
      let after: string | null = null;
      do {
        const page: LinesConcerning = kept(
          linesConcerning(organisations, ctx, office, ["part_of"], "from", after, 1000),
        );
        each.push(page);
        after = page.more ? (page.lines.at(-1)?.id ?? null) : null;
      } while (after !== null);
      return each;
    });
    const lines = pages.flatMap((page) => page.lines);
    const read = lines.flatMap(({ id, basis }) =>
      "passage" in basis ? [{ id, document: basis.passage.document }] : [],
    );
    const days = ownDaysOf(
      time,
      ctx,
      read.map(({ document }) => document),
    );
    const shownOn = new Map(read.map(({ id }, i) => [id, days[i] ?? null]));
    return {
      lines: lines.map(({ id, to, valid }) => ({ line: id, of: to.entity, valid, shownOn: shownOn.get(id) ?? null })),
      removed: pages.flatMap((page) => page.removed),
    };
  };
  const bindingsHolds = holds(NORM_BINDING_PACKAGE);
  const bindings = kept(
    startNormBinding({
      ...bindingsHolds,
      ...common,
      record: recordOf(NORM_BINDING_PACKAGE),
      work: workOf(NORM_BINDING_PACKAGE, [NORMS_WORK_KIND]),
      norms,
      entities,
      time,
      partsOf,
      readAs: (body) => officeReadAs(organisations, body),
    }),
  );
  kept(bindingsFollowExpunged(bindings, bindingsHolds.scheduler));
  kept(startLaw(opsOf(LAW_PACKAGE), norms, jurisdiction));
  const standards = kept(startStandards(opsOf(STANDARDS_PACKAGE), norms, bindings));
  const judgmentsHolds = holds(JUDGMENTS_PACKAGE);
  const judgments = kept(
    startJudgments({
      ...judgmentsHolds,
      ...common,
      norms,
      entities,
      organisations,
      time,
      documents: sees,
    }),
  );
  kept(judgmentsFollowExpunged(judgments, recordOf(JUDGMENTS_PACKAGE), judgmentsHolds.scheduler));
  const policies = kept(startPolicies(opsOf(POLICIES_PACKAGE), norms, jurisdiction, entities, sees));
  kept(openNorms(norms));
  const obligations = kept(
    startObligations({
      ...dimensional(OBLIGATIONS_PACKAGE, OBLIGATIONS_WORK_KINDS),
      ...common,
      time,
      calendar,
      money,
      organisations,
      norms,
      bindings,
      contracts,
    }),
  );
  kept(registerTextInObligations(obligations, clauseReader(text)));
  kept(registerDayInObligations(obligations, dayReader(text, common.view)));
  const officeActsHolds = holds(OFFICE_ACTS_PACKAGE);
  const officeActs = kept(
    startOfficeActs({
      ...officeActsHolds,
      ...common,
      record: recordOf(OFFICE_ACTS_PACKAGE),
      work: workOf(OFFICE_ACTS_PACKAGE, [OFFICE_ACTS_WORK_KIND]),
      obligations,
      time,
      readAs: (office) => officeReadAs(organisations, office),
    }),
  );
  kept(registerTextInOfficeActs(officeActs, textReader(text)));
  kept(registerKeptInOfficeActs(officeActs, (ctx) => keptFrom(text, ctx, "anyone")));
  kept(officeActsFollowExpunged(officeActs, officeActsHolds.scheduler));
  const datasets = kept(
    startDatasets({
      ...holds(DATASETS_PACKAGE),
      ...common,
      record: recordOf(DATASETS_PACKAGE),
      money,
      time,
      obligations,
      officeActs,
      entities,
      organisations,
      people,
      captures: captureReader(safety),
      keptFrom: (ctx) => keptFrom(text, ctx),
      randomness,
    }),
  );
  const analysis = kept(
    startAnalysis({
      ...holds(ANALYSIS_PACKAGE),
      dimension: dimensionOf(ANALYSIS_PACKAGE),
      record: recordOf(ANALYSIS_PACKAGE),
      ...common,
      datasets,
      time,
      money,
      obligations,
      norms,
      bindings,
      lineSeenBy: (line) => lineSeenBy(organisations, line),
      policies,
      captures: captureReader(safety),
      keptFrom: (ctx) => keptFrom(text, ctx),
      figures: figureReader(text, common.view),
      sheets: sheetEngine(fleet, bound.name, (engine, version) => liveCalibration(acquiring, engine, version)),
    }),
  );
  const likeCases = kept(
    startLikeCases({
      ops: holds(LIKE_CASES_PACKAGE).ops,
      ...{ datasets, analysis, entities, time, dimensions, jurisdiction: common.jurisdiction },
    }),
  );
  const analysisProposals = kept(
    startAnalysisProposals({
      ...holds(ANALYSIS_PROPOSALS_PACKAGE),
      ...common,
      record: recordOf(ANALYSIS_PROPOSALS_PACKAGE),
      work: workOf(ANALYSIS_PROPOSALS_PACKAGE, ANALYSIS_WORK_KINDS),
      datasets,
      analysis,
      captures: captureReader(safety),
    }),
  );
  const patterns = kept(
    startPatterns({ ...holds(PATTERNS_PACKAGE), ...common, record: recordOf(PATTERNS_PACKAGE), time, obligations }),
  );

  // ---- the slices ----

  const bias = kept(
    startBias({
      ...holds(BIAS_PACKAGE),
      ...common,
      record: recordOf(BIAS_PACKAGE, [BIAS_BUNDLE]),
      work: workOf(BIAS_PACKAGE, [POLICY_STATEMENTS_WORK]),
      entities,
      projects: owners,
      active: common.activeMember,
    }),
  );
  const digests = digestsOfDocuments(reviewing, common.whole);
  const publicDocket = startPublicDocket({
    ...holds(PUBLIC_DOCKET_PACKAGE),
    team,
    projects: owners,
    captures: digests,
    containers: archivesHolding({ provenance, capturing, gathering, digests }),
  });
  let inquiriesMade: Inquiries | null = null;
  const publication = kept(
    startPublication({
      ...holds(PUBLICATION_PACKAGE),
      docket: publicDocket,
      record: recordOf(PUBLICATION_PACKAGE),
      files: filesOf("published"),
      team,
      displayName: later(() =>
        publicReadMade === null ? undefined : () => displayNameOf(publicReadMade as PublicRead),
      ),
      projects: owners,
      begun: later(() =>
        inquiriesMade === null ? undefined : (finding) => questionBegun(inquiriesMade as Inquiries, finding),
      ),
    }),
  );
  let stepsMade: Steps | null = null;
  let draftsMade: CaseDrafts | null = null;
  let casesMade: Parameters<typeof preparationsWorked>[0] | null = null;
  let understandingMade: Understanding | null = null;
  let aspiringMade: Aspiring | null = null;
  let determiningMade: Determinations | null = null;
  let actionsMade: Parameters<typeof actionsWorked>[0] | null = null;
  let datesMade: Parameters<typeof datesWorked>[0] | null = null;
  const network = kept(
    startNetwork({
      ...holds(NETWORK_PACKAGE),
      record: recordOf(NETWORK_PACKAGE),
      projector: kept(openProjector(record, NETWORK_PACKAGE.name, ["head", "corpus", "meaning", "project"])),
      worked: {
        steps: later(() => (stepsMade === null ? undefined : stepsWorked(stepsMade))),
        drafts: (project) => later(() => (draftsMade === null ? undefined : draftsWorked(draftsMade, project))),
        preparations: (project) => {
          const of = (which: keyof PreparationsWorked) =>
            later(() => (casesMade === null ? undefined : preparationsWorked(casesMade, project)[which]));
          return { evidence: of("evidence"), checks: of("checks"), prepared: of("prepared") };
        },
        understanding: later(() => (understandingMade === null ? undefined : understandingWorked(understandingMade))),
        aspirations: later(() => (aspiringMade === null ? undefined : aspirationsWorked(aspiringMade))),
        cures: later(() => {
          const made = determiningMade;
          return made === null
            ? undefined
            : curesWorked((after, limit) => determinationsChangedAfter(made, after, limit).changes);
        }),
        actions: later(() => (actionsMade === null ? undefined : actionsWorked(actionsMade))),
        dates: later(() => (datesMade === null ? undefined : datesWorked(datesMade))),
      },
      publication,
      projects: everyProject,
      team,
      attesting,
    }),
  );
  const publicRead = kept(
    startPublicRead({
      ...holds(PUBLIC_READ_PACKAGE),
      items: itemsOf(PUBLIC_READ_PACKAGE, PUBLIC_READ_ITEMS),
      docket: publicDocket,
      publication,
      network,
      team,
      keys: ownerKeyReader(credentials.root, owners),
      fetching,
      origin: () => env.ADDRESS ?? null,
      checker: checkerOf(env, release),
    }),
  );
  publicReadMade = publicRead;
  const { held, writing } = kept(
    startQuestionKeeping({
      ...holds(QUESTION_KEEPING_PACKAGE),
      ...common,
      record: recordOf(QUESTION_KEEPING_PACKAGE, INQUIRY_TYPES),
      work: workOf(QUESTION_KEEPING_PACKAGE, []),
      dimensions,
      entities,
      publication,
      stands: (asked) => stands(asked),
    }),
  );
  const inquiries = kept(
    startInquiry({
      ...holds(INQUIRY_PACKAGE),
      ...common,
      items: itemsOf(INQUIRY_PACKAGE, INQUIRY_ITEMS),
      held,
      writing,
      norms,
      named: (ctx, id) => instanceNamed(ctx, id),
    }),
  );
  inquiriesMade = inquiries;
  const reading = kept(
    startQuestionReading({
      ...holds(QUESTION_READING_PACKAGE),
      ...common,
      record: recordOf(QUESTION_READING_PACKAGE),
      dimension: dimensionOf(QUESTION_READING_PACKAGE),
      dimensions,
      held,
      inquiries,
      contents,
      text,
      capturing,
      reviewing,
      provenance,
      sources,
      publication,
      entities,
      organisations,
      norms,
      obligations,
      money,
      time,
      analysis,
    }),
  );
  const citing = kept(
    startCiting({
      ...holds(CITING_PACKAGE),
      ...common,
      finds: later(() => (assistantMade === null ? undefined : findsAgainst(assistantMade))),
      proposalsRead: later(() => (assistantMade === null ? undefined : proposalsRead(assistantMade))),
      work: workOf(CITING_PACKAGE, [VERSION_WORK]),
      items: itemsOf(CITING_PACKAGE, CITING_ITEMS),
      held,
      writing,
      inquiries,
      reading,
      contents,
      capturing,
      reviewing,
      text,
      interpreting,
      entities,
      bias,
    }),
  );
  const { contradictions, acting } = kept(
    startContradiction({
      ...holds(CONTRADICTION_PACKAGE),
      ...common,
      record: recordOf(CONTRADICTION_PACKAGE),
      items: itemsOf(CONTRADICTION_PACKAGE, UNSEEN_ITEMS),
      dimension: dimensionOf(CONTRADICTION_PACKAGE),
      work: workOf(CONTRADICTION_PACKAGE, []),
      inquiries,
      reading,
      citing,
      contents,
      withholding,
      safety,
      text,
      interpreting,
      entities,
      money,
      norms,
      bindings: bindingResolver(datasets),
      tables: tableSources(datasets),
    }),
  );
  // The one package that is given `acting`: no other opens a candidate or keeps an act on one.
  const contradictionActs = kept(
    startContradictionActs({
      ...holds(CONTRADICTION_ACTS_PACKAGE),
      ...common,
      record: recordOf(CONTRADICTION_ACTS_PACKAGE),
      work: workOf(CONTRADICTION_ACTS_PACKAGE, CONTRADICTION_WORK),
      items: itemsOf(CONTRADICTION_ACTS_PACKAGE, CONTRADICTION_ITEMS),
      acting,
      opener: kept(bindQuestionOpener(citing, CONTRADICTION_ACTS_PACKAGE.name)),
      citing,
      inquiries,
      reading,
      contents,
      withholding,
      entities,
      money,
    }),
  );
  const steps = kept(
    startSteps({
      ...holds(STEPS_PACKAGE),
      ...common,
      record: recordOf(STEPS_PACKAGE),
      work: workOf(STEPS_PACKAGE, [STEP_WORK]),
      items: itemsOf(STEPS_PACKAGE, STEPS_ITEMS),
      inquiries,
      looks,
      contents,
      entities,
    }),
  );
  stepsMade = steps;
  const understanding = kept(
    startUnderstanding({
      ...holds(UNDERSTANDING_PACKAGE),
      ...common,
      record: recordOf(UNDERSTANDING_PACKAGE),
      work: workOf(UNDERSTANDING_PACKAGE, [HYPOTHESIS_WORK]),
      items: itemsOf(UNDERSTANDING_PACKAGE, UNDERSTANDING_ITEMS),
      dimension: dimensionOf(UNDERSTANDING_PACKAGE),
      opener: kept(bindQuestionOpener(citing, UNDERSTANDING_PACKAGE.name)),
      inquiries,
      reading,
      steps,
      contents,
      withholding,
      entities,
      money,
      moneySums,
      checks,
      patterns,
      obligations,
      stands: (asked) => stands(asked),
      knewEvent: (ctx, event, at) => knownBy(time, ctx, event, at).length > 0,
    }),
  );
  understandingMade = understanding;
  const aspiring = kept(
    startAspirations({
      ...holds(ASPIRATIONS_PACKAGE),
      ...common,
      record: recordOf(ASPIRATIONS_PACKAGE),
      understanding,
      inquiries,
      entities,
      calendar,
    }),
  );
  aspiringMade = aspiring;
  const intake = { fetching, capturing, safety, provenance, looks };
  const acts = kept(
    startStandingActs({
      ...holds(STANDING_ACTS_PACKAGE),
      ...common,
      ...intake,
      record: recordOf(STANDING_ACTS_PACKAGE, OPERATIONS_BUNDLES),
      items: itemsOf(STANDING_ACTS_PACKAGE, STANDING_ACTS_ITEMS),
    }),
  );
  const operating = kept(
    startOperations({
      ...holds(OPERATIONS_PACKAGE),
      ...common,
      ...intake,
      gathering,
      reviewing,
      withholding,
      text,
      interpreting,
      acts,
      record: recordOf(OPERATIONS_PACKAGE),
      items: itemsOf(OPERATIONS_PACKAGE, OPERATIONS_ITEMS),
    }),
  );
  const sweeping = kept(
    startSweeps({
      ...holds(SWEEPS_PACKAGE),
      ...common,
      ...intake,
      gathering,
      reviewing,
      withholding,
      text,
      acts,
      operating,
      record: recordOf(SWEEPS_PACKAGE),
      work: workOf(SWEEPS_PACKAGE, [STANDING_WORK]),
      items: itemsOf(SWEEPS_PACKAGE, SWEEPS_ITEMS),
    }),
  );
  const readings = kept(
    startFollowReadings({
      ...holds(FOLLOW_READINGS_PACKAGE),
      ...common,
      ...intake,
      gathering,
      reviewing,
      withholding,
      text,
      acquiring,
      record: recordOf(FOLLOW_READINGS_PACKAGE),
      acts,
      operating,
      entities,
      time,
    }),
  );
  const following = kept(
    startFollowing({
      ...holds(FOLLOWING_PACKAGE),
      ...common,
      ...intake,
      record: recordOf(FOLLOWING_PACKAGE, [FOLLOW_BUNDLE]),
      work: workOf(FOLLOWING_PACKAGE, [FOLLOW_WORK]),
      items: itemsOf(FOLLOWING_PACKAGE, FOLLOWING_ITEMS),
      readings,
      acts,
      entities,
      time,
      norms,
    }),
  );
  const watches = kept(
    startWatches({
      ...holds(WATCHES_PACKAGE),
      ...common,
      ...intake,
      reviewing,
      withholding,
      record: recordOf(WATCHES_PACKAGE),
      items: itemsOf(WATCHES_PACKAGE, WATCHES_ITEMS),
      following,
      acts,
      operating,
      entities,
      time,
      calendar,
      obligations,
    }),
  );
  const list = kept(
    startRegisterList({
      ...holds(REGISTER_LIST_PACKAGE),
      ...common,
      ...intake,
      reviewing,
      record: recordOf(REGISTER_LIST_PACKAGE, REGISTERS_BUNDLES),
      time,
      // No profile lists a register yet, so a team brings in those its members name. The federal
      // limit on campaign finance data is told whatever its profiles state.
      listed: (view) => ({ registers: [], ...publicRegisters(view) }),
    }),
  );
  const registers = kept(
    startRegisters({
      ...holds(REGISTERS_PACKAGE),
      ...common,
      ...intake,
      gathering,
      reviewing,
      withholding,
      text,
      derived: derivedOf(REGISTERS_PACKAGE),
      record: recordOf(REGISTERS_PACKAGE),
      list,
      contents,
      entities,
    }),
  );
  const bringingIn = kept(
    startRegisterImports({
      ...holds(REGISTER_IMPORTS_PACKAGE),
      ...common,
      ...intake,
      reviewing,
      withholding,
      text,
      derived: derivedOf(REGISTER_IMPORTS_PACKAGE),
      record: recordOf(REGISTER_IMPORTS_PACKAGE, REGISTER_IMPORTS_BUNDLES),
      work: workOf(REGISTER_IMPORTS_PACKAGE, [REGISTER_WORK]),
      items: itemsOf(REGISTER_IMPORTS_PACKAGE, REGISTERS_ITEMS),
      secrets: kept(bindSecretsPackage(credentials.sealed, REGISTER_IMPORTS_PACKAGE.name, [ALERT_KEY])),
      registers,
      list,
      acts,
      following,
      entities,
    }),
  );
  const importKeeping = kept(
    startImportKeeping({
      ...holds(IMPORT_KEEPING_PACKAGE),
      ...common,
      ...intake,
      gathering,
      withholding,
      files: filesOf("imported"),
      record: recordOf(IMPORT_KEEPING_PACKAGE),
      publication,
      team,
    }),
  );
  const { importing, within } = kept(
    startImport({
      ...holds(IMPORT_PACKAGE),
      ...common,
      ...intake,
      ...importKeeping,
      record: recordOf(IMPORT_PACKAGE),
      reading,
    }),
  );
  const lens = kept(
    startImportLens({
      ...holds(IMPORT_LENS_PACKAGE),
      ...common,
      held: importKeeping.held,
      within,
      bias,
      subjectNamed: (ctx, subject) => {
        const named = entityOf(entities, ctx, subject);
        return named.ok ? named.value.label : null;
      },
    }),
  );
  const arrivals = kept(
    startImportArrivals({
      ...holds(IMPORT_ARRIVALS_PACKAGE),
      ...common,
      ...intake,
      ...importKeeping,
      within,
      reviewing,
      items: itemsOf(IMPORT_ARRIVALS_PACKAGE, IMPORT_ITEMS),
      acts,
    }),
  );
  const today = () => teamDay(new Date(clock.now()).toISOString());
  const docketDocuments = startDocketDocuments({
    record: recordOf(DOCKET_DOCUMENTS_PACKAGE),
    sources,
    capturing,
    attesting,
    safety,
    renditions,
    docket: publicDocket,
    publication,
    clock,
  });
  const docket = kept(
    startDocket({
      ...holds(DOCKET_PACKAGE),
      ...common,
      record: recordOf(DOCKET_PACKAGE),
      sources,
      capturing,
      withholding,
      documents: docketDocuments,
      docket: publicDocket,
      publication,
      today,
    }),
  );
  const docketInbox = kept(
    startDocketInbox({
      ...holds(DOCKET_INBOX_PACKAGE),
      ...common,
      record: recordOf(DOCKET_INBOX_PACKAGE),
      work: workOf(DOCKET_INBOX_PACKAGE, [RESPONSE_WORK]),
      items: itemsOf(DOCKET_INBOX_PACKAGE, DOCKET_ITEMS),
      inbox,
      capturing,
      withholding,
      publication,
      publicDocket,
      docket,
    }),
  );
  const signing = kept(
    startDocketSigning({
      ...holds(DOCKET_SIGNING_PACKAGE),
      ...common,
      record: recordOf(DOCKET_SIGNING_PACKAGE),
      items: itemsOf(DOCKET_SIGNING_PACKAGE, DOCKET_SIGNING_ITEMS),
      docket,
      capturing,
      withholding,
      reviewing,
      safety,
      contents,
      renditions,
      inquiries,
      contradictions,
      publicDocket,
      publication,
      team,
      today,
    }),
  );
  const reevaluating = kept(
    startReevaluation({
      ...holds(REEVALUATION_PACKAGE),
      ...common,
      record: recordOf(REEVALUATION_PACKAGE),
      items: itemsOf(REEVALUATION_PACKAGE, REEVALUATION_ITEMS),
      inquiries,
      reading,
      contradictions,
      steps,
      publication,
      published: publicDocket,
      docket,
      signing,
      importing,
      contents,
      withholding,
      norms,
      obligations,
      analysis,
    }),
  );
  const { stances, joining: stancesJoining } = kept(
    startProjectStances({
      ...holds(PROJECT_STANCES_PACKAGE),
      ...common,
      record: recordOf(PROJECT_STANCES_PACKAGE, PROJECT_STANCES_TYPES),
      items: itemsOf(PROJECT_STANCES_PACKAGE, PROJECT_STANCES_ITEMS),
      inquiries,
      reading,
      time,
      citing,
      reevaluating,
      bias,
      publication,
      defaultBar: teamDefaultBarReader(instance),
    }),
  );
  const heldNow = () => (casesMade === null ? undefined : heldCasesOf(casesMade.preparing));
  const heldCases: HeldCases = {
    findings: later(() => heldNow()?.findings),
    stands: later(() => heldNow()?.stands),
    now: later(() => heldNow()?.now),
    movedAfter: later(() => heldNow()?.movedAfter),
  };
  const answering = kept(
    startNormAnswers({
      ...holds(NORM_ANSWERS_PACKAGE),
      ...common,
      record: recordOf(NORM_ANSWERS_PACKAGE),
      opener: kept(bindQuestionOpener(citing, NORM_ANSWERS_PACKAGE.name)),
      inquiries,
      stances,
      importing,
      contents,
      text,
      capturing,
      norms,
      bindings,
      time,
      entities,
      organisations,
      place: {
        shipped: profiles.shipped,
        corrected: (place, from, to) => correctedDays(calendar, place, from, to),
      },
      writes: () => writesSoFar(bound.store),
      activeMembers: activeMembersReader(members),
      isSourceUnnamed: (ctx, document) => isSourceUnnamed(sources, ctx, document),
      offices: {
        given: (ctx, document) => officeGiven(sources, ctx, document),
        mayTell: (document, from) => mayTellHanded(sources, document, from),
        give: (ctx, document, said) => giveOffice(sources, ctx, document, said),
      },
    }),
  );
  const determining = kept(
    startDeterminations({
      ...holds(DETERMINATIONS_PACKAGE),
      ...common,
      record: recordOf(DETERMINATIONS_PACKAGE, DETERMINATIONS_TYPES),
      work: workOf(DETERMINATIONS_PACKAGE, [COMPARISON_WORK]),
      items: itemsOf(DETERMINATIONS_PACKAGE, DETERMINATIONS_ITEMS),
      answers: answering,
      inquiries,
      contradictions: contradictionActs,
      publication,
      reevaluating,
      reading,
      stances,
      importing,
      contents,
      reviewing,
      text,
      norms,
      bindings,
      time,
      entities,
      organisations,
      analysis,
      likeCases,
      money,
      capturing,
      held: heldCases,
    }),
  );
  // Nothing reads or writes a determination before this: the page of one shows what is answered here.
  const effects = kept(
    startBreachEffects({
      ...holds(BREACH_EFFECTS_PACKAGE),
      ...common,
      record: recordOf(BREACH_EFFECTS_PACKAGE, BREACH_EFFECTS_TYPES),
      determinations: determining,
      inquiries,
      stances,
      contents,
      reviewing,
      time,
      entities,
      organisations,
      named: namesReader(text, common.view),
    }),
  );
  determiningMade = determining;
  const successes = kept(
    startSuccessRecords({
      ...holds(SUCCESS_RECORDS_PACKAGE),
      ...common,
      record: recordOf(SUCCESS_RECORDS_PACKAGE, SUCCESS_RECORDS_TYPES),
      determinations: determining,
      answers: answering,
      effects,
      stances,
      inquiries,
      reading,
      publication,
      editionAddress: (at) => publicAddressOf(publicRead, { at: "case", case: at.case, edition: at.edition }),
      importing,
      contents,
      text,
      norms,
      bindings,
      time,
      entities,
      analysis,
    }),
  );
  // Of the two holds the one that writes is for `slice/action` alone.
  const actionKeeping = kept(
    startActionKeeping({
      ...holds(ACTION_KEEPING_PACKAGE),
      ...common,
      record: recordOf(ACTION_KEEPING_PACKAGE, ACTION_TYPES),
      passagesRemoved: passagesRemoved(withholding),
      determinations: determining,
      successes,
      steps,
      obligations,
      entities,
      organisations,
      sources,
      cases: later(() => (casesMade === null ? undefined : casesStating(casesMade.preparing))),
      accepted: () => outcomesAccepted(importing),
      stances,
      profiles: jurisdiction,
    }),
  );
  kept(registerOwnActs(successes, ownActsReader(actionKeeping.held)));
  const actions = kept(
    startActions({
      ...holds(ACTION_PACKAGE),
      ...common,
      ...actionKeeping,
      record: recordOf(ACTION_PACKAGE, []),
      items: itemsOf(ACTION_PACKAGE, ACTION_ITEMS),
      opener: kept(bindQuestionOpener(citing, ACTION_PACKAGE.name)),
      citing,
      lastDeparture: lastDepartureReader(members),
      determinations: determining,
      successes,
      inquiries,
      steps,
      norms,
      calendar,
      entities,
      organisations,
      stances,
      profiles: jurisdiction,
    }),
  );
  // Every dimension has registered by now, which a search needs.
  const searched = ["corpus", "meaning", "project"] as const;
  const finding = kept(
    startFind({
      ...holds(FIND_PACKAGE),
      ...common,
      record: recordOf(FIND_PACKAGE),
      projector: kept(openProjector(record, FIND_PACKAGE.name, searched)),
      scopes: searched,
      dimensions,
      capturing,
      reviewing,
      withholding,
      provenance,
      text,
      interpreting,
      acquiring,
      contents,
      entities,
      readAlike: (entity) => officesReadAlike(organisations, entity),
    }),
  );
  const { journal, joining: journalJoining } = kept(
    startProjectJournal({
      ...holds(PROJECT_JOURNAL_PACKAGE),
      ...common,
      record: recordOf(PROJECT_JOURNAL_PACKAGE, PROJECT_JOURNAL_TYPES),
      items: itemsOf(PROJECT_JOURNAL_PACKAGE, PROJECT_JOURNAL_ITEMS),
      stances,
      inquiries,
      steps,
      understanding,
      contents,
      finding,
      entities,
      acts,
    }),
  );
  const standing = kept(
    startStanding({
      ...holds(STANDING_PACKAGE),
      ...common,
      items: itemsOf(STANDING_PACKAGE, STANDING_ITEMS),
      finding,
      withholding,
      contents,
      away,
      questions: questionCheck(reading),
      serves: (over, project) => workServes(aspiring, over, project),
    }),
  );
  const drafts = kept(
    startCaseDrafts({
      ...holds(CASE_DRAFTS_PACKAGE),
      ...common,
      work: workOf(CASE_DRAFTS_PACKAGE, [DRAFTING_WORK]),
      inquiries,
      bias,
      publication,
      projects: everyProject,
    }),
  );
  draftsMade = drafts;
  const pursued = kept(
    startProjects({
      ...holds(PROJECTS_PACKAGE),
      ...common,
      record: recordOf(PROJECTS_PACKAGE, PROJECTS_TYPES),
      items: itemsOf(PROJECTS_PACKAGE, PROJECTS_ITEMS),
      stances,
      stancesJoining,
      journal,
      journalJoining,
      inquiries,
      reading,
      steps,
      understanding,
      aspiring,
      caseDrafts: drafts,
      publication,
      publicRead,
      operating,
      acts,
      capturing,
      entities,
      calendar,
      money,
      ties,
      time,
      lifecycle: lifecycleReader(projects),
      stake: stakeReader(projects),
    }),
  );
  const reviewCopies = kept(
    startReviewCopies({
      ...holds(REVIEW_COPIES_PACKAGE),
      ...common,
      drafts,
      items: itemsOf(REVIEW_COPIES_PACKAGE, CASE_DRAFTS_ITEMS),
      withholding,
      inbox,
      sources,
      inquiries,
      publication,
      publicRead,
      projects: everyProject,
    }),
  );
  const evidencing = kept(
    startCaseEvidence({
      ...holds(CASE_EVIDENCE_PACKAGE),
      ...common,
      ...{ capturing, gathering, withholding, attesting, safety, text, sources, provenance },
      ...{ contents, renditions, registers, analysis, norms, obligations, ties, time, money, dimensions },
      bindingOf: bindingResolver(datasets),
      items: itemsOf(CASE_EVIDENCE_PACKAGE, CASE_EVIDENCE_ITEMS),
      caseDrafts: drafts,
      copies: reviewCopies,
      publication,
      stances,
      reading,
      everyProject,
    }),
  );
  const checking = kept(
    startCaseChecks({
      ...holds(CASE_CHECKS_PACKAGE),
      ...common,
      ...{ gathering, withholding, safety, text, sources, provenance, contents, renditions, registers, looks },
      ...{ entities, organisations, ties, time, money, analysis, likeCases, norms, bindings, standards, obligations },
      ...{ evidencing, stances, inquiries, citing, reading, contradictions, importing, network, bias, calendar },
      answers: answering,
      caseDrafts: drafts,
      copies: reviewCopies,
      docketSigning: signing,
      docketDocuments,
      docket: publicDocket,
      publication,
      publicRead,
      stake: stakeReader(projects),
      team,
    }),
  );
  kept(registerDeterminations(checking, determinationsForCases(successes)));
  const preparing = kept(
    startCasePreparation({
      ...holds(CASE_PREPARATION_PACKAGE),
      ...common,
      ...{ evidencing, checking, publication, citing, away, everyProject },
      items: itemsOf(CASE_PREPARATION_PACKAGE, CASE_PREPARATION_ITEMS),
      caseDrafts: drafts,
      copies: reviewCopies,
    }),
  );
  kept(registerDraftCheck(checking, draftCheck(preparing)));
  casesMade = { evidencing, checking, preparing };
  // It alone publishes: `publishEdition`, and what leads to it, is called by nothing else here.
  const signingCases = kept(
    startCaseSigning({
      ...holds(CASE_SIGNING_PACKAGE),
      ...common,
      ...{ preparing, publication, stances, reading, everyProject },
      record: recordOf(CASE_SIGNING_PACKAGE),
      items: itemsOf(CASE_SIGNING_PACKAGE, CASE_SIGNING_ITEMS),
      caseDrafts: drafts,
      projects: pursued,
    }),
  );
  const litigation = kept(
    startLitigationHolds({
      ...holds(LITIGATION_HOLDS_PACKAGE),
      ...common,
      record: recordOf(LITIGATION_HOLDS_PACKAGE),
      items: itemsOf(LITIGATION_HOLDS_PACKAGE, LITIGATION_HOLDS_ITEMS),
      opener: kept(bindQuestionOpener(citing, LITIGATION_HOLDS_PACKAGE.name)),
      actions,
      docket,
      caseDrafts: drafts,
      preparing,
      stances,
      cases: casesOf(publication, preparing),
      aloneIn: aloneIn({
        ...{ ...common, isPublished: hasPublished(publication) },
        isLetOut: (project) => wasLetOut(reviewCopies, project),
        isSeenByOthers: (thing): boolean =>
          itemsKnown(inbox, { document: thing }).length > 0 || wasTextSent(filings, common.whole(), thing),
      }),
    }),
  );
  const lockedCopies = kept(
    startHeldCopies({
      ...holds(HELD_COPIES_PACKAGE),
      ...common,
      record: recordOf(HELD_COPIES_PACKAGE),
      items: itemsOf(HELD_COPIES_PACKAGE, HELD_COPIES_ITEMS),
      holds: litigation,
      actions,
      stances,
      copies: kept(nameLockedReader(bound.store, HELD_COPIES_PACKAGE.name, HELD_COPIES_READS)),
      // canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
      givers: [fromInbox, fromSources],
      linked: [fromPeople],
      files: heldFiles([filesOf("captured"), filesOf("imported")]),
      holdFor: holdSeenBy(ops, away, litigation),
      asMember: memberAway(ops, away),
      activeMembers: activeMembersReader(members),
      memberSince: memberSinceReader(members),
      memberThen: memberThenReader(members),
      administratorSince: administratorSinceReader(members),
      departureWithin: departureWithinReader(members),
    }),
  );
  const dates = kept(
    startActionDates({
      ...holds(ACTION_DATES_PACKAGE),
      ...common,
      record: recordOf(ACTION_DATES_PACKAGE, []),
      work: workOf(ACTION_DATES_PACKAGE, [ACTION_WORK]),
      items: itemsOf(ACTION_DATES_PACKAGE, ACTION_DATES_ITEMS),
      actions,
      holds: litigation,
      contents,
      determinations: determining,
      steps,
      norms,
      calendar,
      time,
      entities,
      obligations,
      stances,
      profiles: jurisdiction,
    }),
  );
  actionsMade = actions;
  datesMade = dates;
  kept(registerDayInDates(dates, dayGiven(text, common.view)));
  for (const register of datesReaders(dates, { steps, calendar, checks: checking, watches, signing: signingCases }))
    kept(register());
  const escalations = kept(
    startEscalation({
      ...holds(ESCALATION_PACKAGE),
      ...common,
      record: recordOf(ESCALATION_PACKAGE, ESCALATION_TYPES),
      items: itemsOf(ESCALATION_PACKAGE, ESCALATION_ITEMS),
      ...{ stances, actions, dates, organisations, entities, time, effects },
      determinations: determining,
      profiles: jurisdiction,
    }),
  );
  for (const register of escalationReaders(escalations, { dates, time })) kept(register());
  const templates = kept(
    startFilingTemplates({
      ...holds(FILING_TEMPLATES_PACKAGE),
      ...common,
      record: recordOf(FILING_TEMPLATES_PACKAGE, FILING_TEMPLATES_TYPES),
      actions,
      profiles: jurisdiction,
    }),
  );
  const facts = startFilingFacts({
    // `tableColumns` goes here, its one place, and is empty: each column of the tables that a call sees declared from a
    // document, by its table's key and its own place, with its heading. `values()` has to give every cell
    // beneath the heading, row by row, "" for an empty one, and `null` where not all can be read. And every column of such a
    // table is given, whatever its heading: without one that holds names a list of people would pass for figures.
    // `substrate/datasets` offers no reader of the columns yet, and until it does an exhibit that lists people is
    // known by a member's mark on a photo alone.
    // canon:wg6dga — Outside the team, a person's race, ethnicity, sex, age or the like in a comparison is given only anonymized, as aggregated figures, or both, but for a person whom a case names with a reason
    ...common,
    ...holds(FILING_FACTS_PACKAGE),
    record: recordOf(FILING_FACTS_PACKAGE),
    ...{ actions, dates, stances, inquiries, reading, publication, importing, publicRead, capturing, contents },
    ...{ norms, time, analysis, likeCases, obligations, entities, organisations, sources, effects, renditions },
    determinations: determining,
    answers: answering,
    texts: text,
    profiles: jurisdiction,
    stake: stakeReader(projects),
  });
  const filings = kept(
    startFilings({
      ...holds(FILINGS_PACKAGE),
      ...common,
      record: recordOf(FILINGS_PACKAGE, FILINGS_TYPES),
      work: workOf(FILINGS_PACKAGE, [FILINGS_WORK]),
      items: itemsOf(FILINGS_PACKAGE, FILINGS_ITEMS),
      ...{ facts, actions, dates, stances, inquiries, importing, publicRead, capturing, contents },
      ...{ templates, norms, time, entities, organisations, withholding },
      holds: litigation,
      determinations: determining,
      sources,
      texts: text,
      profiles: jurisdiction,
    }),
  );
  for (const register of filingsReaders(filings, { authority: projects, holds: litigation, journal, withholding }))
    kept(register());
  const packets = kept(
    startCounselPackets({
      ...holds(COUNSEL_PACKETS_PACKAGE),
      ...common,
      record: recordOf(COUNSEL_PACKETS_PACKAGE, COUNSEL_PACKETS_TYPES),
      work: workOf(COUNSEL_PACKETS_PACKAGE, [THEORIES_WORK]),
      items: itemsOf(COUNSEL_PACKETS_PACKAGE, COUNSEL_PACKETS_ITEMS),
      ...{ facts, filings, actions, stances, inquiries, reading, publication, contents, norms, time, calendar },
      holds: litigation,
      determinations: determining,
      profiles: jurisdiction,
    }),
  );
  // canon:6v3f9w — Nothing named in a litigation hold is purged
  kept(registerBundleAction(litigation, COUNSEL_PACKETS_PACKAGE.name, (bundle) => actionOfPacket(packets, bundle)));
  const plansHolds = holds(PLANS_PACKAGE);
  const plans = kept(
    startPlans({
      ...plansHolds,
      ...common,
      record: recordOf(PLANS_PACKAGE, PLAN_TYPES),
      items: itemsOf(PLANS_PACKAGE, PLAN_ITEMS),
      ...{ stances, journal, actions, dates, escalations, filings, inquiries, watches },
      ...{ effects, obligations, norms, time, calendar },
      holds: litigation,
      lastDeparture: lastDepartureReader(members),
      determinations: determining,
      profiles: jurisdiction,
      short: shortReader({ reading, stances, publication, importing }),
    }),
  );
  for (const register of plansReaders(plans, { watches })) kept(register());
  let assistantMade: Assistant | null = null;
  let feedMade: Feed | null = null;
  const maySuggest = suggestionsIn(suggestionsReader(aiAccounts), (request) =>
    feedMade === null ? null : askerOf(feedMade, request),
  );
  const planReplies = kept(
    startPlanReplies({
      ...holds(PLAN_REPLIES_PACKAGE),
      ...common,
      work: workOf(PLAN_REPLIES_PACKAGE, [PLAN_WORK]),
      items: itemsOf(PLAN_REPLIES_PACKAGE, PLAN_REPLIES_ITEMS),
      ...{ plans, stances, actions, dates, escalations, effects, inquiries, reading, norms },
      determinations: determining,
      profiles: jurisdiction,
      instructions: later(() => (assistantMade === null ? undefined : runInstructions(assistantMade))),
      armPlans: () => arm(plansHolds.scheduler),
    }),
  );
  // canon:g9q390 — When a response arrives: a deterministic re-examination, with the assistant's proposals labeled
  kept(registerReplyFollower(dates, replyFollower(planReplies)));
  const guides = kept(
    startGuides({
      ...holds(GUIDES_PACKAGE),
      ...common,
      work: workOf(GUIDES_PACKAGE, GUIDE_WORK_KINDS),
      actionKinds: actionKindReader(actions),
      team,
    }),
  );
  const scripts = kept(
    startWizardScripts({
      ...holds(WIZARD_SCRIPTS_PACKAGE),
      ...common,
      work: workOf(WIZARD_SCRIPTS_PACKAGE, SCRIPT_WORK),
      items: itemsOf(WIZARD_SCRIPTS_PACKAGE, SCRIPT_ITEMS),
      screens: () => SCREENS,
      acts: (ctx) => offered(ops, ctx),
      drafted: () => WIZARD_DRAFTED,
      library: () => LIBRARY,
      team,
      demandKind: profiles.demandKnown,
    }),
  );

  // ---- the assistant, and the open web in a run of its ----

  const answers = doorOf(ops, time);
  const runWeb = kept(startRunWeb({ ...holds(RUN_WEB_PACKAGE), search, fetching, looks, capturing, sources, stances }));
  const read = {
    ...{ record: own, whole: common.whole, position, capturing, datasets, withholding, plans, filings, clock },
    ...{ actions: actionKeeping.held, determinations: determining },
  };
  const assistant = kept(
    startAssistant({
      ...holds(ASSISTANT_PACKAGE),
      ...common,
      record: recordOf(ASSISTANT_PACKAGE),
      items: itemsOf(ASSISTANT_PACKAGE, ASSISTANT_ITEMS),
      door: async (request) => (await answers({ ...request, dryRun: false, target: undefined })) as Answered,
      agent: fleet.agent,
      accounts: accountsForWork(aiUse),
      bearers: runBearers(credentials.root),
      exploring: exploringRuns(credentials.root),
      sessionLive: sessionReader(credentials.root),
      materialForAi: materialForAi(projects),
      suggestions: suggestionsReader(aiAccounts),
      serves: (over, project) => workServes(aspiring, over, project),
      ...{ inquiries, stances, steps, bias, looks, guides, signIns, capturing, gathering, withholding },
      projects: pursued,
      web: runWeb,
      tools: toolsGiven(knownIds(read), () => new Date(clock.now()).toISOString() as Instant),
      takes: WORK_TAKEN,
      replies: PLAN_WORK as unknown as AssistantStart["replies"],
      drafts: DRAFTED,
      offers: OFFERED,
      explorers: explorersOf({ exploring: exploringAccounts(aiAccounts), held, inquiries, whole: common.whole }),
      // The profiles may be chosen anew at any time. Where none is, every one held stands in, or no word of an AI could be
      // judged and none would ever be shown.
      accuses: (words) => accusingWords(words, { ...jurisdiction(), view: profiles.view() }),
      contacts: {
        in: (text) => contactFinder(profiles.view()).in(text),
        get readsStreets() {
          return contactFinder(profiles.view()).readsStreets;
        },
      },
      demandKinds: profiles.demandKnown,
      concerns: requestConcerns(read),
      mayHandOver: handOverJudge(
        ...([contradictionActs, read.record, keepAwayReader(aiCatalog), maySuggest] as const),
        (ctx, project, ask) => analysisWorkStands(analysisProposals, ctx, project, ask),
        plannedOf(plans),
        (ctx, project, ask) => officeActsWorkStands(officeActs, ctx, project, ask),
      ),
      wordsForgetters: () => wordsForgetters(bound.work),
      paperDays: (ctx, papers) => daysStated(time, ctx, papers),
    }),
  );
  assistantMade = assistant;
  for (const register of assistantReaders(assistant, {
    ...{ ops, work: bound.work, provenance, looks, fetching, gathering, acquiring, renditions, bias },
    ...{ contradictionActs, understanding, standing, planReplies },
  }))
    kept<unknown>(register());
  // canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
  registerRaisedFor(held, runMember(assistant));

  // ---- what a litigation hold covers, asked of each purge and expunging, and what was removed all the same ----

  // canon:6v3f9w — Nothing named in a litigation hold is purged
  kept(registerHoldCheck(bound.store, holdCheck(litigation)));
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  kept(registerLocks(bound.store, lockJudge(litigation)));
  kept(registerLeftWordsTakers(litigation, () => leftWordsTakers(bound.work)));
  kept(registerRemovedUnderHold(litigation, "kernel/store", removedFrom(storeOf(LITIGATION_HOLDS_PACKAGE))));
  // The store expunges no published file, so of those their package tells.
  kept(registerRemovedUnderHold(litigation, "slice/publication", publishedRemoved(publication)));

  // ---- the slots: what one package makes for another ----

  kept(registerDemandKinds(members, profiles.demandKnown));
  // canon:cg7pwa — The assistant never approves a reading guide, and no guide can loosen its rules
  kept(registerRulesCheck(guides, guideRules));
  // canon:d8fea6 — A proposed area to explore is never indistinguishable from a member's lead
  for (const level of ["internet", "documents"] as const)
    kept(registerFrontierSource(looks, level, "proposal", placesProposed(runWeb, level)));
  kept(registerConfidentialReader(members, heldInConfidence(withholding)));
  kept(registerConfidential(journal, heldInProject(withholding)));
  kept(registerPauseReader(members, "sweep", actsBehind(acts, "sweep")));
  kept(
    registerPauseReader(members, "watch", async (member) => {
      const behind = [
        actsBehind(acts, "watch"),
        followingBehind(following),
        registersBehind(bringingIn),
        importsStandingBehind(arrivals),
      ];
      const said = await Promise.all(behind.map((read) => read(member)));
      return said.includes(null) ? null : said.flatMap((stood) => stood ?? []);
    }),
  );
  // canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
  kept(registerDepartureWatcher(members, (member) => forgetMemberSignIns(signIns, member)));
  kept(registerQuestionCheck(credentials.root, questionCheck(reading)));

  kept(registerProjects(lens, importReader(stances)));
  // canon:psnfrw — Work product
  kept(registerWorkProducts(bias, "finding", findingsUnderLens(stances)));
  kept(registerContested(reviewing, contestedReader(contradictions)));
  kept(registerWatchedReader(reviewing, watchedByAny(operationsWatched(operating), followingWatched(readings))));
  const { whole: wholeNow } = common;
  // How whatever the record names stands once documents are limited. A norm's fact and a published case are told of by
  // their own readers, and a theme names no document. A slice's rows are given no reader, so they can't be told.
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  const apart = () => () => "apart" as const;
  const stands: OutsideReader = (asked) =>
    standsOutside(own, {
      EVT: (some) => eventsOutside(time, some),
      PAR: (some) => eventsOutside(time, some),
      MNY: (some) => factsOutside(money, wholeNow, some),
      LIN: linesOutside(organisations),
      IDC: peopleOutside(people),
      PFA: peopleOutside(people),
      DUT: dutiesOutside(obligations, wholeNow),
      CALC: calculationsOutside(analysis, common.hidden, stands),
      NRF: apart,
      NBF: apart,
      CASE: apart,
      MATTER: mattersOutside(plans),
      THEME: apart,
      ENT: apart,
    })(asked);
  const resting: Readonly<Record<string, RestingReader>> = {
    [ENTITIES_PACKAGE.name]: entitiesResting(entities),
    [TIES_PACKAGE.name]: connectionsResting(ties, stands),
    [TIME_PACKAGE.name]: eventsResting(time),
    [CALENDAR_PACKAGE.name]: stagesResting(calendar),
    [MONEY_PACKAGE.name]: factsResting(money, wholeNow),
    [MONEY_SUMS_PACKAGE.name]: parametersResting(moneySums, wholeNow),
    [ORGANISATIONS_PACKAGE.name]: linesResting(organisations, wholeNow),
    [PEOPLE_PACKAGE.name]: peopleResting(people),
    [NORMS_PACKAGE.name]: normsResting(norms),
    [NORM_BINDING_PACKAGE.name]: bindingResting(bindings),
    [JUDGMENTS_PACKAGE.name]: proceedingsResting(judgments),
    [CONTRACTS_PACKAGE.name]: contractsResting(contracts, wholeNow),
    [OBLIGATIONS_PACKAGE.name]: dutiesResting(obligations, wholeNow),
    [OFFICE_ACTS_PACKAGE.name]: officeActsResting(officeActs, dutiesOutside(obligations, wholeNow)),
    [DATASETS_PACKAGE.name]: datasetsResting(datasets, common.hidden, stands),
    [ANALYSIS_PACKAGE.name]: analysesResting(analysis, common.hidden, stands),
    [PUBLICATION_PACKAGE.name]: casesResting(publication, digests),
    [OPERATIONS_PACKAGE.name]: actsResting(operating),
    [FOLLOW_READINGS_PACKAGE.name]: followsResting(readings),
    [REGISTERS_PACKAGE.name]: registersResting(registers),
    [REGISTER_IMPORTS_PACKAGE.name]: registerImportsResting(bringingIn),
    [INQUIRY_PACKAGE.name]: inquiryResting(reading),
    [STEPS_PACKAGE.name]: stepsResting(steps),
    [UNDERSTANDING_PACKAGE.name]: hypothesesResting(understanding),
    [CONTRADICTION_PACKAGE.name]: contradictionResting(contradictions),
    [IMPORT_KEEPING_PACKAGE.name]: importsResting(importKeeping.held),
    [DOCKET_PACKAGE.name]: docketResting(docket),
    [CASE_DRAFTS_PACKAGE.name]: draftsResting(drafts),
    [REVIEW_COPIES_PACKAGE.name]: copiesResting(reviewCopies),
    [NORM_ANSWERS_PACKAGE.name]: normAnswersResting(answering),
    [ACTION_KEEPING_PACKAGE.name]: actionsResting(actions),
    [CASE_PREPARATION_PACKAGE.name]: preparationsResting(preparing),
    [LITIGATION_HOLDS_PACKAGE.name]: holdsResting(litigation),
    [ACTION_DATES_PACKAGE.name]: datesResting(dates),
    [FILINGS_PACKAGE.name]: textsResting(filings),
    [COUNSEL_PACKETS_PACKAGE.name]: packetsResting(packets),
    [PLANS_PACKAGE.name]: plansResting(plans),
    [PLAN_REPLIES_PACKAGE.name]: proposalsResting(planReplies),
  };
  for (const { name } of RESTING) kept(registerRestingReader(withholding, name, resting[name] as RestingReader));
  // canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
  kept(registerPublishedReader(withholding, publishedPlaces(publication)));

  // Of a question its own package tells, and of a project the one that keeps what it is after.
  const [ofQuestion, ofProject] = [purposeWordsReader(reading), projectPurposeWords(pursued)];
  kept(
    registerPurposeWords(interpreting, (ctx, purpose) => {
      const told = [ofQuestion(ctx, purpose), ofProject(ctx, purpose)].flatMap((words) =>
        words === null ? [] : [words],
      );
      return told.length === 0 ? null : told.flat();
    }),
  );
  kept(registerCited(contents, citedReader(reading)));
  const rowsAt = rowPlaces(registers);
  kept(registerRowPlaces(contents, rowsAt));
  kept(registerRegisterFiles(text, rowsAt.holds, filesRead(registers)));
  registerKeptTexts(text, () => keptTexts(norms));
  registerKeptReader(entities, (ctx) => keptFrom(text, ctx));
  kept(registerInterestSource(readings, interestSource(bringingIn)));
  kept(registerInterestTurns(bringingIn, interestTurns(readings)));

  for (const register of [
    () => tiesHypotheses(ties, isHypothesis),
    () => eventsHypotheses(time, isHypothesis),
    () => moneyHypotheses(money, isHypothesis),
    () => organisationsHypotheses(organisations, isHypothesis),
    () => obligationsHypotheses(obligations, isHypothesis),
    () => datasetsHypotheses(datasets, isHypothesis),
    () => analysisHypotheses(analysis, isHypothesis),
    () => registerOverlapKinds(ties, [...overlapKinds(organisations), ...Object.values(eventKinds(time).roles)]),
    // `substrate/obligations` asks to whom each line of this one kind is told (its src/lines.ts), so the two go together.
    () => registerGoverningLines(calendar, [lineKinds(organisations).lines.part_of]),
    () =>
      registerOfficeReader(calendar, (ctx, named) => {
        const office = officeReadAs(organisations, named);
        return { office, rule: seededOffice(organisations, ctx, office)?.rule ?? null };
      }),
    () => registerTimelineSource(time, "money", moneyLane(money)),
    () => registerTimelineSource(time, "steps", stepTimeline(steps)),
    () => registerTimelineSource(time, "team_acts", actionTimeline(actions)),
    () => registerTriggerSource(obligations, "requests_sent", requestsSent(actions)),
    () => registerTimelineSource(time, "published", publishedLane(signing)),
    () => registerTimelineSource(time, "projects", projectsTimeline(journal)),
    () => registerInForceResolver(calendar, inForceResolver(norms)),
    () => registerLiveDeadlines(calendar, "obligations", liveDeadlines(obligations)),
    () => registerPartyReader(contracts, partyReader(organisations)),
    () => registerMoneyReader(contracts, contractMoneyReader(moneySums)),
    () => registerLineReader(money, lineReader(organisations)),
    () => sumsPositions(moneySums, position),
    () => registerBindingResolver(money, bindingResolver(datasets)),
    () => organisationsPositions(organisations, position),
    () => checksPositions(checks, position),
    () => registerBindingReader(people, bindingReader(obligations)),
    () => registerRosterSource(organisations, "datasets", rosterSource(datasets)),
    () => registerSourceReader(people, sourceReader(sources)),
    () => registerCommitmentsReader(bindings, commitmentsReader(obligations)),
    () => registerOccurrenceEvidence(obligations, "analysis", occurrenceEvidence(analysis), staleAgain(analysis)),
    () => registerProceedingReader(obligations, (ctx, proceeding) => proceedingOf(judgments, ctx, proceeding).ok),
    () => registerSuggestionsReader(analysisProposals, maySuggest),
    () => registerAccountTest(analysis, (id) => parseId(OBSERVATION_ID, id).ok),
    () => registerTextOriginCheck(policies, "member_account", memberAccounts(contents)),
    () => registerTextOriginCheck(policies, "team_sending", ownSendingCheck(actions)),
    () => registerPursuitSource(aspiring, "action", requestsPursued(actions)),
    () => registerTeamDescription(bias, teamDescriptionReader(instance)),
    () => registerMeasure(bias, LATE_STAGE, lateStage(calendar)),
    () => inquiryOrder(inquiries, (question) => workServes(aspiring, question, null)),
    () => registerStepOrder(steps, (question) => workServes(aspiring, question, null)),
    () => biasOrder(bias, (over, project) => workServes(aspiring, over, project)),
    () => acquisitionOrder(acquiring, (document) => workServes(aspiring, document, null)),
    () => actsOrder(acts, ({ act, over, project }) => actServes(aspiring, act, over, project)),
    () => registerFollowOrder(readings, ({ followed, over, project }) => actServes(aspiring, followed, over, project)),
  ])
    kept<unknown>(register());

  kept(
    registerRestingSources(operating, "finding", (after, limit) => {
      const from = after === null ? null : readPosition({ of: "restingDocuments" }, after);
      if (from?.ok === false) return null;
      const { items, next } = restingDocuments(publication, from?.value ?? null, limit);
      return {
        sources: items.flatMap(({ document, findings }) => findings.map(({ project }) => ({ document, project }))),
        next,
      };
    }),
  );
  kept(registerRestingSources(operating, "objective", projectsResting(pursued)));
  kept(registerProjectStanding(acts, standingReader(pursued)));
  kept(registerFocus(finding, focusReader(pursued)));
  kept(registerProjectConcerns(organisations, concernsReader(pursued)));
  kept(registerProjectFacts(bringingIn, factsReader(pursued)));
  kept(registerOpenGaps(aspiring, openGapReader(pursued)));
  kept(registerPursuitSource(aspiring, "projects", measurements(pursued)));
  kept(registerNoneExists(pursued, noneExistsReader(actions)));
  kept(registerAuthority(looks, "objective", objectiveReader(pursued)));
  kept(registerStakeWatcher(projects, stakeWatcher(pursued)));
  kept(registerStandingQuestions(watches, standingWatches(standing)));
  kept(registerMarkable(watches, "question", questionMarkable(reading)));
  for (const text of [
    observationText(contents),
    biasSetText(bias),
    FOLLOW_TEAM_TEXT,
    ...OPERATIONS_TEAM_TEXTS,
    ...DETERMINATIONS_TEAM_TEXTS,
    ...BREACH_EFFECTS_TEAM_TEXTS,
    ...SUCCESS_RECORDS_TEAM_TEXTS,
    ...ACTION_TEAM_TEXTS,
    ...PROJECT_JOURNAL_TEAM_TEXTS,
    ...FILING_TEMPLATES_TEAM_TEXTS,
    ...FILINGS_TEAM_TEXTS,
    ...PLAN_TEAM_TEXTS,
    ...PROJECTS_TEAM_TEXTS,
  ] as readonly TeamText[])
    kept(registerTeamText(finding, text));
  kept(registerMarks(finding, marksReader(watches)));
  kept(registerSubjectsReader(watches, (ctx, documents) => subjectsIn(finding, ctx, documents)));
  const governed = { ops: ownOps, entities, organisations, view: () => jurisdiction().view };
  kept(registerGovernmentReader(watches, governmentReader(governed)));
  const limitedReads = {
    ...{ assistant, text, held, inquiries, hidden: common.hidden, joined: common.joined, whole: common.whole },
    holder: (document: Id<string>) => holdingOf(documents.captureHold, document).holder,
    materialForAi: materialForAi(projects),
  };
  kept(registerLimitedLooker(watches, limitedLooks(limitedReads)));

  // ---- a copy taken, and a copy put back ----

  const files = { captured: filesOf("captured"), published: filesOf("published"), imported: filesOf("imported") };
  const exporting = kept(
    startExport({
      ...holds(EXPORT_PACKAGE),
      ...files,
      exporter: kept(nameExporter(bound.store, EXPORT_PACKAGE.name)),
      items: itemsOf(EXPORT_PACKAGE, EXPORT_ITEMS),
      team,
      entities,
      time,
      money,
      organisations,
      people,
      sourceParts: parts,
      custody: common.custody,
      keys: ownerKeyReader(credentials.root, owners),
      zone: () => profiles.zone() ?? "UTC",
    }),
  );
  const restoring = kept(
    startRestore({
      ...holds(RESTORE_PACKAGE),
      ...files,
      restorer: kept(nameRestorer(bound.store, RESTORE_PACKAGE.name)),
      items: itemsOf(RESTORE_PACKAGE, RESTORE_ITEMS),
      firstEntry: firstEntry(credentials.root, common.custody),
      sourceParts: parts,
    }),
  );
  kept(registerLeftOut(exporting, leadsLeftOut(looks)));
  kept(registerBeforeExport(exporting, () => gatherWorked(network)));
  for (const owned of READINGS) {
    kept(registerOwnerReadings(exporting, owned));
    kept(registerRestoredReadings(restoring, owned));
  }
  const started = {
    scopes: bound.scopes,
    everyProject,
    randomness,
    members,
    provenance,
    time,
    organisations,
    people,
    calendar,
    looks,
    keeping,
    capturing,
    gathering,
    reviewing,
    text,
    interpreting,
    acquiring,
    contents,
    bias,
    publicDocket,
    publication,
    publicRead,
    held,
    inquiries,
    reading,
    citing,
    reviewCopies,
    guides,
    scripts,
    understanding,
    aspiring,
    acts,
    operating,
    sweeping,
    readings,
    following,
    watches,
    list,
    registers,
    bringingIn,
    finding,
    reevaluating,
    stances,
    answering,
    determining,
    effects,
    successes,
    actions,
    evidencing,
    checking,
    journal,
    preparing,
    litigation,
    lockedCopies,
    dates,
    filings,
    packets,
    plans,
    pursued,
    signingCases,
  };
  for (const rebuild of rebuildsOf(started)) kept(registerOwnerRebuild(restoring, rebuild));

  // ---- the feed, last, since it reads the items of every package above ----

  const items = itemsOf(FEED_PACKAGE, Object.values(FEED_ITEMS));
  const reads = { record: own, ops: ownOps, reviewing };
  const named = nameReader(reads);
  const instanceNamed: InstanceNamer = instanceNamer({
    ...{ ...reads, named, norms, steps, acts },
    ...{ publication, entities },
  });
  const readsAsked = {
    ...{ record: own, ops: ownOps, instanceNamed, activeProject: common.activeProject, inquiries, norms, datasets },
    ...{ money, analysis, analysisProposals, safety, drafts, publication, actions: actionKeeping.held, filings },
    ...{ determinations: determining, plans },
    powerNamed: (ctx: CallContext, id: string) => {
      const power = obligationOf(obligations, ctx, id, today());
      return power.ok ? power.value.fields.performance.act : null;
    },
  };
  const feed = kept(
    startFeed({
      ...holds(FEED_PACKAGE),
      ...common,
      record: recordOf(FEED_PACKAGE),
      items,
      reader: itemReader(bound.catalog),
      provenance,
      waiting: {
        requests: requestsWaitingReader(projects),
        invitations: invitationsWaitingReader(projects),
        administrators: administratorBallotsReader(members),
        ownerAdditions: ownerAdditionBallotsReader(projects),
        ownerRemovals: ownerRemovalBallotsReader(projects),
        expertise: unconfirmedExpertiseReader(members),
        ownerless: ownerlessProjectsReader(projects),
        keys: pendingKeysReader(credentials.root),
      },
      answered: requestsAnsweredReader(projects),
      named,
      above: aboveReader({ ...reads, projects: recordOf(PLANE_PROJECTS), everyProject, whole: wholeNow, named }),
      asked: askedReader(readsAsked),
      sharedWith: sharedWithReader(readsAsked),
      mayBeAsked: mayBeAskedReader(readsAsked, ops, away),
      run: askedRunReader(ownOps),
      assists: assistsReader({ ops: ownOps, judge: requestJudge(assistant) }),
      patience: (milliseconds) => {
        let waited: ReturnType<typeof setTimeout>;
        const over = new Promise((resolve) => {
          waited = setTimeout(resolve, milliseconds);
        });
        return { over, stop: () => clearTimeout(waited) };
      },
      zone: () => profiles.zone() ?? "UTC",
    }),
  );
  feedMade = feed;
  // canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
  assertAsked(bound.asked());
  kept(registerRoute(bound.work, memberRoute(feed)));

  /** What the team is called in a file for a lawyer: its display name, which never stands without its slug. */
  // canon:j4vjy6 — A display name is the team's own words, never in signed material, always shown with the slug
  const teamCalled = (): string => {
    const [name, slug] = [displayNameOf(publicRead), team() ?? installedAs];
    return name === null ? slug : `${name} (${slug})`;
  };
  const lawyers: LawyersGiven = { copies: lockedCopies, locks, page: lawyersPageOf(env, release), team: teamCalled };

  works = () => !restorationUnderway(restoring) && common.custody().administrators.length > 0;
  return {
    ops,
    answers,
    scheduler: bound.schedulerNow(),
    /** What the assistant's worker is answered. */
    desk: assistantDesk(assistant),
    exporting,
    restoring,
    publicRead,
    signIns,
    safety,
    views,
    renditions,
    importing,
    /** What gives out a part of a file for a lawyer. */
    lawyers,
    /** What a passage of a letter sent is taken out by, and the context that sees the whole record. */
    withholding,
    whole: common.whole,
    /** Whom the norms bind, by which a case walks up from an office through the reader given it here. */
    bindings,
    counted: attemptCounter(credentials.root),
    strangers: new Strangers(clock),
    /** Called as each request and each firing begins. */
    begins: profiles.forget,
    /** Whether the copy is somebody's, so that its clock may run: it was claimed, or put back, and is not being put back
     *  now. Until then no package works by itself, since a row it wrote would keep a team's copy from being put back. */
    works,
    /** Arms the alarm for the refused attempts whose country waits, called after each refusal at the door. */
    // canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
    settlesAttempts: async (): Promise<void> => {
      if (waiting.due() !== null) await arm(attempts);
    },
    /** What the installation itself does: the founder's one-time password and the profiles, each once; and the covers
     *  that an earlier release kept in the members' rows are moved to where no copy carries them open. */
    // canon:0mywrp — Only administrators, and the member themselves, see cover and handle together
    // canon:ghdev7 — The founder claims it with the one-time password and chooses their own password
    install: (): void => {
      membersRebuild(members).rebuild(null);
      if (env.CLAIM !== undefined) {
        const done = installClaim(members, env.CLAIM);
        if (!done.ok && done.code !== "claim_spent") kept(done);
      }
      if (env.PROFILES !== undefined) kept(installInstance(instance, jsonOf<readonly ProfileId[]>(env.PROFILES, [])));
    },
    /** Admits the scheduler's own context, by which the whole record is read. No package joins after it. */
    admitWhole: async (): Promise<void> => {
      whole = kept(await admitCaller(ops, credentials.scheduler));
    },
  };
}
