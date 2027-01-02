// The contract of `slice/case-words`: what a published case says in the format's own voice, version by version, and the
// text of the grading method. The words are inside the bytes that are signed, so they are versioned with the format and
// never change with the interface's. A table, and nothing of any case: `slice/case-document` writes a case with them,
// and speaks each by a key made of its own types, so that a kind added there without a word here does not compile. Pure:
// no storage, no clock, no network.

import type { Combining, FigureStanding, LeftOutCode, PeriodOver, UndeterminedCode } from "@civicsmith/found-calc";
import type { DateTime, Weekday } from "@civicsmith/found-civil-time";
import type { EnvelopeItem } from "@civicsmith/found-passages";
import type { NotReadCode, OutcomeKind, QuestionRead, ReadThrough } from "@civicsmith/found-rule-questions";
import type { StepKind } from "@civicsmith/found-text-chain";
import type {
  AppliedStatement,
  Axis,
  BoundKind,
  CreditLevel,
  GradingVersion,
  Independence,
  InertWhy,
  LegRole,
  OriginKind,
  UndeterminedWhy,
} from "@civicsmith/slice-basis";
import type {
  AcceptedWork,
  AgainstOffice,
  CalculationKind,
  CalculationOutput,
  ConcludedUnder,
  FigureLeftOutWhy,
  HomeDetail,
  LeftOutOfCopy,
  LeftOutTold,
  Material,
  NamedSource,
  OutwardAct,
  RecipeCalculation,
  RegisterExtract,
  RegisterFile,
  ReleasedFromHold,
  RiskTier,
  RuleNamed,
  SearchLevel,
  SearchOutcome,
  ShownGenuine,
  StandardAccess,
  StandardBinding,
  Travels,
  WhyNoneStated,
  WorkbookCalculation,
  WorkbookCheck,
  WorkbookRecompute,
} from "@civicsmith/slice-case-facts";
import { cameOf as cameOfImpl } from "./src/came-of.ts";
import { gradingMethodText as gradingMethodTextImpl } from "./src/method-text.ts";
import { notCountedAs as notCountedAsImpl } from "./src/not-counted.ts";
import { fixedWords as fixedWordsImpl, sayIn as sayInImpl } from "./src/words.ts";

/** The format whose words these are, as a case document names it (`CaseFormat` of `slice/case-document`). */
// canon:ndm7nh — The case file's format is published and versioned, under an open specification
export type WordsFormat = "civicsmith-case/1";

/** The sections that have a heading, as `EditionSection` of `slice/case-document` names them. */
type SectionKey =
  | "what_changed"
  | "claims"
  | "account"
  | "about"
  | "stakes"
  | "left_out"
  | "findings"
  | "accepted_work"
  | "determinations"
  | "outcomes"
  | "materials"
  | "calculations"
  | "timeline"
  | "actions"
  | "searched"
  | "lens"
  | "contradictions"
  | "people"
  | "ties"
  | "strength"
  | "thinking"
  | "comments"
  | "related_work"
  | "method"
  | "how_to_check";

/** The words that lead in a fact the case states or say it in a phrase, beside those named for what they serve in
 *  `FixedWordKey`: each is the format's own voice, so it is one of the format's fixed words like any other. */
