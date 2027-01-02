// The words of what runs or is read outside a team's screens: the program a stranger checks a case with, the one that
// takes a team's copy, a case's feed, and the browser tool. Each contract lists its keys and says what fills a
// placeholder, but for the browser tool's, said at its words; a key without words does not compile. Those of the page that
// opens a lawyer's file have a file of their own.

import type { FeedWords } from "@civicsmith/slice-public-read";
import type { ToolWords } from "@civicsmith/tool-browser-capture";
import type { CheckerWords } from "@civicsmith/tool-case-checker";
import type { TeamCopyWords } from "@civicsmith/tool-team-copy";

export { LAWYERS_PAGE } from "./lawyer-page.ts";

export const CHECKER = {
  "result.recreated": "Recreated",
  "result.recreated_in_part": "Recreated in part",
  "result.did_not_recreate": "Did not recreate",
  "role.relied_on": "the case rests on it",
  "role.supporting": "shown beside what the case rests on",
  "role.beneath": "another finding rests on it",
  "bar.meets": "meets the project's bar",
  "bar.short": "falls short of the project's bar on {on}",
  "bar.no_bar": "the project set no bar",
  "differs.file_altered":
    "The file {path} is not the one the case lists. The case lists one with the fingerprint {wanted}.",
  "differs.manifest_departs": "The case file's list of contents does not fit the case: {why}",
  "differs.signature_fails": "The signature of {over} does not hold: {why}",
  "differs.key_not_published": "The key that signed {over} is not among those the team publishes: {key}",
  "differs.key_signs_nothing": "The case file lists a key that signs nothing in it: {key}",
  "differs.check_fails": "A check of the case fails: {why}",
  "differs.stated_fails": "What the case says does not hold: {why}",
  "differs.passage_differs":
    "A passage under the finding {finding} (reason {leg}, passage {passage}) is not as the case says: {why}",
  "differs.picture_differs": "The picture {material} is not as the case says: {why}",
  "differs.timestamp_differs": "A timestamp of {material} (number {attestation}) does not hold: {why}",
  "differs.calculation_differs": "The calculation {calculation} is not as the case says: {why}",
  "differs.act_words_differ":
    "Determination {determination}: what the case calls the act isn't what the details it gives of it make.",
  "acts.same":
    "Determination {determination} here, of an act of {office}, and determination {other} of the case {case} of {team}, edition {edition}, of an act of {its}, are of the same act, by the published numbers that both give. That case wasn't checked.",
  "acts.none_same":
    "Nothing in the two cases settles that an act here is also one in the case {case} of {team}, edition {edition}. That doesn't show that they are different acts.",
  "differs.complete_edition_differs": "The complete edition in the file is not the one the signed case gives.",
  "manifest.manifest_other_case": "it is the list of another case",
  "manifest.path_refused": "it names a file by a path that is not allowed",
  "manifest.part_differs": "its parts are not as it says",
  "manifest.file_missing": "it leaves out a file the case needs",
  "manifest.file_differs": "it says something else of a file than the case does",
  "manifest.file_unexplained": "it lists a file the case says nothing of",
  "manifest.original_listed": "it lists an original that the case says is not carried",
  "signature.malformed": "it can't be read",
  "signature.other_purpose": "it was made for another purpose",
  "signature.other_key": "it was made with another key than the case itself",
  "signature.key_not_in_file": "the key that made it is not in the case file",
  "signature.does_not_verify": "it does not fit what it is said to sign",
  "signature.state.holds": "The signature of {over} holds.",
  "signature.state.fails": "The signature of {over} does not hold: {why}",
  "signature.state.not_checked": "The signature of {over} was not checked: {why}",
  "signature.not_checked.signatures_not_available": "this computer can't check signatures",
  "signature.not_checked.file_not_held": "its file was not given as the case lists it",
  "signature.over.case_document": "the case",
  "signature.over.finding": "the finding {finding}",
  "signature.over.material": "the document {material}",
  "signature.over.attestation": "what a member vouched for about {material} (number {attestation})",
  "signature.key.published": "Its key is among those the team publishes: {key}",
  "signature.key.revoked": "The team has revoked its key. The file can't show whether it signed before that: {key}",
  "signature.key.not_published": "Its key is not among those the team publishes: {key}",
  "signature.key.not_asked": "Its key was not compared with the team's: {key}",
  "passage.passage_address_differs": "its address is not the one its document and place give",
  "passage.passage_not_found": "its words are not at that place in the text",
  "passage.extracted_text_malformed": "the text it stands in can't be read",
  "picture.other_pixels": "it shows something else than the case states",
  "picture.not_a_picture": "it can't be read as a picture",
  "timestamp.malformed": "it can't be read",
  "timestamp.other_bytes": "it belongs to another file",
  "timestamp.other_time": "it gives another time than the case states",
  "timestamp.tells_hour": "it tells at what hour an unnamed source gave something",
  "calculation.input": "a figure it uses, {input}, can't be read",
  "calculation.engine": "it can't be worked out: {why}",
  "calculation.result_key": "its result belongs to another calculation",
  "calculation.results": "its result differs at {at}",
  "calculation.binding": "a cell of the workbook is not as its source says: {sheet}, {cell}",
  "calculation.stated_otherwise": "it comes to the same result, and the case says that it does not",
  "missing.rule_list_not_known":
    "Determination {determination}, rule {rule}: this program doesn't have the list of questions it was worked out by ({list}, version {version}). Somebody changed it, or it is newer than this program. Don't take what the case says of this rule for Civicsmith's until a newer program has that list.",
  "missing.rule_not_worked_out": "Determination {determination}, rule {rule} could not be worked out again here: {why}",
  "missing.rule_calendar_differs":
    "Determination {determination}, rule {rule}: by the calendar of {place} that this program holds, the rule comes out otherwise than by the one in the case file. That one was changed by somebody or corrected since, or this program is the older, or has none of that place.",
  "missing.key_not_published":
    "The key that signed {over} is not among those the team publishes. The list you gave may be older than the case: {key}",
  "missing.file_missing":
    "The file {path} was not among those given. It is in part {part}, with the fingerprint {wanted}. The case's docket says whether it has been destroyed since.",
  "missing.file_unreadable": "The file {path} can't be read out of {file}: {why}",
  "missing.not_included": "The case says that this is not in the file, and where to find it: {path}",
  "missing.not_checked_here": "The file {path} can't be checked on this computer: {why}",
  "missing.signature_not_checked": "The signature of {over} could not be checked.",
  "not_checked_here.file_too_large": "it is too large",
  "not_checked_here.picture_not_decoded": "its picture can't be opened",
  "not_checked_here.passages_too_many": "there are too many passages to look for in it",
  "unconfirmed.passage_text_not_carried":
    "The case does not carry the text a passage stands in (finding {finding}, reason {leg}).",
  "unconfirmed.text_not_compared": "The text of a document was not compared with the document itself: {material}",
  "unconfirmed.register_file_not_compared":
    "Rows of a register were not compared with the register's file: {material}, line {line}",
  "unconfirmed.stated_not_compared":
    "What the case states here can't be compared with anything in the file: {material}",
  "unconfirmed.input_not_compared":
    "A figure the calculation {calculation} uses was not compared with its source: {input}",
  "unconfirmed.container_not_opened": "The archive a document came in was not opened: {material}",
  "unconfirmed.photo_bytes_differ":
    "A photo's file is not the one the case made, but shows the same picture: {material}",
  "unconfirmed.key_not_compared": "The key that signed {over} was not compared with the team's.",
  "unconfirmed.key_revoked": "The team has since revoked the key that signed {over}.",
  "unconfirmed.edition_not_checked":
    "Another published edition that this rests on was not checked (finding {finding}).",
  "unconfirmed.determined_edition_not_checked":
    "Another published edition that a determination rests on was not checked (determination {determination}).",
  "unconfirmed.calculation_not_recomputed": "The calculation {calculation} was not worked out again: {why}",
  "unconfirmed.binding_not_compared":
    "Cells of the workbook of {calculation} were not compared with their source: {sheet}",
  "unconfirmed.calculation_differs_as_stated":
    "The calculation {calculation} comes to another result, as the case itself says: {why}",
  "unconfirmed.timestamp_authority_not_checked": "It was not checked who gave the timestamp of {material}.",
  "unconfirmed.earlier_timestamp_left_out": "The case says that an earlier timestamp of {material} was left out.",
  "unconfirmed.answer_text_not_searched":
    "Not everything the case says of a rule from {material} was looked for in it: {why}",
  "unconfirmed.archive_not_visited": "The copy of {material} in a web archive was not visited.",
  "not_recomputed.input_not_carried": "the case does not carry a figure it uses",
  "not_recomputed.workbook": "it is a workbook",
  "not_recomputed.work_over_bound": "it is too large to work out here",
  "refused.not_a_case_file": "None of the files given is a case file.",
  "refused.several_case_files": "The files given are parts of more than one case.",
  "refused.document_missing": "The case itself is in none of the parts given, or can't be read out of them.",
  "refused.manifest_malformed": "The case file's list of contents can't be read, at {at}.",
  "refused.case_format_unknown": "This case is written in a form this checker does not recognize. A newer checker may.",
  "refused.case_too_large": "This is larger than any case may be.",
  "refused.version_not_held":
    "The case names a version of the grading or of the checks that this checker does not hold. A newer checker may.",
  "refused.case_malformed": "This is not a case that can be read, at {at}.",
  "refused.case_page_differs": "The page a person reads is not the one its own facts give.",
  "refused.published_keys_malformed": "The list of the team's keys, {file}, can't be read at line {line}.",
  "refused.lens_malformed": "Your own bias statement, {file}, can't be read at {at}.",
  "refused.lens_does_not_fit": "Your own bias statement, {file}, names something the case does not have.",
  "refused.opening_format_unknown": "The opened seal {file} is written in a form this checker does not recognize.",
  "refused.opening_malformed": "The opened seal {file} can't be read at {at}.",
  "refused.document_altered":
    "What was given as the case is not the one its list of contents names, so this says nothing about the case itself.",
  "refused.of.manifest": "the list of contents",
  "refused.of.document": "the case",
  "misfit.finding": "There is no finding {finding}.",
  "misfit.statement": "There is no statement {statement}.",
  "misfit.leg": "The finding {finding} has no reason {leg}.",
  "lens.as_published": "As published",
  "lens.removed": "With no bias statement",
  "lens.own": "Under your own bias statement",
  "lens.reversed": "{statement} no longer counts, at {path}",
  "lens.applied": "{statement} now counts, at {path}",
  "lens.statement.case": "the case's statement {statement}",
  "lens.statement.reader": "your statement {statement}",
  "lens.made.alone": "Each of these makes the difference by itself: {statements}",
  "lens.made.together": "These make the difference together: {statements}",
  "lens.made.untold": "So many statements bear on this that it can't be told which make the difference.",
  "lens.other_ways": "It is reached in other ways too.",
  "lens.reweighs_only_the_analysis_that_exists":
    "This weighs again only what the case holds. It can't show what the team never looked for.",
  "lens.not_weighed.legs": "Reason {leg} of the finding {finding} could not be weighed under this statement.",
  "lens.not_weighed.claims": "A statement about what the finding {finding} says could not be weighed.",
  "part.extra": "{file} holds something the case does not list: {name}",
  "part.other_copy": "{file} holds another copy of {path} that is not the one listed.",
  "part.too-short-for-zip": "{file} is too short to be a ZIP file.",
  "part.eocd-not-found": "{file} is not a ZIP file, or its end is missing.",
  "part.zip64-record-invalid": "The list of files in {file} is damaged.",
  "part.multi-disk-unsupported": "{file} is one piece of a ZIP file split into several.",
  "part.central-directory-truncated": "The list of files in {file} is cut off.",
  "part.source-unreadable": "{file} can't be read.",
  "part.over-limit": "{file} holds more than this checker opens.",
  "part.archive-ambiguous": "Two programs could read {file} in two ways, so it is not opened.",
  "part.path_repeated": "{file} holds two files of one name, so it is not opened.",
  "entry.source-unreadable": "it can't be read",
  "entry.over-limit": "it is larger than this checker opens",
  "entry.directory": "it is a folder",
  "entry.symlink": "it is a link to another file",
  "entry.member-encrypted": "it is locked with a password",
  "entry.member-method-unsupported": "it is packed in a way this checker can't open",
  "entry.member-ambiguous": "two programs could read it in two ways",
  "entry.over-declared-size": "it is larger than the archive says",
  "entry.size-mismatch": "it is not the size the archive says",
  "entry.crc-mismatch": "it is damaged",
  "entry.inflate-failed": "it can't be unpacked",
  "entry.stream-end-mismatch": "it does not end where the archive says",
  "engine.work_over_bound": "it is too large to work out here",
  "engine.recipe_invalid": "its steps can't be read",
  "engine.method_unknown": "it names a way of working this checker does not hold",
  "engine.name_undefined": "it uses a name before saying what it stands for",
  "engine.join_unkeyed": "it does not say which columns join two tables",
  "engine.input_unbound": "it needs a table or figure that is not named",
  "engine.input_invalid": "a table or figure it uses can't be used",
  "engine.unit_mismatch": "two of its values are counted in different units",
  "engine.sort_not_quantity": "it orders rows by something that can't be counted",
  "engine.sum_mixed_kind": "it adds up different kinds of money",
  "engine.sum_mixed_stage": "it adds money at different stages, such as planned, committed or paid",
  "engine.sum_mixed_basis": "it adds up figures kept by different accounting rules",
  "engine.sum_mixed_currency": "it adds up different currencies",
  "engine.sum_mixed_period": "it adds up different periods",
  "engine.sum_periods_overlap": "it adds up figures whose periods overlap, so that something could count twice",
  "engine.period_unstated": "it does not say which column holds the period each row is for",
  "supplied.source-unreadable": "{file} can't be read, so it was not used.",
  "supplied.matches_nothing": "{file} is no file the case is missing, so it was not used.",
  "stated.determination_overstated":
    "what is said of a rule in determination {determination} (rule {rule}) is not what its questions and the evidence in the case give, or a day is stated that the words shown don't give",
  "stated.rule_words_differ":
    "the words given of a rule in determination {determination} (rule {rule}) are not those its questions are about, or not where the case says they stand, or words said to be open don't stand in the rule",
  "stated.piece.rule_words_differ":
    "“{words}” is said to stand in the rule, in determination {determination} (rule {rule}), and doesn't stand there",
  "stated.answer_words_differ":
    "the document {material} doesn't say what determination {determination} (rule {rule}) quotes of it, or says something else that the case leaves out, on the question, of a sum of money or of a record's days",
  "stated.undone.determination_overstated":
    "the document {material}, which shows that an act was undone, is said to be of a day that the words shown of it don't give",
  "stated.undone.answer_words_differ":
    "the document {material} doesn't say what is quoted of it to show that an act was undone, or on what day",
  "stated.list_not_ours":
    "determination {determination} (rule {rule}) goes by a list of questions that Civicsmith is not known to have published",
  "stated.words_accuse":
    "a member's own words, or a reviewer's, say whether somebody followed or broke a rule, which only Civicsmith says, from the evidence, or call somebody a liar, guilty or the like: “{words}”, at {at}",
  "rule.reads.followed": "the rule was followed",
  "rule.reads.not_followed": "the rule was not followed",
  "rule.reads.asked_nothing": "the rule asked nothing of this act",
  "rule.reads.undetermined": "the evidence can't tell whether the rule was followed",
  "rule.reads.no_measure": "the rule's words give nothing to measure this by",
  "rule.none": "Determination {determination}, rule {rule}:",
  "rule.case_states": "The case says this, and this program can't confirm it as Civicsmith's: {says}",
  "rule.agrees": "Worked out again here, from the case file alone, it comes out the same: {reads}.",
  "rule.differs": "Worked out again here, from the case file alone, it does not come out as the case says: {reads}.",
  "rule.not_worked_out": "It could not be worked out again here.",
  "rule.list.current": "Its list of questions is the newest that this program has.",
  "rule.list.corrected": "Its list of questions was corrected since, up to version {version}.",
  "rule.list.not_known": "This program does not have its list of questions.",
  "rule.list.correction": "Version {version} says: {why}",
  "rule.list.touches": "That may change what comes out here.",
  "rule.limit.rule_stood":
    "On every rule above, this is the team's word and not shown by the file: that the rule stood as said, bound the office, which belonged that day to the body whose records are asked for, and was not set aside by another; and the days for which the team corrects the calendar.",
  "rule.limit.about_the_act":
    "So is this: that each document is about this act and of the kind said, and that each one left out is not.",
  "rule.limit.days_as_read":
    "And this: that a day found in the words shown is the day meant; that a document held for a day of a record is that day's; that a record's list of days has no more, where the case carries no text of it; and that a sum of money said to be another one is.",
  "rule.limit.read_through":
    "And this: how much of each document was read, and that a member checked the words a machine read.",
  "rule.limit.had_as_said":
    "And this: that a copy came from the body itself or was handed to the team by it, or that an unnamed source's document is genuine, where the case says so.",
  "rule.limit.nothing_else_held":
    "And this: that the team holds nothing else by which a question would come out otherwise.",
  "rule_not_worked_out.list_not_read": "its list of questions is in a form this program doesn't read",
  "rule_not_worked_out.place_not_read": "the calendar of its place is in a form this program doesn't read",
  "answer_text_not_searched.not_carried": "the case does not carry its text",
  "answer_text_not_searched.in_part": "part of its text is covered",
  "seal.holds":
    "{file}: the opened seal agrees with the case. Week {week}, part {part} of {parts}, {lines} lines. Its timestamp says {states}.",
  "seal.timestamp_differs": "{file}: the timestamp is not over this week's list, or gives another time.",
  "seal.work_not_in_seal": "{file}: line {line} was not in the project's sealed list.",
  "seal.project_not_in_week": "{file}: the project's list was not in the team's sealed week.",
  "seal.timestamp_unreadable": "{file}: the timestamp can't be read, so nothing shows when the week was sealed.",
  "seal.timestamp_before_week_ended":
    "{file}: the timestamp is earlier than the end of the week, when the list was not finished yet.",
  "seal.opening_other_case": "{file}: the opened seal belongs to another case.",
  "seal.record_not_in_case": "{file}: line {line} names something the case does not.",
  "seal.line.itself": "{record}: worked on that week",
  "seal.line.cited": "{record}: cited that week",
  "seal.limit.authority_not_checked": "Who gave the timestamp was not checked.",
  "seal.limit.case_and_edition_not_sealed": "The seal does not cover which case and edition this became.",
  "seal.limit.work_is_the_teams_word": "That work was done is the team's own word.",
  "seal.limit.other_lists_not_shown": "Other lists sealed that week are not shown.",
  "seal.limit.maker_not_shown": "Who did the work is not shown.",
  "seal.limit.cited_is_not_worked_on": "Something cited is not something the project worked on that week.",
  "seal.limit.openings_not_compared": "Several opened seals were not compared with each other.",
  "keys.not_given":
    "You gave no list of the team's keys, so the signatures show only that whoever made this file held its key.",
  "keys.may_be_older":
    "The list of the team's keys may be older than this case, so a key missing from it proves nothing.",
  "keys.compared": "The signatures were compared with the keys the team publishes.",
  rests_on:
    "The finding {finding} (reason {leg}) rests on another published case. Look for it at {address}. The fingerprint of its list of contents is {manifest}.",
  "rests_on.determined":
    "The determination {determination} (number {on}) rests on another published case. Look for it at {address}. The fingerprint of its list of contents is {manifest}.",
  docket: "Whether this case still stands, or was withdrawn, is told in its docket at {address}.",
  "program.usage":
    "To check a case, name its file, or every part of it:  <part> [<part> ...] [--document <file> ...] [--keys <file> [--keys-after]] [--lens removed|<file>] [--seal <file> ...] [--other <case document> ...] [--json]",
  "program.file_not_read": "{file} can't be read.",
  "program.case_not_read": "{file} isn't the document of a case that this program can read.",
  "not_judged.counsel_matter": "This file alone can't show whether the project is a counsel matter.",
  "not_judged.finding_moved": "This file alone can't show whether a finding has changed in the team's record.",
  "not_judged.contradiction_undisclosed":
    "This file alone can't show whether the team holds a contradiction the case doesn't tell of.",
  "not_judged.material_not_in_use": "This file alone can't show whether the team holds back a document it cites.",
  "not_judged.source_not_consented": "This file alone can't show whether each source named has agreed to it.",
  "not_judged.withheld_source_misstated":
    "This file alone can't show whether what is said of unnamed sources is what the team recorded.",
  "not_judged.self_attested_misstated":
    "This file alone can't show whether what is said of who vouched for a document is so.",
  "not_judged.withdrawal_waiting": "This file alone can't show whether a source has taken back their agreement.",
  "not_judged.person_without_basis": "This file alone can't show whether each person named may be named.",
  "not_judged.acceptance_lapsed":
    "This file alone can't show whether the team still accepts the other teams' work it uses.",
  "not_judged.statement_unconfirmed":
    "This file alone can't show whether each statement was confirmed anew for this edition.",
  "not_judged.copy_outdated":
    "This file alone can't show whether each copy with something covered or cleaned is the newest, or whether an original's fingerprint is given away.",
  "not_judged.home_details_unchecked":
    "This file alone can't show whether a member looked through each document for where a person lives or their telephone number.",
  "not_judged.home_detail_told":
    "This file alone can't show whether the case gives an address, a telephone number or an email address that it may not give.",
  "not_judged.person_fact_unsaid":
    "This file alone can't show whether the case's words give somebody's race, sex, age or the like without saying why that matters to it.",
  "not_judged.unpublished_reference": "This file alone can't show whether everything the case points to is published.",
  "not_judged.independence_misstated":
    "This file alone can't show whether things said to come from different places do.",
  "not_judged.edition_misstated": "This file alone can't show whether what is said of other editions is so.",
  "not_judged.tie_undisclosed": "This file alone can't show whether a member has a tie the case doesn't tell of.",
  "not_judged.standard_misstated":
    "This file alone can't show whether what is said of a standard is what the team holds.",
  "not_judged.stake_misstated": "This file alone can't show whether the stakes told are the ones members declared.",
  "not_judged.extract_misstated":
    "This file alone can't show whether what is said of a register is what the team holds.",
  "not_judged.calculation_misstated":
    "This file alone can't show whether the calculations told are the ones the team made.",
  "not_judged.actions_misstated": "This file alone can't show whether the actions told are the ones the team took.",
  "not_judged.determination_misstated":
    "This file alone can't show whether the determinations told are the ones the team made.",
  "not_judged.left_out_misstated":
    "This file alone can't show whether something more was left out, or was suggested and set aside.",
  "not_judged.conclusion_contradicted":
    "This file alone can't show whether a conclusion contradicts something that was left out.",
  "not_judged.outcome_misstated":
    "This file alone can't show whether the outcomes told are the ones the team recorded.",
  "not_judged.lens_misstated": "This file alone can't show whether the declared bias is the one the team declared.",
  "not_judged.marking_unconfirmed":
    "This file alone can't show whether its publisher confirmed how each part is marked, as a fact or as an opinion.",
  "not_judged.searched_misstated": "This file alone can't show whether the searches told are the ones that were made.",
  "not_judged.machine_drafts_misstated": "This file alone can't show whether what is said of machine drafts is so.",
  "not_judged.framing_carried": "This file alone can't show whether a sentence is still framed by a bias statement.",
  "check.no_relied_on_finding": "The case rests on no finding.",
  "check.finding_below_bar": "A finding falls short of the project's bar.",
  "check.finding_unsupported": "A finding has nothing for it that counts.",
  "check.strength_differs": "A finding's strength, worked out again, is not the one the case gives.",
  "check.chain_incomplete": "Something a finding rests on is missing from the case.",
  "check.evidence_unreached": "The case holds evidence that no finding rests on.",
  "check.grounds_malformed": "A finding's sets of reasons don't fit together.",
  "check.finding_text_differs": "A finding's words are not those it was concluded with.",
  "check.hunch_uncleared": "A finding rests on a hunch nobody cleared.",
  "check.anonymous_uncorroborated": "A finding rests on an unnamed source alone.",
  "check.independence_overstated": "The case says that things come from different places when that is not shown.",
  "check.material_unlisted": "A document cited is not in the list of materials.",
  "check.passage_misstated": "A passage is not what the document says at that place.",
  "check.material_not_presentable": "A document can't be shown as the case says.",
  "check.original_carried": "The case carries an original where it should carry a copy.",
  "check.original_fingerprint_told":
    "The case gives an original's own fingerprint where it carries a copy, or leaves it out where it carries the original.",
  "check.cover_unexplained": "It isn't said what a copy covers.",
  "check.private_list_told":
    "More is told of a list of private persons that wasn't public than that it supports a finding, or a finding rests on it alone.",
  "check.extract_differs": "Rows from a register, or the file they come from, are not stated as they must be.",
  "check.standard_text_carried": "The case carries the text of a standard that must be paid for.",
  "check.standard_passage_unrelied": "The case quotes a standard where nothing rests on it.",
  "check.benchmark_called_violation":
    "The case says that a rule was broken, and nothing in it shows that the rule binds.",
  "check.office_finding_unsupported":
    "A finding about an office does not show enough for what it says, or gives as its duty a rule held only as a benchmark for it.",
  "check.calculation_incomplete": "A calculation can't be followed from the case alone.",
  "check.custody_incomplete": "It isn't said how a document reached the team.",
  "check.withheld_source_unexplained": "A source is not named, and the case doesn't say so.",
  "check.self_attested_undisclosed": "A member vouched for their own work, and the case doesn't say so.",
  "check.capture_grade_differs": "A document's grade, worked out again, is not the one the case gives.",
  "check.acceptance_incomplete": "Another team's work is used, and it isn't said on what it was accepted.",
  "check.left_out_inconsistent":
    "What the case says was left out or set aside doesn't fit the rest of it: a finding isn't in the case or rests on that very thing, an event stands in the timeline too, or nothing shows that an obligation's law ended.",
  "check.determination_unsupported": "A determination rests on nothing the case shows.",
  "check.determination_overstated": "A determination says more than its findings show.",
  "check.outcome_unsupported": "An outcome is told with nothing that shows it.",
  "check.hour_told": "The case tells at what hour an unnamed source gave something.",
  "check.calculation_not_borne_out":
    "A calculation gives another result than the case says, or uses numbers tied to no source.",
  "check.searched_inconsistent": "What the case says was searched does not fit together.",
  "check.lens_inconsistent": "What the case says of its declared bias does not fit together.",
  "check.machine_drafts_inconsistent": "What the case says of machine drafts does not fit its text.",
  "check.reference_unlisted": "The case points to something it does not list.",
  "check.person_fact_not_quoted":
    "Somebody is named beside their race, sex, age or the like, and no document's own words are cited for them.",
  "check.metadata_missing": "Something every case must state is missing.",
  "check.previous_edition_missing": "The case is a new edition and doesn't name the one before.",
  "check.statement_missing": "One of the statements every case makes about itself is missing.",
  "check.tie_unattested": "A tie is told that nobody vouched for.",
  "check.sentence_framed": "A sentence is framed by the declared bias.",
  "check.claim_not_shown": "A finding gives a quotation, date, figure or name that none of its evidence has.",
  "check.words_not_shown":
    "The title, or what the team says of a contradiction or a calculation, gives a quotation, date, figure or name that the evidence for it doesn't have.",
  "check.sentence_unsupported":
    "A sentence states a fact and cites nothing that shows it: nothing at all, something that isn't there, or only what a member wrote or a question asks.",
  "check.sentence_fact_not_cited": "A quotation, date, figure or name in a sentence is in nothing it cites.",
  "check.said.sentence_fact_not_cited":
    "“{said}”, in a sentence or in words on an act or an outcome, is in nothing cited for it.",
  "check.sentence_contradicted": "A sentence says something other than what the record holds.",
} satisfies CheckerWords;

