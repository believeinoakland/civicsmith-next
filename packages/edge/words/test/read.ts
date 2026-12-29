// What a session read and judged, one by one, where the compiler can't: whose words a code is said in. A test holds each
// list to what the contracts write, so that a new type, or a package that begins to use another's code, is read before it
// is said.

import type { VocabularyName } from "../contract.ts";

/** The packages whose codes are told as another's that stands above them: its vocabularies have their words, and its ops
 *  and kinds of item are those that refuse with them and say them. */
export const TOLD_AS: Readonly<Record<string, string>> = {
  "slice/case-check-forms": "slice/case-checks",
  "substrate/dataset-forms": "substrate/datasets",
  "substrate/organisation-forms": "substrate/organisations",
};

/** The types that a vocabulary doesn't name (`src/words/codes`) though it has the words of their codes: parts of a type
 *  it names, or the same codes in another place. By the package, then by the vocabulary, or by `refusal` where an act
 *  of another package passes the code on. An op whose answer writes codes itself stands under its item's name. */
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
export const READ_AS: Readonly<
  Record<string, Readonly<Partial<Record<VocabularyName | "refusal", readonly string[]>>>>
> = {
  "fleet/ai-tester": {
    refusal: [
      "AdapterUnknown",
      "AddressRefused",
      "KeyRouteUnavailable",
      "PricesUnstated",
      "StartUnknown",
      "TestMalformed",
      "TesterUnavailable",
    ],
  },
  "fleet/file-scanner": {
    "file-scanner": ["CallRefused", "FileScanner", "SampleSharing"],
  },
  "found/calc": {
    calc: ["Evaluation", "Precision", "UnitMismatch"],
    "civil-time.period-unit": ["PeriodOver"],
  },
  "found/civil-time": {
    "civil-time": ["DueQuery"],
    "civil-time.period-unit": ["CivilPeriodQuery"],
  },
  "found/formats": {
    formats: ["CellsExtent", "OtherFormat", "WorkbookRefusal"],
  },
  "found/formats-container": {
    "formats-container": ["ArchiveListing", "CutRefused"],
  },
  "found/id-spaces": {
    refusal: ["EndNotInSpace"],
  },
  "found/images": {
    images: ["TooLargeCode"],
  },
  "found/passages": {
    passages: [
      "DocParaExtent",
      "DocPartExtent",
      "DocTableExtent",
      "DocumentExtent",
      "EnvelopeExtent",
      "PdfPageExtent",
      "SheetCellExtent",
      "SheetRangeExtent",
      "SlideShapeExtent",
    ],
  },
  "found/reading": {
    reading: ["OcrWorkerStep", "PdfWorkerStep", "TranscriberStep"],
  },
  "found/recognisers": {
    recognisers: ["ByteVerdict", "Identification", "StackHandler"],
  },
  "found/signatures": {
    credentials: ["KeyKind"],
  },
  "found/text-chain": {
    "text-chain": ["UndeterminedRegion"],
  },
  "intake/addresses": {
    refusal: ["AddressMalformed", "AddressNotHttps", "AddressNotPublic", "HostMalformed"],
  },
  "intake/capture": {
    refusal: [
      "DocumentNotInUse",
      "HeldOpenly",
      "LetterAsSent",
      "LetterMalformed",
      "NotTheCapturer",
      "NothingCaptured",
      "PublicNotLimited",
      "PurposeUnknown",
    ],
  },
  "intake/captured-files": {
    refusal: ["DigestMismatch", "FilesUnavailable"],
  },
  "intake/fetch": {
    fetch: ["Unanswered"],
  },
  "intake/gathering": {
    refusal: ["FileNotWaiting"],
  },
  "intake/interpretation": {
    acquisition: ["KindUntold"],
  },
  "intake/member-sign-ins": {
    refusal: ["HandOverAbsent"],
  },
  "intake/review": {
    capture: ["reviewForRelease"],
  },
  "intake/text": {
    acquisition: ["TextUntold"],
    text: ["UnitIndexed"],
    refusal: ["ReadingUnderWay"],
  },
  "intake/withholding": {
    refusal: ["AddressNotCut", "SharedAlready"],
  },
  "kernel/credentials": {
    refusal: ["AdministratorAbsent", "SealKeyMissing", "SecretUnreadable"],
  },
  "kernel/dimension": {
    refusal: ["AnswerNonconforming"],
  },
  "kernel/grammar": {
    refusal: ["InstantMalformed", "TeamSlugMalformed"],
  },
  "kernel/passages": {
    refusal: ["DocumentNotInUse", "PassageUnknown", "PassagesUnreadable"],
  },
  "kernel/provenance": {
    provenance: [
      "BytesUnresolved",
      "Determined",
      "DocumentExpunged",
      "HomeUndetermined",
      "InHandNotCarried",
      "PartsUndetermined",
      "RegisteredHomesUnread",
      "StatedAssertion",
      "Undetermined",
      "determineAuthority",
    ],
    refusal: ["CaptureUnseen", "CapturerAsSource", "ObservationMalformed"],
  },
  "kernel/record-declared": {
    refusal: [
      "DigestMismatch",
      "ProjectsUnreadable",
      "RestrictionMalformed",
      "RestrictionNotProject",
      "RestrictionUnseen",
    ],
  },
  "kernel/record-forms": {
    refusal: ["ReasonMissing", "ReleaseNotOwner", "ReleaseUnrestricted", "RetirementCited"],
  },
  "kernel/store": {
    refusal: [
      "CopyDisturbed",
      "CopyNotEmpty",
      "DigestMismatch",
      "FilesUnavailable",
      "GroundIncomplete",
      "HoldInPlace",
      "HoldUnknown",
      "MigrationFailed",
      "PageOutOfOrder",
      "PartMalformed",
      "PositionMalformed",
      "RowMalformed",
      "RowsWithheld",
      "TableUnknown",
      "UploadLost",
    ],
  },
  "kernel/work": {
    refusal: ["ArgumentsMalformed", "DraftMarkMalformed", "OwnWordsRequired", "RouteAbsent"],
  },
  "slice/action": {
    action: ["MoveAsked", "OverrideGroundAsked"],
    "action-keeping": ["AddresseeAsked", "ReceivedAsked", "SaidByAsked"],
    // Told by the acts of `slice/action-dates` that record a letter, or remove words.
    refusal: ["AmountMalformed", "DemandKindUnlisted", "DocumentMissing", "StageRefused", "StatusUnknown"],
  },
  "slice/action-keeping": {
    // What `slice/action` passes on is said under it.
    action: [
      "ActionState",
      "BasisKept",
      "BasisShown",
      "ForOfficeUntold",
      "OfficeLevel",
      "OverrideGround",
      "PressTerms",
      "PromiseKind",
      "Resolution",
      "SentStage",
      "StatementStands",
      "ThanksFor",
      "VenueForOffice",
      "WhoseMove",
    ],
    "action-dates": ["ActionDeed", "ActionField", "DisclosureHeld"],
    determinations: ["BreachShown"],
    refusal: [
      "ActionMoved",
      "AddresseeFixed",
      "AnsweredAlready",
      "EntryHeld",
      "EntryUnknown",
      "MoveIllegal",
      "NoReplyOwed",
      "NothingChanged",
      "NothingThere",
      "PromiseUnknown",
    ],
  },
  "slice/ai-catalog": {
    "ai-accounts.account-owner.kind": ["SettingsOwner"],
    refusal: ["PlanUnknown"],
  },
  "slice/ai-use": {
    "ai-accounts": ["UseAsked"],
  },
  "slice/basis": {
    basis: ["SetReading"],
    refusal: [
      "CuttingLegInGround",
      "FalsifierMalformed",
      "FalsifierUnaccounted",
      "GroundEmpty",
      "GroundLabelRefused",
      "HunchGraded",
      "LegKindUnknown",
      "LegMalformed",
      "LegNever",
      "LetterNotOnAxis",
      "LetterWithoutReferent",
      "VersionNameRefused",
    ],
  },
  "slice/case-check-forms": {
    "review-copies": ["CaseFault"],
  },
  "slice/case-drafts": {
    "review-copies.expunged-place.at": ["WordsPlace"],
    refusal: ["ChangedFirst", "NothingThere"],
  },
  "slice/case-facts": {
    "money-sums": ["FigureLeftOutWhy"],
    redaction: ["LeftOutOfCopy"],
  },
  "slice/content": {
    content: ["ContentSought"],
    refusal: ["ConnectionUnknown", "ObservationWithdrawn"],
  },
  // What it refuses `slice/contradiction-acts`, whose acts pass it on.
  "slice/contradiction": {
    refusal: ["QuoteAbsent", "SideUnknown", "SidesOne"],
  },
  "slice/determinations": {
    determinations: ["ComparisonShown", "DeterminationsSought"],
  },
  "slice/export": {
    refusal: [
      "FileAltered",
      "FormUnknown",
      "KindUnread",
      "ManifestAltered",
      "ManifestMalformed",
      "PageAltered",
      "PageMalformed",
      "PageMisplaced",
      "PartFault",
    ],
  },
  // What `slice/filings` refuses a text with, of a version it is to begin from.
  "slice/filing-templates": {
    refusal: ["TemplateNotOffered"],
  },
  "slice/filings": {
    "action-dates": ["FaceDisclosure"],
    "project-journal": ["checkOwnWords"],
  },
  "slice/find": {
    find: ["MarksReader"],
  },
  // What the packages above refuse with, of a version.
  "slice/inquiry": {
    refusal: ["VersionUnknown"],
  },
  "slice/looks": {
    looks: ["HeldFromUse", "TextStateUndetermined"],
  },
  "slice/operations": {
    operations: ["SourceNews"],
  },
  "slice/standing-acts": {
    refusal: ["ActMovedOn", "AddressClosed", "ProjectUnknown"],
  },
  "slice/plans": {
    plans: ["PlanListed"],
    "action-keeping": ["OptionTo", "PutByAct"],
  },
  "slice/project-journal": {
    // Said under `projects`, the source that each item of the lane names.
    projects: ["ProjectsLaneKind"],
  },
  // What the ops of `slice/project-journal` and `slice/projects` refuse with, by the types the three share.
  "slice/project-stances": {
    refusal: [
      "CauseWithheld",
      "DayMalformed",
      "DemandKindUnlisted",
      "NotFlaggedHere",
      "NothingThere",
      "ReasonMissing",
      "ThingUnknown",
      "TooMany",
    ],
    // What `startFrom` answers.
    projects: ["StayedBehind"],
  },
  "slice/public-read": {
    "public-read": ["DomainVerdict"],
  },
  "slice/public-docket": {
    refusal: ["CaseUnknown", "EditionUnknown", "EntryUnknown", "PositionUnknown"],
  },
  "slice/publication": {
    publication: ["OwedFile"],
    refusal: ["FindingUnknown"],
  },
  // What `slice/import` refuses with as its own.
  "slice/import-keeping": {
    refusal: ["FiledAlready", "TextLost"],
  },
  // What the packages that act on a question pass on as their own.
  "slice/question-keeping": {
    inquiry: ["HunchCleared", "QuestionOrigin", "QuestionState", "VersionState"],
    citing: ["ExpungedPlace"],
    "question-reading.question-act.did": ["ActDone"],
    refusal: [
      "ChangedFirst",
      "ConclusionStands",
      "InPublishedCase",
      "InstanceUnknown",
      "NotTheAsker",
      "NothingThere",
      "NothingToReopen",
      "PersonUnacknowledged",
      "PublishedFinding",
      "QuestionAside",
      "QuestionDivided",
      "QuestionEarlier",
      "QuestionMoved",
      "QuestionOver",
      "QuestionUnknown",
      "RestedOn",
      "RestsOnLimited",
      "StateUnchanged",
      "SubjectUnknown",
      "TextMalformed",
      "VersionConcludedOn",
    ],
  },
  // What `slice/citing` refuses with as its own.
  "slice/question-reading": {
    refusal: [
      "AcceptanceAbsent",
      "BearingUnsaid",
      "CircleFound",
      "ConnectionUnderived",
      "LetterUnearned",
      "TargetLimited",
      "TargetRetired",
      "TargetUnknown",
    ],
  },
  "slice/register-list": {
    // Declared there for the two packages above, whose acts refuse by them.
    refusal: ["AssistedWaits", "ColumnsUnsaid", "FileMisstated", "NotThatRegister", "OfficersWait", "PartUnknown"],
  },
  "slice/registers": {
    // An act of `slice/register-imports` refuses by it.
    refusal: ["FilterUnanswerable"],
  },
  "slice/review-copies": {
    "case-drafts": ["Composed"],
    "review-copies.reading-sent.is": ["ReadingWaiting"],
  },
  "slice/web-search": {
    refusal: ["SearchNoCredit", "SearchRefused", "SearchUnreached", "WordsTooLong"],
  },
  "slice/understanding": {
    understanding: ["Hypothesis"],
  },
  "substrate/analysis": {
    "calc.standing": ["FigureSaid"],
  },
  "substrate/contracts": {
    "money-sums": ["MoneyLeftOut", "MoneyWaitsOn"],
    refusal: ["PositionMalformed"],
  },
  "substrate/dataset-forms": {
    // What a member reads of a table or a sample has its words beside those of what is worked out from it.
    analysis: ["CellWhy", "Column", "FigureLocale", "ResolutionWhy", "SourceExtent", "StandingWhy"],
    "calc.standing": ["TableSaid", "TableStanding"],
  },
  "substrate/datasets": {
    analysis: ["Estimate", "Finding", "ValidOn"],
  },
  "substrate/entities": {
    refusal: ["PassageJudge"],
  },
  "substrate/norms": {
    norms: ["DeclarationGiven"],
    // The acts that refuse by the last five are of the layers above and of `substrate/norm-binding`.
    refusal: [
      "Measure",
      "EffectiveMissing",
      "RelationEndsRefused",
      "RelationKindUnregistered",
      "RelationSelf",
      "RelationUncited",
    ],
  },
  "substrate/obligation-forms": {
    // `substrate/obligations` passes them on, and answers and refuses with them.
    obligations: [
      "DueBasis",
      "InForceRead",
      "Modality",
      "ObligationSource",
      "OccurrenceState",
      "SourceKind",
      "TransitionCause",
      "Trigger",
      "TriggerKind",
      "UndeterminedReason",
    ],
    refusal: ["ArgumentsMalformed", "DateMalformed", "TextMalformed", "VocabularyUnknown"],
  },
  "substrate/organisation-forms": {
    "civil-time": ["ValidityAsked"],
  },
  "substrate/organisations": {
    people: ["Binding"],
  },
  "substrate/time": {
    dimension: ["DatedFactGiven"],
    // Refused by `substrate/calendar`'s `rulesDue` alone.
    refusal: ["NotAnAdministrator"],
    time: ["AttestationGiven"],
  },
  "tool/browser-capture": {
    provenance: ["CopyReceived"],
  },
};