// canon:4qwpn4 — Case document
export type FixedLabel =
  | `meaning_${Axis}`
  | `bound_${BoundKind}`
  | `is_${Material["is"]}`
  | `state_${"draft" | "proposed" | "retired"}`
  | `scope_${"team" | "project"}`
  | `place_${EnvelopeItem}`
  | `thinking_${"question" | "ruled_out" | "hunch_cleared" | "concluded" | "taken_back"}`
  | "thinking_why"
  | "thinking_why_left_out"
  | `thinking_withheld_${"source" | "limited_material"}`
  | "accepted_by"
  | "acknowledged"
  | "addressed_for"
  | "addressed_to"
  | "applied_to_claim"
  | "archived_copy"
  | "area"
  | "asserted"
  | "attested_archive"
  | "attested_member"
  | "attested_member_day"
  | "attested_project"
  | "attested_signed"
  | "attested_team"
  | "attested_timestamp"
  | "attested_timestamp_container"
  | "attested_timestamp_day"
  | "author"
  | "bar"
  | "bar_reason"
  | "bound"
  | "bounds"
  | "calculation"
  | "calculation_counts"
  | "calculation_counts_unfound"
  | "calculation_definition"
  | "calculation_measures_on"
  | "calculation_period"
  | "calculation_population"
  | "calculation_question"
  | "calendar"
  | "calendar_weekend"
  | "calendar_year"
  | "check_calculations"
  | "check_fingerprints"
  | "check_grades"
  | "check_passages"
  | "check_program"
  | "check_signatures"
  | "citation"
  | "cite_action"
  | "cite_contradiction"
  | "cite_determination"
  | "cite_exclusion"
  | "cite_lens"
  | "cite_level"
  | "cite_look"
  | "cite_outcome"
  | "cite_previous_edition"
  | "cite_timeline"
  | "claim"
  | "comment"
  | "connection_ids"
  | "container"
  | "contradiction"
  | "copy_digest"
  | "counted"
  | "covered"
  | "custody"
  | "disclosed"
  | "document"
  | "document_digest"
  | "document_ref"
  | "document_titled"
  | "document_unlisted"
  | "due"
  // canon:xpbt1b — What would fall due after its source ended is no longer owed
  | "due_none"
  | "due_ended"
  | "due_ended_latest"
  | "ended_shown"
  | "edition_before"
  | "every_body"
  | "excluded"
  | "exclusions"
  | "facts"
  | "falsifier"
  | "figure_all"
  | "figure_amount_entered"
  | "figure_amount_untold"
  | "figure_approximate"
  | "figure_days"
  | "figure_fact"
  | "figure_left_out"
  | "figure_period_entered"
  | "figure_period_untold"
  | "figure_range"
  | "figure_rounded"
  | "figure_row"
  | "figure_told"
  | "figures_accepted"
  | "figures_asked"
  | "figures_counted"
  | "figures_first"
  | "figures_input_left_out"
  | "figures_latest"
  | "figures_left_out"
  | "figures_named"
  | "figures_natural"
  | "figures_none_counted"
  | "figures_not_listed"
  | "figures_of"
  | "figures_own_choice"
  | "figures_span"
  | "figures_standing"
  | "figures_unchosen"
  | "figures_unplaced"
  | "finding"
  | "finding_text"
  | "fingerprint"
  | "fingerprint_sealed"
  | "fingerprint_sealed_alone"
  | "fiscal_year"
  | "fiscal_year_untold"
  | "forbidden"
  | "forbidden_toward"
  | "forbidden_ended"
  | "forbidden_ended_latest"
  | "forbidden_set_off"
  | "excused"
  | "excused_shown"
  | "excused_untold"
  | "further_findings"
  | "grade"
  | "grade_against_bar"
  | "ground_statement"
  | "held_beyond"
  | "held_in"
  | "held_only"
  | "held_unlooked"
  | "held_unplaced"
  | "hop"
  | "hop_day"
  | "hunch"
  | "identifiers"
  | "identifiers_not_included"
  | "identity"
  | "in_ground"
  | "independent_of"
  | "input"
  | "input_as_read"
  | "input_figure"
  | "input_not_included"
  | "input_people"
  | "input_read_from"
  | "item_source"
  | "its_strength"
  | "justification"
  | "key"
  | "leg"
  | "leg_number"
  | "leg_of"
  | "lens_fingerprint"
  | "level"
  | "look"
  | "looks"
  | "lowered_as_account"
  | "lowered_by_statement"
  | "method_note"
  | "method_note_limitations"
  | "method_note_none"
  | "method_note_purpose"
  | "method_note_sources"
  | "method_note_steps"
  | "money_transfers"
  | "money_withdrawn"
  | "named_source"
  | "no_legs"
  | "none"
  | "not_combined"
  | "not_counted"
  | "not_covered"
  | "not_stated"
  | "on_calculation"
  | "on_connection"
  | "on_imported"
  | "on_occurrence"
  | "on_published"
  | "on_question"
  | "on_question_unlisted"
  | "on_standard"
  | "origin"
  | "other_side"
  | "owed"
  | "passage"
  | "passage_no_chain"
  | "person"
  | "person_beside"
  | "matters_to"
  | "person_fact"
  | "person_facts"
  | "place_area"
  | "place_cell"
  | "place_cell_alone"
  | "place_cells_alone"
  | "place_document"
  | "place_element"
  | "place_image"
  | "place_image_text"
  | "place_named"
  | "place_ordinal"
  | "place_page"
  | "place_page_alone"
  | "place_painted"
  | "place_paragraph"
  | "place_range"
  | "place_run"
  | "place_shape"
  | "place_slide"
  | "place_table"
  | "place_table_cell"
  | "portion"
  | "prepared"
  | "published_by"
  | "publisher_says"
  | "question"
  | "read_at"
  | "read_by"
  | "readers"
  | "receipt"
  | "recipe"
  | "recipient"
  | "record_id"
  | "related"
  | "rests_on"
  | "speaks_of"
  | "result_key"
  | "result_ratio"
  | "result_table"
  | "results"
  | "searched_at"
  | "set"
  | "sets"
  | "sets_beneath"
  | "shared_origin"
  | "side"
  | "signature"
  | "some_time_on"
  | "day"
  | "source"
  | "standard_text"
  | "statement"
  | "statement_subject"
  | "statement_text"
  | "step"
  | "step_apart"
  | "step_apart_side"
  | "step_left_out"
  | "step_over"
  | "step_rows"
  | "table_row"
  | "team_record"
  | "text_fingerprint"
  | "title"
  | "undetermined"
  | "unrecorded"
  | "version_name"
  | "versions"
  | "week_begins"
  | "week_untold"
  | "when"
  | "when_in_zone"
  | "undetermined_rows"
  | "workbook"
  | "workbook_original"
  | "workbook_result"
  | "writer";