export const TEAM_COPY = {
  "program.usage":
    "To take a copy:  take <folder> --from <address> --reason <text> [--complete] [--render <format> ...]. To check one:  check <folder> [--fingerprint <fingerprint>]. To put one back:  put-back <folder> --to <address> --reason <text> [--fingerprint <fingerprint>]. To let an administrator in who has no other way:  let-in <handle> --to <address> --reason <text>",
  "verdict.verified": "The copy is whole and unchanged.",
  "verdict.verified_with_remarks": "The copy is unchanged since it was made, with the remarks below.",
  "verdict.not_verified": "The copy is not whole, or was changed.",
  "found.file_altered": "A file is not the one listed: {what}",
  "found.file_missing": "A file is missing: {what}",
  "found.manifest_malformed": "The copy's list of contents is missing or can't be read.",
  "found.form_unknown": "The copy was made by a release this program can't read.",
  "found.kind_unread": "The copy says that it is of a kind this program can't check.",
  "found.manifest_altered": "The list of contents is not the one the fingerprint belongs to.",
  "found.part_fault": "Part of the list of contents is missing or damaged: {what}",
  "found.page_missing": "A page is missing: {what}",
  "found.page_malformed": "A page can't be read: {what}",
  "found.page_altered": "A page is not as it was made: {what}",
  "found.page_misplaced": "A page belongs somewhere else: {what}",
  "found.withheld_carried": "The copy holds something that has to stay out of it: {what}",
  "found.table_unstated": "The copy does not say what became of one part of the record: {what}",
  "found.table_misstated": "The copy says something wrong about one part of the record: {what}",
  "found.table_unread": "One part of the record could not be followed: {what}",
  "found.counts_differ": "A number the copy gives is not what it holds: {what}",
  "found.row_unreadable": "A row can't be read: {what}",
  "found.row_misplaced": "A row stands in the wrong place: {what}",
  "found.file_unlisted": "A file is used and not listed: {what}",
  "found.file_stray": "A file is listed and nothing uses it: {what}",
  "found.text_missing": "A text is missing: {what}",
  "found.text_altered": "A text was changed: {what}",
  "found.history_broken": "The history of something has a gap: {what}",
  "found.signature_fault": "What an administrator signed for this complete copy does not match its signature.",
  "found.sources_misstated": "The locked parts are not listed as the copy says they were made: {what}",
  "found.source_page_missing": "A page of the locked parts is missing: {what}",
  "found.source_page_altered": "A page of the locked parts is not as it was made: {what}",
  "remark.absent_at_source": "A file was already missing when the copy was made: {what}",
  "remark.size_misstated": "A file's size was given wrongly in the record: {what}",
  "remark.table_unexpected": "The copy holds a part this program does not recognize: {what}",
  "remark.table_unsettled":
    "One part of the record kept changing while it was copied. Something in it may be missing or there twice: {what}",
  "remark.table_apart":
    "One part of the record was changed, or may have been, after it was copied and before the copy was finished. Something done then may be in the copy only in part, so look at this part once it is put back: {what}",
  "unchecked.fingerprint_unknown":
    "You gave no fingerprint, so it can't be told whether this is the copy your team took. It is shown with the copy in Civicsmith.",
  "unchecked.signer_unknown":
    "It isn't known whether whoever signed for this complete copy was an administrator of the team, nor whether they signed for this one. Only the team's own list of copies tells both.",
  "unchecked.signature_unjudged":
    "This machine can't check the signature that this complete copy was signed for with, so it isn't known whether it matches. Check the copy on another machine.",
  "unchecked.parts_sealed":
    "The locked parts can't be looked into, so it isn't known what they hold, whose they are, or whether anything stayed out of them.",
  "unchecked.moment_unstated":
    "The copy was made before copies said whether anything was changed while they were taken, so it can't be told whether something is in it only in part.",
  "unchecked.tables_unknown":
    "It isn't known which parts this copy should have, so it can't be told whether one is missing.",
  "refused.unreachable": "Your team's Civicsmith can't be reached. Run this again to go on.",
  "refused.class_refused": "Your team's Civicsmith does not accept this from here. It takes whoever installed it.",
  "refused.reason_malformed": "The reason is empty or too long, or, for a copy, begins with a web address.",
  "refused.readings_unready": "A part of the record can't be read for copying yet.",
  "refused.sources_unready":
    "What is held of your team's sources, and words that may name who gave something, can't all be locked for a complete copy yet. A reduced copy can still be taken.",
  "refused.asking_absent":
    "No complete copy is signed for that can begin now. Ask an administrator of your team to sign for one in Civicsmith, or take a reduced copy.",
  "refused.signer_unaccepted":
    "Whoever signed for this complete copy is no administrator now, or the key they signed with is not approved any more. Ask an administrator of your team to sign for another, or take a reduced copy.",
  "refused.export_unknown":
    "Your team's Civicsmith has no such copy under way. Use an empty folder to begin a new one.",
  "refused.export_ended":
    "This copy can't be taken any further: its time is over, or it was ended before that, as when an administrator withdraws a complete one. Use an empty folder to begin a new one.",
  "refused.files_unavailable": "Your team's files can't be reached just now. Run this again to go on.",
  "refused.manifest_malformed":
    "That Civicsmith can't read this copy's list of contents, and nothing was given to it. The copy itself is unharmed. A Civicsmith of a newer release may read it.",
  "refused.form_unknown":
    "That Civicsmith can't read copies of this form, and nothing was given to it. The copy itself is unharmed. Put it back into a Civicsmith of a newer release.",
  "refused.kind_unread":
    "That Civicsmith can't read copies of this kind, and nothing was given to it. The copy itself is unharmed. Put it back into a Civicsmith of a newer release.",
  "refused.restore_unready": "A part of the record can't be put back yet.",
  "refused.copy_not_empty": "That Civicsmith is not new and empty. Install a new one and put the copy back there.",
  "refused.copy_disturbed": "Something else was written there meanwhile. Begin again with a new, empty Civicsmith.",
  "refused.migration_failed": "The copy could not be brought to that release's form. The copy itself is unharmed.",
  "refused.row_malformed": "A row of the copy can't be put back.",
  "refused.administrator_absent": "Nobody of that handle is an administrator of the team.",
  "refused.other": "Your team's Civicsmith refused to go on, for a reason this program does not recognize.",
  "misfit.table_unknown": "That Civicsmith does not have this part of the record: {what}",
  "misfit.table_newer": "This part of the record comes from a newer release: {what}",
  "misfit.table_not_rebuilt": "This part of the record can't be put back: {what}",
  "misfit.table_only_locked":
    "This is about your team's sources, or about who gave something. It leaves only locked, and the copy holds it unlocked, so the copy can't be put back: {what}",
  "misfit.table_repeated": "The copy names this part of the record twice: {what}",
  "empty.never_leaves": "This will be empty, because it is never copied out: {what}",
  "empty.only_locked":
    "This will be empty, because it is about your team's sources, about who gave something, or about which cover name is whose, and leaves only locked, in a complete copy: {what}",
  "empty.kept_closed":
    "This is about your team's sources, about who gave something, or about which cover name is whose. Whatever of it members locked comes back closed, and each of them opens what they may see: {what}",
  "empty.in_part": "Only some of this will be there: {what}",
  "empty.unstated": "The copy does not say what became of this: {what}",
  "empty.withheld": "This will be empty, because the copy was made without it: {what}",
  "kind.complete":
    "It is a complete copy. What it holds of your team's sources, of the words that may name who gave something, and of which cover name is whose, is locked. It stays closed until the members who locked it open their parts.",
  "kind.reduced": "It is a reduced copy.",
  "lacks.sources": "Who your team's sources are and what is held of them is left out.",
  "lacks.sources_unlocked":
    "Whatever is held of your team's sources, may name who gave something, or says which cover name is whose, is left out where nobody who may see it chose a passphrase in time. This is said of every complete copy. Only the members it concerns are told whether anything was.",
  "lacks.giver_words": "Words that members may read and that may name who gave something are left out.",
  "lacks.waiting_files": "Files still waiting in the inbox are left out.",
  "lacks.earlier_parts": "The locked parts of an earlier copy that was put back are left out, opened or not.",
  "lacks.held_copies":
    "Where a locked copy of something removed stays for a litigation hold, it is left out. Until such a hold ends, keep every Civicsmith that it stood in, even once your team's record is in another. This is said of every copy, hold or none.",
  "lacks.cover_names":
    "Which cover name goes with whose handle is left out. An administrator gives each member one anew after a move. What was sent or published under a cover name goes along as it went out, so whoever compares it with who wrote it may still tell whose it is.",
  "lacks.own_ties": "The ties members declared are left out. Each member declares theirs anew after a move.",
  "lacks.people_contacts":
    "Addresses and other contacts that documents state of people are left out. They are recorded anew after a move, from the same documents.",
  "lacks.standing_questions": "Members' standing questions are left out. Each member sets theirs up anew after a move.",
  "lacks.reminders": "Members' reminders are left out. Each member sets theirs anew after a move.",
  "lacks.security_tools": "The security tools your team connected are left out. They are connected anew after a move.",
  "left_out.private_leads":
    "Leads that members have not shared with a project are left out. Each of these members is told in Civicsmith.",
  "left_out.unstated": "This copy was made before copies said what of members' writing they leave out.",
  "program.folder_unopened": "The folder can't be opened.",
  "program.folder_unwritten": "The folder can't be written to.",
  "program.folder_other": "The folder holds the copy of another Civicsmith. Use an empty one.",
  "program.folder_kind":
    "This folder holds a copy of the other kind than you asked for. To go on with it, run this again with --complete for a complete copy, or without it for a reduced one. To take the kind you asked for, use an empty folder.",
  "program.copy_unreadable": "The copy in this folder can't be read.",
  "program.unconnected":
    "There is no connection to your team's Civicsmith. Check its address, which begins with https://, and that the hosting account's credential is in the variable CIVICSMITH_OPERATOR_TOKEN, or in a file that CIVICSMITH_OPERATOR_TOKEN_FILE names.",
  "program.begun": "The copy {what} has begun. It has to be finished by {ends}.",
  "program.goes_on": "The copy {what} goes on where it stopped.",
  "program.signed": "{what} is named as the administrator who signed for it, with the key {key}.",
  "program.choosing":
    "Members can choose passphrases for this copy until {ends}. Nothing is taken before that. Run this again after it, in the same way.",
  "program.parts_unmade": "The locked parts of the copy are still being made. Run this again in a while to go on.",
  "program.took": "Taken: {what} ({count})",
  "program.taking_again": "Some of the copy has to be taken again, which is done now.",
  "program.parts_other":
    "This copy was finished in another folder, with other locked parts than this folder held. Those held here have been destroyed, and the others can't be taken any more. Use the copy in that folder, or take a new one if it is lost.",
  "program.restless": "The record changes faster than it can be copied. Run this again when less is going on.",
  "program.completed": "The copy {what} is finished.",
  "program.fingerprint": "The copy's fingerprint is {fingerprint}. Compare it with the one shown in Civicsmith.",
  "program.destroyed": "Removed from the record meanwhile, and destroyed in the folder: {what}",
  "program.outdated":
    "Something this copy holds has been removed from the record since. Take a new copy, and destroy this one.",
  "program.parts_unfollowed":
    "The locked parts of this copy may hold something that has been removed from the record since. Civicsmith never tells whether they do, so it isn't known whether this copy is up to date.",
  "program.more": "And {count} more.",
  "program.other": "Your team's Civicsmith answered with something this program does not recognize: {code} ({what})",
  "program.taken":
    "This is the copy {what}, made on {at}. Whatever was removed from the record after that comes back with it.",
  "program.checking_there": "The new Civicsmith is checking the copy {what}.",
  "program.writing": "The new Civicsmith is writing the copy {what}.",
  "program.put_back": "The copy {what} has been put back.",
  "program.enter_again":
    "Passwords, AI sign-ins and signing keys are never copied. Members set new passwords, and the rest has to be entered again.",
  "program.unknown_secrets":
    "After a complete copy, a source from before is recognized there by their secret phrase once a member who may see them has opened their part. After a reduced copy, none is.",
  "program.founder_first": "The founder, {what}, is let in first.",
  "program.may_enter":
    "{what} is an administrator too, whom only you can let in. Do it in the same way afterward, or first if the founder can't be reached. Every administrator is told each time, with the reason you give.",
  "program.let_in":
    "{what} can sign in with this one-time password until {ends}: {password}. Give it to them yourself. It is shown only now. When it is used, any recovery codes they had stop working, and they make new ones once they have signed in.",
} satisfies TeamCopyWords;

