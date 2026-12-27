# Claims: nobody is asked whether a rule was broken

27 December 2026, for the builders of job 7 of [`civicsmith-states-breach.md`](../port/owed/civicsmith-states-breach.md). It carries on from `determinations-answers.md` (newest on `claude/br-3b`), whose names hold, and takes the place of its rows 7a, 7b and 12b and of what its §7 says of `slice/citing`, `slice/basis` and the four packages below them. What a member concludes says what happened and what shows it. Whether a rule was followed the evidence decides, and Civicsmith states it in a determination (`ghfdbc`, `kg2pxq`, `c02xkd`). Nothing was built or run; the contracts type-check, their code doesn't yet.

**The contracts stand as code on `claude/br-7`,** one commit for each unit, none to be merged without its code: 338de0f26 (7a-1), 709b4322d (7a-2), 43392f2ef (7b, but for the head of `slice/basis`, which the branch has as it ends up). New functions stand as `declare const`; the builder binds them. A builder takes the sections named in §3 onto the package as it then is.

## 1. The hard points, settled

Each with its cost. Where the canon settles it, the entry is named; else it is this paper's, technically.

1. **When a member is asked, and of what.** Never, of an office, of a rule, or of whether a rule applied. The op `against_office`, the finder of offices in `app/plane` (567 lines), the judge of the answer and both forms go. *Cost:* the screen no longer sets rule and act side by side as somebody concludes; `ui/matter` does so for a determination (unit 10). Between 7a-2 and 10 no screen shows it.
2. **Which words are judged.** All of a conclusion that a case would state, as a case judges it: the claim, the name and statement of each set of reasons, what would overturn it; and what is said beside it in the same act, which is a project's comment, and how two sides of a conflict differ or why one is wrong. So a conclusion taken today isn't refused as the case is signed. Not judged: the question, a version's description, a note on a leg, a hunch, the reason for any other act; "reasoning is free" (`6eecha`). *Cost:* a comment, which is no evidence, can't say it either. It is part of the conclusion, and a case may print it.
3. **A claim can't be edited.** It is frozen in its version, so a member whose claim accuses writes another version and concludes on that. The refusal comes as they conclude, as `c02xkd` says, and not as a version is written or accepted. *Cost:* one more step, late. *Turned down:* refusing in `writeVersion`, which is still thinking.
4. **Quotation marks.** 'The mayor "violated" the code' must not pass by its marks, and a court's "violated" must. So a quotation is spared where its words stand in a passage that a leg of the version cites, never in a member's own account. Where it can't be told, it is spared: a leg on a rule or a duty, whose words `slice/citing` can't read; one withheld from the caller; a passage not wholly read. *Cost:* somebody can cite a rule beside an invented quotation and conclude so. The case, which has every text, refuses it then (`words_accuse`). Refusing in doubt would stop true quotations with nothing the member could do.
5. **One rule for quotation marks.** `slice/case-judging` has it in its own code, `slice/filings` is to have it (9b), and conclusions would be the third. It moves to `found/rule-questions` as `accusingUnlessGiven`; each caller says whose texts count. It asks for them only where a quotation accuses, so concluding reads no passage in the ordinary case.
6. **What a refusal tells.** Which words, and where: `in` and `words`, for each. The member may see all of them, since they wrote or adopted them. That a leg is withheld isn't told.
7. **A language without a list** (`accusingWords` gives `null`): nothing is found and the conclusion is taken. Else nobody there could conclude. The case is judged in its own language.
8. **The assistant.** A version it suggests is judged before it is held (`checkProposed` of `slice/answer-check`); nothing is added. One that gets through can't be concluded on.
9. **A code that sounds like a verdict.** `obligation_against_act` says which side says what had to be done and which what was done. Its words on the screen say just that, and it stays; whether the act met the rule is a determination's (`537qee`).
10. **Cause, effect, and what should be done** (`ghfdbc`). A cause is another question, with its evidence, or `stateCause` on the determination; what came of a breach is `slice/breach-effects`'; what should be done is an action. No new field takes any of them.
11. **The argument stays, unread, until 12b.** `againstOffice` may be left out of `conclude_question`, `conclude` and `conclude_candidate`, takes anything, and is kept nowhere. The tests of eight packages outside 7a-2 and two worlds (`tools/world`, `tools/world-stances`) send `{ against: false }`; without this one unit would change them all.

## 2. The units

