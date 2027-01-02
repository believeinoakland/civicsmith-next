// Every vocabulary by its name, and what nobody meets of each package's codes.

import type { UnmetWhy } from "../../bind.ts";
import { OUTSIDE_VOCABULARIES } from "../outside/vocabularies.ts";
import { agent, agentUnmet } from "./fleet-agent.ts";
import { aiTester } from "./fleet-ai-tester.ts";
import { browser } from "./fleet-browser.ts";
import { fileScanner, fileScannerTargetCode, fileScannerUnmet } from "./fleet-file-scanner.ts";
import {
  keyholder,
  keyholderKeyReturnedRefused,
  keyholderLastingGiveCode,
  keyholderLastingKeyEnd,
  keyholderUnmet,
} from "./fleet-keyholder.ts";
import { sheetWorker } from "./fleet-sheet-worker.ts";
import { aiExchange, aiExchangeUnmet } from "./found-ai-exchange.ts";
import { aiGate } from "./found-ai-gate.ts";
import { aiJobs } from "./found-ai-jobs.ts";
import { calc, calcStanding, calcUnmet } from "./found-calc.ts";
import { civilTime, civilTimePeriodUnit } from "./found-civil-time.ts";
import { formats } from "./found-formats.ts";
import { formatsContainer, formatsContainerUnmet } from "./found-formats-container.ts";
import { formatsPdf } from "./found-formats-pdf.ts";
import { htmlCapture } from "./found-html-capture.ts";
import { idSpaces } from "./found-id-spaces.ts";
import { images } from "./found-images.ts";
import { partLocks } from "./found-part-locks.ts";
import { passages, passagesContainerKind, passagesUnmet } from "./found-passages.ts";
import { query } from "./found-query.ts";
import { reading } from "./found-reading.ts";
import { recognisers, recognisersTrailNote } from "./found-recognisers.ts";
import { redaction, redactionUnseen } from "./found-redaction.ts";
import { registerFiles } from "./found-register-files.ts";
import { rowChanges } from "./found-row-changes.ts";
import { ruleQuestions } from "./found-rule-questions.ts";
import { runtimeLimits } from "./found-runtime-limits.ts";
import { textChain, textChainConfidence } from "./found-text-chain.ts";
import { acquisition } from "./intake-acquisition.ts";
import { addresses } from "./intake-addresses.ts";
import { attestations, attestationsFailedOutcome } from "./intake-attestations.ts";
import { capture } from "./intake-capture.ts";
import {
  fetch,
  fetchAppetiteSource,
  fetchBrowserFault,
  fetchFetchRefusalWhy,
  fetchHostPaceHeldAfter,
  fetchLoginKind,
} from "./intake-fetch.ts";
import {
  fileSafety,
  fileSafetyDeeperCheckEndedResult,
  fileSafetyNoteResult,
  fileSafetyOriginalOpensAfter,
  fileSafetySafeCopyWhy,
  fileSafetyThreatReason,
} from "./intake-file-safety.ts";
import { fileTools } from "./intake-file-tools.ts";
import {
  gathering,
  gatheringArrivalCame,
  gatheringArrivalSignedInAs,
  gatheringAskedByBy,
  gatheringEntryStateEntry,
  gatheringHeldLater,
  gatheringPagePartKind,
} from "./intake-gathering.ts";
import { inbox } from "./intake-inbox.ts";
import { interpretation, interpretationReadingTakenTaken } from "./intake-interpretation.ts";
import { memberSignIns, memberSignInsLoginKind } from "./intake-member-sign-ins.ts";
import {
  review,
  reviewFurnitureBasis,
  reviewNotInAbatch,
  reviewOriginBy,
  reviewPageLinkPartition,
  reviewVerdictBasis,
  reviewWhyBroughtIn,
} from "./intake-review.ts";
import { safeViews } from "./intake-safe-views.ts";
import { sourceParts } from "./intake-source-parts.ts";
import {
  sources,
  sourcesConsentDoubtHolds,
  sourcesConsentEntryGives,
  sourcesShownBasis,
  sourcesShownGenuineBy,
  sourcesShownIs,
  sourcesSourceEntryDetail,
} from "./intake-sources.ts";
import { text, textBesideItemOf, textLookStands } from "./intake-text.ts";
import {
  withholding,
  withholdingOpeningTells,
  withholdingRemovalPlaceAt,
  withholdingUnmet,
} from "./intake-withholding.ts";
import { credentials } from "./kernel-credentials.ts";
import { dimension } from "./kernel-dimension.ts";
import { grammar } from "./kernel-grammar.ts";
import { instance } from "./kernel-instance.ts";
import { ops } from "./kernel-ops.ts";
import { passagesNotCitable } from "./kernel-passages.ts";
import { provenance, provenanceOwnBrowserSource, provenanceUnmet } from "./kernel-provenance.ts";
import { record } from "./kernel-record.ts";
import { recordDeclared } from "./kernel-record-declared.ts";
import { store, storeUnmet } from "./kernel-store.ts";
import { work } from "./kernel-work.ts";
import { action } from "./slice-action.ts";
import { actionDates } from "./slice-action-dates.ts";
import { actionKeeping } from "./slice-action-keeping.ts";
import {
  aiAccounts,
  aiAccountsAccountLimitPer,
  aiAccountsAccountOwnerKind,
  aiAccountsAiChangeWhat,
  aiAccountsConnectionGivenWay,
  aiAccountsKeyStoreStandingGateways,
  aiAccountsKeyStoreStandingState,
} from "./slice-ai-accounts.ts";
import {
  aiCatalog,
  aiCatalogAtGatewayBecause,
  aiCatalogAtGatewayState,
  aiCatalogCatalogChangeWhat,
  aiCatalogCheckAnswerMet,
  aiCatalogCheckStandingBy,
  aiCatalogFactBy,
  aiCatalogListedPlanKind,
  aiCatalogListedPlanMoney,
  aiCatalogNotOfferedBy,
  aiCatalogNotOfferedWhy,
  aiCatalogOwnSearchGiven,
  aiCatalogPlanSignInBy,
  aiCatalogRemoveOwnAiAtGateway,
  aiCatalogUnmet,
} from "./slice-ai-catalog.ts";
import { aiUse, aiUseAiAttentionAbout, aiUseMovedFromWhy } from "./slice-ai-use.ts";
import {
  answerCheck,
  answerCheckAnswerSearchedAlsoOf,
  answerCheckAnswerSearchedAnswers,
  answerCheckAnswerSearchedDifferBy,
  answerCheckAnswerSearchedNotesWhy,
} from "./slice-answer-check.ts";
import { aspirations } from "./slice-aspirations.ts";
import { assistant, assistantNewsNotRead, assistantRunEndWhy, assistantRunWaitFor } from "./slice-assistant.ts";
import { basisUnmet } from "./slice-basis.ts";
import { bias, biasAdoptionPins, biasPolicySentenceWhy } from "./slice-bias.ts";
import { breachEffects } from "./slice-breach-effects.ts";
import {
  caseChecks,
  caseChecksAside,
  caseChecksCause,
  caseChecksEvent,
  caseChecksLeftFrom,
  caseChecksNotice,
  caseChecksOverIs,
  caseChecksOverWhy,
  caseChecksRuleMoved,
  caseChecksWant,
} from "./slice-case-checks.ts";
import { caseDocumentUnmet } from "./slice-case-document.ts";
import { caseDraftsLastChangeWhat } from "./slice-case-drafts.ts";
import { caseEvidence } from "./slice-case-evidence.ts";
import { caseJudgingSeems } from "./slice-case-judging.ts";
import { casePreparation, casePreparationOwner } from "./slice-case-preparation.ts";
import { caseSigning, caseSigningStoppedBy } from "./slice-case-signing.ts";
import { citing, citingAgainstFrom, citingIn, citingLegInIn, citingNarrowerPartBecause } from "./slice-citing.ts";
import { content, contentUnmet } from "./slice-content.ts";
import {
  contradiction,
  contradictionCandidateActDid,
  contradictionJudgmentLabel,
  contradictionRespectFactWhat,
  contradictionSideMarkMark,
  contradictionWeight,
} from "./slice-contradiction.ts";
import { contradictionActs } from "./slice-contradiction-acts.ts";
import { counselPackets } from "./slice-counsel-packets.ts";
import { determinations, determinationsCureBecause, determinationsOtherStates } from "./slice-determinations.ts";
import {
  docket,
  docketFilingActDid,
  docketFilingStandsIs,
  docketHomeDetails,
  docketPressureKind,
} from "./slice-docket.ts";
import { docketHomeDetailsPrinted, docketHomeDetailsPublic, docketLookTold } from "./slice-docket-documents.ts";
import {
  docketSigning,
  docketSigningDeletionToldOwnWords,
  docketSigningReasonPlaceAt,
} from "./slice-docket-signing.ts";
import { escalation, escalationActDid, escalationWhether } from "./slice-escalation.ts";
import { exported, exportedUnmet } from "./slice-export.ts";
import { filingTemplates } from "./slice-filing-templates.ts";
import {
  filings,
  filingsBlankFilledFrom,
  filingsFaceLineLine,
  filingsStatementPlacedStands,
  filingsUnmet,
} from "./slice-filings.ts";
import {
  find,
  findCameCame,
  findFoundAsAs,
  findFoundHereSays,
  findHeldNowSince,
  findListedBy,
  findListedKind,
  findLookedLooked,
  findNotReadFor,
  findUnmet,
} from "./slice-find.ts";
import { followReadings, followReadingsFollowWrote, followReadingsWhyNothingRead } from "./slice-follow-readings.ts";
import { following, followingFollowEntryWhy, followingPolicyWatchesNone } from "./slice-following.ts";
import { guides, guidesGuideActDid, guidesSharedFor } from "./slice-guides.ts";
import { heldCopies } from "./slice-held-copies.ts";
import {
  imported,
  importedAcceptance,
  importedAcceptanceGiven,
  importedExpungedPlaceAt,
  importedImportActDid,
} from "./slice-import.ts";
import {
  importArrivals,
  importArrivalsBringing,
  importArrivalsBringingFailure,
  importArrivalsBringingWaits,
  importArrivalsDocketWatchWhy,
} from "./slice-import-arrivals.ts";
import {
  importKeeping,
  importKeepingBringInto,
  importKeepingCheckList,
  importKeepingFindingMark,
  importKeepingMaterialHeld,
  importKeepingUnplaced,
} from "./slice-import-keeping.ts";
import { importLens } from "./slice-import-lens.ts";
import { inquiry } from "./slice-inquiry.ts";
import { litigationHolds } from "./slice-litigation-holds.ts";
import { looks, looksFrontierChannel, looksUnmet } from "./slice-looks.ts";
import { network } from "./slice-network.ts";
import { normAnswers } from "./slice-norm-answers.ts";
import { operations, operationsFoundUnreachableFound, operationsLookBecause } from "./slice-operations.ts";
import { planMomentDid, planReplies } from "./slice-plan-replies.ts";
import { optionDisposition, planActDid, planCheckStands, plans, preparationStands } from "./slice-plans.ts";
import { projectJournal } from "./slice-project-journal.ts";
import { projectStances, projectStancesStanceEntryDid, projectStancesUnmet } from "./slice-project-stances.ts";
import { projects, projectsReportLineSays } from "./slice-projects.ts";
import { publicDocketUnmet } from "./slice-public-docket.ts";
import { publicReadUnmet } from "./slice-public-read.ts";
import { publicationEditionRefusal } from "./slice-publication.ts";
import { questionKeeping } from "./slice-question-keeping.ts";
import { questionReading, questionReadingQuestionActDid } from "./slice-question-reading.ts";
import { reevaluation } from "./slice-reevaluation.ts";
import {
  registerImports,
  registerImportsAlertNotRunning,
  registerImportsPlanCount,
  registerImportsReadingCut,
} from "./slice-register-imports.ts";
import {
  registerList,
  registerListAmendment,
  registerListColumn,
  registerListCovers,
  registerListDated,
  registerListNamePart,
  registerListPassage,
  registerListRegisterForm,
  registerListRegisterKind,
  registerListUnmet,
} from "./slice-register-list.ts";
import { registers, registersBetween, registersUnmet } from "./slice-registers.ts";
import {
  renditions,
  renditionsCarriedIs,
  renditionsPhotoCopyStandsIs,
  renditionsSoldText,
} from "./slice-renditions.ts";
import { restore } from "./slice-restore.ts";
import { reviewCopiesUnmet } from "./slice-review-copies.ts";
import { runKinds, runKindsAskedForIs } from "./slice-run-kinds.ts";
import { runWeb } from "./slice-run-web.ts";
import { sealFormat, sealFormatUnmet } from "./slice-seal-format.ts";
import { standing } from "./slice-standing.ts";
import { standingActs, standingActsActEntryDid } from "./slice-standing-acts.ts";
import { steps, stepsStepProposalPropose } from "./slice-steps.ts";
import { successRecords } from "./slice-success-records.ts";
import { sweeps } from "./slice-sweeps.ts";
import { understanding } from "./slice-understanding.ts";
import { watches, watchesUnmet } from "./slice-watches.ts";
import { webSearch } from "./slice-web-search.ts";
import {
  wizardScripts,
  wizardScriptsAct,
  wizardScriptsBeginning,
  wizardScriptsFault,
  wizardScriptsShown,
  wizardScriptsUsed,
} from "./slice-wizard-scripts.ts";
import { analysis, analysisLintKind, analysisTargetReadingDefinition } from "./substrate-analysis.ts";
import { analysisProposals } from "./substrate-analysis-proposals.ts";
import { calendar, calendarStageReadingState } from "./substrate-calendar.ts";
import { contracts, contractsPeriodBoundStated } from "./substrate-contracts.ts";
import { actsTable, datasets } from "./substrate-datasets.ts";
import { entities } from "./substrate-entities.ts";
import { interestChecks } from "./substrate-interest-checks.ts";
import { judgments, judgmentsTreatment } from "./substrate-judgments.ts";
import { law } from "./substrate-law.ts";
import { likeCases, likeCasesDefinition } from "./substrate-like-cases.ts";
import { money } from "./substrate-money.ts";
import { moneySums } from "./substrate-money-sums.ts";
import { normBinding } from "./substrate-norm-binding.ts";
import { norms, normsInForceAnswerAnswer } from "./substrate-norms.ts";
import { obligations } from "./substrate-obligations.ts";
import { officeActs } from "./substrate-office-acts.ts";
import { organisations } from "./substrate-organisations.ts";
import { people, peopleClaimBecause, peopleClaimThough, peoplePersonFactKind } from "./substrate-people.ts";
import { policies } from "./substrate-policies.ts";
import { standards } from "./substrate-standards.ts";
import { ties } from "./substrate-ties.ts";
import { time, timeRole, timeSequenceBy } from "./substrate-time.ts";
import { traverse } from "./substrate-traverse.ts";
import {
  caseChecker,
  caseCheckerDifference,
  caseCheckerDifferenceWhy,
  caseCheckerSignatureCheck,
  caseCheckerUnmet,
} from "./tool-case-checker.ts";
import { feed, feedAnswered, feedOrder } from "./ui-feed.ts";