export const FEED = {
  "feed.title": "{team}: {title}",
  "feed.stake": "The team's stake, declared since {since}: {stake}",
  "feed.matter_stake": "The team's stake in this matter, declared since {since}: {stake}",
  "feed.matter_stake_untold": "The case does not say whether the team has a stake in this matter.",
  "feed.later_missing": "This team's Civicsmith was put back from a saved copy. Something later may be missing here.",
  "entry.statement": "Statement made elsewhere",
  "entry.response": "Response",
  "entry.response_withdrawn": "Response withdrawn before it was listed",
  "entry.reaction": "Reaction",
  "entry.receipt": "Receipt",
  "entry.new_edition": "New edition published",
  "entry.disclosure": "Disclosure by the team",
  "entry.outcome": "Outcome",
  "entry.withdrawal": "Case withdrawn",
  "entry.document_deletion": "A document of an edition destroyed",
  "entry.copy_deletion": "Copy of a document deleted",
  "entry.standing_granted": "Somebody was given the right to have their responses listed",
  "entry.standing_withdrawn": "Somebody's right to have their responses listed has ended",
  "entry.take_back": "An entry was taken back",
  "entry.taken_back": "{what}, taken back on {byDate} by the entry {by}",
} satisfies FeedWords;

/** The browser tool's own page and manifest. `{team}` is the name a page states and `{origin}` where it is; `{size}`
 *  is the most a copy may hold. A count of what was left out stands beside its word. */
