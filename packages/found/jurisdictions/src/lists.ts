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
  "week_start",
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
  "language",
  "language_words",
  "address_form",
  "localities",
  "public_registers",
  "rule_lists",
] as const);
export const idSpaces = Object.freeze([
  "enactment",
  "project",
  "fund",
  "parcel",
  "account",
  "object",
  "vendor",
  "contract",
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
  "agenda_words",
  "minutes_words",
  "report_words",
  "calendar_words",
  "law_words",
  "policy_words",
  "directory_words",
  "financial_words",
  "register_words",
] as const);

// The document-word keys: the words a jurisdiction's own clerks, staff and systems write to mark a document or its
// parts, each entry `{use, pattern, basis}` (a register word may name the `system` it is printed by). A use names what
// the words mark; where a reader reads a pattern's groups, the use says which. Entries of one use are read together.
// canon:kgbb6h — Stack recognizers name no place; a content type takes a jurisdiction's vocabulary from its profile, never from code
export const documentWordUses = Object.freeze({
  // A meeting agenda: its masthead; the furniture its print carries on every page; the roll call; the marks of an item's
  // subject and recommendation blocks; an item's subject and its sender as labeled lines (the value in group 1, or
  // empty when it is on the next line).
  agenda_words: Object.freeze([
    "masthead",
    "furniture",
    "roll_call",
    "subject_mark",
    "recommendation_mark",
    "subject_label",
    "from_label",
  ] as const),
  // Meeting minutes: the masthead; the print furniture; a motion made and its result; a tally's label; the frame
  // (convened and adjourned, each with its clock time); an attendance label alone on its line (its kind in group 1);
  // an item's labeled subject and sender (as for an agenda); a recorded motion (mover, seconder, what, and result in
  // groups 1 to 4); a disposition (what, and what was done, in groups 1 and 2); and each tally (label and what follows
  // in groups 1 and 2).
  minutes_words: Object.freeze([
    "masthead",
    "furniture",
    "motion_made",
    "motion_result",
    "tally_label",
    "convened",
    "adjourned",
    "attendance_label",
    "subject_label",
    "from_label",
    "motion_record",
    "disposition",
    "vote_tally",
  ] as const),
  // A staff report: the labels of its memorandum header, one use for each field; its recommendation's heading; and its
  // sign-off.
  report_words: Object.freeze([
    "memo_to",
    "memo_from",
    "memo_subject",
    "memo_date",
    "recommendation_heading",
    "signoff",
  ] as const),
  // A meeting calendar: its range control's label, the heads of its document columns, the status words its system
  // writes into a meeting's title, and a word its address carries.
  calendar_words: Object.freeze(["date_range", "document_column", "cancelled", "rescheduled", "address_word"] as const),
  // Legal drafting: the enacting voice, a recital, codifying language, the ordaining voice; the word a citation names a
  // part of a code by; the marks a code's section heading may open with; an instrument's own section heading and a
  // reference to it; the verbs that define, "as used in this", the parts of a law it names and the words naming a term;
  // the exceptive voice; and the abbreviations legal text cites by, after which no sentence ends.
  law_words: Object.freeze([
    "enacting",
    "recital",
    "codifying",
    "ordaining",
    "code_part",
    "section_mark",
    "instrument_section",
    "section_ref",
    "defines",
    "as_used",
    "defined_part",
    "term_word",
    "excepts",
    "abbreviation",
  ] as const),
  // A policy: its page furniture and contents lines; the headings of definitions and of applicability; the applying
  // voice; a responsibility table's head; the label a series' number is printed after; and the abbreviations a line
  // may end with.
  policy_words: Object.freeze([
    "furniture",
    "contents",
    "definitions_heading",
    "applicability_heading",
    "applies",
    "responsibility_table",
    "number_label",
    "abbreviation",
  ] as const),
  // A staff directory naming itself.
  directory_words: Object.freeze(["self_naming"] as const),
  // A financial document: a table's caption.
  financial_words: Object.freeze(["caption"] as const),
  // A register page: the page's title as a sign-in, error or search page; a row's sealing statement (unsealed, sealed,
  // under seal, a request to seal, and leave granted); a fee's purchase word; the register's heading, its parties'
  // heading and the heads of its columns; the page's own field labels; the words of its pagination; and what an entry
  // of it is, a filing, an order or a hearing, tested on the kind the register writes for it, or on its text where it
  // writes none.
  register_words: Object.freeze([
    "sign_in",
    "error",
    "search",
    "unsealed",
    "sealed",
    "under_seal",
    "seal_request",
    "granted",
    "purchase",
    "register_heading",
    "parties_heading",
    "column_date",
    "column_text",
    "column_filer",
    "column_kind",
    "column_document",
    "party_name_column",
    "party_role_column",
    "field_number",
    "field_caption",
    "field_forum",
    "field_kind",
    "field_status",
    "field_filed",
    "field_filed_by",
    "field_staff",
    "field_assigned",
    "field_referred",
    "assigned",
    "page",
    "page_of",
    "entry_filing",
    "entry_order",
    "entry_hearing",
  ] as const),
} as const);