export const VOCABULARIES = {
  agent,
  "ai-tester": aiTester,
  browser,
  "file-scanner": fileScanner,
  "file-scanner.target-code": fileScannerTargetCode,
  keyholder,
  "keyholder.key-returned.refused": keyholderKeyReturnedRefused,
  "keyholder.lasting-give-code": keyholderLastingGiveCode,
  "keyholder.lasting-key-end": keyholderLastingKeyEnd,
  "sheet-worker": sheetWorker,
  "ai-exchange": aiExchange,
  "ai-gate": aiGate,
  "ai-jobs": aiJobs,
  calc,
  "calc.standing": calcStanding,
  "civil-time": civilTime,
  "civil-time.period-unit": civilTimePeriodUnit,
  formats,
  "formats-container": formatsContainer,
  "formats-pdf": formatsPdf,
  "html-capture": htmlCapture,
  "id-spaces": idSpaces,
  images,
  "part-locks": partLocks,
  passages,
  "passages.container-kind": passagesContainerKind,
  "passages.not-citable": passagesNotCitable,
  query,
  reading,
  recognisers,
  "recognisers.trail-note": recognisersTrailNote,
  redaction,
  "redaction.unseen": redactionUnseen,
  "row-changes": rowChanges,
  "rule-questions": ruleQuestions,
  "runtime-limits": runtimeLimits,
  "text-chain": textChain,
  "text-chain.confidence": textChainConfidence,
  acquisition,
  interpretation,
  "interpretation.reading-taken.taken": interpretationReadingTakenTaken,
  text,
  "text.beside-item.of": textBesideItemOf,
  "text.look-stands": textLookStands,
  attestations,
  "attestations.attestation-failed.outcome": attestationsFailedOutcome,
  capture,
  gathering,
  "gathering.asked-by.by": gatheringAskedByBy,
  "gathering.held-later": gatheringHeldLater,
  "gathering.arrival.came": gatheringArrivalCame,
  "gathering.arrival.signed-in-as": gatheringArrivalSignedInAs,
  "gathering.page-part.kind": gatheringPagePartKind,
  "gathering.entry-state.entry": gatheringEntryStateEntry,
  review,
  "review.origin.by": reviewOriginBy,
  "review.furniture.basis": reviewFurnitureBasis,
  "review.page-link.partition": reviewPageLinkPartition,
  "review.verdict-basis": reviewVerdictBasis,
  "review.why-brought-in": reviewWhyBroughtIn,
  "review.not-in-abatch": reviewNotInAbatch,
  withholding,
  "withholding.opening-tells": withholdingOpeningTells,
  "withholding.removal-place.at": withholdingRemovalPlaceAt,
  addresses,
  fetch,
  "fetch.appetite-source": fetchAppetiteSource,
  "fetch.host-pace.held.after": fetchHostPaceHeldAfter,
  "fetch.browser-fault": fetchBrowserFault,
  "fetch.fetch-refusal.why": fetchFetchRefusalWhy,
  "fetch.login-kind": fetchLoginKind,
  "member-sign-ins": memberSignIns,
  "member-sign-ins.login-kind": memberSignInsLoginKind,
  "file-safety": fileSafety,
  "file-safety.note-result": fileSafetyNoteResult,
  "file-safety.threat-reason": fileSafetyThreatReason,
  "file-safety.safe-copy.why": fileSafetySafeCopyWhy,
  "file-safety.original-opens.after": fileSafetyOriginalOpensAfter,
  "file-safety.deeper-check.ended.result": fileSafetyDeeperCheckEndedResult,
  "file-tools": fileTools,
  inbox,
  "safe-views": safeViews,
  "source-parts": sourceParts,
  sources,
  "sources.consent-doubt.holds": sourcesConsentDoubtHolds,
  "sources.source-entry.detail": sourcesSourceEntryDetail,
  "sources.consent-entry.gives": sourcesConsentEntryGives,
  "sources.shown.basis": sourcesShownBasis,
  "sources.shown.is": sourcesShownIs,
  "sources.shown-genuine.by": sourcesShownGenuineBy,
  credentials,
  dimension,
  grammar,
  instance,
  ops,
  provenance,
  "provenance.own-browser.source": provenanceOwnBrowserSource,
  record,
  "record-declared": recordDeclared,
  store,
  work,
  action,
  "action-dates": actionDates,
  "action-keeping": actionKeeping,
  "litigation-holds": litigationHolds,
  "held-copies": heldCopies,
  "ai-catalog": aiCatalog,
  "ai-catalog.check-answer.met": aiCatalogCheckAnswerMet,
  "ai-catalog.not-offered.by": aiCatalogNotOfferedBy,
  "ai-catalog.plan-sign-in.by": aiCatalogPlanSignInBy,
  "ai-catalog.fact.by": aiCatalogFactBy,
  "ai-catalog.check-standing.by": aiCatalogCheckStandingBy,
  "ai-catalog.listed-plan.money": aiCatalogListedPlanMoney,
  "ai-catalog.own-search-given": aiCatalogOwnSearchGiven,
  "ai-catalog.listed-plan.kind": aiCatalogListedPlanKind,
  "ai-catalog.not-offered.why": aiCatalogNotOfferedWhy,
  "ai-catalog.catalog-change.what": aiCatalogCatalogChangeWhat,
  "ai-catalog.at-gateway.state": aiCatalogAtGatewayState,
  "ai-catalog.at-gateway.because": aiCatalogAtGatewayBecause,
  "ai-catalog.remove-own-ai.at-gateway": aiCatalogRemoveOwnAiAtGateway,
  "ai-accounts": aiAccounts,
  "ai-accounts.account-owner.kind": aiAccountsAccountOwnerKind,
  "ai-accounts.account-limit.per": aiAccountsAccountLimitPer,
  "ai-accounts.connection-given.way": aiAccountsConnectionGivenWay,
  "ai-accounts.ai-change.what": aiAccountsAiChangeWhat,
  "ai-accounts.key-store-standing.state": aiAccountsKeyStoreStandingState,
  "ai-accounts.key-store-standing.gateways": aiAccountsKeyStoreStandingGateways,
  "ai-use": aiUse,
  "ai-use.ai-attention.about": aiUseAiAttentionAbout,
  "ai-use.moved-from.why": aiUseMovedFromWhy,
  "answer-check": answerCheck,
  "answer-check.answer-searched.also.of": answerCheckAnswerSearchedAlsoOf,
  "answer-check.answer-searched.answers": answerCheckAnswerSearchedAnswers,
  "answer-check.answer-searched.differ-by": answerCheckAnswerSearchedDifferBy,
  "answer-check.answer-searched.notes.why": answerCheckAnswerSearchedNotesWhy,
  assistant,
  "assistant.run-wait.for": assistantRunWaitFor,
  "assistant.run-end.why": assistantRunEndWhy,
  "assistant.news-not-read": assistantNewsNotRead,
  bias,
  "bias.policy-sentence.why": biasPolicySentenceWhy,
  "bias.adoption.pins": biasAdoptionPins,
  content,
  contradiction,
  "contradiction-acts": contradictionActs,
  reevaluation,
  "project-journal": projectJournal,
  projects,
  "projects.report-line.says": projectsReportLineSays,
  "project-stances": projectStances,
  "project-stances.stance-entry.did": projectStancesStanceEntryDid,
  "contradiction.weight": contradictionWeight,
  "contradiction.judgment-label": contradictionJudgmentLabel,
  "contradiction.respect-fact.what": contradictionRespectFactWhat,
  "contradiction.side-mark.mark": contradictionSideMarkMark,
  "contradiction.candidate-act.did": contradictionCandidateActDid,
  "breach-effects": breachEffects,
  "norm-answers": normAnswers,
  determinations,
  "determinations.cure-shown.because": determinationsCureBecause,
  "determinations.figure-read.other-states": determinationsOtherStates,
  escalation,
  "escalation.escalation-act.did": escalationActDid,
  "escalation.whether-escalated.stands": escalationWhether,
  "plan-replies": planReplies,
  "plan-replies.plan-moment.did": planMomentDid,
  plans,
  "plans.disposition": optionDisposition,
  "plans.preparation.stands": preparationStands,
  "plans.plan-check.stands": planCheckStands,
  "plans.plan-act.did": planActDid,
  export: exported,
  "counsel-packets": counselPackets,
  "filing-templates": filingTemplates,
  filings,
  "filings.blank-filled.from": filingsBlankFilledFrom,
  "filings.face-line.line": filingsFaceLineLine,
  "filings.statement-placed.stands": filingsStatementPlacedStands,
  find,
  "find.came.came": findCameCame,
  "find.held-now.since": findHeldNowSince,
  "find.not-read-for": findNotReadFor,
  "find.looked.looked": findLookedLooked,
  "find.listed.kind": findListedKind,
  "find.found-here.says": findFoundHereSays,
  "find.found-as.as": findFoundAsAs,
  "find.listed-by": findListedBy,
  docket,
  "docket.filing-stands.is": docketFilingStandsIs,
  "docket.filing-act.did": docketFilingActDid,
  "docket.home-details": docketHomeDetails,
  "docket.home-details-printed": docketHomeDetailsPrinted,
  "docket.home-details-public": docketHomeDetailsPublic,
  "docket.look-told": docketLookTold,
  "docket.pressure-kind": docketPressureKind,
  "docket-signing": docketSigning,
  "docket-signing.deletion-told.own-words": docketSigningDeletionToldOwnWords,
  "docket-signing.reason-place.at": docketSigningReasonPlaceAt,
  "follow-readings": followReadings,
  "follow-readings.follow-wrote": followReadingsFollowWrote,
  "follow-readings.why-nothing-read": followReadingsWhyNothingRead,
  following,
  "following.follow-entry.why": followingFollowEntryWhy,
  "following.policy-watches.none": followingPolicyWatchesNone,
  guides,
  "guides.shared-for": guidesSharedFor,
  "guides.guide-act.did": guidesGuideActDid,
  "import-arrivals": importArrivals,
  "import-arrivals.bringing": importArrivalsBringing,
  "import-arrivals.bringing-waits.why": importArrivalsBringingWaits,
  "import-arrivals.bringing-failure": importArrivalsBringingFailure,
  "import-arrivals.docket-watch.why": importArrivalsDocketWatchWhy,
  "import-keeping": importKeeping,
  "import-keeping.finding-mark": importKeepingFindingMark,
  "import-keeping.edition-unplaced": importKeepingUnplaced,
  "import-keeping.bring-into": importKeepingBringInto,
  "import-keeping.check-list": importKeepingCheckList,
  "import-keeping.imported-material.held": importKeepingMaterialHeld,
  "import-lens": importLens,
  import: imported,
  "import.acceptance.stands": importedAcceptance,
  "import.acceptance-given": importedAcceptanceGiven,
  "import.import-act.did": importedImportActDid,
  "import.expunged-place.at": importedExpungedPlaceAt,
  inquiry,
  "question-keeping": questionKeeping,
  "question-reading": questionReading,
  "question-reading.question-act.did": questionReadingQuestionActDid,
  citing,
  "citing.against-from": citingAgainstFrom,
  "citing.in": citingIn,
  "citing.narrower-part.because": citingNarrowerPartBecause,
  "citing.leg-in.in": citingLegInIn,
  looks,
  "looks.frontier-channel": looksFrontierChannel,
  network,
  operations,
  "operations.look.because": operationsLookBecause,
  "operations.found-unreachable.found": operationsFoundUnreachableFound,
  "register-files": registerFiles,
  "register-list": registerList,
  "register-list.amendment": registerListAmendment,
  "register-list.column": registerListColumn,
  "register-list.covers": registerListCovers,
  "register-list.dated": registerListDated,
  "register-list.name-part": registerListNamePart,
  "register-list.passage": registerListPassage,
  "register-list.register-form": registerListRegisterForm,
  "register-list.register-kind": registerListRegisterKind,
  registers,
  "registers.between": registersBetween,
  "register-imports": registerImports,
  "register-imports.alert-not-running": registerImportsAlertNotRunning,
  "register-imports.plan-count": registerImportsPlanCount,
  "register-imports.reading-cut": registerImportsReadingCut,
  "publication.edition-refusal": publicationEditionRefusal,
  "case-drafts.last-change.what": caseDraftsLastChangeWhat,
  "case-checks": caseChecks,
  "case-checks.cause": caseChecksCause,
  "case-checks.rule-moved": caseChecksRuleMoved,
  "case-checks.want": caseChecksWant,
  "case-checks.left-from": caseChecksLeftFrom,
  "case-checks.aside": caseChecksAside,
  "case-checks.event": caseChecksEvent,
  "case-checks.notice": caseChecksNotice,
  "case-checks.over-is": caseChecksOverIs,
  "case-checks.over-why": caseChecksOverWhy,
  "case-judging.seems": caseJudgingSeems,
  "case-evidence": caseEvidence,
  "case-preparation": casePreparation,
  "case-preparation.owner": casePreparationOwner,
  "case-signing": caseSigning,
  "case-signing.stopped-by": caseSigningStoppedBy,
  renditions,
  "renditions.carried.is": renditionsCarriedIs,
  "renditions.photo-copy-stands.is": renditionsPhotoCopyStandsIs,
  "renditions.sold-text": renditionsSoldText,
  restore,
  "run-kinds": runKinds,
  "run-kinds.asked-for.is": runKindsAskedForIs,
  "run-web": runWeb,
  "seal-format": sealFormat,
  standing,
  "standing-acts": standingActs,
  "standing-acts.act-entry.did": standingActsActEntryDid,
  steps,
  "success-records": successRecords,
  "steps.step-proposal.propose": stepsStepProposalPropose,
  sweeps,
  aspirations,
  understanding,
  watches,
  "web-search": webSearch,
  "wizard-scripts": wizardScripts,
  "wizard-scripts.shown": wizardScriptsShown,
  "wizard-scripts.beginning.how": wizardScriptsBeginning,
  "wizard-scripts.version.used": wizardScriptsUsed,
  "wizard-scripts.act.did": wizardScriptsAct,
  "wizard-scripts.fault": wizardScriptsFault,
  analysis,
  "analysis.lint-kind": analysisLintKind,
  "analysis.target-reading.definition": analysisTargetReadingDefinition,
  "analysis-proposals": analysisProposals,
  datasets,
  "acts-table": actsTable,
  calendar,
  "calendar.stage-reading.state": calendarStageReadingState,
  contracts,
  "contracts.period-bound.stated": contractsPeriodBoundStated,
  entities,
  "interest-checks": interestChecks,
  judgments,
  "judgments.treatment": judgmentsTreatment,
  law,
  "like-cases": likeCases,
  "like-cases.definition": likeCasesDefinition,
  money,
  "money-sums": moneySums,
  "norm-binding": normBinding,
  norms,
  "norms.in-force-answer.answer": normsInForceAnswerAnswer,
  obligations,
  "office-acts": officeActs,
  organisations,
  people,
  "people.claim-because": peopleClaimBecause,
  "people.claim-though": peopleClaimThough,
  "people.person-fact-kind": peoplePersonFactKind,
  policies,
  standards,
  ties,
  time,
  "time.role": timeRole,
  "time.sequence.by": timeSequenceBy,
  traverse,
  "case-checker": caseChecker,
  "case-checker.difference": caseCheckerDifference,
  "case-checker.difference.why": caseCheckerDifferenceWhy,
  "case-checker.signature-check": caseCheckerSignatureCheck,
  feed,
  "feed.order": feedOrder,
  "feed.answered": feedAnswered,
  ...OUTSIDE_VOCABULARIES,
} as const;

