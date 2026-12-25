// The words of `found/recognisers`'s codes.

import type * as Recognisers from "@civicsmith/found-recognisers";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** The kinds of document, by the keys of the readers that tell them and of those of `found/readers-civic` that
 *  `intake/interpretation` tells by, for which no contract has a type. */
type Kind =
  | "meeting_agenda"
  | "meeting_minutes"
  | "meeting_calendar"
  | "staff_directory"
  | "staff_report"
  | "regulation"
  | "policy"
  | "staff_roster"
  | "org_chart"
  | "legislative_records"
  | "financial_report"
  | "budget_book"
  | "budget_table"
  | "courtlistener_docket"
  | "cpuc_proceeding"
  | "ecourt_roa";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Kind
  | At<Recognisers.ProfileRecord, "note">
  | Recognisers.Confidence
  | Recognisers.SignalCode
  | Recognisers.DocumentKind
  | At<Recognisers.Considered, "error">
  | Recognisers.Watching
  | Recognisers.ClassifyWhy
  | Recognisers.ChangeVerdict
  | Recognisers.Significance
  | At<Recognisers.Referential, "connection">
  | At<Recognisers.Temporal, "connection">
  | Recognisers.TemporalWhy
  | At<Recognisers.Confirmation, "kind">
  | Recognisers.ChangeWhy
  | Recognisers.AssessmentWhy
  | Recognisers.Layer
  | Recognisers.NotFetched
  | Recognisers.ChangeKind
>;

