# Unit 6c: the act undone, in the form of a case; and flaw `nypft64td` with it

Read from the code of claude/br-14b at e95ee3de0e, from claude/br-13c at e479c74690 with its uncommitted work, and from the canon, 30 December 2026. Nothing was run or changed. Paths are under `packages/`. It replaces the older drawing in `case-held-answers.md` §9 (§7 says where they differ). Readings are a worker's, not Bob's words.

## 1. What is built, and what is missing

**Built: everything inside the team.**

| | Where |
|---|---|
| A breach is linked to the office's own document that shows the act undone. It is refused unless the document can be read, is the office's own by what it states itself, and is dated after the act | `slice/breach-effects` src/curing.ts `judgeUndone`, src/undoing.ts |
| It stands only while all that holds (`document_gone`, `not_the_office`, `order_untold`), and is told as "undone" | the same, src/cures.ts; `CureShown.by` of `slice/determinations` |
| It ends an escalation as restored, once the harm is addressed too; thanks can rest on it; Matter links and shows it | `slice/escalation` src/exit.ts, `slice/action-keeping` src/shown.ts, `ui/matter` src/cures.ts |
| In `slice/success-records`, what an outcome rests on, what shows it, and whose sight it needs already know the undone kind | src/rests.ts, showed.ts, outcomes.ts `outcomeShownBy`, `outcomeSeen` |

**Built, though the handoff still names it: the work of `nn7cedef0`.** The notice is closed. Both sentences for `determination_changed` in `edge/words` (words/items.ts, words/codes/slice-case-checks.ts) name a release that corrected a list or a calendar, and a change to a carried outcome. 6c writes nothing for it.

**Missing: the case.** `CaseOutcome` has `success`, `harm_addressed` and `cure`, and `cure` is only a later act that followed the rule. So:

- `carryOutcome` refuses an undone cure with `nothing_to_carry` (outcomes.ts, `isUndone`), and `subjectOf` in for-cases.ts passes over it. This is the "act that the office itself undid" of br-10f-2/left.md: the same thing, not a second one.
- `ui/matter` says "A case has no words yet for an act that the office undid" (`screen.matter.carry-undone`).

**Two gaps that §9 doesn't name.**

1. Nobody above `slice/breach-effects` can learn *which passage* gives the document's day. `CureShown` gives the day alone; the dated fact stays in a private table.
2. `isShownNoMore` (outcomes.ts) counts only a later act. An undone cure whose document was expunged would be told as "doesn't hold any more", not as removed (`tnxf4b`).

**A flaw found beside it.** A case prints a *followed* cure under the day a member linked it: `#dayOf` in for-cases.ts gives `cure.at`, and the page says "2026-12-30. The rule was followed later: …". A reader takes that for the day of the later act. No notice was raised; §3 mends it.

## 2. What governs

- **1099, Bob:** "As recommended", to: "Where the record holds the office's own document that the act was cancelled, withdrawn or reversed, that is a cure too, shown as "undone" and not as "followed". The harm it did must still be addressed."
- **1087, Bob:** a case is facts and, apart from them, opinions; "Opinions and comments can not make claims". So Civicsmith says "undone" in fixed words, and the member's sentence is held to the office's words as a fact.
- **1088, Bob:** the check, then the publisher: `outcomes[].says` is already among the texts whose marking is confirmed.
- `c4q48b`, `vs0tsj`, and `vby91z`: "What shows a breach or a cure that the case names as an outcome is such evidence as well", so the office's document **comes along by itself**, though no finding cites it. "Nothing of it that may not stand outside the team crosses".

## 3. The design

**The form** (`slice/case-document`), a fourth arm beside `cure`:

```ts
  | {
      readonly is: "undone";
      readonly breach: JudgedRef;
      readonly shows: WordsRead<Sha256Hex>;   // the passage that shows the act undone
      readonly dated: WordsRead<Sha256Hex>;   // the passage of the same document that gives its day
    }
```