/** The keys of the format's fixed words, a closed list: what a published case says in the format's voice and not in its
 *  publisher's. */
export type FixedWordKey =
  | `section.${SectionKey}`
  | `statement.${"says" | "why_this_subject" | "scope" | "left_out" | "acknowledgment" | "what_changed"}`
  | `role.${"relied_on" | "supporting"}`
  | `leg.${LegRole}`
  | `axis.${Axis}`
  | `travels.${Travels["as"]}`
  | `lens.${"scrutiny" | "inference" | "pattern"}`
  | `credit.${CreditLevel}`
  | `recomputed.${RecipeCalculation["recomputed"]}`
  // canon:mq0fdw — Each bound cell is compared with its source, and a binding that differs is shown as differing, never corrected or refused
  | `workbook.${WorkbookCalculation["recomputed"]}`
  | "binding.figure"
  | "binding.table"
  | "binding.agreed"
  | "binding.differed"
  // canon:kss8r6 — A workbook in a case is disclosed as recomputed by the instance's engine, or as not recomputed here
  // canon:daq5hh — Every statement of a recompute discloses the engine and version, its measured agreement, and "open it in any spreadsheet program"
  | `recompute.${WorkbookRecompute["outcome"]}`
  | `recompute.${Extract<WorkbookRecompute, { why: string }>["why"]}`
  | "recompute.agreement"
  | "recompute.not_measured"
  | "recompute.open_anywhere"
  // canon:pn8y9a — A calculation records its question, terms, period, inputs, engine, recipe, kind, method and focus
  | `kind.${CalculationKind}`
  | "kind.none"
  // canon:9aeeeh — A second member's check is optional and disclosed, and the author cannot check their own workbook
  | `second_check.${WorkbookCheck["outcome"]}`
  | "second_check.none"
  | `comparison.${Extract<CalculationOutput, { is: "comparison" }>["stands"]}`
  | `uncounted.${UndeterminedCode}`
  | `left_out_of_period.${LeftOutCode}`
  // canon:h8fhyy — Resolution, way of combining and standing are chosen for each calculation, and show with its result
  | `over.${PeriodOver["unit"]}`
  | `combined.${Combining}`
  | `figure_standing.${FigureStanding}`
  | `figure_left_out.${Exclude<FigureLeftOutWhy, LeftOutCode>}`
  | `weekday.${Weekday}`
  // canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
  | "register.row"
  | "register.cell"
  | "register.cell_emptied"
  | "register.left_out"
  | `register.came.${RegisterFile["origin"]["came"]}`
  | "register.address_removed"
  | "register.inside"
  | `register.digest.${RegisterFile["of"]}`
  | "register.digest.not_stated"
  // canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
  | "register.digest.removed"
  | `register.standing.${RegisterExtract["standing"]["standing"]}`
  | "register.later_version"
  // canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
  | "register.use_limit"
  // canon:n8h7sd — Access is held with every standard: free, reading room, or paywalled
  | `access.${StandardAccess}`
  // canon:1ghqrf — Benchmark
  | `binding.${StandardBinding["answer"]}`
  // canon:nh6ewp — The published form of an obligation-against-act finding
  | `office.${keyof AgainstOffice}`
  | "office.cause_not_established"
  // canon:pnhs15 — Evidence packages are classified in three risk tiers, undetermined where no member stated one
  | `risk.${RiskTier}`
  // canon:rhyyaf — Everything the team sends or publishes carries its public identity and its declared stake
  | `stake.${"team" | "matter"}`
  | `stake.${"team" | "matter"}_none`
  // canon:nnqd0j — A published record of actions shows "stopped pursuing" with its date, the reason staying inside
  | `action.${OutwardAct["is"]}`
  | "action.reason"
  // canon:16nmcn — Determination
  | "determination.no_strength"
  | "determination.act"
  | "determination.act_more"
  // canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
  | "determination.number_from"
  | "determination.number_unnamed"
  | "determination.acted_by"
  | `determination.on.${"this_case" | "published" | "accepted"}`
  | "determination.its_claim"
  | "determination.their_stake"
  | "determination.their_stake_none_declared"
  | "determination.their_stake_not_read"
  | "determination.norm"
  | "determination.norm_portion"
  | `determination.${"compliant" | "noncompliant" | "unclear"}`
  // canon:k1g17w — A determination reads each norm it names as in force at the date of the act
  | `force.${RuleNamed["inForce"]["answer"]}`
  | "determination.asked"
  | "determination.done"
  | "determination.done_not_shown"
  | "determination.question"
  // canon:nh6ewp — The published form of an obligation-against-act finding
  | "determination.cause"
  | "determination.cause_not_established"
  | "determination.made_by"
  // canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
  | "determination.of_rules"
  | "determination.set_by"
  | "determination.effect"
  | "determination.effect_not_stated"
  | `determination.came_of.${"undone" | "cure" | "cure_order_not_shown" | "harm_addressed" | "alike"}`
  | "rule.named"
  | "rule.named_portion"
  | "rule.words"
  | "rule.words_not_given"
  | "rule.states"
  | "rule.requires"
  // canon:1g7jyk — A case may describe the words of a law that are left open, and what an office did under them
  | "rule.open"
  | `rule.open.${"can_be_read" | "did" | "office_reads" | "written_by" | "gained" | "bore"}`
  | "rule.open.whose"
  | "rule.open.no_reading"
  | "rule.open.unsettled"
  | "rule.question"
  | "rule.quote"
  | "rule.open_way"
  | "rule.nothing_laid"
  | "rule.laid"
  | "rule.source_unnamed"
  | "rule.had_from_body"
  | "rule.had_handed"
  | "rule.read_at"
  | "rule.read_by_machine"
  /** Said beneath a passage read, where the place in its sentence leaves out what a checker looks by. */
  | "rule.exact_place"
  | "rule.laid_day"
  | "rule.laid_votes"
  | "rule.laid_marks"
  | "rule.laid_elsewhere"
  | "rule.laid_sums"
  | "rule.sum_said"
  | "rule.dated"
  | "rule.copy_taken"
  | "rule.undated"
  // canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
  | `rule.not_counted.${NotCounted}`
  | "rule.outranked"
  | "rule.looked"
  | "rule.looked_for"
  | "rule.looked_listed"
  | "rule.looked_year"
  | "rule.looked_day"
  | "rule.looked_not_held"
  | "rule.looked_named"
  | "rule.keeper"
  | "rule.act_day"
  | "rule.act_days"
  | "rule.act_undated"
  | "rule.corrected_days"
  | "rule.by_list"
  | "rule.teams_word"
  | "against.condition"
  // canon:kjhgd2 — Every edition after the first states what changed in it, and why
  | `rule.before.${OutcomeKind}`
  // canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
  | "rule.part"
  | "rule.whole"
  | `rule.none.${WhyNoneStated}`
  // canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
  | "rule.left_out_against"
  | "rule.left_out_others"
  | "left_out.evidence"
  | `left_out.by_${"ai" | "member"}`
  | "left_out.claims"
  | "left_out.says"
  | "left_out.reason"
  | "left_out.no_reason"
  | "left_out.published"
  | "left_out.others_aside"
  // canon:wg1gr8 — The timeline of the case's findings is fixed at signing, and keeps what they did apart from what we did
  | "left_out.event"
  | "left_out.end"
  | `rule.reads.${QuestionRead["reads"]}`
  | `rule.through.${Exclude<ReadThrough, "whole">}`
  | `rule.left_out.${LeftOutTold["why"]}`
  | `against.${"had_to_follow" | "compared_with"}`
  // canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
  | `outcome.${"success" | "harm_addressed" | "cure" | "undone"}`
  | "outcome.recorded"
  | "outcome.carried_by"
  | "outcome.breach"
  | "outcome.cured_by"
  | "outcome.undone_by"
  | "outcome.undone_dated"
  | "outcome.undone_is_not"
  // canon:8ghvb1 — Undetermined is a first-class answer
  | "outcome.order_not_shown"
  | "outcome.judged"
  | "outcome.judged_portion"
  // canon:esbb23 — Whether each part of a consequence is addressed is a member's reasoned statement with evidence, never a percentage
  | `outcome.how.${"remedied" | "mitigated" | "compensated" | "acknowledged" | "cannot_be_undone"}`
  | "shown.by"
  | "shown.not_carried"
  // canon:j4vjy6 — A display name is the team's own words, never in signed material, always shown with the slug
  | "team.named"
  | "team.name_not_signed"
  // canon:bxd3z6 — Every ungraded leg is named
  // An axis may be unrated only of a finding with a leg for it that counts on another (`finding_unsupported`).
  // canon:5ptd22 — An axis with no load-bearing leg is unrated, and the answer says which legs are why
  | `inert.${InertWhy}`
  | `undetermined.${UndeterminedWhy}`
  // canon:sbcvxz — The system says whether the grounds of a basis share an origin upstream
  | `grounds.${Independence["state"]}`
  | `origin.${OriginKind | "not_stated"}`
  | "grounds.asserted_enough"
  | "leg.needed"
  // canon:c5ryvs — A published case holds two kinds of content, each marked as what it is: what is based on facts, and opinion
  | `sentence.${"opinion" | "question" | "own_reason"}`
  | "kinds.two"
  | "kinds.whose"
  // canon:6y14ap — It publishes never looked, undetermined and no subjects as first-class answers
  | `level.${SearchLevel}`
  | `searched.${SearchOutcome}`
  | "searched.counts"
  // canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
  | `accepted.${AcceptedWork["recreated"]}`
  | "accepted.missing"
  | "accepted.open_issues"
  // canon:bdshj6 — A package from another team proves integrity, not authorship
  | "accepted.shown_theirs"
  | "accepted.not_shown_theirs"
  | "accepted.unconfirmed"
  // canon:277yj4 — Every person a case names has a recorded basis, checked before publication
  | `person.${"act" | "position" | "tie" | "interest" | "consent" | "already_public" | "private_party"}`
  | `source.${NamedSource["basis"]}`
  // canon:ebenw9 — Before publication, each publishing member attests that they have no undeclared tie
  | "ties.none_undeclared"
  | "ties.disclosed"
  | "ties.none_listed"
  // canon:58m2k2 — Every page of the complete edition carries the notice that identifies it
  | "page.notice"
  | "section.empty"
  | "point_of_contact"
  | `effect.${AppliedStatement["effect"]["did"]}`
  | "timeline.they_did"
  | "timeline.we_did"
  // canon:681g39 — On the public page each finding opens with its role and the project's bar, then its grades against the bar
  | "strength.two_never_one"
  | "strength.unrated"
  | "strength.undetermined"
  // canon:a9zqec — The case document states an unset axis in words, never as a default and never by omitting it
  | "bar.none_on_axis"
  | "bar.none"
  // canon:wf89sa — Only the source's identity is withheld, labeled "Withheld" with the reason
  | "source.withheld"
  // canon:yt47r5 — A detail about a source is shown only by consent or if already public
  | "source.unnamed"
  | "source.relayed"
  | "source.address_untold"
  // canon:0ntazy — A confidential source's grade in a published case cannot equal a named source's
  | "source.marked"
  | "source.lowered"
  // canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
  | "source.knows"
  | "source.knows_not_safe_to_say"
  | "source.vouched"
  | "source.vouched_by_nobody"
  | "source.supported"
  | "source.supported_by_nothing"
  | "source.supported_by_genuine"
  // canon:qbvmsv — A withheld source's document counts one letter lower in a published case, unless it is shown independently to be genuine
  | `source.genuine_${ShownGenuine["by"]}`
  | "source.genuine_not_shown"
  // canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
  // canon:jnt858 — A co-attested Grade B is sufficient to publish
  | "capture.grade"
  // canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
  | "capture.cut_from_served"
  | "capture.co_attested_timestamp"
  | "capture.co_attested_timestamp_container"
  | "capture.co_attested_archive"
  | "capture.self_attested_no_timestamp"
  | "capture.self_attested_no_archive"
  | "capture.self_attested_neither"
  | "capture.self_attested_relied_on"
  // canon:f37tfh — Releasing a scan hold returns the file to use as well as to opening
  | `release.${ReleasedFromHold["how"]}`
  | `release.${ReleasedFromHold["found"][number]["is"]}`
  // canon:mha29n — Hunch debt blocks ratification; bias debt is disclosed and blocks nothing
  | `concluded.${Exclude<ConcludedUnder, "in_force">}`
  // canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
  | "timestamp.left_out"
  | "timestamp.none_shown"
  // canon:bas156 — Published case
  | "day.by_utc"
  // canon:gwrwm8 — "No falsifier stated" is a first-class value that names who accepted the absence and when
  | "falsifier.none_stated"
  // canon:jwzyms — The document states the acknowledgments of the statement, or that only its author acknowledged it
  | "acknowledgments.only_the_writer"
  // canon:ypdwnb — The writer's and the publisher's own readings are left out of the list, counted, and the reason stated
  | `acknowledgments.left_out_${"writer" | "publisher" | "undetermined"}`
  // canon:cs1yvh — A draft is bound to its case only by the publisher's named act
  | "acknowledgments.draft_tied"
  // canon:8rjp59 — Where no draft holds the published sentence, the publisher is named as its writer
  | "writer.from_draft"
  | "writer.from_publishing"
  | "writer.undetermined"
  // canon:gmvnb7 — Each citation states the document version it was made against, or "undetermined"
  | "version.undetermined"
  // canon:8v01kw — An undetermined content author is stated, dated and carried into what the public reads
  | "author.undetermined"
  // canon:5mnk11 — The two sentences on why teams declare bias, verbatim
  | "lens.why_teams_declare"
  // canon:5mnk11 — The two sentences on why teams declare bias, verbatim
  | "lens.this_team_declares"
  // canon:wha162 — A case published with nothing adopted says "no manifest was in force"
  | "lens.none_in_force"
  | "lens.no_statement"
  // canon:3fwfd1 — A case published while an adoption pins a proposed revision says so
  | "lens.pins_not_adopted"
  | "lens.citations_withheld"
  // canon:711200 — A published case says, from the record, which of its parts the assistant drafted
  | "machine_drafts"
  | "part.title"
  | "part.addressed"
  | "part.area"
  | "part.exclusions"
  | "part.finding"
  // canon:7xjzw9 — A published child names its parent and its siblings
  | "divided.from"
  | "divided.not_published"
  // canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
  | "input.not_carried"
  | "copy.nothing_to_clean"
  | "copy.own_text"
  | "copy.no_text"
  | "copy.left_out"
  | `copy.left_out.${LeftOutOfCopy}`
  | `copy.covered.${HomeDetail}`
  | "workbook.nothing_to_clean"
  // canon:fdjans — A published rendering that is an image is verified by its pixels
  | "photo.file_bytes_only"
  | "photo.by_its_file"
  // canon:50fjkk — Opened to the public, a hidden project's thinking crosses with the signed case, labeled as thinking and never relied on
  | "thinking.never_relied_on"
  // canon:kz6rn4 — The disclosure is stated and attributed
  // canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
  | `contradiction.${"in_tension" | "explained" | "held_irreconcilable" | "not_shown" | "rule_not_shown" | "event_not_shown"}`
  | "contradiction.not_carried"
  | "contradiction.not_in_text"
  | "contradiction.not_in_text_beneath"
  // canon:g2hjvc — The disclosure reaches one level, and says so
  | "contradiction.one_level"
  /** Said beside it wherever a finding stands beneath the case's own, in the chain or named by a leg: which those are,
   *  and that they were looked through only where one of the case's own rests on the same thing directly. */
  // canon:g2hjvc — The disclosure reaches one level, and says so
  | "contradiction.beneath"
  // canon:renb8p — Recreating is not endorsing
  | "check.what_it_shows"
  // canon:ff60cc — The team leads on the public face; Civicsmith is never presented as the publisher
  | "made_with"
  // canon:e9kdw0 — A chain, never a token
  | `step.${StepKind | "unnamed"}`
  | `label.${FixedLabel}`;

