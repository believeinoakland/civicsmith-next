// The format's fixed words. They stand inside signed bytes and inside pages a stranger makes again and compares, so
// once a case is published in a format no word of that format changes: another wording is another format, with a table
// of its own beside this one.

import type { FixedWordKey, Say, WordsFormat } from "../contract.ts";

const WORDS_1: Readonly<Record<FixedWordKey, string>> = {
  "section.what_changed": "What changed in this edition, and why",
  "section.claims": "The claims",
  "section.account": "The account",
  "section.about": "What this case is about",
  "section.stakes": "What this team has at stake",
  "section.left_out": "What was left out",
  "section.findings": "The findings",
  "section.accepted_work": "Other teams' findings this case accepts",
  "section.determinations": "The acts set beside rules",
  "section.outcomes": "What came of it",
  "section.materials": "The documents and observations",
  "section.calculations": "The calculations",
  "section.timeline": "The timeline",
  "section.actions": "What the team did about it, outside",
  "section.searched": "What was searched",
  // canon:4vszy2 — The published page shows "The lens this case was produced under"
  "section.lens": "The lens this case was produced under",
  "section.contradictions": "Contradictions disclosed",
  "section.people": "The people named",
  "section.ties": "The ties of those who signed or worked on this case",
  "section.strength": "Strength",
  "section.thinking": "The project's own thinking",
  // canon:c5ryvs — A published case holds two kinds of content, each marked as what it is: what is based on facts, and opinion
  "section.comments": "Reviewers' comments: their own views, and not what this case shows",
  "section.related_work": "Related work",
  "section.method": "How grades are worked out",
  "section.how_to_check": "How to check this case yourself",
  "section.empty": "This case states nothing here.",

  "statement.says": "What the case says",
  "statement.why_this_subject": "Why this subject",
  "statement.scope": "Its scope",
  "statement.left_out": "What was left out, and why",
  "statement.acknowledgment": "The publisher's acknowledgment",
  "statement.what_changed": "What changed in this edition, and why",

  "role.relied_on": "Relied on: the case rests on this finding",
  "role.supporting": "Supporting: the case does not rest on this finding",
  "leg.supports": "supports the claim",
  "leg.cuts_against": "cuts against the claim",
  "leg.needed": "needed, in no set of reasons",
  "axis.capture": "capture",
  "axis.connection": "connection",
  "axis.testimony": "testimony",

  "travels.whole": "Carried whole in the case file.",
  "travels.photo_copy": "Carried as a copy, without the camera's details. The original is not in the case file.",
  "travels.cleaned_copy":
    "Carried as a copy cleaned of its hidden details. The original, its text and anything it came in are not in the case file.",
  "copy.nothing_to_clean":
    "Carried as the member supplied it, since it held no hidden details to clean. Its text and anything it came in are not in the case file.",
  // canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address in one that wasn't public
  "travels.covered_copy":
    "Carried as a copy in which something is covered. The original, and anything it came in, are not in the case file.",
  "copy.covered.home_address": "Covered: the house number and street of a person's home. A case does not publish them.",
  "copy.covered.phone_number":
    "Covered: a person's telephone number. This team's cases do not publish a person's telephone number.",
  "copy.own_text":
    "The text carried with it is the copy's, with a mark where something is covered. A part of it that might still tell what is covered is left out.",
  "copy.no_text":
    "Its text is not in the case file, so words quoted from it can be checked only by reading the copy itself.",
  "copy.left_out": "The copy also leaves out what could hold the same out of sight: {parts}.",
  "copy.left_out.earlier_versions": "earlier saved versions of the file",
  "copy.left_out.file_details": "details of the file or of a picture in it",
  "copy.left_out.program_data": "data a program keeps for itself",
  "copy.left_out.attached_files": "files attached to it, or carried in it as a saved web page's pictures are",
  "copy.left_out.active_content": "scripts and other actions",
  "copy.left_out.signatures": "digital signatures",
  "copy.left_out.thumbnails": "small pictures of its pages",
  "copy.left_out.text_descriptions": "words that describe the page to those who can't see it",
  "copy.left_out.drawings": "drawings beside what is covered",
  "copy.left_out.notes": "notes beside what is covered",
  "copy.left_out.links": "links beside what is covered",
  "copy.left_out.tracked_changes": "the log of changes",
  "copy.left_out.whole_cells": "whole cells of a sheet, and results of its formulas, that could tell what is covered",
  "copy.left_out.chart_values": "values a chart kept",
  "copy.left_out.fonts": "letters of its fonts",
  "copy.left_out.hidden_words": "hidden words that may repeat what is covered",
  "travels.fingerprint": "Not included: only its fingerprint, origin and archived copy are stated.",
  "travels.register_extract":
    "Not included: it is a file the team keeps of a public register's rows. Each row relied on is given here as an extract, and the file it was read from is named by its fingerprint, or the case says why that is not stated. To check past the extract, get that file from its source.",
  "register.row": "Line {line} of a file of the register {name}, published by {source}, at {address}",
  "register.cell": "{heading}: {written}",
  "register.cell_emptied": "{heading}: emptied as the file arrived, and not shown",
  "register.left_out": "Columns left out as the file arrived: {headings}",
  "register.came.served":
    "The file was read from {address}, at {at}. Its source says that it was last changed: {changed}",
  "register.came.given": "The file was given to a member, at {at}. Where they say it is published: {published}",
  "register.address_removed": "an address since removed from the team's record",
  "register.inside": "It is the file {inside} of an archive.",
  "register.digest.file": "SHA-256 of the whole file, {bytes} bytes: {sha256}",
  "register.digest.file_in_archive": "SHA-256 of that file, taken out of its archive, {bytes} bytes: {sha256}",
  "register.digest.answer": "SHA-256 of the source's whole answer, {bytes} bytes: {sha256}",
  "register.digest.not_stated":
    "The SHA-256 of the source's whole answer, and its size, are not stated: what was left out of it could be worked out from them by trying.",
  // canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
  "register.digest.removed":
    "The SHA-256 of the file, and its size, are not stated: the document that the team held the file as has been removed from its record.",
  "register.standing.stands": "The row stood in the register when it was last read.",
  "register.standing.gone": "The row is gone from the register, as of {since}.",
  "register.standing.not_found": "The row was looked for in the register again and not found, as of {since}.",
  "register.standing.not_read": "The row has not been looked for again since {since}.",
  "register.later_version":
    "The register has since read otherwise for this row, and the team holds that later version.",
  // canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
  "register.use_limit": "Limit on the use of this row, by {law}: {words}",
  "travels.private_list":
    "Not included, and nothing is quoted from it: it lists private persons with their race, sex, age or the like, or is a register that somebody gave, and it isn't known to have been public. No finding rests on it alone.",
  "travels.passages_only":
    "Not included, because its text is not known to be free to publish ({access}). This case states how it is cited, its fingerprint and the passages relied on. It is cited as {cited_as}. To read it: {how_to_read}",
  "access.free": "free to read and to publish",
  "access.reading_room": "read only in a reading room",
  "access.paywalled": "sold, or behind a paywall",
  "access.undetermined": "how it may be had is undetermined",

  "binding.binds": "It binds {body}: {because}",
  "binding.benchmark": "It is a benchmark, not binding on {body}: {because}",
  "binding.undetermined": "Whether it binds {body} is undetermined: {because}",

  "office.office": "A finding against {office}",
  // canon:wbsmnh — A finding against an office names what the office is measured against
  "office.criteria": "Criteria, what was to be done, by a rule or a duty that the team says applied: {says}",
  "office.condition": "Condition, what was done: {says}",
  "office.cause": "Cause: {says}",
  // canon:nh6ewp — The published form of an obligation-against-act finding
  "office.cause_not_established": "Cause: cause not established.",
  "office.effect": "Effect: {says}",
  "office.recommendation": "Recommendation, which is an opinion: {says}",

  "lens.scrutiny": "A source this team checks more closely before relying on it",
  "lens.inference": "An inference this team allows or refuses to draw",
  "lens.pattern": "A pattern this team has evidence an institution or source follows",

  "credit.team": "a member, credited to the team",
  "credit.project": "a member, credited to the project",
  // canon:31kwke — Attribution level
  "credit.cover": "{name}, a member's cover",
  "credit.name": "{name}, a member's handle",

  "recomputed.agrees": "Recomputed when this case was prepared, and the result agreed.",
  "recomputed.differs": "Recomputed when this case was prepared, and the result differed from the one stated.",
  "recomputed.unbound": "Not recomputed when this case was prepared: an input it names could not be bound.",
  "workbook.agrees": "When this case was prepared, every input cell of the workbook held what its source holds.",
  "workbook.differs":
    "When this case was prepared, some input cells of the workbook held other than their source holds.",
  "workbook.unbound": "When this case was prepared, some input cells of the workbook were tied to no source.",
  "binding.table":
    "Cells {range} of sheet {sheet} are tied to cells {input_range} of input {input}, counting its field names as row 1 and its first field as column A.",
  "binding.figure": "Cells {range} of sheet {sheet} are tied to input {input}.",
  "binding.agreed": "They held the same when this case was prepared.",
  "binding.differed": "They differed when this case was prepared.",
  "recompute.agrees":
    "Its formulas were recomputed at {at} by the engine this team's Civicsmith runs, {name} {version}, and the values agreed.",
  "recompute.differs":
    "Its formulas were recomputed at {at} by the engine this team's Civicsmith runs, {name} {version}, and some values differed.",
  "recompute.partial":
    "Its formulas were recomputed at {at} by the engine this team's Civicsmith runs, {name} {version}. The values it could compute agreed, and some it could not compute.",
  // canon:40mtmb — A workbook the engine cannot recompute is recorded and disclosed as "not recomputed here", with the reason
  "recompute.not_recomputed_here": "Not recomputed here, as of {at}: {why}",
  "recompute.no_worker": "this team's Civicsmith had no spreadsheet engine turned on.",
  "recompute.worker_refused": "the engine this team's Civicsmith runs could not read the file.",
  "recompute.over_bound": "the file is larger than the engine this team's Civicsmith runs will take.",
  "recompute.agreement":
    "That engine's measured agreement with another: {cells} of cells and {workbooks} of workbooks, measured on {measured_on}.",
  "recompute.not_measured": "That engine's agreement with another has not been measured.",
  // canon:daq5hh — Every statement of a recompute discloses the engine and version, its measured agreement, and "open it in any spreadsheet program"
  "recompute.open_anywhere": "Open it in any spreadsheet program.",
  "kind.count": "Its kind: a count.",
  "kind.total": "Its kind: a total.",
  "kind.share": "Its kind: a share of a whole.",
  "kind.ratio": "Its kind: a ratio of two amounts.",
  "kind.difference": "Its kind: a difference between two amounts.",
  "kind.comparison": "Its kind: a comparison of two amounts.",
  "kind.span": "Its kind: the time between two dates.",
  "kind.unit_cost": "Its kind: the cost of one unit.",
  "kind.budget_against_actuals": "Its kind: what was budgeted against what was spent.",
  "kind.ranking": "Its kind: a ranking.",
  "kind.estimate": "Its kind: an estimate from a sample drawn.",
  "kind.target": "Its kind: whether a target was met.",
  "kind.outcome_share": "Its kind: how often each outcome was reached.",
  "kind.consistency": "Its kind: how alike cases were decided.",
  "kind.before_after": "Its kind: what changed after a rule changed.",
  "kind.reasons_missing": "Its kind: how often no reason was given.",
  "kind.reasons_repeated": "Its kind: how often the same reason was repeated.",
  "kind.waiver_share": "Its kind: waivers as a share of all acts.",
  "kind.none": "Its kind is not recorded.",
  // canon:9aeeeh — A second member's check is optional and disclosed, and the author cannot check their own workbook
  "second_check.agrees": "A second member of the team checked the workbook at {at}, and agreed with it.",
  "second_check.disagrees": "A second member of the team checked the workbook at {at}, and disagreed with it.",
  "second_check.could_not_check": "A second member of the team set out to check the workbook at {at}, and could not.",
  "second_check.none": "No second member of the team checked the workbook.",
  "comparison.lower": "lower",
  "comparison.equal": "equal",
  "comparison.higher": "higher",
  "uncounted.division_by_zero": "what it is divided by is zero",
  "uncounted.divisor_spans_zero": "what it is divided by may be zero",
  "uncounted.approximate_unsettled": "an approximate figure settles no comparison",
  "uncounted.readings_overlap": "the two figures may be the same or not",
  "uncounted.cell_empty": "a cell is empty",
  "uncounted.cell_mistyped": "a cell does not read as what its column holds",
  "uncounted.locale_ambiguous": "a number may be read in two ways",
  "uncounted.condition_undecided": "whether the row meets the condition cannot be told",
  "uncounted.range_unordered": "a range cannot be placed in the order",
  "uncounted.time_undetermined": "the dates could not be counted or compared",
  "weekday.sun": "Sunday",
  "weekday.mon": "Monday",
  "weekday.tue": "Tuesday",
  "weekday.wed": "Wednesday",
  "weekday.thu": "Thursday",
  "weekday.fri": "Friday",
  "weekday.sat": "Saturday",
  "uncounted.resolver_absent": "nothing was given to read the identifiers by",
  "uncounted.identifier_unresolved": "the identifier is not one of its kind",
  "uncounted.crosswalk_unmatched": "the table that matches the two holds no match",
  "uncounted.total_undetermined": "some of the rows it is over are undetermined",
  "uncounted.input_undetermined": "what it is worked out from is undetermined",
  // canon:rwz6hm — A coarser figure is never turned into finer ones
  "left_out_of_period.period_crosses_edge": "its own period runs past the edge of the one asked for",
  "left_out_of_period.period_coarser": "its own period is longer than the one asked for",

  "inert.no_grade": "counts for nothing here: it has no grade on this axis",
  "inert.not_established": "counts for nothing here: the record cannot tell how it was established",
  "inert.hunch": "counts for nothing: it is a hunch",
  "inert.beneath_unrated": "counts for nothing here: the finding it rests on is unrated on this axis",
  "inert.uncorroborated":
    "counts for nothing here: it rests on the word of a member credited only to the team or the project, or on a source not named, for whom no member this case names vouches and whose document nothing shows to be genuine, and nothing independent bears it out",
  "inert.set_aside": "counts for nothing: a declared bias statement set it aside",
  "undetermined.depth_reached":
    "undetermined: the findings beneath it go too deep to follow, or rest on each other in a circle",
  "undetermined.unread": "undetermined: what it rests on could not be read",
  "undetermined.inherited": "undetermined: what it rests on is itself undetermined on this axis",
  "undetermined.bound_unknown": "undetermined: the record cannot tell something its grade is bounded by",

  "grounds.not_asked": "There are fewer than two sets of reasons, so whether they share an origin was not asked.",
  "grounds.independent": "The sets of reasons share no origin.",
  "grounds.shared": "Some of the sets of reasons share an origin.",
  "grounds.undetermined": "Whether the sets of reasons share an origin is undetermined.",
  "grounds.asserted_enough": "Set of reasons {ground}: enough by itself, as asserted by {credit} at {at}.",
  "origin.document": "a document",
  "origin.capture": "a capture",
  "origin.address": "a web address",
  "origin.event": "an event",
  "origin.person": "a person",
  "origin.issuer": "the office or body that issued the document",
  "origin.table": "a table",
  "origin.calculation": "a calculation",
  "origin.standard": "a standard",
  "origin.obligation": "an obligation",
  "origin.not_stated": "something this case may not state",

  // canon:c5ryvs — A published case holds two kinds of content, each marked as what it is: what is based on facts, and opinion
  "sentence.opinion": "Opinion of the author: {text}",
  "sentence.question": "A question, which states nothing: {text}",
  "sentence.own_reason": "The team's own reason: {text}",
  "kinds.two":
    "This case holds two kinds of content. An opinion, a question, a comment or a reason is marked as one: it is its author's own, and the evidence isn't said to show it. Nor is it said to show a bias that the team declares, what is opened of the project's own thinking, or a suggestion that was set aside, each of which is told as what it is. All else is stated as fact, on what the case gives for it.",
  // canon:1ps0f1 — Civicsmith checks the marking of facts and opinions in a case, and then its publisher confirms it
  "kinds.whose":
    "The opinions and the questions are those of the publisher: {publisher}. Before signing, the publisher confirmed how each part is marked.",

  "level.meaning": "Meaning",
  "level.content": "Content",
  "level.documents": "Documents",
  "level.internet": "The open internet",
  "searched.searched": "searched",
  "searched.partial": "searched in part",
  "searched.never_looked": "never looked",
  "searched.undetermined": "undetermined",
  "searched.no_subjects": "no subjects, which is not coverage",
  "searched.counts":
    "Subjects: {subjects}. Looked at: {looked}. Never looked at: {never_looked}. Undetermined: {undetermined}. Unidentified: {unidentified}. Last looked at: {last_looked}.",

  // canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
  "accepted.recreated": "Recreated",
  "accepted.recreated_in_part": "Recreated in part",
  "accepted.missing": "What was missing: {missing}",
  "accepted.open_issues": "Flagged on it and still open: {issue}",
  // canon:bdshj6 — A package from another team proves integrity, not authorship
  "accepted.shown_theirs": "This edition is shown to be that team's: a key on the team's own page signed it.",
  "accepted.not_shown_theirs": "This edition names that team and is not shown to be theirs.",
  "accepted.unconfirmed": "Not confirmed: {what}",

  "person.act": "named for a documented act that bears on a finding",
  "person.position": "named for a position that bears on a finding",
  "person.tie": "named for a tie that bears on a finding",
  "person.interest": "named for an interest that bears on a finding",
  "person.consent": "named with their consent",
  "person.already_public": "named because this is already public",
  "person.private_party": "a private party",
  "source.published_it": "they published it",
  "source.gave_it": "it gave the document to the team",
  "source.consent": "named with their consent",
  "source.already_public": "already public: {citation}",

  "ties.none_undeclared":
    "{credit} attested at {at} that they have no undeclared tie, one to a vendor in this case's money facts included.",
  "ties.disclosed": "Tie disclosed by {credit} at {at}: {tie}",
  "ties.none_listed": "{credit}, who does not sign this case, is listed at {at} with no tie disclosed.",

  "page.notice": "{team} · Case {case} · Edition {edition} · Case document SHA-256 {document}",
  point_of_contact: "Point of contact: {address}",

  "effect.lowered": "Bias statement {statement} lowered its {axis} grade to {letter}.",
  "effect.excluded": "Bias statement {statement} set this leg aside.",
  "effect.inference_refused": "Bias statement {statement} refused the inference this leg makes.",

  // canon:wg1gr8 — The timeline of the case's findings is fixed at signing, and keeps what they did apart from what we did
  "timeline.they_did": "What they did",
  "timeline.we_did": "What we did",
  "action.act": "Done: {what}",
  "action.escalation": "A step of an escalation: {what}",
  "action.evidence_seeking": "Asked for as evidence, and no step of an escalation: {what}",
  // canon:nnqd0j — A published record of actions shows "stopped pursuing" with its date, the reason staying inside
  "action.stopped_pursuing": "Stopped pursuing: {what}",
  "action.reason": "Why: {reason}",

  // canon:16nmcn — Determination
  "determination.no_strength":
    "Each is what a member of this team determined of one act of an office, from the findings named with it. It is judged against each norm by itself, and no outcome is made of several. A determination has no grade of its own, and no finding of this case rests on one.",
  "determination.act": "{office}: {what}. When: {when}",
  "determination.act_more": "Of what it concerned, and of the others who took part, not named above: {names}",
  // canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
  "determination.number_from": "The number {number} stands in: {paper}",
  "determination.number_unnamed": "The number {number} stands in a document that isn't named here.",
  // canon:7qve85 — The determination judges the office's duty, and the people who acted are recorded as its actors
  "determination.acted_by": "Decided, signed or carried out by: {names}. The duty was the office's.",
  "determination.on.this_case": "Rests on {finding} of this case",
  "determination.on.published": "Rests on finding {finding} of published case {case}, edition {edition}",
  // canon:hy2tqr — Everything resting on accepted findings names them, with that team's identity and declared stake
  "determination.on.accepted":
    "Rests on finding {finding} of case {case}, by another team, {team}, edition {edition}, published on {published}, which this team accepted",
  "determination.its_claim": "Its claim: {claim}",
  "determination.their_stake": "That team declares a stake: {says}",
  "determination.their_stake_none_declared": "That team declares no stake.",
  "determination.their_stake_not_read": "Whether that team declares a stake could not be read.",
  "determination.norm": "Against {title} ({norm}), cited as {cited_as}: {outcome}",
  "determination.norm_portion": "Against {title} ({norm}), cited as {cited_as}, the portion {portion}: {outcome}",
  "determination.compliant": "compliant",
  "determination.noncompliant": "noncompliant",
  "determination.unclear": "unclear",
  // canon:k1g17w — A determination reads each norm it names as in force at the date of the act
  "force.in_force": "It was in force on the date of the act: {because}",
  "force.undetermined": "Whether it was in force on the date of the act is undetermined: {because}",
  "determination.asked": "What it asked: {says}",
  "determination.done": "What was done: {says}",
  "determination.done_not_shown": "What was done is not shown by the record.",
  "determination.question": "Left open: {question}",
  // canon:nh6ewp — The published form of an obligation-against-act finding
  "determination.cause": "Why it happened: {says}",
  "determination.cause_not_established": "Why it happened: cause not established.",
  "determination.made_by": "Determined by {credit} at {at}",
  "determination.of_rules":
    "Each is one act of an office and the rules set beside it. The evidence decides whether a rule was followed, and Civicsmith states what the evidence shows, for each rule by itself. No member chose or worded an outcome. It has no grade of its own.",
  "determination.set_by": "{credit} set this act beside these rules at {at}.",
  "determination.effect": "What came of it: {says}",
  "determination.effect_not_stated": "What came of it is not stated.",
  // canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
  "determination.came_of.undone":
    "What came of it: the office undid the act. Its own document of {on}, by the team's word, shows it ({outcome}).",
  "determination.came_of.cure": "What came of it: another act of the office followed {cited_as} ({outcome}).",
  "determination.came_of.cure_order_not_shown":
    "What came of it: another act of the office followed {cited_as}. The dates this case gives do not show that it came after this one, and that it did is the team's word ({outcome}).",
  "determination.came_of.alike":
    "What came of an act told in the same words as this one, which may be another act, is stated in {outcome}.",
  "determination.came_of.harm_addressed":
    "What came of it where {cited_as} was not followed: harm that was addressed ({outcome}).",
  "force.not_in_force": "It was not in force on the date of the act: {because}",
  // `ui/published` says each of these again, letter for letter, by the words `screen.published.*` of `edge/words`: with one
  // changed here, change it there.
  "rule.named": "{title} ({norm}), cited as {cited_as}",
  "rule.named_portion": "{title} ({norm}), cited as {cited_as}, the portion {portion}",
  "rule.words": "Its words: {words}",
  "rule.words_not_given": "Its words are not given here.",
  "rule.states": "Civicsmith states what the evidence shows: {says}",
  // canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
  "rule.part": "It speaks of {speaks_of}. Not looked at: {not_looked_at}.",
  "rule.whole": "It speaks of all that the rule asks.",
  "rule.before.followed": "In edition {edition} this read: followed.",
  "rule.before.not_followed": "In edition {edition} this read: not followed.",
  "rule.before.asked_nothing": "In edition {edition} this read: the rule asked nothing of this act.",
  "rule.before.undetermined": "In edition {edition} this read: undetermined.",
  "rule.before.no_measure": "In edition {edition} this read: the rule gives no measure.",
  "rule.none.no_list": "Civicsmith states no outcome here: it has published no list of questions for this rule.",
  "rule.none.other_wording":
    "Civicsmith states no outcome here: its list of questions is for another wording of this rule.",
  "rule.none.other_body":
    "Civicsmith states no outcome here: its list of questions for this rule isn't known to be for this office.",
  "rule.none.other_citation":
    "Civicsmith states no outcome here: the citation given here doesn't lead to its list of questions for these words.",
  "rule.none.overridden":
    "Civicsmith states no outcome here: another rule took the place of this one that day ({by}), and the list doesn't speak of it.",
  "rule.none.words_unread": "Civicsmith states no outcome here: the rule's words couldn't be read.",
  "rule.none.unread": "Civicsmith states no outcome here: a document tied to the act hasn't been read yet.",
  "rule.none.removed": "Civicsmith states no outcome here: something was permanently removed.",
  "rule.none.held_back": "Civicsmith states no outcome here: the team holds something it can't publish.",
  "rule.left_out_against":
    "Left out of this case by its owners, though it points the other way: what Civicsmith states of this act by {cited_as}.",
  "rule.left_out_others":
    "Something that bears on a claim of this case was left out of it, and may point the other way.",
  "left_out.evidence":
    "Against finding {finding}: {thing}. Somebody on the team once connected it to this question as evidence against the finding. This case doesn't set it against the finding.",
  "left_out.by_ai": "An AI suggested this against finding {finding}, and the team set it aside:",
  "left_out.by_member": "A member of the team suggested this against finding {finding}, and the team set it aside:",
  "left_out.claims": "It claims: {claim}",
  "left_out.says": "{thing}. The suggestion says of it: {says}",
  "left_out.reason": "The reason given for setting it aside: {reason}",
  "left_out.no_reason": "No reason was given for setting it aside.",
  "left_out.published": "A finding of the published case {case}, edition {edition}: {address}",
  "left_out.event": "Left out of the timeline by its owners, though it bears on a claim of this case: {when}: {what}",
  "left_out.end":
    "Leg {leg} of finding {finding} rests on an obligation whose law or order ended. What shows that isn't in this case: {thing}.",
  "left_out.others_aside": "Something suggested against a claim of this case was set aside.",
  "rule.requires": "The rule says: {requires}",
  // canon:1g7jyk — A case may describe the words of a law that are left open, and what an office did under them
  "rule.open": "The team says that these words of the rule leave open what they ask: {words}",
  "rule.open.whose":
    "What stands here on these words is stated by the team. It is not Civicsmith's statement, and does not say whether the rule was followed.",
  "rule.open.can_be_read": "A way in which they can be read: {says}",
  "rule.open.written_by": "Who wrote the rule: {says}",
  "rule.open.did": "What the office did under them: {says}",
  "rule.open.office_reads": "How the office reads them: {says}",
  "rule.open.gained": "Who gained by what was done: {says}",
  "rule.open.bore": "Who bore the cost of it: {says}",
  "rule.open.no_reading": "It is not said here how the office reads these words.",
  "rule.open.unsettled":
    "The team says that, on {day}, its record held no binding text or court decision that settles these words.",
  "rule.question": "Asked: {asks}",
  "rule.quote": "From the rule's words: {quoted}",
  "rule.open_way": "The list leaves this open: {way}",
  "rule.reads.yes": "The evidence shows that it is so.",
  "rule.reads.no": "The evidence shows that it isn't so.",
  "rule.reads.not_known": "The evidence can't tell.",
  "rule.reads.day_only": "The evidence gives a day.",
  "rule.nothing_laid": "No document was laid before this question.",
  "rule.laid": "{calls}, {document}",
  "rule.source_unnamed": "Its source is not named.",
  "rule.had_from_body": "This copy was had from the body itself.",
  "rule.had_handed": "The team says that it was given this paper on {day}, by: {from}",
  "rule.read_at": "Read in {document}, at {place}, labeled {label}: {quoted}",
  "rule.read_by_machine":
    "Read by a machine in {document}, at {place}, labeled {label}, and checked by nobody: {quoted}",
  "rule.exact_place": "To check it, look at {place}.",
  "rule.laid_day": "For its day:",
  "rule.laid_votes": "For the count:",
  "rule.laid_marks": "For what kind of document it is:",
  "rule.laid_elsewhere": "Also in that document:",
  "rule.laid_sums": "Every sum of money in that document:",
  "rule.sum_said": "The sum just named is another one, in the team's words: {says}",
  "rule.dated": "It gives {day} as its own day:",
  "rule.copy_taken": "No day is given here as this document's own; its copy was taken on {day}.",
  "rule.undated": "No day is given here as this document's own.",
  "rule.through.unchecked": "Some of its pages were read by a machine and checked by nobody.",
  "rule.through.part": "Not every page of it was read.",
  // canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
  // canon:yt47r5 — A detail about a source is shown only by consent or if already public
  "rule.not_counted.says_nothing": "Nothing that answers the question was read there.",
  "rule.not_counted.not_from_body": "It isn't counted: it isn't shown that this copy came from the public body itself.",
  "rule.not_counted.days": "It isn't counted: it doesn't surely speak of every day asked for.",
  "rule.not_counted.unsettled": "It isn't counted: as things stand, it doesn't settle the question.",
  "rule.outranked": "Another document counts before this one.",
  "rule.looked": "Looked through: {record}",
  "rule.looked_for": "Looked for: {term}",
  "rule.looked_listed": "{calls}, {document}, tells its days from {from} to {to}",
  "rule.looked_year": "It names its year:",
  "rule.looked_day": "{day}: {calls}, {document}",
  "rule.looked_not_held": "Not held: {days}",
  "rule.looked_named": "It names the act there:",
  "rule.keeper": "Whoever keeps the record wrote it: {calls}, {document}",
  "rule.left_out.another_act":
    "A member left {document} out of this question as being about another act, saying: {says}",
  "rule.left_out.other_kind":
    "A member left {document} out of this question as being of no kind that it takes, saying: {says}",
  "rule.left_out.says_nothing":
    "A member left {document} out of this question as saying nothing of what is asked, saying: {says}",
  "rule.act_day": "By the documents, the act was on {first}:",
  "rule.act_days": "By the documents, the act was on a day from {first} to {last}:",
  "rule.act_undated": "Civicsmith couldn't read the day of the act surely in any passage that dates it here.",
  "rule.corrected_days": "The team corrects the calendar for these days, so nothing is counted over them: {days}",
  "rule.by_list":
    "Worked out by list {list}, version {version} ({sha256}), with the calendar of {place} ({place_sha256}). Both are in the case file, and anybody can work it out again.",
  "rule.teams_word":
    "These are the team's word: that the rule stood so; that the office belonged that day to the body whose records the questions ask for; that each document is about this act or about another, and of the kind said; that the days read are the ones meant; that a sum of money said to be another one is; that a record was read through, and words that a machine read were checked; that a copy was had from the body itself, or was given to the team by it, or an unnamed source's document is genuine, where that is said; and that the team holds nothing else by which a question would read otherwise.",
  "against.had_to_follow": "Against: {office}. What it had to do, by {cited_as}: {words}",
  "against.compared_with": "Against: {office}. Compared with {cited_as}, and not as something it had to do: {words}",
  "against.condition": "What was done: {what}",
  // canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
  "outcome.success": "{on}. A change for the better: {says}",
  "outcome.harm_addressed": "Harm that came of it was addressed: {says}",
  "outcome.cure": "The rule was followed later: {says}",
  "outcome.undone": "The office undid the act: {says}",
  "outcome.recorded": "A member recorded this on {on}.",
  "outcome.carried_by": "Carried into this case by {credit} at {at}",
  "outcome.breach": "The rule that was not followed: {judged}",
  "outcome.cured_by": "The later act: {judged}",
  // canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
  "outcome.undone_by": "The office's own document of {on}, by the team's word, says:",
  "outcome.undone_dated": "It gives its day here:",
  "outcome.undone_is_not":
    "This is the act undone, not the rule followed, and it says nothing of whether the harm was put right. That the document is the office's own, and is about this act, is the team's word.",
  "outcome.order_not_shown":
    "The dates this case gives do not show that this act came after the one by which the rule was not followed. That it did is the team's word.",
  "outcome.judged": "determination {item}, {office}: {what}; against {title} ({norm})",
  "outcome.judged_portion": "determination {item}, {office}: {what}; against {title} ({norm}), the portion {portion}",
  // canon:esbb23 — Whether each part of a consequence is addressed is a member's reasoned statement with evidence, never a percentage
  "outcome.how.remedied": "How it was addressed: remedied.",
  "outcome.how.mitigated": "How it was addressed: mitigated.",
  "outcome.how.compensated": "How it was addressed: compensated.",
  "outcome.how.acknowledged": "How it was addressed: acknowledged.",
  "outcome.how.cannot_be_undone": "How it was addressed: it cannot be undone.",
  "shown.by": "Shown by: {shown}",
  // canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
  "shown.not_carried": "something in the team's record that this case does not carry",

  // canon:pnhs15 — Evidence packages are classified in three risk tiers, undetermined where no member stated one
  "risk.file_freely": "Risk class of filing on this evidence: file freely.",
  "risk.file_with_caution": "Risk class of filing on this evidence: file with caution.",
  "risk.not_without_counsel":
    "Risk class of filing on this evidence: do not file without counsel. The evidence is published here, and templates for filing are not.",
  "risk.undetermined": "Risk class of filing on this evidence: undetermined, since no member stated one.",
  "stake.team": "This team declares a stake, since {since}: {says}",
  "stake.team_none": "This team has declared no stake.",
  "stake.matter": "It declares a stake in this matter, since {since}: {says}",
  "stake.matter_none": "It has declared no stake in this matter beyond that.",

  // canon:681g39 — On the public page each finding opens with its role and the project's bar, then its grades against the bar
  "strength.two_never_one": "A case has two strengths, never one.",
  "strength.unrated": "unrated",
  "strength.undetermined": "undetermined",
  "bar.none_on_axis": "No bar is set on {axis}.",
  "bar.none": "This project declares no bar.",

  // canon:wf89sa — Only the source's identity is withheld, labeled "Withheld" with the reason
  "source.withheld": "Withheld: {reason}",
  // canon:yt47r5 — A detail about a source is shown only by consent or if already public
  "source.unnamed": "an unnamed source. Withheld: {reason}",
  "source.address_untold":
    "Where it came from and any archived copy are not told: either could help to tell who the source is.",
  "source.relayed": "This account relays somebody who asked not to be named. Withheld: {reason}",
  // canon:0ntazy — A confidential source's grade in a published case cannot equal a named source's
  "source.marked": "source withheld",
  // canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
  "source.knows": "How the source knows: {words}",
  "source.knows_not_safe_to_say": "How the source knows is not said, because it is not safe to say.",
  "source.vouched": "{credit}, knows who the source is and vouches for them.",
  "source.vouched_by_nobody": "Nobody on the team who knows who the source is vouches for them.",
  "source.supported": "Independent evidence in the findings that rest on it supports it: {legs}",
  "source.supported_by_nothing": "Nothing independent in the findings that rest on it supports it.",
  "source.supported_by_genuine":
    "What shows this document to be genuine is itself independent evidence. Nothing else independent in the findings that rest on it supports it.",
  // canon:qbvmsv — A withheld source's document counts one letter lower in a published case, unless it is shown independently to be genuine
  "source.genuine_issuer": "Shown independently to be genuine by the office that issued it, {who}: {how}",
  "source.genuine_public_copy": "Shown independently to be genuine by a copy from a public source, {who}: {how}",
  "source.genuine_other": "Shown independently to be genuine by {who}: {how}",
  "source.genuine_not_shown":
    "Nothing independent shows this document to be genuine, so what rests on it is graded lower, as the grading method says.",
  // canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
  // canon:jnt858 — A co-attested Grade B is sufficient to publish
  "capture.grade": "Capture grade: {grade}",
  // canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
  "capture.cut_from_served":
    "This file was cut from an archive file that came from a web address. What is said here of a public archive's copy, and of an address, is of that archive file, and not of this one by itself.",
  // canon:mwv4q5 — A timestamp proves the capture existed at the claimed instant
  "capture.co_attested_timestamp":
    "Co-attested by a timestamp: an authority outside the team shows that this copy existed by then. It shows nothing of how the copy was obtained.",
  "capture.co_attested_timestamp_container":
    "Co-attested by a timestamp of the archive file that it was taken from, which is carried with it: an authority outside the team shows that the archive file existed by then, with all that is in it. That this file is in it, whoever opens it can see. It shows nothing of how the copy was obtained.",
  "capture.co_attested_archive": "Co-attested by a public archive, which holds a copy it took itself.",
  "capture.self_attested_no_timestamp":
    "Self-attested only: this case can show no timestamp of this copy, so when it was obtained is the team's word.",
  "capture.self_attested_no_archive":
    "Self-attested only: this case can show no public archive's own copy, so that this is what its address gave is the team's word.",
  "capture.self_attested_neither":
    "Self-attested only: this case can show neither a timestamp of this copy nor a public archive's own copy, so when it was obtained, and that this is what its address gave, is the team's word.",
  "capture.self_attested_relied_on": "Relied on all the same by {credit} at {at}, because: {reason}",
  // canon:f37tfh — Releasing a scan hold returns the file to use as well as to opening
  "release.found": "{engine} reported {name}.",
  "release.warned": "{engine} warned of {name}.",
  "release.members":
    "A scan hold once kept this file back, and two members released it on {day}. One wrote: {first} The other wrote: {second}",
  "release.second_engine":
    "A scan hold once kept this file back, and it was released on {day} because {engine} found it clean.",
  // canon:mha29n — Hunch debt blocks ratification; bias debt is disclosed and blocks nothing
  "concluded.another":
    "This was concluded under another declared bias than the one this case prints, and has not been looked at again since.",
  "concluded.undetermined": "It cannot be told whether this was concluded under the declared bias this case prints.",
  // canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
  "timestamp.left_out":
    "The team holds an earlier timestamp of this material. It is left out, because it would tell the hour the material came in.",
  "timestamp.none_shown": "This case has no timestamp of this material that it can show.",
  "source.lowered": "one grade lower, because nothing independent shows the document to be genuine",
  "falsifier.none_stated":
    "No falsifier stated: nothing was said of what would overturn this finding. {credit} accepted that at {at}.",

  "acknowledgments.only_the_writer": "Nobody but its writer acknowledged this statement.",
  "acknowledgments.left_out_writer":
    "Readings left out of the list because they are the writer's own, which is no second reading: {count}.",
  "acknowledgments.left_out_publisher":
    "Readings left out of the list because they are the publisher's own, which is no second reading: {count}.",
  "acknowledgments.left_out_undetermined":
    "Readings left out of the list because the record cannot say whose they are or which case they belong to: {count}.",
  "acknowledgments.draft_tied": "The draft these readings were made in was tied to this case by {credit} at {at}.",
  "writer.from_draft": "Written by {credit}, as the draft that holds the statement says.",
  "writer.from_publishing":
    "Written by {credit}: no draft holds the statement, so the name is taken from the act of publishing.",
  "writer.undetermined": "Who wrote this statement is undetermined.",
  "version.undetermined": "The version of the document this was made against is undetermined.",
  "author.undetermined": "Who wrote it is undetermined as of {as_of}: {basis}",

  // canon:5mnk11 — The two sentences on why teams declare bias, verbatim
  "lens.why_teams_declare":
    "Everyone who investigates looks through a lens: what they care about and expect to find. An undeclared lens is the most dangerous kind.",
  // canon:5mnk11 — The two sentences on why teams declare bias, verbatim
  "lens.this_team_declares":
    "This team declares its lens, with its reasons and its evidence, so that you can weigh its findings knowing how it looked at the material.",
  // canon:wha162 — A case published with nothing adopted says "no manifest was in force"
  "lens.none_in_force": "No bias set was adopted: no manifest was in force.",
  "lens.no_statement": "A manifest was in force, and it holds no statement in force.",
  "lens.pins_not_adopted":
    "The {scope} names revision {revision} of bias set {set}, which is not adopted and puts nothing in force. The set is {state}.",
  "lens.citations_withheld": "Citations withheld: {count}.",

  machine_drafts:
    "These parts of this case began as a draft by the assistant, and a member revised or adopted each and signed the case: {parts}.",
  "part.title": "the title",
  "part.addressed": "whom it is addressed to, and for what",
  "part.area": "the area of government",
  "part.exclusions": "the exclusions",
  "part.finding": "finding {finding}",

  "divided.from": "This question was divided from {parent}. The others made with it: {siblings}.",
  "divided.not_published": "one or more not published",
  "input.not_carried":
    "Not carried, because it is taken from {document}, which does not travel as it came: this calculation cannot be recomputed from the case file.",
  "photo.file_bytes_only":
    "The copy's file has SHA-256 {copy}, which is of that file's bytes and only informs. The picture is verified by its pixels: {pixels}.",
  "photo.by_its_file":
    "The copy's file has SHA-256 {copy}. Civicsmith can't read this picture's pixels, so the copy is verified by that file's bytes.",
  "thinking.never_relied_on":
    "The publisher opened these. They are the project's thinking and not evidence, and no finding of this case rests on them.",
  // canon:kz6rn4 — The disclosure is stated and attributed
  "contradiction.in_tension": "In tension, not yet resolved.",
  "contradiction.explained":
    "Explained, not yet shown: a member said how both sides can be so, and nothing in the record shows it yet.",
  // canon:jg1cyx — An irreconcilable conclusion is disclosed, stated as held irreconcilable
  "contradiction.held_irreconcilable":
    "Held irreconcilable by the team: it holds that both sides are well supported, and chose neither.",
  // canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
  "contradiction.not_shown":
    "Highlighted: what this bears on rests on a side in conflict with a record not shown here. The record and who holds it are not named.",
  "contradiction.rule_not_shown":
    "Highlighted: a record not shown here disagrees with what this case says of when this act was, or of how a rule stood that it is judged by. The record and who holds it are not named.",
  "contradiction.event_not_shown":
    "Highlighted: a record not shown here disagrees with what this case says of when this event was, or whether it took place. The record and who holds it are not named.",
  "contradiction.not_carried":
    "The other side is in the team's record, and this case does not carry it. Nothing more is said of it.",
  // canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
  "contradiction.not_in_text":
    "This amount was not found in the words cited for it. It is what a member of the team entered, and not the source's own words.",
  "contradiction.not_in_text_beneath":
    "This amount rests on another figure, and that one was not found in the words cited for it: it is what a member of the team entered, and not the source's own words.",
  // canon:g2hjvc — The disclosure reaches one level, and says so
  "contradiction.one_level":
    "This reaches one level: what each finding this case puts forward claims, and what each thing it rests on directly points at, in the versions this case fixes. A contradiction deeper than that is not looked for here.",
  "contradiction.beneath":
    "The findings this case puts forward rest, directly or through others, on findings that it does not put forward: {findings}. What these claim, and what they rest on, was not looked through for contradictions unless this case puts it forward itself, or a finding that it puts forward rests on it directly. So there may be contradictions that are not listed here.",
  // canon:renb8p — Recreating is not endorsing
  "check.what_it_shows": "Recreating is not endorsing: it shows the case intact and consistent, not true.",
  // canon:ff60cc — The team leads on the public face; Civicsmith is never presented as the publisher
  made_with: "Made with Civicsmith",

  // canon:j4vjy6 — A display name is the team's own words, never in signed material, always shown with the slug
  "team.named": "{name} ({team})",
  "team.name_not_signed":
    "The name {name} is what this team calls itself, and is not part of what was signed. What was signed names it {team}.",
  "label.published_by": "Published and signed by {team}",
  "label.identity": "Case {case}, edition {edition}, of project {project}",
  "label.prepared": "Prepared and published by {credit}, at {at}",
  "label.versions": "Graded by {grading} and checked by {checks}",
  "label.document_digest": "SHA-256 of the signed case document: {document}",
  "label.facts": "The same facts, as data",
  "label.addressed_to": "Addressed to: {to}",
  "label.addressed_for": "For: {for}",
  "label.area": "Area of government: {area}",
  "label.writer": "Who wrote this statement",
  "label.readers": "Who else read this statement before the case was signed",
  "label.read_by": "{credit}, at {at}",
  "label.recipient": "{recipient}, who was given a review copy",
  "label.exclusions": "What this case leaves out, by name",
  "label.excluded": "{what}: {why}",
  "label.some_time_on": "some time on {day}",
  // canon:bas156 — Published case
  "label.day": "{day} (UTC)",
  "day.by_utc":
    "A day marked UTC runs from midnight to midnight by Coordinated Universal Time. Where local clocks are behind it, as everywhere in the Americas, an evening falls on the next such day.",
  "label.edition_before":
    "The edition before: edition {edition}, titled {title}, prepared at {at}, SHA-256 of its signed text {document}",
  "label.finding": "Finding {finding}",
  "label.further_findings": "Findings that these rest on",
  "label.claim": "Claim: {claim}",
  "label.question": "Question {inquiry}: {question}",
  "label.version_name": "Version of its basis: {version}",
  "label.finding_text": "Edition {edition} of this finding. SHA-256 of its signed text: {sha256}",
  "label.falsifier": "What would overturn it: {falsifier}",
  "label.bar": "This project's bar, declared at {at}: {bar}.",
  "label.bar_reason": "Why the bar is set there: {reason}",
  "label.grade": "{axis}: {grade}",
  "label.grade_against_bar": "{axis}: {grade}. The bar asks {bar} or better.",
  "label.meaning_capture":
    "Capture says how faithfully what this rests on was taken in, so that someone else can check it is what it says. A is the strongest and C the weakest a capture can earn by itself. D is a grade lowered: because the source is not named and nothing independent shows the document to be genuine, or by a declared bias statement. It does not say whether the finding is true.",
  "label.meaning_connection":
    "Connection says how firmly what this rests on is tied to the claim, so that someone else can follow the link. A is the strongest and D the weakest, resting on a person's word alone. It does not say whether the finding is true.",
  "label.meaning_testimony":
    "Testimony is a member's own firsthand account. Its grade is D, stands beside the other two and is never combined with them.",
  "label.not_combined":
    "Each finding is graded on each axis by itself. Nothing combines them, and the case has no strength of its own.",
  "label.applied_to_claim": "Bias statement applied to the claim: {statement}",
  "label.shared_origin": "{first} and {second} share: {through}",
  "label.ground_statement": "In their words: {statement}",
  "label.leg": "Leg {leg}, {role}. It rests on {target}",
  "label.in_ground": "in the set of reasons {ground}",
  "label.no_legs": "It rests on nothing.",
  "label.on_question": "question {inquiry}, which is finding {finding}",
  "label.on_question_unlisted": "question {inquiry}, which this case does not hold",
  "label.on_published": "finding {finding} of published case {case}, edition {edition}",
  "label.on_imported":
    "finding {finding} of case {case}, edition {edition}, by another team, {team}, as this team imported it: {imported}",
  "label.on_standard": "standard {norm}, {title}, made by {made_by}, cited as {cited_as}",
  "label.on_calculation": "calculation {calculation}",
  "label.on_occurrence": "occurrence {occurrence} of obligation {obligation}: {duty}",
  "label.on_connection": "the connection {id}: {from}, {relationship}, {to}",
  "label.connection_ids": "Its ends are {from} and {to}, as of {as_of}, by method {method}.",
  "label.asserted": "Asserted by {by}: {says}",
  "label.owed": "Owed by {by} to {to}",
  "label.forbidden": "Forbidden to {by}: {duty}",
  "label.forbidden_toward": "That it isn't done is owed to {to}",
  "label.forbidden_set_off": "What sets it off: {what}",
  "label.forbidden_ended": "The law or the order behind it ended on {day}, so it was forbidden no more.",
  "label.forbidden_ended_latest":
    "The law or the order behind it ended on {day} at the latest, so it was forbidden no more.",
  "label.due": "Due: {due}",
  "label.due_ended": "The law or the order behind it ended on {day}, before this fell due, so it was no longer owed.",
  "label.due_ended_latest":
    "The law or the order behind it ended on {day} at the latest, before this fell due, so it was no longer owed.",
  "label.ended_shown": "That it ended is shown by: {documents}",
  "label.excused": "A member of the team says that an exception excused this: {exception}",
  "label.excused_shown": "That exception is cited from: {documents}",
  "label.excused_untold":
    "A member of the team says that an exception excused this. No document of the case shows that exception.",
  "label.due_none": "No day is given on which it was due: none could be determined, or it never fell due.",
  "label.held_in": "Held in: {documents}",
  "label.portion": "The portion relied on: {portion}",
  "label.standard_text": "The words relied on",
  "label.read_at": "Read it at {address}. SHA-256 of its case file's manifest: {manifest}",
  "label.its_strength": "Its strength, as that edition published it: {strength}",
  "label.passage":
    "In {document}, at {place}, labeled {label} (content address {address}). How its words were read: {how}",
  // canon:e9kdw0 — A chain, never a token
  "step.layer": "from the file's own text layer",
  "step.pixels": "from a picture of the page",
  "step.ocr": "by text recognition",
  "step.ai": "reworked by an AI",
  "step.ai_transcription": "by an AI, from a picture of the page",
  "step.convert": "from a copy converted by whoever served the document",
  "step.typed": "typed by a member from the page",
  "step.attested": "checked against the page by a member",
  "step.unnamed": "by a step this text has no name for",
  "label.passage_no_chain": "In {document}, at {place}, labeled {label} (content address {address})",
  "label.place_document": "the whole document",
  "label.place_page": "page {number}, counting the file's first page as 1",
  "label.place_page_alone": "page {number}",
  "label.place_area": "the area from {x0}, {y0} to {x1}, {y1} in the page's own units",
  "label.place_run": "run {number}, counting the first as 0",
  "label.place_cell": "cell {cell} of sheet {sheet}",
  "label.place_cell_alone": "cell {cell}",
  "label.place_cells_alone": "cells {range}",
  "label.place_range": "cells {range} of sheet {sheet}",
  "label.place_slide": "slide {number}",
  "label.place_shape": "shape {number}, counting the first as 0",
  "label.place_paragraph": "paragraph {number}, counting the first as 1",
  "label.place_table": "table {number}, counting the first as 1",
  "label.place_table_cell": "its cell {cell}",
  "label.place_image": "the image {part} inside the file",
  "label.place_painted": "an image shown there",
  "label.place_image_text": "the text read from the image",
  "label.place_element": "element {element} of {part} inside the file",
  "label.place_tracked-change": "a tracked change",
  "label.place_comment": "a comment",
  "label.place_core-property": "a property of the file",
  "label.place_speaker-note": "a speaker's note",
  "label.place_named": "named {name}",
  "label.place_ordinal": "number {number} of its kind there, counting the first as 1, in {part} inside the file",
  "label.hunch": "This leg is a hunch.",
  "label.bounds": "Its {axis} grade is no better than any of: {bounds}",
  "label.bound": "{bound} {letter}",
  "label.independent_of": "Independent evidence beside it: {legs}",
  "label.leg_number": "leg {leg}",
  "label.counted": "{axis}: counts at {letter}",
  "label.not_counted": "{axis}: {why}",
  // canon:4c74gj — A connection's grade states how it was established, and nothing else
  "label.lowered_as_account": "no better, because it is a person's own account and rests on their word alone",
  "label.lowered_by_statement": "lowered by a declared bias statement",
  "label.sets_beneath": "set beneath it by {path}",
  "label.leg_of": "leg {leg} of finding {finding}",
  "label.bound_document_capture": "how its document was captured",
  "label.bound_text_derivation": "how its text was read from the document",
  "label.bound_attested_text": "a member's attestation of its text",
  "label.bound_edge": "how it was tied to the claim",
  "label.bound_stated": "the grade its author stated",
  "label.bound_input": "an input of the calculation",
  "label.bound_held_text": "the held text of the rule",
  "label.bound_trigger": "the record of the date that started it",
  "label.bound_assertion": "who asserts the connection",
  "label.bound_weaker_end": "the weaker end of the connection",
  "label.undetermined": "undetermined",
  "label.none": "none",
  "label.accepted_by": "Accepted by {credit} at {at}, because: {reason}",
  "label.document": "Document {number}",
  "label.document_ref": "document {number}",
  "label.document_titled": "{document}, titled {title}",
  "label.document_unlisted": "a document this case does not list, SHA-256 {sha256}",
  "label.title": "Title: {title}",
  "label.record_id": "Id in the team's record: {document}",
  "label.is_document": "A document",
  "label.is_photo": "A photo",
  "label.is_member_document": "A document a member supplied",
  "label.is_observation": "A member's own account",
  "label.fingerprint": "Fingerprint (SHA-256): {sha256}",
  "label.fingerprint_sealed":
    "Sealed fingerprint (SHA-256): {sha256}. It is made from the original's own fingerprint and a secret the team keeps, since the original's own would let what the copy leaves out be worked out by trying. The team can show that an original is the one meant by giving both.",
  "label.fingerprint_sealed_alone":
    "Sealed fingerprint (SHA-256): {sha256}. It is made from the document's own fingerprint and a secret the team keeps. A copy that the team publishes of this document leaves something out, and the document's own fingerprint would let that be worked out by trying. So a file fetched from the document's origin can't be matched to this one by itself: the team can show that it is the one meant by giving both.",
  "label.text_fingerprint": "Fingerprint of its extracted text (SHA-256): {sha256}",
  "label.author": "Written by: {author}",
  "label.source": "Source: {source}",
  // canon:bas156 — Published case
  "label.receipt":
    "From an unnamed source. Fingerprint of their receipt (SHA-256): {fingerprint}. It came in on {day}.",
  "label.named_source": "{name} ({basis})",
  "label.origin": "Origin: {origin}",
  "label.archived_copy": "Archived copy: {archived}",
  "label.not_stated": "not stated",
  "label.custody": "Custody",
  "label.hop": "{who}: {did}, at {at}",
  "label.hop_day": "{who}: {did}, on {day}",
  "label.unrecorded": "who is not recorded",
  "label.attested_member": "Attested by {credit}, at {at}",
  "label.attested_member_day": "Attested by {credit}, on {day}",
  "label.attested_signed": "Their signed statement: {statement}",
  "label.signature": "Signature: {signature}",
  "label.attested_timestamp": "Timestamped by {authority}, at {at}; token SHA-256 {token}",
  "label.attested_timestamp_container":
    "The archive file it was taken from, which is carried with it, was timestamped by {authority}, at {at}; token SHA-256 {token}",
  "label.attested_timestamp_day": "Timestamped by {authority}, on {day}; token SHA-256 {token}",
  "label.attested_archive": "Held by a public archive at {locator}, since {at}",
  "label.attested_project": "Held in the project's record since {at}",
  "label.attested_team": "Vouched for by the team, by its signature on this case",
  "label.covered": "Areas of the picture are covered in the copy.",
  "label.not_covered": "Nothing in the picture is covered in the copy.",
  "label.copy_digest": "The copy's SHA-256: {copy}",
  "label.container": "It was taken from a container carried with it, SHA-256 {container}",
  "label.calculation": "Calculation {calculation}",
  "label.calculation_question": "What it works out: {question}",
  "label.calculation_counts": "What it counts: {counts}",
  // canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
  "label.calculation_counts_unfound":
    "At least one figure this rests on was not found as entered in the words cited for it. The result rests on what a member of the team entered.",
  "label.calculation_population": "Counted out of: {population}",
  "label.calculation_definition": "How the measure is defined: {definition}",
  "label.calculation_period": "Over the period: {when}",
  // canon:55y2x9 — Totals and rankings are calculations naming their quantity, scope and period
  "label.held_beyond": "Not all that was counted lies within that period: its figures reach from {from} to {to}.",
  "label.held_unplaced":
    "Figures that counted of which no day is known, so that it is not known whether they lie within that period: {count}",
  "label.held_unlooked": "Whether all that was counted lies within that period was not looked at.",
  "label.held_only": "Only what is for {from} to {to} was counted.",
  "label.calculation_measures_on": "The date it measures: {when}",
  // canon:h8fhyy — Resolution, way of combining and standing are chosen for each calculation, and show with its result
  "label.figures_natural": "Each figure stands for its own period, as its source gives it.",
  "label.figures_asked": "Its figures are combined over a longer period, as the member who made it asked: {over}",
  "label.figures_accepted":
    "Its figures are combined over a longer period, which was suggested and which the member who made it accepted: {over}",
  "label.figures_latest":
    "Where sources give one figure in several states, the one that counts is the latest by the sources' own dates.",
  "label.figures_standing":
    "Where sources give one figure in several states, the one that counts is of this standing: {standing}",
  "label.figures_unchosen": "Nothing was chosen of which state counts where sources give one figure in several.",
  "label.figures_named": "Chosen by themselves to count: {named}",
  "label.figures_of": "The figures of input {input}",
  "label.figures_counted": "Figures that counted: {count}",
  "label.figures_span": "The periods of those that counted reach from {from} to {to}.",
  "label.figures_unplaced": "Figures that counted whose period is not known by its days: {count}",
  "label.figures_left_out": "Figures left out, and not counted as zero: {count}",
  "label.figures_none_counted": "No figure of it counted.",
  "label.figures_input_left_out":
    "This input was left out whole, so nothing of it is in the case file and what it held cannot be checked from here.",
  "label.figures_first": "Only the first {count} are listed.",
  "label.figures_not_listed": "They are not listed, because this input is not in the case file.",
  "label.figures_own_choice": "What was chosen of its own figures",
  "label.figure_fact": "Money fact {fact} of the team's record",
  "label.figure_row": "Row {row}",
  "label.figure_all": "All of it",
  "label.figure_days": "{start} to {end}",
  "label.figure_told": "{figure}. Its period: {period}. Its standing: {standing}",
  // canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
  "label.figure_amount_entered":
    "Its amount was not found in the words cited for it. It is what a member of the team entered, and not the source's own words.",
  "label.figure_period_entered":
    "Its year or day was not found in the words cited for it. It is what a member of the team entered, and not the source's own words.",
  "label.figure_amount_untold": "It is not known whether the words cited for this figure give it.",
  "label.figure_period_untold": "It is not known whether the words cited for this figure give its year or day.",
  "label.figure_left_out": "{figure}. Its period: {period}. Its standing: {standing}. Left out: {why}",
  "over.day": "each day",
  "over.week": "each week",
  "over.month": "each month",
  "over.quarter": "each quarter",
  "over.year": "each year",
  "over.fiscal_year": "each fiscal year of {body}",
  "over.named": "{start} to {end}",
  "combined.sum": "The figures of one such period are added up.",
  "combined.last": "Of the figures of one such period, the last is taken.",
  "combined.first": "Of the figures of one such period, the first is taken.",
  "combined.average": "The average is taken of the figures of one such period.",
  "combined.highest": "Of the figures of one such period, the highest is taken.",
  "combined.lowest": "Of the figures of one such period, the lowest is taken.",
  "figure_standing.partial": "partial",
  "figure_standing.preliminary": "preliminary",
  "figure_standing.final": "final",
  "figure_standing.amended": "amended",
  "figure_standing.undetermined": "undetermined, since no single standing is on record for it",
  "figure_left_out.earlier_state": "a later state of it was chosen",
  "figure_left_out.other_standing": "a state of another standing was chosen",
  "figure_left_out.other_state": "another state of it was chosen by itself",
  "figure_left_out.counted_once": "another source gives the same amount, which counts once",
  "figure_left_out.adjusted_left_out": "the amount it adjusts does not count",
  "figure_left_out.period_outside": "its period lies outside the one asked for",
  "label.method_note": "How it was worked out, in the words of the member who made it: {note}",
  "label.method_note_none": "No note was written of how it was worked out.",
  "label.method_note_purpose": "Its purpose: {purpose}",
  "label.method_note_sources": "Its sources: {sources}",
  "label.method_note_steps": "Its steps: {steps}",
  "label.method_note_limitations": "Its limitations: {limitations}",
  "label.calendar": "Days it counts as not working: those of {office}",
  "label.calendar_weekend": "Every week: {days}",
  "label.calendar_year": "In {year}, besides: {days}",
  "label.week_begins": "Weeks are taken to begin on: {day}",
  "label.week_untold": "On which day a week begins could not be told, so no row was placed in a week.",
  "label.fiscal_year": "The fiscal year of {body} is taken to begin on (month-day): {start}",
  "label.fiscal_year_untold":
    "When the fiscal year of {body} begins could not be told, so no row was placed in a fiscal year of it.",
  "label.every_body": "every body",
  "label.identifiers": "Identifiers of {space}, read by {version}. SHA-256 of how each was read: {sha256}",
  "label.identifiers_not_included":
    "Identifiers of {space}, read by {version}. How each was read is not in the case file, because an input of this calculation is not, and no fingerprint of it is stated.",
  "label.recipe": "Recipe: {recipe}",
  "label.workbook":
    "Worked out in a workbook, which has no recipe. It is carried as a copy cleaned of its hidden details, SHA-256 {copy}",
  "workbook.nothing_to_clean":
    "Worked out in a workbook, which has no recipe. It is carried as it was supplied, since it held no hidden details to clean, SHA-256 {copy}",
  "label.workbook_original":
    "Sealed fingerprint (SHA-256) of the workbook as it was supplied, which is not in the case file: {original}. It is made from the workbook's own fingerprint and a secret the team keeps, since its own would let what was cleaned out of it be worked out by trying. The team can show that a workbook is the one meant by giving both.",
  "label.workbook_result": "Cell {cell} of sheet {sheet} holds: {value}",
  "label.input": "Input {name}: SHA-256 {sha256}",
  "label.input_not_included":
    "Input {name}. No fingerprint of it is stated, since what it holds could be found from one by trying.",
  "label.input_figure": "It is {figure}",
  "label.input_as_read": "As a member of the team entered it: {text}",
  "label.input_people": "Its rows are people.",
  "label.input_read_from": "Read from: {documents}",
  "label.results": "Result: {results}",
  "label.undetermined_rows": "Rows set aside because they could not be counted: {count}",
  "label.money_withdrawn": "Money facts left out because they had been withdrawn, and not counted as zero: {count}",
  "label.money_transfers":
    "The money facts it was given include transfers between funds, so a total across funds may count one amount twice.",
  "label.result_ratio": "{value}, which is {numerator} out of {denominator}",
  "label.result_table": "a table of {count} rows. Its columns: {fields}",
  "label.table_row": "{number}: {cells}",
  "label.figure_approximate": "about {figure}",
  "label.figure_range": "{low} to {high}",
  "label.figure_rounded": "{figure}, rounded",
  "label.step": "Step {step}, {op}: {output}",
  "label.step_over": "Step {step}, {op}, over {count} rows: {output}",
  "label.step_rows": "{count} rows",
  "label.step_apart": "Set aside, {count}: {why}",
  "label.step_apart_side": "Set aside from the {side} table, {count}: {why}",
  "label.step_left_out": "Left out of the periods asked for, and not divided, {count}: {why}",
  "label.result_key": "Result key: {key}, by method {method}",
  "label.disclosed": "The publisher discloses: {disclosure}",
  "label.when": "{when}: {what}",
  "label.when_in_zone": "{when} ({zone})",
  "label.item_source": "Source: {source}",
  "label.team_record": "the team's own record",
  "label.searched_at": "Worked out at {at}, before the case was signed",
  "label.level": "{level}: {outcome}. {counts}",
  "label.looks": "The searches this case names",
  "label.look": "{level}, at {at}: {asked}. What came of it: {outcome}",
  "label.sets": "The bias sets in force",
  "label.set": "Bias set {set}, revision {revision}, adopted by the {scope}",
  "label.scope_team": "team",
  "label.scope_project": "project",
  "label.state_draft": "a draft",
  "label.state_proposed": "proposed",
  "label.state_retired": "retired",
  "label.statement": "Statement {statement}: {kind}",
  "label.statement_subject": "About: {subject}",
  "label.statement_text": "It says: {text}",
  "label.justification": "Why: {justification}",
  "label.citation": "Evidence: {citation}",
  "label.lens_fingerprint": "Fingerprint of the statements in force (SHA-256): {sha256}",
  "label.contradiction": "Contradiction {number}, bearing on {findings}",
  "label.acknowledged": "Acknowledged by {credit} at {at}.",
  "label.side": "One side, at {at}: {says}",
  "label.other_side": "The other side, at {at}: {says}",
  "label.publisher_says": "The publisher says: {words}",
  "label.person": "{name}: {basis}",
  "label.person_beside": "Why the case's owners name them beside their race, ethnicity, sex, age or the like: {why}",
  "label.person_facts": "Facts about people that this case gives, since its owners say they are material to it:",
  "label.person_fact": "{fact}. The reason that its owners give: {why}",
  "label.rests_on": "rests on {cites}",
  "label.speaks_of": "speaks of {cites}",
  "label.matters_to": "matters to {cites}",
  "label.thinking_question": "A question the project drew on: {text}",
  "label.thinking_ruled_out": "Ruled out by {credit} at {at}: {text}",
  "label.thinking_hunch_cleared": "A hunch cleared by {credit} at {at}: {text}",
  "label.thinking_concluded": "Concluded by {credit} at {at}: {text}",
  "label.thinking_taken_back": "Taken back by {credit} at {at}: {text}",
  "label.thinking_why": "Why: {why}",
  "label.thinking_why_left_out":
    "What was said of it isn't shown: it says whether a rule was followed, or accuses somebody, and a case does neither in its members' words.",
  "label.thinking_withheld_source": "Something here is withheld, to protect a source.",
  "label.thinking_withheld_limited_material":
    "Something here is withheld, because it draws on material that only some projects may see.",
  "label.comment": "{credit}, at {at}: {text}",
  "label.related": "{team}: {title}, at {address}. The team names it; nobody checked it for this case.",
  "label.cite_action": "outward act {item}",
  "label.cite_timeline": "item {item} of the timeline, {lane}",
  "label.cite_level": "what was searched: {level}",
  "label.cite_look": "search {item}",
  "label.cite_exclusion": "exclusion {item}",
  "label.cite_lens": "bias statement {statement}",
  "label.cite_contradiction": "contradiction {item}",
  "label.cite_determination": "determination {item}",
  "label.cite_outcome": "outcome {item}",
  "label.cite_previous_edition": "the edition before",
  "label.check_fingerprints":
    "The case file is this page with everything it rests on. Work out the SHA-256 of each file and compare it with the one its manifest.json lists. The SHA-256 of case.md is stated at the head of this page.",
  "label.check_signatures":
    "Check the signature on case.md, and the one on each finding and on each document, against the public keys below, and check with the team that the keys are its own. Where lines follow a signature, it was made once over all of these together, and the lines lead from this one to what was signed: the open specification of the case file says how to follow them.",
  "label.check_passages":
    "Find each passage quoted here in its document, at the place stated, or in the text of a covered copy where the case carries that. A passage of a document that travels as another copy, as its fingerprint, as the passages relied on or as an extract of a register cannot be checked from the case file: ask the team, fetch the document from its origin, or read it as this page says it may be read.",
  "label.check_calculations":
    "Work each recipe out again over its inputs, which are in the case file unless this page says otherwise, and compare each tied cell of a workbook with its source.",
  "label.check_grades":
    "Work each grade out again from the facts stated with each leg, by the method above, and compare each relied-on finding with the bar.",
  "label.check_program":
    "Or run the open checker on the case file, on your own machine and with no connection: it does all of this. The team's public page is {address}.",
  "label.key": "Public key: {line}",
};

// canon:pmnrez — An older case document is read in the form it was signed in
const FORMATS: Readonly<Record<WordsFormat, Readonly<Record<FixedWordKey, string>>>> = {
  "civicsmith-case/1": Object.freeze(WORDS_1),
};

export const fixedWords = (format: WordsFormat): Readonly<Record<FixedWordKey, string>> => FORMATS[format];

/** `spend` is told the length of everything said, for a reader who may say no more than so much. */
export const sayIn = (format: WordsFormat, spend: (length: number) => void = () => undefined): Say => {
  const words = FORMATS[format];
  return (key, fills = {}) => {
    const said = words[key].replace(/\{([a-z_0-9]+)\}/g, (_, name: string) => {
      const fill = fills[name];
      if (fill === undefined) throw new Error(`the word ${key} is given nothing for ${name}`);
      return String(fill);
    });
    spend(said.length);
    return said;
  };
};