`on`, which every outcome has, is here **the day that the document gives itself**. `shownBy` names the document. `WordsRead` is the form in which rules carry a document's words, so the cutting for copies and the check against the text exist already.

**What is judged where.**

| Judged | Where |
|---|---|
| That the cure stands: the office's own document, readable, later than the act | `slice/breach-effects`, unchanged. New and small: `undoingOf(effects, cure)`, at once and without sight, gives the two passages and the day, `null` where the day can't be told now |
| That it may go into *this* case | `slice/success-records`: the breach is chosen and reads `not_followed` here; the document may go; both passages travel with their words, and the day's words still give that day (`isDayCarried`); neither is a machine's unchecked reading; the day is after the last day of the act by the breach's own rule (`by.act.last`) |
| That the document comes along | `couldBring` and `settles` add it to what the rules bring. It is asked by `mayGo(document, null)`, so `CarriedInCase.mayGo` takes `RuleOf \| null`. **It is never held back "from the rule":** else a letter that can't be published would silence the breach too |
| By anybody, from the case document (`outcome_unsupported`, `slice/case-judging`) | the breach reads `not_followed`; both passages are of one listed document, no observation, which `shownBy` names; `on` is after `by.act.last`, and refused where the rule states no day; the same document isn't given twice for one breach |
| By anybody, with the file's parts | words that aren't in the document: `answer_words_differ`. A day that its words don't give: `determination_overstated`, whose rule already speaks of "a day … of a document". The fault names the document and no determination, since `holdsMore` (case-checks src/settling.ts) holds a document back from whichever rule a fault names |

In `slice/case-judging` one place carries the rest: `documentsOf` counts the undoing's document as one of its breach. Then `evidence_unreached`, `anonymous_uncorroborated`, `material_not_presentable` and the check on paid texts judge it with no line of their own. `caseEvidence` adds the two passages to what the document bears out, so the member's sentence is held to them. No code, `CHECKS_VERSION` or `CASE_FORMAT` changes: no case is signed, and the versions are open.

**What the signed page says** (`slice/case-words`; `ui/published` the same):

- `outcome.undone`: "{on}. The office undid the act: {says}"
- `outcome.undone_by`: "Its own document, {document}, says: {quoted}"; and `outcome.undone_dated`, "It gives its day here: {quoted}", left out where both are one passage.
- `outcome.undone_is_not`: "This is the act undone, not the rule followed, and it says nothing of whether the harm was put right. That the document is the office's own, and is about this act, is the team's word."
- Mended for `cure`: "The rule was followed later: {says}", then "A member recorded this on {on}." The later act's own day already stands with that act.

**What members meet.**

| Where | Says |
|---|---|
| Matter, on an undone cure | The line of `carry-undone` goes; "Carry into a case" stands there as for a later act. In the form, a new sentence: "It waits for the next edition of a published case, where an owner decides. It goes in only if that edition also states this rule as not followed. The case then brings the office's document and says that the act was undone, never that the rule was followed." |
| `nothing_to_carry` | loses "or it is an act that the office undid" |
| Notice `outcome_left_out`, `breach_not_stated` | "because the case doesn't state that the rule was not followed, or that the later act followed it on every part that was broken, or can't show that the act was undone: its document can't be published, its words or its day don't show in the copy or weren't checked, or it isn't later than the act by what the case gives" |
| Notice `shown_no_more` | also for an undoing whose document was removed for good |
| Case, the list of documents (`ui/case`) | beside the document: "It shows that the office undid the act: {rule}." |

The ceremony shows the prepared text itself, so it needs nothing. A docket entry of kind `cure` ("The breach was put right.") is true of both kinds, and stays.

**A held case** is void once the day or a passage of the undoing moves: `standsNow` in moved.ts puts `undoingOf` into the row of that outcome. It is told by `determination_changed`.

## 4. `nypft64td`: build it with this, in the same part