export const recognisers = vocabulary<Met>()({
  certain: "Certain",
  likely: "Likely",
  possible: "Possible",
  none: "Not recognized",
  substance: "Watched for changes in what it says",
  membership: "Watched for what is added and taken off",
  unmonitorable: "Can't be watched",
  no_type_registered: "because Civicsmith has no such kind of document",
  no_type_recognised: "because it looks like none of the kinds Civicsmith recognizes",
  unwatchable: "Can't be compared",
  identical: "Identical",
  undetermined: "Undetermined",
  unchanged: "Unchanged",
  restyled: "Looks different, says the same",
  changed: "Changed",
  routine: "Changed in the usual way",
  significant: "Worth a look",
  notice: "For your information",
  identical_bytes: "The file is the same, byte for byte.",
  same_substance: "It says the same.",
  type_confirmed: "It was read as this kind of document, and says the same.",
  shell_captured: "because only the frame of the page was captured, without its text",
  not_compared: "because the two were not compared",
  same_bytes: "because the file is the same, byte for byte",
  stack_not_certain: "because it isn't certain how the site makes its pages",
  only_machinery: "because only the page's inner workings changed",
  only_surroundings: "because only what stands around the text changed",
  type_undecided: "because it can't be told what kind of document it is",
  reader_missing: "because no program here reads this kind of document",
  reader_failed: "because the program that reads it failed",
  assess_failed: "because the two readings could not be compared",
  reader_undecided: "because the program that reads it could not tell",
  type_assessed: "by comparing what the two versions say",
  substance_changed_undescribed: "The text changed, and it can't be said in short how.",
  calendar_unread: "The calendar could not be read.",
  calendar_changes: "The calendar changed.",
  calendar_unchanged: "The calendar is unchanged.",
  agenda_unread: "The agenda could not be read.",
  agenda_changes: "The agenda changed.",
  agenda_unchanged: "The agenda is unchanged.",
  minutes_unread: "The minutes could not be read.",
  minutes_changes: "The minutes changed.",
  minutes_unchanged: "The minutes are unchanged.",
  report_unread: "The report could not be read.",
  report_changes: "The report changed.",
  report_changes_and_recommendation: "The report changed, and so did what it recommends.",
  report_unchanged: "The report is unchanged.",
  instrument_unread: "The ordinance or resolution could not be read.",
  instrument_changes: "The ordinance or resolution changed.",
  instrument_unchanged: "The ordinance or resolution is unchanged.",
  policy_unread: "The policy could not be read.",
  policy_changes: "The policy changed.",
  policy_unchanged: "The policy is unchanged.",
  directory_unread: "The directory could not be read.",
  directory_changes: "The directory changed.",
  directory_unchanged: "The directory is unchanged.",
  rows_unread: "The rows could not be read.",
  rows_changes: "The rows changed.",
  rows_unchanged: "The rows are unchanged.",
  stack: "How the site makes its pages",
  bytes: "The file itself",
  noteworthy: "What stands around the text",
  content_type: "What kind of document it is",
  meaning: "What it says",
  connections: "What else it touches",
  third_party: "It belongs to another site.",
  outside_the_document: "It is not part of the document.",
  collapsed_srcset_family: "It is the same picture in another size.",
  delisted: "Taken off the list",
  possibly_delisted: "May have been taken off the list",
  cancelled: "Canceled",
  rescheduled: "Moved to another date",
  status_changed: "Its status changed",
  moved: "Moved to another place",
  agenda_withdrawn: "Agenda withdrawn",
  minutes_withdrawn: "Minutes withdrawn",
  agenda_replaced: "Agenda replaced",
  minutes_replaced: "Minutes replaced",
  renamed: "Renamed",
  scheduled: "Scheduled",
  agenda_published: "Agenda published",
  minutes_published: "Minutes published",
  item_pulled: "Item taken off the agenda",
  item_changed: "Item changed",
  item_added: "Item added",
  outcome_changed: "Outcome changed",
  recommendation_changed: "Recommendation changed",
  instrument_changed: "Ordinance or resolution changed",
  substance_changed: "What it says changed",
  no_handler_recognised: "because the site is made in a way Civicsmith does not recognize",
  viewstate_field: "a hidden field that ASP.NET pages have",
  eventvalidation_field: "a second hidden field that ASP.NET pages have",
  aspnet_form: "a form as ASP.NET pages have it",
  x_powered_by: "the site says that it runs on ASP.NET",
  x_aspnet_version: "the site says which ASP.NET it runs on",
  server_iis: "the site says that it runs on IIS",
  empty_mount: "an empty page for a script to fill",
  next_data: "what a Next.js page carries for its script",
  angular: "a mark that Angular leaves",
  react_root: "a mark that React leaves",
  opengov: "addresses that OpenGov uses",
  hydration: "what a script builds the page from",
  no_links_no_prose: "a page with no links and no text",
  wp_content: "addresses that WordPress uses for its look",
  wp_includes: "addresses that WordPress uses for itself",
  wp_json: "a link that WordPress leaves",
  generator: "the page says that WordPress made it",
  block_editor: "marks that WordPress's editor leaves",
  meeting_detail_links: "links to the pages of single meetings",
  calendar_address: "an address that names a calendar",
  date_range_control: "a choice of dates",
  agenda_minutes_columns: "columns for agendas and minutes",
  file_number_lines: "file numbers on lines of their own",
  item_blocks: "items with a subject and a recommendation",
  self_named_furniture: "its own name on nearly every page",
  self_named_once: "its own name in a few places",
  front_matter: "a roll call or a heading as meetings have it",
  motions: "motions that carried or failed",
  tally_labels: "counts of votes",
  convened_adjourned: "when a meeting began and ended",
  attendance_roster: "a list of who was there",
  memo_header: "a heading as memos have it",
  template_sections: "the sections a staff report has",
  staff_signoff: "who on the staff prepared it",
  self_titled: "its own title",
  enacting_formula: "the words by which a body enacts something",
  recital_chain: "a row of paragraphs that begin with “whereas”",
  instrument_caption: "the heading of an ordinance or resolution",
  codification: "words on where it goes in the code",
  code_headings: "headings as a code has them",
  policy_header: "a heading as policies have it",
  header_fields: "fields at its head",
  addresses_at_one_domain: "many email addresses at one place",
  addresses_at_one_domain_cut: "many email addresses at one place, not all counted",
  phone_numbers: "many telephone numbers",
  record: "A record",
  index: "A list of other documents",
  page: "A page of a site",
  article: "An article",
  meeting_agenda: "Meeting agenda",
  meeting_minutes: "Meeting minutes",
  meeting_calendar: "Meeting calendar",
  staff_directory: "Staff directory",
  staff_report: "Staff report",
  regulation: "Ordinance, resolution or code",
  policy: "Policy",
  staff_roster: "Staff roster",
  org_chart: "Organization chart",
  legislative_records: "Records of a legislative system",
  financial_report: "Financial report",
  budget_book: "Budget book",
  budget_table: "Budget table",
  courtlistener_docket: "Register of a proceeding",
  cpuc_proceeding: "Register of a proceeding",
  ecourt_roa: "Register of a proceeding",
  shell: "The frame of a program, without its text",
  unknown: "Unknown",
  detect_threw: "The program that looks for this kind failed.",
  referential: "About each other",
  temporal: "In time",
  minutes_due_no_practice: "It isn't known how long minutes usually take here.",
  minutes_due_uncounted: "It could not be worked out when the minutes are due.",
  minutes_overdue: "The meeting was held longer ago than minutes usually take here.",
  minutes_not_yet_due: "The minutes are not due yet.",
  meeting_upcoming: "The meeting is still to come, and has no agenda yet.",
});

export const recognisersTrailNote = vocabulary<
  Codes<Recognisers.TrailNote>,
  Record<never, never>,
  { recognisers: readonly ["identical_bytes"] }
>()(
  {
    reader_failed: "The program that reads it failed.",
    not_compared: "The two were not compared.",
    stack_not_certain: "It isn't certain how the site makes its pages.",
    only_machinery: "Only the page's inner workings changed.",
    only_surroundings: "Only what stands around the text changed.",
    type_undecided: "It can't be told what kind of document it is.",
    reader_missing: "No program here reads this kind of document.",
    assess_failed: "The two readings could not be compared.",
    reader_undecided: "The program that reads it could not tell.",
    type_assessed: "What the two versions say was compared.",
    stack_identified: "How the site makes its pages is known.",
    bytes_differ: "The files differ.",
    substance_differs: "What they say differs.",
    type_identified: "The kind of document is known.",
    connections_failed: "What else it touches could not be worked out.",
    connections_implied: "It touches other things in the record.",
  },
  { recognisers: ["identical_bytes"] },
);
