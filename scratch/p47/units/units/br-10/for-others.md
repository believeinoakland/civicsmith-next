# What unit 10 still needs from the units beneath (27 December 2026)

The reasons and the exact types: `docs/engineering/slices/contracts/screens-answers.md` on `claude/br-10`, §7, by the numbers here. A browser imports only types from below the edges, so a screen can call neither `civicsmithSays`, `ruleList` nor `againstOfficeStated`: whoever reads for it hands the answer over ready.

## 3b-3 (`slice/determinations`, and with it `slice/norm-answers`, `edge/words`; five packages with `tools/world-determinations` and `app/plane`)
1. `NormShown.says: string | null`: the whole of `civicsmithSays`, `null` where `shows` gives no outcome; there too while the determination is undetermined. **Of documents left out as about another act it counts only those the call may see** (`answers[].leftOut` as read), or the number tells a member of one that is withheld.
2. `actCalled(event)` goes into `slice/determinations` now, out of `src/said.ts` of `slice/success-records`; `action-answers.md` §7 had it in `slice/success-records`, which is above this package. 6b-2 and 9b take it from here.
3. `slice/norm-answers`: `QuestionShown.form: QuestionForm` (kinds of document with their names, whether a day, counts or a record is asked, terms, the law's words, whether it is an exception, the ways of an open one; and, found by the second reading: `holds`, the words such a document must hold, in place of a mere yes; `lookedFor`, the words by which a document gives the answer; `gives`, a day or only by when; `most`, the most words of a term). Without it no form for laying can be drawn. (3b-1 may take 3, 4 and 5 if it is still open; it isn't worth holding 1060 for.)
4. `slice/norm-answers`: `NormRead.list` (title, citation, the other laws by key with their citations, each law's `basis`), `null` where no list is found.
5. `slice/norm-answers`: `LaidShown.asLaid: LaidAsked | null`, so that a slip is mended and a look through a record is carried on without choosing every paper again. `null` where a paper is withheld; of a look, one paper that is gone is left out of it and the rest given.
6. Words: `compliant` "The rule was followed", `noncompliant` "The rule was not followed", `unclear` "Undetermined" (today "kept" and "broken"); `outcome_moved`, `list_corrected`, `held_unread`, `below_benchmark`, the To-do `outcome_moved`: texts in §7, 4.

7. `slice/norm-answers`: `readBeforeLaying` answers `outcome` no more, nor does its comment say so. No screen shows it, and the assistant could ask it and tell what the page holds back until the passage is laid.

## 3b-4 (`slice/breach-effects`, `CureShown`)
1. `CureShown.by` `{ undone }` gains `on`, the document's day by which it was judged to come after the act.
2. `CureShown` gains why one stands no more: `because: "breach_reads_otherwise" | "act_reads_otherwise" | "order_untold" | "document_gone" | null`; `null` too where a member ended it.

## 6b-2 (`slice/case-check-forms`, `slice/case-checks`, `slice/success-records`)
1. `brought_by_rules.documents` says for which rules: `{ document, for: readonly RuleOf[] }[]`.
2. The arm of `CaseFault` for `StatedCheck` gains `rule: RuleOf | null`: `StatedFault` gives places in a document that `ui/case` may not hold.
3. For an owner who may not see what stands in the way: no `rule_not_stated`, and no other notice, want, fault or count that differs by it.
4. `actCalled` comes from `slice/determinations` (3b-3, 2).

5. For that owner no `in_your_sight` either, or the case waits for ever: `br-6b1.md` over the last sentence on `RuleUnstated` and the first row of §7 in `case-held-answers.md`. `limited_to_projects` is one of the reasons the others are told.
6. Nothing of `slice/case-evidence` for the rule on Case: an owner has it from `checkCase`, another member reads the sentence without it.

## 6c (`slice/case-document` and the rest)
Its words stand beside those of 10c, which mends `outcome.cure`, `outcome.cured_by` and `outcome.breach` first (§7, 12); the specification of `tool/case-checker` still says "a later act that complied". 10d draws `undone` on the published page.

## 7a-2 (`ui/question`, `ui/document`)
Write no link to Matter; its address is there only from 10a on, and 10e adds both links. Nothing else.

## 8 (`slice/escalation`, `slice/action`, `slice/action-dates`)
Nothing more. Keep what `action-answers.md` §3.4 has: `ExitShown.norms[].settled.noBreach` with question and documents by id, and `mayEnd`; and `breach_withheld` alike whatever the rule reads.

## 9b (`slice/filings`)
Nothing for these screens. `actCalled` comes from `slice/determinations`.