/** Why something laid before a question isn't counted, as far as a case says it: it holds nothing that answers; it isn't
 *  shown to be had from the public body itself; it doesn't surely speak of every day asked for; or for
 *  any other reason it doesn't settle the question as things stand. */
export type NotCounted = "says_nothing" | "not_from_body" | "days" | "unsettled";

/** By each code of why it gave no reading, which of the four a case says. What the code tells of whoever handed a paper to
 *  the team, and that nobody said who did, isn't told: it could lead to a source. */
// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
export const notCountedAs: Readonly<Record<NotReadCode, NotCounted>> = notCountedAsImpl;

/** An outcome of a case that is of an act beside a rule, and its `place` among the outcomes, from zero. `isAlike` is one of
 *  another determination, whose act and office the case tells in the same words: it may be one act or another, which the
 *  case doesn't say. Two that it does tell apart, by their dates or since the one cured the other, are never alike. */
export type CameOf<O> = {
  readonly place: number;
  readonly outcome: Extract<O, { readonly breach: unknown }>;
  readonly isAlike: boolean;
};
/** Takes the outcomes that a case states, and a determination by its place, with a rule of it or with `null` for the whole
 *  act, and the determinations, and returns those that came of it: of a rule, those that are of that rule, and any by
 *  which the office undid the act. Whoever tells of the act, or of a finding against the office by it, says these there,
 *  and that what came of it isn't stated only where there are none. */