/** The refusals that more than one package declares, with those in which it was read to be the condition its sentence
 *  says (`src/words/refusals.ts`). A package not named here means something else by it, and has words of its own there. */
// canon:bectt8 — A refusal reads as the standard sentence for its condition, then the act's own recommendation of what to do next or instead
export const SAME_CONDITION: Readonly<Record<string, readonly string[]>> = {
  act_required: ["slice/follow-readings", "slice/register-list"],
  act_standing: ["slice/standing-acts", "substrate/money", "substrate/obligations"],
  arguments_malformed: [
    "kernel/credentials",
    "kernel/instance",
    "kernel/members",
    "slice/ai-catalog",
    "slice/bias",
    "slice/export",
    "slice/guides",
    "slice/looks",
    "slice/public-read",
    "substrate/contracts",
    "substrate/datasets",
    "substrate/entities",
    "substrate/money",
    "substrate/norms",
    "substrate/organisations",
    "substrate/ties",
    "substrate/time",
    "substrate/traverse",
  ],
  capability_missing: ["kernel/members", "slice/guides"],
  capture_unknown: ["kernel/provenance"],
  check_unknown: ["slice/ai-catalog"],
  choice_unknown: ["substrate/analysis", "substrate/money-sums"],
  claim_unknown: ["substrate/people"],
  clause_unknown: ["substrate/contracts", "substrate/obligations"],
  counsel_matter: ["slice/docket-signing", "slice/review-copies"],
  cover_absent: ["slice/case-evidence", "slice/review-copies", "substrate/organisations"],
  date_malformed: ["substrate/datasets", "substrate/norms", "substrate/organisations", "substrate/time"],
  day_malformed: ["slice/action", "slice/inquiry", "slice/review-copies", "slice/steps"],
  demand_kind_unlisted: [
    "intake/withholding",
    "kernel/members",
    "slice/case-evidence",
    "slice/citing",
    "slice/content",
    "slice/contradiction",
    "slice/determinations",
    "slice/docket",
    "slice/guides",
    "slice/looks",
    "slice/review-copies",
    "slice/steps",
    "slice/understanding",
    "substrate/organisations",
  ],
  document_limited: ["slice/follow-readings", "slice/operations"],
  document_not_in_use: [
    "substrate/calendar",
    "substrate/contracts",
    "substrate/datasets",
    "substrate/entities",
    "substrate/money",
    "substrate/obligations",
    "substrate/organisations",
    "substrate/ties",
  ],
  document_unknown: [
    "intake/capture",
    "intake/file-safety",
    "kernel/provenance",
    "slice/action",
    "slice/docket",
    "substrate/datasets",
    "substrate/entities",
  ],
  entity_unknown: [
    "slice/following",
    "substrate/datasets",
    "substrate/entities",
    "substrate/money",
    "substrate/norms",
    "substrate/obligations",
    "substrate/time",
  ],
  entry_unknown: ["intake/sources"],
  event_unknown: [
    "substrate/money",
    "substrate/norms",
    "substrate/obligations",
    "substrate/organisations",
    "substrate/time",
  ],
  fact_unknown: ["substrate/money", "substrate/obligations"],
  fact_withdrawn: ["substrate/money", "substrate/norms"],
  focus_refused: ["substrate/datasets", "substrate/obligations"],
  gate_malformed: ["substrate/interest-checks", "substrate/money-sums", "substrate/patterns"],
  hold_released: ["intake/file-safety", "slice/litigation-holds"],
  hypotheses_unreadable: [
    "substrate/datasets",
    "substrate/money",
    "substrate/obligations",
    "substrate/organisations",
    "substrate/ties",
    "substrate/time",
  ],
  hypothesis_cited: [
    "substrate/datasets",
    "substrate/money",
    "substrate/obligations",
    "substrate/organisations",
    "substrate/ties",
    "substrate/time",
  ],
  identifier_unnamed: ["slice/following"],
  ids_over: ["substrate/entities"],
  import_unknown: ["slice/import-keeping"],
  inquiry_unseen: ["substrate/money", "substrate/norms"],
  item_standing: ["intake/inbox", "intake/safe-views"],
  item_unknown: ["intake/inbox", "intake/safe-views", "slice/watches", "ui/feed"],
  key_malformed: ["kernel/credentials"],
  kind_unknown: ["slice/action", "slice/find", "substrate/contracts", "substrate/entities", "ui/feed"],
  kind_unregistered: ["substrate/norms", "substrate/traverse"],
  language_malformed: ["kernel/instance", "kernel/members", "slice/filings", "slice/renditions"],
  leg_unknown: ["slice/question-reading", "slice/understanding"],
  level_unknown: ["slice/looks", "slice/steps"],
  limits_not_told: ["slice/ai-catalog", "slice/web-search"],
  line_unknown: ["substrate/money"],
  link_unknown: ["substrate/judgments"],
  matter_unknown: ["slice/plans", "slice/watches"],
  mark_unknown: ["slice/renditions"],
  moved: ["slice/project-stances", "slice/understanding"],
  norm_unknown: ["substrate/norms", "substrate/obligations"],
  not_a_contract: ["substrate/contracts", "substrate/money"],
  not_a_contradiction: ["slice/contradiction-acts"],
  not_a_contributor: ["substrate/interest-checks", "substrate/money-sums", "substrate/patterns"],
  not_a_member: [
    "slice/bias",
    "substrate/datasets",
    "substrate/money",
    "substrate/norms",
    "substrate/obligations",
    "substrate/organisations",
    "substrate/ties",
    "substrate/time",
  ],
  not_an_administrator: [
    "kernel/instance",
    "kernel/members",
    "slice/bias",
    "slice/export",
    "slice/network",
    "slice/public-read",
    "substrate/money-sums",
    "substrate/organisations",
    "substrate/patterns",
  ],
  not_an_office: ["slice/norm-answers", "substrate/obligations"],
  not_an_owner: ["kernel/authority"],
  not_asked: ["slice/contradiction"],
  not_held: ["slice/determinations"],
  not_the_author: ["slice/content", "slice/looks"],
  note_unknown: ["slice/project-journal", "slice/understanding"],
  nothing_asked: ["slice/ai-use"],
  nothing_there: ["slice/case-evidence", "slice/contradiction", "slice/determinations", "slice/docket", "slice/steps"],
  nothing_to_expunge: ["slice/following", "slice/guides", "slice/looks", "slice/standing-acts"],
  other_project: ["slice/following", "slice/sweeps"],
  part_unknown: ["substrate/time"],
  passage_outside_document: ["substrate/contracts", "substrate/money", "substrate/norms", "substrate/organisations"],
  passage_unknown: [
    "substrate/analysis",
    "substrate/contracts",
    "substrate/datasets",
    "substrate/money",
    "substrate/norms",
    "substrate/obligations",
    "substrate/organisations",
    "substrate/ties",
    "substrate/time",
  ],
  passages_unreadable: [
    "substrate/analysis",
    "substrate/contracts",
    "substrate/datasets",
    "substrate/entities",
    "substrate/money",
    "substrate/obligations",
    "substrate/organisations",
  ],
  period_inverted: ["substrate/contracts", "substrate/norms"],
  period_malformed: ["slice/following", "substrate/money"],
  phone_in_text: ["intake/interpretation", "substrate/entities", "substrate/money", "substrate/organisations"],
  place_malformed: ["intake/text", "slice/content"],
  place_outside: ["intake/text", "slice/content"],
  plan_closed: ["slice/plans", "slice/watches"],
  plan_unknown: [],
  policy_over: ["slice/bias"],
  portion_unknown: ["substrate/norms", "substrate/obligations"],
  position_malformed: [
    "intake/capture",
    "intake/file-safety",
    "slice/action-keeping",
    "slice/case-drafts",
    "slice/case-evidence",
    "slice/case-signing",
    "slice/contradiction",
    "slice/determinations",
    "slice/docket",
    "slice/find",
    "slice/guides",
    "slice/import-keeping",
    "slice/looks",
    "slice/project-stances",
    "slice/question-reading",
    "slice/standing-acts",
    "slice/steps",
    "slice/understanding",
    "slice/wizard-scripts",
    "substrate/entities",
    "ui/feed",
  ],
  positions_unreadable: ["substrate/interest-checks", "substrate/money-sums"],
  preparation_unknown: ["slice/case-preparation"],
  project_not_joined: ["intake/acquisition", "slice/content", "slice/looks"],
  project_unknown: [
    "slice/case-drafts",
    "slice/case-evidence",
    "slice/find",
    "slice/following",
    "substrate/analysis-proposals",
    "substrate/organisations",
  ],
  proposal_set_aside: ["substrate/norm-binding"],
  proposal_unknown: [
    "intake/interpretation",
    "slice/action-dates",
    "slice/bias",
    "slice/following",
    "slice/guides",
    "slice/register-imports",
    "slice/steps",
    "slice/sweeps",
    "slice/understanding",
    "slice/wizard-scripts",
    "substrate/analysis-proposals",
    "substrate/money",
    "substrate/norm-binding",
    "substrate/obligations",
    "substrate/organisations",
    "substrate/ties",
    "substrate/time",
  ],
  reading_unknown: ["slice/review-copies"],
  reason_malformed: ["kernel/instance", "slice/standing-acts"],
  reason_missing: ["slice/ai-catalog", "slice/bias", "slice/plans", "slice/understanding", "substrate/datasets"],
  recurrence_malformed: ["substrate/calendar", "substrate/obligations"],
  relation_unknown: ["substrate/entities", "substrate/ties"],
  request_absent: ["kernel/authority"],
  rows_over: ["substrate/money", "substrate/organisations"],
  rule_unknown: ["substrate/calendar", "substrate/obligations"],
  secrets_unready: ["intake/file-tools", "kernel/members"],
  set_unknown: ["slice/bias"],
  sign_in_paused: ["kernel/credentials", "kernel/members"],
  signature_refused: ["intake/review"],
  source_unknown: ["intake/sources", "substrate/people"],
  standing_unknown: ["slice/standing"],
  street_address_in_text: ["intake/interpretation", "substrate/entities", "substrate/money", "substrate/organisations"],
  suggestion_unknown: ["intake/review", "slice/citing", "slice/docket-inbox"],
  task_anothers: ["kernel/provenance", "ui/feed"],
  term_malformed: ["kernel/credentials", "kernel/members"],
  text_malformed: [
    "slice/action",
    "slice/case-drafts",
    "slice/contradiction",
    "slice/guides",
    "slice/looks",
    "slice/project-stances",
    "slice/steps",
    "slice/wizard-scripts",
    "ui/feed",
  ],
  too_many: ["slice/action", "slice/case-drafts", "slice/determinations", "substrate/analysis-proposals"],
  version_unknown: ["slice/operations", "slice/wizard-scripts", "substrate/contracts"],
  vocabulary_unknown: ["substrate/datasets", "substrate/money", "substrate/organisations", "substrate/time"],
  withdrawn_already: ["slice/content", "slice/project-journal"],
  words_accuse: ["slice/citing", "slice/norm-answers"],
  words_malformed: ["slice/assistant"],
  words_missing: ["slice/ai-catalog"],
};