Now `settles` brings the papers of a breach that only an outcome names, before anybody has asked whether the case shows that outcome. `read` then drops the outcome, and `evidence_unreached` refuses the case.

**Together, for three reasons.** Both rewrite the same loop of `settles` and the same `#goes`. Both open `CarriedInCase`. And the answer to one needs the other: a harm may be shown by the very letter that undid the act, which only 6c brings; built apart, the loop is written twice.

- `CarriedInCase` gains `shows(evidence: RecordEvidence): boolean`: whether the case carries it for its own findings, whatever the rules bring. Carried by the round already: `by` other than `determination`, and the places of findings and calculations.
- `settles` starts from every outcome that could go, and works out what they bring. It drops each that neither `shows` nor a document so brought shows, and asks again until none falls away. An undoing brings what shows it, so it falls only with its breach or its document.
- `read`, where the breach isn't stated and nothing shows the outcome, judges the breach once more as though its papers were listed, as `leftOutIn` does. If it then reads so, the owner is told `not_carried`, else `breach_not_stated`.
- `offices` stays: it is asked before the chain exists. *Cost:* an owner may be asked about a tie to an office whose act then stays out.

## 5. Packages and sizes

Contracts, in bytes, of the 100,000 allowed; where 13 part C changes one, the size is that of its worktree.

| Package | Now | 6c adds about | Opened by 13 C | By unit 15 |
|---|---|---|---|---|
| `slice/breach-effects` | 35,268 | 700 | | |
| `slice/case-document` | 77,748 | 1,500 | yes | yes |
| `slice/case-words` | 25,816 | 250 | yes | yes |
| `slice/case-judging` | 91,611 | 900 | yes | yes |
| `slice/case-check-forms` | 81,882 (+13 C) | 250, a comment | yes | |
| `slice/case-checks` | 73,612 | 900 | yes | yes |
| `slice/success-records` | 44,595 | 0; one exception goes | | |
| `slice/case-evidence` | 92,819 | 250, a comment on `RuleEvidence` | | yes |
| `tool/case-checker` | 74,196 | its specification alone | yes | yes |
| `edge/words`, `ui/published`, `ui/case` | | words, two views | yes | the first two |
| `ui/matter` | 4,379 | one line and one sentence | | |

`slice/determinations` (98,419) isn't opened: that is why the passages come from `undoingOf` and not from `CureShown`. `slice/case-facts` (98,425) isn't either; unit 15 needs it and must measure first. `slice/case-judging` is the tight one: about 92,500 after 6c.

About 850 lines, 300 of them tests: 6c some 650, the flaw 200.

## 6. Order, and the cut

**One stack, one landing: 13 C, then 6c with the flaw, then 15.** 47 packages name `slice/case-document` in their package.json, and 25 name `slice/case-judging`. Each landing that touches these has those suites run again. In one landing each runs once.

- 13 C is being written and stays first; 6c starts from its tip once its code is written, before its runs. They meet in case-document (`evidence.ts`, `document-shape.ts`), case-judging (`determined.ts`, the table in `accusing.ts`), case-checks `cut-rules.ts` and `edge/words`, in other functions.
- 15 goes last, since it opens the two lowest packages (`case-evidence`, `case-facts`) and touches outcomes nowhere. 6c leaves its one comment for `case-evidence` to it. If 15 is put off, 6c writes that comment, and `case-evidence` is opened twice.
- Each unit has its own reader before the one list of runs. *Cost:* a finding in one holds up all three. If 13 C must land at once, 6c and 15 still go together.
- `provisions`, after Port B's 1275 and 1276, opens `success-records` and `case-checks` again, unless those are on `main` before the runs: then it joins the stack.