// canon:nh6ewp — The published form of an obligation-against-act finding
// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
export const cameOf: <O extends { readonly is: string }>(
  outcomes: readonly O[],
  at: { readonly determination: number; readonly norm: number | null },
  determinations: readonly {
    readonly act: { readonly what: string; readonly office: string; readonly when: DateTime | null };
  }[],
) => readonly CameOf<O>[] = cameOfImpl;

/** Takes a format and returns its fixed words, English, each a sentence or a phrase; `{name}` in one is filled from the
 *  document. They are read here by whoever shows a published case beside its own words, a translation of one included,
 *  and are never taken from the interface's word list: once a case is signed in a format, a changed word is a new
 *  format, and the words of the earlier one stay as they were signed. */
// canon:g368nz — Signed and published records stay in the language they were signed in
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
// canon:5mnk11 — The two sentences on why teams declare bias, verbatim
export const fixedWords: (format: WordsFormat) => Readonly<Record<FixedWordKey, string>> = fixedWordsImpl;

/** Says one fixed word, its places filled from what is given with it. What fills a place is never itself read for places.
 *  Throws where a place is given nothing. */
export type Say = (key: FixedWordKey, fills?: Readonly<Record<string, string | number>>) => string;

/** Takes a format, and returns what says its fixed words. `spend` is told the length of everything said, for a reader who
 *  may say no more than so much. */
export const sayIn: (format: WordsFormat, spend?: (length: number) => void) => Say = sayInImpl;

/** Takes a version of the grading method and returns the method in plain words, complete enough that a grade can be
 *  recomputed by hand from the facts a case states. It says what `slice/basis` does under that version, and stands with
 *  it: neither changes without a new version. */
// canon:78563s — The complete edition has no length limit and is ordered so a reader can stop early
// canon:zsn27p — The document names the versions of the grading method and the publication checks it was judged against
export const gradingMethodText: (version: GradingVersion) => string = gradingMethodTextImpl;
