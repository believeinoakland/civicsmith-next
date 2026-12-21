// The closed lists a profile is written in, and the length limits on its text fields. Each list is frozen so that no
// caller can widen it between requests.

export const sections = Object.freeze([
  "id",
  "name",
  "covers",
  "test",
  "spaces",
  "systems",
  "mixed_hosts",
  "crosswalks",
  "vocabulary",
  "practice",
  "search_terms",
  "records_laws",
  "standard_sources",
  "counterparties",
  "action_kinds",
  "deadlines",
  "legal_organisations",
  "holidays",
  "locale",
  "time_zone",
  "weekend",
  "computation",
  "fiscal_year",
  "law_ranks",
  "instrument_key",
  "proceeding_kinds",
  "proceeding_flows",
  "identifier_schemes",
  "classification_schemes",
  "lawful_demands",
  "recurrences",
  "local_names",
  "legal_facts",
  "procedure_guides",
  "phrasings",
  "pointers",
  "records_help",
  "forums",
] as const);
export const idSpaces = Object.freeze([
  "enactment",
  "project",
  "fund",
  "parcel",
  "account",
  "object",
  "vendor",
  "proceeding",
  "person",
  "body",
  "office",
  "institution",
] as const);
export const vocabularyKeys = Object.freeze([
  "furniture",
  "bodies",
  "member_titles",
  "enactment_markers",
  "codes",
  "file_numbers",
  "report_titles",
  "report_sections",
  "recommendation_openers",
  "template_blanks",
  "amending",
  "meeting_markers",
  "body_variants",
  "roster_words",
  "roster_headers",
  "staff_titles",
  "financial_report_titles",
  "budget_book_titles",
  "financial_headings",
  "fiscal_year_forms",
  "budget_headers",
  "vote_values",
  "response_statuses",
  "member_types",
  "policy_headers",
] as const);
export const dataVocabulary = Object.freeze({
  vote_values: ["value", "label", "citation", "basis"],
  response_statuses: ["status", "label", "citation", "applies_to", "basis"],
  member_types: ["member_type", "capacity", "organisation", "basis"],
} as const);
export const memberCapacities = Object.freeze(["elected", "appointed"] as const);
export const lawLevels = Object.freeze(["federal", "state", "county", "city"] as const);
export const counterpartyLevels = Object.freeze(["state", "county", "city", "district"] as const);
export const sourceKinds = Object.freeze([
  "statute",
  "regulation",
  "ordinance",
  "court",
  "agency",
  "policy",
  "commitment",
] as const);
export const standardSourceKinds = Object.freeze([...sourceKinds, "standard"] as const);
export const citationSourceKinds = Object.freeze([...standardSourceKinds, "contract"] as const);
export const issuerSectors = Object.freeze([
  "government",
  "company",
  "nonprofit",
  "association",
  "political",
  "religious",
  "education",
  "other",
] as const);
export const policyHeaderFields = Object.freeze([
  "type",
  "number",
  "title",
  "effective",
  "supersedes",
  "reference",
  "coordinator",
  "review_due",
  "revision_cycle",
] as const);
export const venueHow = Object.freeze(["portal", "mail", "email", "in_person", "court"] as const);
export const dayCounts = Object.freeze(["calendar", "business"] as const);
export const periodStarts = Object.freeze([
  "received",
  "filed",
  "act",
  "known",
  "entered",
  "served",
  "hearing",
  "third_party",
] as const);
export const dutyHolders = Object.freeze(["body", "group"] as const);
export const legalFactTriggers = Object.freeze([
  "paid_attendee",
  "recording",
  "threat_letter",
  "pending_measure_or_candidate",
  "serial_meeting",
] as const);
export const venueFacts = Object.freeze([
  "how_to_submit",
  "anonymity",
  "publishes",
  "public_listing",
  "speaker_limit",
  "comment_cutoff",
  "page_limit",
  "interpreter_lead",
  "delivery_point",
] as const);
export const phrasingKinds = Object.freeze(["assertion", "position", "own_benefit_ask"] as const);
export const kindShapes = Object.freeze(["recognition"] as const);
export const periodUnits = Object.freeze(["days", "hours", "business_hours", "months", "years"] as const);
export const periodDirections = Object.freeze(["forward", "backward"] as const);
export const computationRules = Object.freeze(["exclude_first_include_last"] as const);
export const receiptRules = Object.freeze(["next_business_day"] as const);
export const codeCopies = Object.freeze(["official", "codifier", "undetermined"] as const);
export const sectionMarkers = Object.freeze(["letter", "numeral", "paren_letter", "paren_numeral", "roman"] as const);
export const amendingRelations = Object.freeze(["amends", "adds", "repeals", "renumbers", "recodifies"] as const);
export const meetingMarkers = Object.freeze(["cancelled", "special", "concurrent"] as const);
export const rosterKinds = Object.freeze(["roster", "chart"] as const);
export const rosterRoles = Object.freeze([
  "name",
  "title",
  "unit",
  "start",
  "end",
  "as_of",
  "employee_id",
  "contact",
] as const);
export const budgetColumns = Object.freeze([
  "fund",
  "org",
  "department",
  "department_code",
  "program",
  "project",
  "account",
  "amount",
  "period",
  "phase",
] as const);
export const fiscalNamedBy = Object.freeze(["start", "end"] as const);
export const fiscalPlaceholders = Object.freeze(["{start}", "{end}", "{start2}", "{end2}"] as const);
export const forumKinds = Object.freeze(["court", "commission", "grand_jury", "auditor", "other"] as const);
export const classificationKinds = Object.freeze([
  "fund",
  "organisation",
  "account",
  "object",
  "program",
  "project",
  "function",
] as const);
export const demandCovers = Object.freeze(["home_address", "phone", "other"] as const);
export const rruleParts = Object.freeze(["FREQ", "INTERVAL", "BYDAY", "BYMONTHDAY", "BYSETPOS", "UNTIL"] as const);
export const rruleFreqs = Object.freeze(["WEEKLY", "MONTHLY", "YEARLY"] as const);
export const localNameKinds = Object.freeze(["office", "law", "program", "place"] as const);
export const tiers = Object.freeze([1, 2, 3] as const);
export const contactHow = Object.freeze(["web", "email", "phone", "mail"] as const);
export const pointerKinds = Object.freeze([
  "legalaid",
  "selfhelp",
  "service",
  "agency",
  "representative",
  "tipline",
] as const);
export const pointerHow = Object.freeze([...contactHow, "address"] as const);
export const pointerNameMax = 200;
export const pointerDoesMax = 500;
export const recordsHelpCitations = Object.freeze([
  "answer",
  "extend",
  "assist",
  "segregate",
  "refuse_in_writing",
  "electronic",
  "cost",
  "cost_electronic",
  "inspect_photograph",
  "purpose",
] as const);
export const evidenceStandardMax = 200;
export const venueFactMax = 500;
export const templateNameMax = 120;
export const phraseMin = 2;
export const phraseMax = 100;
export const templateFields = Object.freeze([
  "id",
  "version",
  "use",
  "text",
  "notes",
  "authored_by",
  "contributors",
  "reviews",
  "approved_by",
  "approved_at",
  "basis",
] as const);
export const templateUses = Object.freeze(["file", "brief"] as const);
export const reviewKinds = Object.freeze(["member", "professional"] as const);
export const reviewOutcomes = Object.freeze(["no_concerns", "concerns", "changes_requested"] as const);
export const reviewRequired = Object.freeze(["reviewer", "kind", "scope", "outcome", "at"] as const);
export const weekdays = Object.freeze(["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const);
export const factStatuses = Object.freeze(["researched", "ruled"] as const);

// canon:r6728c — Every evidence scale shares one A to D scale: A easiest for someone else to check, D a person's word alone
export const grades = Object.freeze(["A", "B", "C", "D"] as const);