| Part | Holds | Size |
|---|---|---|
| **A. The form and its checks** | `breach-effects` `undoingOf`; `case-document`; `case-words`; `case-judging`; the checker's specification | 350 lines |
| **B. Into the case, with `nypft64td`** | `case-checks`, `success-records`, `case-check-forms` | 350 lines |
| **C. The screens** | `edge/words`, `ui/published`, `ui/case`, `ui/matter` | 150 lines |

One worker for A and B in turn; C by the same or another, after B. Then one reader for all three.

**Notices closed:** `natt9wj3h`, `nypft64td`; on `c4q48b` `n0m2dvfqg`, `nf2fqb2tv`, `ntsmyr4nb`, `n7w54kcyf`, `nxybmh8nq`; on `gvzb94` `nnc3q5gy2`, `nkezz5pes`. Look at each once more before closing.

**Older cases that will expect something else**

- `success-records` outcomes.cases.ts:208, "a cure by which the office undid the act is carried into no case": turned round.
- `success-records` given.ts makes a `CarriedInCase`: it needs `shows`, or it doesn't compile. In uncarried.cases.ts:42 the answers stay; add that `settles` brings nothing there. `case-checks` chosen.cases.ts and settled.cases.ts call what it gives: read them.
- `ui/matter` matter.test.ts:1359, "… and an act undone never": the button stands there now.
- `tool/case-checker` specification.test.ts:121 lists every arm of an outcome: one more row.
- The shared samples (test/support.ts of `case-document` and `case-judging`) don't get the new arm: it would change their expected text.

**New cases, in small files of their own:** the arm read, printed and refused (another document, a day too early, no day of the act, a day its words don't give, words not there); the undoing in a case, with its document brought and no fault; a document that can't go, with the breach still stated; its document expunged; a held case void as its day moves; for the flaw, two outcomes on one paper, and a harm shown only by the letter that undid the act.

## 7. Where two readings are possible

None is truly Bob's: his 1099, 1087 and 1088 or an entry settles each, or little hangs on it. The canon's two open questions (`qr4qt9eas`, `qmv4v144q`) don't touch it. So there is no draft of a question. **Tell him 1, 2 and 4.**

1. **Whose word it is that the document is the office's own.** *Recommended:* the case says it is the team's word. Inside, the record shows it by an event that the document itself states. *Cost:* a reader must judge the letterhead. The other way, carrying that event too, is a new part of the form.
2. **Something is covered in the passage that shows the undoing.** *Recommended:* it is stated, with the cover in sight, and the publisher reads it before signing. *Cost:* a cover could hide a condition ("unless …"). Stating none would lose a letter for one covered telephone number. A covered *day* always keeps it out.
3. **The day under which an undoing stands.** *Recommended:* the document's own. By §9 the page would have opened with the day of the linking.
4. **A document dated by a month or a year alone.** *Recommended:* it stays out, since no checker finds a day in its words. *Cost:* a letter of "April 2026" counts inside the team and not in the case.
5. **`is: "undone"`, or a second kind within `cure`.** *Recommended:* its own word. Code that reads `cure` as "followed later" then can't take it for that. *Cost:* none seen.
6. **A code of its own for "can't show that the act was undone".** *Recommended:* one more half of `breach_not_stated`, as `screens-answers.md` has it. *Cost:* the owner must see which half is meant.

**Where §9 is overtaken:** `CitedPassage` is now `WordsRead`; `dated.day` is `on`; the check is `checkAnswerWords`, not `checkPassages`; and `slice/breach-effects`, `slice/case-checks` and the screens are opened too.

## 8. Risks

- **It changes the signed page,** which is free only until a first case is signed.
- **The day is read from the dated fact kept at the linking.** Once the document is read anew that may be stale: `undoingOf` then gives `null`, and the case leaves the undoing out until the cure is linked again. It errs on the side of silence.
- **What makes the text "checked"** (`WordsRead.text`) is worked out in `slice/norm-answers` for rules. If a member's check of a machine's reading isn't told to `slice/success-records`, a scanned letter stays out: the builder looks at that first and tells the coordinator.
