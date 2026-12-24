// Every vocabulary by its name, and what nobody meets of each package's codes.

import type { UnmetWhy } from "../../bind.ts";
import { agent, agentUnmet } from "./fleet-agent.ts";
import { aiTester } from "./fleet-ai-tester.ts";
import { browser } from "./fleet-browser.ts";
import { fileScanner, fileScannerTargetCode, fileScannerUnmet } from "./fleet-file-scanner.ts";
import { keyholder, keyholderUnmet } from "./fleet-keyholder.ts";
import { aiGate } from "./found-ai-gate.ts";
import { calc, calcUnmet } from "./found-calc.ts";
import { civilTime } from "./found-civil-time.ts";
import { formats } from "./found-formats.ts";
import { formatsContainer, formatsContainerUnmet } from "./found-formats-container.ts";
import { formatsPdf } from "./found-formats-pdf.ts";
import { htmlCapture } from "./found-html-capture.ts";
import { idSpaces } from "./found-id-spaces.ts";
import { images } from "./found-images.ts";
import { passages, passagesContainerKind, passagesUnmet } from "./found-passages.ts";
import { query } from "./found-query.ts";
import { reading } from "./found-reading.ts";
import { recognisers, recognisersTrailNote } from "./found-recognisers.ts";
import { redaction } from "./found-redaction.ts";
import { runtimeLimits } from "./found-runtime-limits.ts";
import { textChain, textChainConfidence } from "./found-text-chain.ts";
import { acquisition, acquisitionBesideItemOf, acquisitionReadingTakenTaken } from "./intake-acquisition.ts";
import {
  capture,
  captureArrivalCame,
  captureArrivalSignedInAs,
  captureAskedByBy,
  captureEntryStateEntry,
  captureFurnitureBasis,
  captureNotInAbatch,
  captureOpeningTells,
  capturePageLinkPartition,
  capturePagePartKind,
  captureRemovalPlaceAt,
  captureUnmet,
  captureVerdictBasis,
} from "./intake-capture.ts";
import {
  fetch,
  fetchAppetiteSource,
  fetchAttestationFailedOutcome,
  fetchBrowserFault,
  fetchFetchRefusalWhy,
  fetchHostPaceHeldAfter,
  fetchLoginKind,
} from "./intake-fetch.ts";
import {
  fileSafety,
  fileSafetyDeeperCheckEndedResult,
  fileSafetyNoteResult,
  fileSafetyNoView,
  fileSafetyOriginalOpensAfter,
  fileSafetySafeCopyWhy,
  fileSafetyThreatReason,
} from "./intake-file-safety.ts";
import {
  sources,
  sourcesConsentEntryGives,
  sourcesShownBasis,
  sourcesShownGenuineBy,
  sourcesShownIs,
  sourcesSourceEntryDetail,
} from "./intake-sources.ts";
import { authority } from "./kernel-authority.ts";
import { credentials } from "./kernel-credentials.ts";
import { dimension } from "./kernel-dimension.ts";
import { grammar } from "./kernel-grammar.ts";
import { instance } from "./kernel-instance.ts";
import { ops } from "./kernel-ops.ts";
import { provenance, provenanceOwnBrowserSource, provenanceUnmet } from "./kernel-provenance.ts";
import { record } from "./kernel-record.ts";
import { store, storeUnmet } from "./kernel-store.ts";
import { work } from "./kernel-work.ts";
import { action } from "./slice-action.ts";
import {
  aiAccounts,
  aiAccountsAccountLimitPer,
  aiAccountsAccountOwnerKind,
  aiAccountsAiAttentionAbout,
  aiAccountsAiChangeWhat,
  aiAccountsCheckAnswerMet,
  aiAccountsCheckStandingBy,
  aiAccountsConnectionGivenWay,
  aiAccountsFactBy,
  aiAccountsListedPlanKind,
  aiAccountsListedPlanMoney,
  aiAccountsMovedFromWhy,
  aiAccountsNotOfferedBy,
  aiAccountsNotOfferedWhy,
  aiAccountsOwnSearchGiven,
  aiAccountsPlanSignInBy,
  aiAccountsUnmet,
} from "./slice-ai-accounts.ts";
import { basis, basisLoweredBy, basisOriginKind, basisUnmet, basisWithheldAs } from "./slice-basis.ts";
import { bias, biasAdoptionPins, biasPolicySentenceWhy } from "./slice-bias.ts";
import {
  caseDocument,
  caseDocumentCalculationOutputIs,
  caseDocumentCaseCalculationRecomputed,
  caseDocumentSearchOutcome,
  caseDocumentUnmet,
} from "./slice-case-document.ts";
import {
  caseDrafts,
  caseDraftsEvidencePart,
  caseDraftsExpungedPlaceAt,
  caseDraftsMissingShownJudged,
  caseDraftsReadingSentIs,
  caseDraftsUnmet,
} from "./slice-case-drafts.ts";
import { content, contentCarriedIs, contentPhotoCopyStandsIs, contentUnmet } from "./slice-content.ts";
import {
  contradiction,
  contradictionCandidateActDid,
  contradictionSideMarkMark,
  contradictionWeight,
} from "./slice-contradiction.ts";
import { determinations } from "./slice-determinations.ts";
import { docket, docketHomeDetails, docketPressureKind } from "./slice-docket.ts";
import { exported, exportedUnmet } from "./slice-export.ts";
import { filings, filingsBlankFilledFrom, filingsFaceLineLine, filingsUnmet } from "./slice-filings.ts";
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
import {
  following,
  followingFollowEntryWhy,
  followingFollowWrote,
  followingPolicyWatchesNone,
  followingRowChangedBecame,
} from "./slice-following.ts";
import { guides, guidesGuideActDid, guidesSharedFor } from "./slice-guides.ts";
import {
  imported,
  importedAcceptance,
  importedAcceptanceGiven,
  importedBringing,
  importedBringingFailure,
  importedBringingWaits,
  importedCheckList,
  importedDocketWatchWhy,
  importedExpungedPlaceAt,
  importedFindingMark,
  importedImportActDid,
  importedMaterialHeld,
} from "./slice-import.ts";
import { inquiry, inquiryLegInIn, inquiryNarrowerPartBecause, inquiryQuestionActDid } from "./slice-inquiry.ts";
import { looks, looksFrontierChannel, looksUnmet } from "./slice-looks.ts";
import { network } from "./slice-network.ts";
import {
  operations,
  operationsActEntryDid,
  operationsFoundUnreachableFound,
  operationsLookBecause,
} from "./slice-operations.ts";
import {
  projects,
  projectsFlagShownOn,
  projectsLookAgain,
  projectsObjectiveHistoryWas,
  projectsOwnSentence,
  projectsReportLineSays,
  projectsStanceEntryDid,
  projectsThinkingOpenedWithheld,
  projectsWordsGone,
  projectsWordsKeptOn,
} from "./slice-projects.ts";
import { publicRead, publicReadUnmet } from "./slice-public-read.ts";
import { publication, publicationEntryBodyKind, publicationUnmet } from "./slice-publication.ts";
import {
  registers,
  registersAlertNotRunning,
  registersNamePart,
  registersPlanCount,
  registersReadingCut,
  registersRegisterForm,
  registersRegisterKind,
  registersUnmet,
} from "./slice-registers.ts";
import { restore } from "./slice-restore.ts";
import { sealFormat, sealFormatUnmet } from "./slice-seal-format.ts";
import { standing } from "./slice-standing.ts";
import { steps, stepsStepProposalPropose } from "./slice-steps.ts";
import { webSearch } from "./slice-web-search.ts";
import { analysis, analysisLintKind, analysisTargetReadingDefinition } from "./substrate-analysis.ts";
import { contracts, contractsPeriodBoundStated } from "./substrate-contracts.ts";
import { entities } from "./substrate-entities.ts";
import { judgments, judgmentsTreatment } from "./substrate-judgments.ts";
import { law } from "./substrate-law.ts";
import { money } from "./substrate-money.ts";
import { norms, normsInForceAnswerAnswer } from "./substrate-norms.ts";
import { obligations } from "./substrate-obligations.ts";
import { organisations, organisationsPersonFactKind } from "./substrate-organisations.ts";
import { policies } from "./substrate-policies.ts";
import { standards } from "./substrate-standards.ts";
import { ties } from "./substrate-ties.ts";
import { time, timeRole, timeSequenceBy, timeStageReadingState } from "./substrate-time.ts";
import { traverse } from "./substrate-traverse.ts";
import { browserCapture } from "./tool-browser-capture.ts";
import { caseChecker, caseCheckerUnmet } from "./tool-case-checker.ts";