| Unit | Changes | Waits for |
|---|---|---|
| **7a-1. One rule for quotation marks** | `found/rule-questions`, `slice/case-judging` | 1a, 4b. May start then; 9b wants it too |
| **7a-2. Nobody is asked** | `slice/citing`, `slice/project-stances`, `slice/contradiction-acts`, `ui/question`, `ui/document`, `edge/words`, `app/plane` | 7a-1, **6b** |
| **7b. The answer leaves what is kept** | `slice/basis`, `slice/question-keeping`, `slice/question-reading`, `slice/citing` (one line), `edge/words` | 7a-2 |
| **7c. The docket finds the office** | `slice/docket`, `tools/world-docket` | 4a. Best before 6b lands |
| 12b. The last names | the argument in the three acts and whoever sends it; `ChainFinding.againstOffice`, `AgainstOffice`, `officeTexts`, `office_finding_unsupported` in `slice/case-facts`, `slice/case-document`, `slice/case-judging`, `tool/case-checker` | 7b, 10 |

**What differs from the table there, and why.**

- **7a waits for 6b.** `slice/case-checks` states a finding by the member's yes, and thirteen places of its tests make one; with citing changed first they fail. After 6b nothing reads the answer. It holds nothing up: 8 and 9 run meanwhile, and 10 waits for all.
- **Seven packages in one unit.** An act that asks and a screen that asks can't part company: with the screens first, an act refuses for an answer nobody gave, or a "no" is written in a member's name (`s8y2p6`); with the acts first, `ui/question` still offers a yes that nobody keeps. Six of the seven lose code and gain a few lines. `app/plane` was missing from the table: it fills the finder's slot, and its test concludes with a yes.
- **`slice/basis` goes in 7b,** since after 7a-2 only the two keepers and `edge/words` read its form.
- **7c is new.** `subjectsNamed` of `slice/docket` takes the offices a response can be from as its subject from `chain[].againstOffice` alone (`src/judge.ts`, `subjectsOf`). From 6b on that is `null` in every case, and the office would no longer be offered (`ta9082`). It reads besides the office of each determination's act (`determinations[].act.office`), whatever was stated of it. In the contract's comment "each office a finding is against" becomes "each office whose act the case sets beside a rule, or that a finding is against".

**The builders' order.** One worker for 7a-1 and 7c; one for 7a-2; the same or another for 7b.