// The kinds of word in a language's shared list (the words of the language itself, never a place's; those ending
// in `_phrases` are what a statement about sources is read by), each entry `{pattern, value?}`; a profile names its language and
// may add entries with their basis. The kinds that carry a value say what it is in `languageWordValues`.
export const languageWordKinds = Object.freeze([
  "months",
  "month_abbreviations",
  "weekdays",
  "numbers",
  "articles",
  "conjunctions",
  "continuation_words",
  "connectors",
  "sentence_words",
  "not_name_words",
  "unit_words",
  "unit_joiners",
  "name_particles",
  "name_suffixes",
  "street_words",
  "address_unit_words",
  "extension_words",
  "reports_to",
  "abbreviations",
  "totals",
  "scales",
  "currency_signs",
  "time_units",
  "time_limits",
  "frequencies",
  "relative_periods",
  "date_blanks",
  "verdict_phrases",
  "threshold_phrases",
  "inference_block_phrases",
  "scrutiny_phrases",
  "pattern_phrases",
  "other_numbers",
  "magnitudes",
  "currency_words",
  "currency_hundredths",
  "amount_qualifiers",
  "range_words",
  "ordinal_suffixes",
  "date_joiners",
  "requirement_words",
  "other_articles",
  "other_abbreviations",
  "other_time_limits",
  "range_openers",
  "not_town_words",
  "organization_words",
  "address_heading_words",
  "phone_heading_words",
  "address_part_heading_words",
  "other_address_heading_words",
  "counting_heading_words",
  "list_heading_words",
  "parcel_words",
  "phone_words",
  "phone_after_words",
  "phone_side_words",
  "phone_short_words",
  "reference_words",
  "accusing_words",
  "followed_words",
  "blaming_words",
  "person_fact_heading_words",
  "person_heading_words",
  "numbered_words",
  "paged_words",
  "day_lead_words",
] as const);
// What a value is for the kinds that carry one: a month's number (1 to 12), a weekday's (1, Monday, to 7), a number
// word's value, the unit a time word is, which conjunction a word is, which part of a date a blank stands for, the power
// of ten a magnitude is, the sign of the currency a word names, what a heading's word says of an address or a
// telephone number, on which side of what it counts a word of counting stands, what a word heads in a list, and what a
// heading's word says of the people listed under it.
export const languageWordValues = Object.freeze({
  months: Object.freeze({ from: 1, to: 12 }),
  month_abbreviations: Object.freeze({ from: 1, to: 12 }),
  weekdays: Object.freeze({ from: 1, to: 7 }),
  numbers: Object.freeze({ from: 0, to: 1_000_000 }),
  time_units: Object.freeze(["minutes", "hours", "days", "business_days", "weeks", "months", "years"] as const),
  conjunctions: Object.freeze(["and", "or"] as const),
  date_blanks: Object.freeze(["any", "day", "month", "year"] as const),
  other_numbers: Object.freeze({ from: 0, to: 1_000_000 }),
  magnitudes: Object.freeze({ from: 1, to: 12 }),
  currency_words: Object.freeze(["$", "€", "£", "¥"] as const),
  currency_hundredths: Object.freeze(["$", "€", "£", "¥"] as const),
  address_heading_words: Object.freeze(["address", "street", "beside_street", "joining", "whole"] as const),
  phone_heading_words: Object.freeze(["word", "whole"] as const),
  address_part_heading_words: Object.freeze(["town", "region", "postal_code", "fact"] as const),
  counting_heading_words: Object.freeze(["before", "after"] as const),
  list_heading_words: Object.freeze([
    "name",
    "who",
    "fact",
    "which",
    "own",
    "number",
    "joining",
    "within",
    "kind",
    "value",
    "contact",
  ] as const),
  person_fact_heading_words: Object.freeze(["word", "whole", "other"] as const),
  person_heading_words: Object.freeze(["name", "own", "whole", "person", "official", "beside", "other"] as const),
} as const);
export const dataVocabulary = Object.freeze({
  vote_values: ["value", "label", "citation", "basis"],
  response_statuses: ["status", "label", "citation", "applies_to", "basis"],
  member_types: ["member_type", "capacity", "organisation", "basis"],
} as const);
// The programming interfaces of legislative systems a body's records are read through, each one a reader exists for.
export const legislativeInterfaces = Object.freeze(["legistar_web_api"] as const);
export const memberCapacities = Object.freeze(["elected", "appointed"] as const);
export const lawLevels = Object.freeze(["federal", "state", "county", "city"] as const);
export const counterpartyLevels = Object.freeze(["state", "county", "city", "district"] as const);
// The levels of the bodies that a records law binds, or that a venue or a deadline is for.
export const bodyLevels = Object.freeze(["federal", ...counterpartyLevels] as const);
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
export const guideStates = Object.freeze(["held", "withheld", "missing", "none"] as const);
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
export const kindShapes = Object.freeze(["recognition", "records_request"] as const);
export const periodUnits = Object.freeze(["days", "hours", "business_hours", "months", "years"] as const);
export const periodDirections = Object.freeze(["forward", "backward"] as const);
export const computationRules = Object.freeze(["exclude_first_include_last"] as const);
export const receiptRules = Object.freeze(["next_business_day"] as const);
// Who sets a venue's cutoff or receipt rule: the law, or the body by a rule of its own.
export const receiptSetters = Object.freeze(["law", "body"] as const);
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
  "address",
  "town",
  "region",
  "postal_code",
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
  "sources",
  "basis",
] as const);
// Who approved a version and when, said together or not at all.
export const templateApproval = Object.freeze(["approved_by", "approved_at"] as const);
export const templateUses = Object.freeze(["file", "brief"] as const);
export const reviewKinds = Object.freeze(["member", "professional", "lawyer"] as const);
export const reviewOutcomes = Object.freeze(["no_concerns", "concerns", "changes_requested"] as const);
export const reviewRequired = Object.freeze([
  "reviewer",
  "kind",
  "version",
  "scope",
  "whole",
  "outcome",
  "at",
] as const);
// Who a template names as its author where no person wrote it.
export const noPerson = "Civicsmith";
export const templateBlanks = Object.freeze([
  "addressee_role",
  "addressee_body",
  "addressee_described",
  "act",
  "act_day",
  "norms",
  "findings",
  "statement",
  "laws",
  "dates",
  "venue",
  "venue_how",
  "team",
  "today",
  "records",
  "period",
  "form",
  "cost_limit",
  "reference",
  "account",
  "remedy",
  "interest",
  "signer",
  "contact",
] as const);
export const weekdays = Object.freeze(["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const);
export const factStatuses = Object.freeze(["researched", "ruled"] as const);

// canon:r6728c — Every evidence scale shares one A to D scale: A easiest for someone else to check, D a person's word alone
export const grades = Object.freeze(["A", "B", "C", "D"] as const);

export const registerWordSays = Object.freeze([
  "partial",
  "preliminary",
  "final",
  "amended",
  "quarter",
  "year",
  "plain",
] as const);