export const VOCABULARIES = {
  agent,
  "browser-capture": browserCapture,
  "ai-tester": aiTester,
  browser,
  "file-scanner": fileScanner,
  "file-scanner.target-code": fileScannerTargetCode,
  keyholder,
  "ai-gate": aiGate,
  calc,
  "civil-time": civilTime,
  formats,
  "formats-container": formatsContainer,
  "formats-pdf": formatsPdf,
  "html-capture": htmlCapture,
  "id-spaces": idSpaces,
  images,
  passages,
  "passages.container-kind": passagesContainerKind,
  query,
  reading,
  recognisers,
  "recognisers.trail-note": recognisersTrailNote,
  redaction,
  "runtime-limits": runtimeLimits,
  "text-chain": textChain,
  "text-chain.confidence": textChainConfidence,
  acquisition,
  "acquisition.beside-item.of": acquisitionBesideItemOf,
  "acquisition.reading-taken.taken": acquisitionReadingTakenTaken,
  capture,
  "capture.asked-by.by": captureAskedByBy,
  "capture.arrival.signed-in-as": captureArrivalSignedInAs,
  "capture.furniture.basis": captureFurnitureBasis,
  "capture.arrival.came": captureArrivalCame,
  "capture.opening-tells": captureOpeningTells,
  "capture.removal-place.at": captureRemovalPlaceAt,
  "capture.entry-state.entry": captureEntryStateEntry,
  "capture.page-link.partition": capturePageLinkPartition,
  "capture.page-part.kind": capturePagePartKind,
  "capture.verdict-basis": captureVerdictBasis,
  "capture.not-in-abatch": captureNotInAbatch,
  fetch,
  "fetch.appetite-source": fetchAppetiteSource,
  "fetch.attestation-failed.outcome": fetchAttestationFailedOutcome,
  "fetch.host-pace.held.after": fetchHostPaceHeldAfter,
  "fetch.browser-fault": fetchBrowserFault,
  "fetch.fetch-refusal.why": fetchFetchRefusalWhy,
  "fetch.login-kind": fetchLoginKind,
  "file-safety": fileSafety,
  "file-safety.note-result": fileSafetyNoteResult,
  "file-safety.threat-reason": fileSafetyThreatReason,
  "file-safety.no-view": fileSafetyNoView,
  "file-safety.safe-copy.why": fileSafetySafeCopyWhy,
  "file-safety.original-opens.after": fileSafetyOriginalOpensAfter,
  "file-safety.deeper-check.ended.result": fileSafetyDeeperCheckEndedResult,
  sources,
  "sources.source-entry.detail": sourcesSourceEntryDetail,
  "sources.consent-entry.gives": sourcesConsentEntryGives,
  "sources.shown.basis": sourcesShownBasis,
  "sources.shown.is": sourcesShownIs,
  "sources.shown-genuine.by": sourcesShownGenuineBy,
  authority,
  credentials,
  dimension,
  grammar,
  instance,
  ops,
  provenance,
  "provenance.own-browser.source": provenanceOwnBrowserSource,
  record,
  store,
  work,
  action,
  "ai-accounts": aiAccounts,
  "ai-accounts.check-answer.met": aiAccountsCheckAnswerMet,
  "ai-accounts.account-owner.kind": aiAccountsAccountOwnerKind,
  "ai-accounts.not-offered.by": aiAccountsNotOfferedBy,
  "ai-accounts.plan-sign-in.by": aiAccountsPlanSignInBy,
  "ai-accounts.fact.by": aiAccountsFactBy,
  "ai-accounts.check-standing.by": aiAccountsCheckStandingBy,
  "ai-accounts.account-limit.per": aiAccountsAccountLimitPer,
  "ai-accounts.listed-plan.money": aiAccountsListedPlanMoney,
  "ai-accounts.own-search-given": aiAccountsOwnSearchGiven,
  "ai-accounts.connection-given.way": aiAccountsConnectionGivenWay,
  "ai-accounts.listed-plan.kind": aiAccountsListedPlanKind,
  "ai-accounts.ai-change.what": aiAccountsAiChangeWhat,
  "ai-accounts.ai-attention.about": aiAccountsAiAttentionAbout,
  "ai-accounts.not-offered.why": aiAccountsNotOfferedWhy,
  "ai-accounts.moved-from.why": aiAccountsMovedFromWhy,
  basis,
  "basis.origin-kind": basisOriginKind,
  "basis.lowered-by": basisLoweredBy,
  "basis.withheld-as": basisWithheldAs,
  bias,
  "bias.policy-sentence.why": biasPolicySentenceWhy,
  "bias.adoption.pins": biasAdoptionPins,
  "case-document": caseDocument,
  "case-document.calculation-output.is": caseDocumentCalculationOutputIs,
  "case-document.search-outcome": caseDocumentSearchOutcome,
  "case-document.case-calculation.recomputed": caseDocumentCaseCalculationRecomputed,
  "case-drafts": caseDrafts,
  "case-drafts.reading-sent.is": caseDraftsReadingSentIs,
  "case-drafts.expunged-place.at": caseDraftsExpungedPlaceAt,
  "case-drafts.evidence-part": caseDraftsEvidencePart,
  "case-drafts.missing-shown.judged": caseDraftsMissingShownJudged,
  content,
  "content.carried.is": contentCarriedIs,
  "content.photo-copy-stands.is": contentPhotoCopyStandsIs,
  contradiction,
  "contradiction.weight": contradictionWeight,
  "contradiction.side-mark.mark": contradictionSideMarkMark,
  "contradiction.candidate-act.did": contradictionCandidateActDid,
  determinations,
  docket,
  "docket.home-details": docketHomeDetails,
  "docket.pressure-kind": docketPressureKind,
  export: exported,
  filings,
  "filings.blank-filled.from": filingsBlankFilledFrom,
  "filings.face-line.line": filingsFaceLineLine,
  find,
  "find.came.came": findCameCame,
  "find.held-now.since": findHeldNowSince,
  "find.not-read-for": findNotReadFor,
  "find.looked.looked": findLookedLooked,
  "find.listed.kind": findListedKind,
  "find.found-here.says": findFoundHereSays,
  "find.found-as.as": findFoundAsAs,
  "find.listed-by": findListedBy,
  following,
  "following.row-changed.became": followingRowChangedBecame,
  "following.follow-entry.why": followingFollowEntryWhy,
  "following.follow-wrote": followingFollowWrote,
  "following.policy-watches.none": followingPolicyWatchesNone,
  guides,
  "guides.shared-for": guidesSharedFor,
  "guides.guide-act.did": guidesGuideActDid,
  import: imported,
  "import.finding-mark": importedFindingMark,
  "import.bringing": importedBringing,
  "import.bringing-waits.why": importedBringingWaits,
  "import.bringing-failure": importedBringingFailure,
  "import.check-list": importedCheckList,
  "import.imported-material.held": importedMaterialHeld,
  "import.acceptance.stands": importedAcceptance,
  "import.acceptance-given": importedAcceptanceGiven,
  "import.import-act.did": importedImportActDid,
  "import.docket-watch.why": importedDocketWatchWhy,
  "import.expunged-place.at": importedExpungedPlaceAt,
  inquiry,
  "inquiry.question-act.did": inquiryQuestionActDid,
  "inquiry.narrower-part.because": inquiryNarrowerPartBecause,
  "inquiry.leg-in.in": inquiryLegInIn,
  looks,
  "looks.frontier-channel": looksFrontierChannel,
  network,
  operations,
  "operations.look.because": operationsLookBecause,
  "operations.act-entry.did": operationsActEntryDid,
  "operations.found-unreachable.found": operationsFoundUnreachableFound,
  "public-read": publicRead,
  publication,
  "publication.entry-body.kind": publicationEntryBodyKind,
  projects,
  "projects.objective-history.was": projectsObjectiveHistoryWas,
  "projects.words-gone": projectsWordsGone,
  "projects.stance-entry.did": projectsStanceEntryDid,
  "projects.look-again": projectsLookAgain,
  "projects.flag-shown.on": projectsFlagShownOn,
  "projects.report-line.says": projectsReportLineSays,
  "projects.own-sentence": projectsOwnSentence,
  "projects.words-kept.on": projectsWordsKeptOn,
  "projects.thinking-opened.withheld": projectsThinkingOpenedWithheld,
  registers,
  "registers.alert-not-running": registersAlertNotRunning,
  "registers.name-part": registersNamePart,
  "registers.plan-count": registersPlanCount,
  "registers.reading-cut": registersReadingCut,
  "registers.register-form": registersRegisterForm,
  "registers.register-kind": registersRegisterKind,
  restore,
  "seal-format": sealFormat,
  standing,
  steps,
  "steps.step-proposal.propose": stepsStepProposalPropose,
  "web-search": webSearch,
  analysis,
  "analysis.lint-kind": analysisLintKind,
  "analysis.target-reading.definition": analysisTargetReadingDefinition,
  contracts,
  "contracts.period-bound.stated": contractsPeriodBoundStated,
  entities,
  judgments,
  "judgments.treatment": judgmentsTreatment,
  law,
  money,
  norms,
  "norms.in-force-answer.answer": normsInForceAnswerAnswer,
  obligations,
  organisations,
  "organisations.person-fact-kind": organisationsPersonFactKind,
  policies,
  standards,
  ties,
  time,
  "time.stage-reading.state": timeStageReadingState,
  "time.role": timeRole,
  "time.sequence.by": timeSequenceBy,
  traverse,
  "case-checker": caseChecker,
} as const;

export type VocabularyName = keyof typeof VOCABULARIES;

/** The codes nobody meets, by package. */
export const UNMET: Readonly<Record<string, Readonly<Record<string, UnmetWhy>>>> = {
  "fleet/agent": agentUnmet,
  "fleet/file-scanner": fileScannerUnmet,
  "fleet/keyholder": keyholderUnmet,
  "found/calc": calcUnmet,
  "found/formats-container": formatsContainerUnmet,
  "found/passages": passagesUnmet,
  "intake/capture": captureUnmet,
  "kernel/provenance": provenanceUnmet,
  "kernel/store": storeUnmet,
  "slice/ai-accounts": aiAccountsUnmet,
  "slice/basis": basisUnmet,
  "slice/case-document": caseDocumentUnmet,
  "slice/case-drafts": caseDraftsUnmet,
  "slice/content": contentUnmet,
  "slice/export": exportedUnmet,
  "slice/filings": filingsUnmet,
  "slice/find": findUnmet,
  "slice/looks": looksUnmet,
  "slice/public-read": publicReadUnmet,
  "slice/publication": publicationUnmet,
  "slice/registers": registersUnmet,
  "slice/seal-format": sealFormatUnmet,
  "tool/case-checker": caseCheckerUnmet,
};