| Unit | Files | What |
|---|---|---|
| 7a-1 | `found/rule-questions` `src/accuse.ts` | `accusingUnlessGiven`: `accusedIn` of `slice/case-judging` with its marks and quotations moved here, `isGiven` becoming the lookup in `given()`. As there, nothing said runs over a mark |
| | `slice/case-judging` `src/accusing.ts` | keeps `WHOSE`, `givenBy` as a list of texts, and `accusingFaults`. No check, code or word changes. Where the two comparisons differ, the tests that stand decide |
| 7a-2 | `slice/citing` new `src/accusing.ts`; `src/offices.ts` goes; `concluding.ts` (`planned`: `answerJudged` out, the words in its place), `openers.ts` (`beside`), `declare.ts`, `start.ts`, `state.ts` | dependencies `found/rule-questions`, `found/civil-time`. A passage's words by `passageText`, which waits for nothing; an account by its id (`OBS`). `conclusion.againstOffice` is written `null` until 7b |
| | `slice/project-stances` `acts.ts` (`judgeConclusionWords` where `judgeOfficeAnswer` stood, before the member's version is accepted), `words.ts`, `shown.ts`, `documents.ts` (`againstOffice`, `officeNames`, `thingsRested` of a conclusion), `declare.ts` | |
| | `slice/contradiction-acts` `questions.ts`: `beside` takes `said.a`, `said.b` and `reason` of `turnedOut`; `declare.ts` | |
| | `ui/question` `office.ts` goes; `concluding.ts`, `concluded.ts`, `seen.ts`, `ops.ts`. `ui/document` `office.ts` goes; `settling.ts`, `contradiction.ts`, `ops.ts` | the refusal stands at the form with the words it names; for a claim, the way to write another reading |
| | `app/plane` `src/offices.ts` goes; `compose.ts`; `test/workers/program.cases.ts` from its line on what the acts name | `jurisdiction` is among what every package is given already, there and in `tools/world-questions` |
| | `edge/words` | below |
| 7b | `slice/basis` `src/office.ts` goes; `slice/question-keeping` `state.ts`, `document.ts`; `slice/question-reading` `strength.ts`; `slice/citing` `concluding.ts` | |

**Words.** Out in 7a-2: `office_answer_missing`, `office_answer_malformed`, `office_duty_unnamed`, `office_duty_benchmark`, `basis.office-answer-part` where it is told, and the sentences `screen.contradiction.office-*` and `screen.question.office*` that nothing uses then. `not_an_office` stays (`slice/norm-answers`). Out in 7b: `basis.office-kept`, `basis.office-answer-part`. In:

- `words_accuse`, for all who refuse by it: "These words say that somebody broke a rule: {words}. No member says that: the evidence decides it." "Say what happened and what shows it. What a document says can be quoted in its words. Whether the rule was followed is stated by Civicsmith, in a determination."
- `AccusingIn`: "What the reading says", "A set of reasons", "What would change it", "What is said beside it".
- To `screen.question.conclude-takes`: "Say what happened and what shows it, not whether a rule was broken."

**The tests worth writing.** 7a-1: a quotation in none of the texts is found, one that is in them isn't; `given` isn't asked where no quotation accuses; `null` spares it. 7a-2: a conclusion refused for its claim, for a set's statement, for its falsifier, for a comment and for why a side is wrong, each naming the words, and in a denial and a question alike; a question that asks "Did the council violate section 4?" concludes on a claim that states facts; "violated" quoted from a cited ruling passes, from a member's own account or from nothing doesn't, and passes beside a leg withheld from the caller, who is told nothing of that leg; a member's own version isn't accepted by a conclusion that is refused; a conclusion with no `againstOffice` and one with a yes are kept the same. 7b: none; those of the answer go. The tests of the asking go with it: `conclude.cases.ts` from "a member is asked of an office", `stances.cases.ts` from the answer on an office, `concluding.test.ts` and `document.test.ts` likewise.

## 3. Which text changes to what, where a package is being cut

- **`slice/determinations`, `slice/breach-effects`** (pull request 1032): nothing. No text there speaks of the answer on an office.
- **`slice/case-check-forms`, `slice/case-checks`** (1030, commit 620014fa): all of it is 6b's, and named in §4. No text there is this unit's.
- **`slice/citing`:** the imports; `CitingStart.jurisdiction`; the whole section "whether a conclusion is a finding against an office" becomes "what a conclusion's words never say"; `concludeQuestion`, `concludeFor`.
- **`slice/project-stances`:** the imports, `ConclusionEntry`, `conclude`. **`slice/contradiction-acts`:** the imports, `concludeCandidate`. **`slice/question-keeping`:** `ConclusionMade`. **`slice/question-reading`:** `OwnConclusion`. **`slice/basis`:** the head, and the section out. **`ui/question`, `ui/document`:** a sentence each. **`found/rule-questions`:** its last section.
- **`slice/norm-answers`** (3b-1, whose builder has it): in the comment of `WordsAccuse`, "(`accusingWords` of `found/rule-questions`)" becomes "(`accusingUnlessGiven` of `found/rule-questions`; a quotation is given by the pieces that the member shows with these words, a member's own account excepted, and where one can't be read it isn't held against them)". The same holds for the cause and the notes of `slice/determinations`. Until 7a-1 is in they ask `accusingWords`, and a case refuses what slipped by.

## 4. What this needs of 6a and 6b (`claude/br-6`)

1. `slice/case-checks` reads no answer on an office: neither `againstOffice` of a project's or a question's conclusion, nor the items `againstOffice` and `judgeOfficeAnswer` of `slice/citing`, nor a type of `slice/basis`' section on it. `src/office.ts` (`officeAnswered`, `officeStated`) goes; `ChainFinding.againstOffice` is `null` from then on, and so nothing is left for `sidesSaid` of `src/persons.ts`, `src/copied.ts` and `src/checks.ts`.
2. In `slice/case-check-forms`, the want `office_answered` goes: lines 225 to 229 whole, and its name in line 461.
3. A leg on a rule is measured today for the office that the yes names (`legRests`, `At.office`). It needs another: the office of each determination that rests on the finding, else those the question is about.
4. `cause_not_established` and `effect_left_out` (lines 639 to 644) are told of a determination's cause and effect, or go.
5. No test of theirs concludes with a yes any more; `{ against: false }` may stay until 12b.
6. An owner whose case is refused by `words_accuse` for a finding's claim, reasons or falsifier is told that the question is concluded again on another version; this holds for conclusions made before 7a-2.

## 5. What becomes of what teams kept

No team's copy is installed and no case is published, so an answer stands in copies for tests alone. There the yes or no, its words, and what its legs rest on are read by nobody after 7b: the reader of a stored conclusion takes the fields it knows and hands on no other. They are carried nowhere, not even as history: a member's word that an office did wrong is what items 990 and 991 take out. The conclusion itself stays, with its claim. One whose claim accuses stands as it was made, is refused in a case, and is concluded anew.

*Should a copy be installed before 7b lands,* this is looked at again first: history isn't dropped then (`5sa174`), and the words of an answer kept in a file must still be found by an expunging, which after 7a-2 no longer looks there (`textsOf` of `slice/project-stances`).

## 6. Notices and entries

**Flaw notices:** none stands open on these packages that this mends; `ngdp76rpc` (`slice/contradiction`) and `nf1nezz68` (`slice/case-checks`) are others'. **The repeats:** no job of [`repeated-reads.md`](../port/owed/repeated-reads.md) falls here. One goes by itself: the walk of up to 100 questions beneath a version, made each time a member was asked and twice as they concluded.

| Unit | Requirement notices it closes |
|---|---|
| 7a-2 | `slice/citing`: `n0e7z2ttr`, `njjvfd3b6`, `nk98kwggz`, `nnap2xyfq`, `nvj9wh8az`, `n9y5ezs31`. `slice/project-stances`: `nqbzt7780`. `slice/contradiction-acts`: `nr07e8bh1`, `nxcca5tdc`. `ui/question`: `n34gt1tbp`, `ncek6d72v`, `n5vt7zpqz`, `nvgq54rtr`. `ui/document`: `n1vmjrpa8`. `app/plane`: `nzjcd9bs3`, `n93vfn1wd` |
| 7b | `slice/basis`: `naa488ms6`, `nv5agyh24`. `slice/question-keeping`: `n735ksgtd`, `nvphw4n3w`, `nspj3cvdt`, `n3chj4epc`. `slice/question-reading`: `npw959sew`, `nwbba8s22`, `nnzwaa6ep`, `nmxf3r21e`. `slice/inquiry`, which cites none of them and needs no change: `n2e20n366`, `nbbzwce4q`, `n6xb5w2nt`, `n39jdgp21`, `naxnbsczd`, `nwyw5nag6`, `n7qm1r3nf`, `nnv4cxtbc` |

**Rests on:** 7a-1 `c02xkd`; 7a-2 `ghfdbc`, `c02xkd`, `kg2pxq`, `mc3h9x`, `xmn9ry`, `537qee`, `s8y2p6`; 7b `ghfdbc`; 7c `ta9082`. The cites of `wbsmnh`, `9bf6xc`, `np67qm`, `jkdhqp` and `nh6ewp` leave these packages: what an office is measured against stands with `slice/case-document`.

**Wordings that need a fold,** for the architecture session:

- `c02xkd`: which words of a conclusion it holds for (§1, 2); that a quotation is spared where its words stand in something cited, and never from a member's own account; that where this can't be told as a member concludes, the case tells it.
- `77gvnq`: its goal "the rule says X, the department did not-X" and "a question whose conclusion is the discrepancy" read as a member's verdict. Proposed: the conclusion says what one says had to be done and what the other says was done; whether the rule was followed is for a determination.

**What a member is refused, or meets as a limit,** for Bob to know of (contracts' rule 4): a conclusion, a project's or a question's own, whose claim, reasons, falsifier or comment say that somebody broke a rule, a denial and a question among them, and now and then a harmless sentence; an accusing quotation that nothing cited holds, or that is from a member's own account; and a reading whose words accuse, which has to be written anew to be concluded on.

## 7. What is open

**Bob's, not raised yet:** whether a member's own words may say that a rule *was* followed (with the coordinator). Built as the canon now says: only words that a rule was broken are refused. If he says no, one more kind of word in `found/jurisdictions` is found by the same two functions, and nothing here moves. Until then a claim "The council followed the ordinance" passes, and can stand in a case beside Civicsmith's "undetermined".

**Not covered, as `c02xkd` says itself:** "the mayor ignored the council"; and a phrase broken by a quotation mark ('broke "the law"').