export type VocabularyName = keyof typeof VOCABULARIES;

/** The codes nobody meets, by package. */
export const UNMET: Readonly<Record<string, Readonly<Record<string, UnmetWhy>>>> = {
  "fleet/agent": agentUnmet,
  "fleet/file-scanner": fileScannerUnmet,
  "fleet/keyholder": keyholderUnmet,
  "found/ai-exchange": aiExchangeUnmet,
  "found/calc": calcUnmet,
  "found/formats-container": formatsContainerUnmet,
  "found/passages": passagesUnmet,
  "intake/withholding": withholdingUnmet,
  "kernel/provenance": provenanceUnmet,
  "kernel/store": storeUnmet,
  "slice/ai-catalog": aiCatalogUnmet,
  "slice/basis": basisUnmet,
  "slice/case-document": caseDocumentUnmet,
  "slice/content": contentUnmet,
  "slice/export": exportedUnmet,
  "slice/filings": filingsUnmet,
  "slice/find": findUnmet,
  "slice/looks": looksUnmet,
  "slice/project-stances": projectStancesUnmet,
  "slice/public-read": publicReadUnmet,
  "slice/public-docket": publicDocketUnmet,
  "slice/review-copies": reviewCopiesUnmet,
  "slice/register-list": registerListUnmet,
  "slice/registers": registersUnmet,
  "slice/seal-format": sealFormatUnmet,
  "slice/watches": watchesUnmet,
  "tool/case-checker": caseCheckerUnmet,
};