export const BROWSER_TOOL = {
  tool_name: "Civicsmith",
  tool_description: "Give your team the page you are looking at. It reads a page only when you press it.",
  "at.looking": "Looking at this page",
  "at.before": "Give this page to your team",
  "at.cannot": "This page can't be given from here",
  "at.waiting": "Waiting for your team's Civicsmith",
  "at.giving": "Passing the copy to your team's page",
  "at.given":
    "Your team's page has the copy. It is not in the record until you file it there. If you close or reload that page first, give this page again.",
  "at.stopped": "The copy was not given.",
  "waiting.team_page": "Your team's page was opened and has not answered yet.",
  "waiting.sign_in": "Sign in on your team's page to go on.",
  "copy.as_sent": "The file, as its source sends it",
  "copy.as_shown": "The page, as your browser shows it",
  "takes.address": "The page's whole address. Some addresses hold a key to an account.",
  "takes.words_shown":
    "All the words the page shows, down to its end, your own name and messages among them where it shows them.",
  "takes.pictures_and_styles":
    "Its pictures and styles, as far as your browser lets them be read. Some may be missing.",
  "takes.link_addresses": "The addresses its links lead to.",
  "takes.whole_file": "The whole file, with whatever is filled in, noted or hidden in it.",
  "leaves.scripts": "Scripts",
  "leaves.field_entries": "Whatever stands in a field, typed or filled in",
  "leaves.hidden":
    "What the page holds and does not show, such as a closed menu. Open a section first to have it taken.",
  "leaves.other_origins_frames": "Parts shown from other sites",
  "leaves.media": "Sound and video",
  "leaves.parts_unread": "Pictures and parts your browser does not let the tool read",
  "leaves.cookies_and_passwords": "Your cookies, saved passwords and what sites keep in your browser",
  "leaves.other_tabs": "Your other tabs and windows",
  "leaves.history": "What you visited before",
  "left_out.scripts": "Scripts",
  "left_out.field_entries": "Fields, left empty",
  "left_out.hidden": "Parts the page did not show",
  "left_out.other_origins_frames": "Parts shown from other sites",
  "left_out.media": "Sound and video",
  "left_out.parts_unread": "Parts that could not be read",
  "cost.source_sees_your_address": "The site sees your own internet address.",
  "cost.source_sees_your_sign_in": "The site sees who you are signed in as.",
  "cost.record_names_you": "Once you file it, the record says that you captured this.",
  "cost.source_may_be_asked_again":
    "Your browser may ask the site for the file, or for the page's pictures and styles, again. It may also ask for pictures further down the page, from whichever sites they are kept on.",
  "cost.connection_unprotected":
    "This page came over an unprotected connection (http), so somebody between the site and you could have changed it.",
  "cost.file_may_differ":
    "The file is what your browser still holds of it, or what the site answers now. It may differ from what your tab shows, and the tool can't compare the two.",
  "cannot.closed_to_tools": "Your browser lets no tool read this tab.",
  "cannot.address_malformed": "This tab's address is not a web address that can be read.",
  "cannot.address_not_https": "This page's address is not a secure one (https).",
  "cannot.address_not_public":
    "This page's address is not one anybody could open: it names no public site, or carries a sign-in name or password.",
  "cannot.no_web_address": "This tab shows no page of the web, but something such as a file on this device.",
  "cannot.address_too_long": "This page's address is too long to be taken.",
  "cannot.teams_own_page": "This is a page of your team's own Civicsmith.",
  "cannot.private_window": "The tool does not work in a private window.",
  "cannot.not_pressed":
    "The tool looks at a page once for each press. This page of the tool was loaded again or opened without one. Press the tool on the page you want to give.",
  "stopped.page_changed":
    "The tab moved on or its address changed, so nothing was taken. Press the tool again on the page.",
  "stopped.copy_too_large": "The copy would be larger than the tool can pass on.",
  "stopped.file_not_read":
    "The file could not be read again: the site refused, sent something else, or led to another place.",
  "stopped.page_gone":
    "The page was closed or left, stopped answering, or your browser took the tool's access back. To give it, press the tool on it again.",
  "stopped.tool_too_old": "This tool is older than your team's Civicsmith accepts. Update it in your browser.",
  "stopped.no_shared_protocol":
    "The tool and your team's Civicsmith are too far apart in version to work together. Update the tool, or ask an administrator whether your team's Civicsmith needs an update.",
  "stopped.address_not_taken": "Your team's Civicsmith does not take a copy from this address. Its page says why.",
  "stopped.copy_too_slow": "The copy took too long to make.",
  "stopped.window_blocked":
    "Your browser did not let the tool open your team's page. Allow it to open windows, and press the tool again.",
  "stopped.team_silent":
    "Your team's page did not answer. Check that it opens at the address you keep, then press the tool again.",
  "stopped.not_signed_in": "Nobody signed in on your team's page in time.",
  "stopped.window_gone": "Your team's page was closed.",
  "stopped.team_stopped": "Your team's page stopped taking the copy.",
  "stopped.you_stopped": "You stopped it.",
  "failed.no_team_to_keep": "There is no new team on this page to keep.",
  "failed.teams_not_written": "Your browser did not save the change to your teams. They are as they were.",
  "failed.no_copy": "There is no copy here to save any more.",
  "failed.copy_not_written": "Your browser did not save the file. The copy is still here, so you can try again.",
  "part.takes": "What is taken",
  "part.leaves": "What is not taken",
  "part.costs": "What it costs you",
  "part.left_out": "What the copy left out",
  largest: "A copy may hold {size} at most.",
  "team.found": "This page says that it is the Civicsmith of {team}, at {origin}.",
  "team.keep": "Keep this team",
  "team.forget": "Forget this team",
  "team.none_kept":
    "You keep no team yet. Open your team's Civicsmith, press the tool there, and choose to keep it. Then come back to this page.",
  "team.others_kept": "Teams you already keep",
  "team.alike": "You already keep a team of this name at another address. Check which one is yours.",
  "team.any_site_can_say": "Any site can say this. Keep it only if this is the address your team gave you.",
  "act.give": "Give this page",
  "act.stop": "Stop",
  "act.save_copy": "Save the copy to this device",
  "act.save_it_yourself":
    "You can still save the page or file yourself, and add it in your team's Civicsmith as you add any file.",
} satisfies ToolWords;
