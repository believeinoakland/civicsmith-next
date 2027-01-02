# Item 1399, the small counts (claude/br-1399-c, from dc11fd3862; origin/main not taken in)
Goes by small-counts.md, Arch's word at its end, and arch-at-landing.md (16:06 UTC). Part 3 isn't built.

## 1. Which ways such a count gets out, by the types
"Small" = one to nine people by race, ethnicity, sex, age or the like, from a list not known to have been public.
| Where | Way | Before | Now |
|---|---|---|---|
| Case | `CaseDocument.calculations` (results, steps, input file), list said to hold private persons | refused (`private_list_told`) | the same |
| Case | the same, whoever looked said no to that question, and the draft calls the fact material | stated | **stopped**: `calculation_stated`, why `people_list`, whatever the number (see question 1) |
| Case | the same, nobody called it material | the owner is asked (`person_facts_said`) | the same; now also where the column came in by a join (`b.Race`) or through a calculation taken in |
| Case | list public, by the record or a member's "where anybody can get it" | stated | the same, as Arch said |
| Case | a number in a sentence, a title or an exhibit's own words | owners read and say (`ew2jnz`) | the same: no program reads it |
| Letter | sentence citing a held finding with such a calculation, or one under a question beneath it, in the claim, a step or a group's row | borne out, or "say why it stays" | **stopped**: `sentence_small_count`, for an opinion or a question too |
| Letter | sentence citing a determination that rests on such a finding, or that gives a harm's amount from such a calculation | as above | **stopped** |
| Letter | a blank the record or a template filled | as its sentence | as its sentence: held by what the SENTENCE cites |
| Letter | sentence citing a published case, or another team's accepted one | borne out | the same: it is out already |
| **Not covered** | sentence that cites nothing of it ("we counted 4") | asked why it stays | the same |
| **Not covered** | "12 of 14", by which 2 follows | - | not found; said in the contract, as Arch asked |
| **Not covered** | the groups of a step whose table is no answer; groups by week, fiscal year or business day | - | not found; said so |
| **Not covered** | a number inside quotation marks; number words in another language (figures are read in any) | - | said so |
| **Not covered** | a list, or a page of one, sent as an exhibit of a letter | goes as it is | the same (question 2) |
| **Not covered** | a calculation its reader may not see, beneath a finding that they do | withheld by the finding's own check | nothing is said of any number, or trying 1 to 9 would tell it |
| **Not covered** | a letter approved before this landed and not sent yet | - | its approval stands |
| Counsel packet | documents whole; its own words cite nothing that is checked | - | not touched (folds) |

## 2. What was built
- **substrate/like-cases:** `ToldBy.declared`, by table and own heading, through joins, groups, calculations taken in and a workbook's ranges.
- **slice/case-judging (not in the task):** `countsSaid(sentence)`, 700 bytes of contract. It holds the one reader of a sentence's numbers; a second in filing-facts would have read dates and "section 4" otherwise. Its contract had changed in 1399 already.
- **slice/filing-facts:** `src/small-counts.ts` (`smallCounts`), `SentenceChecked.smallCount`, `FilingFactsStart.renditions?` (left out: no list counts as public). found/calc and slice/renditions went from dev to dependencies, so pnpm-lock.yaml changed: whoever joins runs `pnpm install --frozen-lockfile`. app/plane hands renditions in.
- **slice/filings:** the code in `ApproveRefused`, after `sentence_contradicted_held`. Such a sentence isn't asked why it stays.
- **slice/case-checks:** `src/people-list.ts`, new; three small places in person-facts.ts, two lines in calculations.ts. The half-a branch touches neither file.
- **slice/case-check-forms, edge/words:** the code and the words of both. items.ts untouched.

"Public" is asked of all that the calculation was made of, by what the caller sees, so no refusal tells of a list or a paper that they don't. Words: "a list that isn't known to have been public".

## 3. For the screens (another step)
- **Letter** (ui/action, before approving): `beforeApproving.refusedFor[].code === "sentence_small_count"` with `sentences`. The words stand in edge/words (refusals.ts). Beside the sentence it could say: "Say “fewer than ten”, give a wider group, or count in a list that was public."
- **Case** (ui/case, what is wanted): `calculation_stated` with `why: "people_list"`, words in codes/slice-case-checks.ts. Best with a link to the look of the document, where `publicAt` is said.
- **Calculation's page** (ui/subjects): `tells.declared` is there; nothing has to be shown of it.

## 4. Questions for Arch, each gone on by the recommendation
1. **Case: any figure, or only under ten?** Your word speaks of a count under ten. Built as drawn: where the fact is material and the list isn't public, no figure, since the list's own file, row by row, would travel with the case. Cost: a paper of totals by race that names nobody, and isn't known to be public, is refused too, until a member says where anybody can get it. Recommended: leave it.
2. **A letter's exhibit that is such a list:** not stopped. Recommended: a notice of its own, as it needs the look a case has.
3. **"Fewer than ten" as a way on:** you named a wider group and a public list; `rh116q`'s own title gives this third. It is in the letter's words. Recommended: keep it.

## 5. Older cases
Turned: case-checks beneath.cases.ts ("... waits until the case says that this is material"): its list is now served, and it also holds that the calculation is stated. like-cases measures.cases.ts: five whole answers get `declared: []`. Test worlds of filing-facts and filings hand renditions in where the world forgets its copies.
Searched, not turned: after.cases.ts:234, beneath.cases.ts:201 ("age", never read), judging.cases.ts:291 and moved.cases.ts:486 (a fact that cites a finding, no calculation), ui/subjects (types clean, no whole answer compared), whole answers of `beforeApproving` and `SentenceChecked`.

## 6. Each new case's acts, held against their ops before the first run
| Act | Refusals read, in src | Why it passes |
|---|---|---|
| bring (finishUpload), limited to TIPS or not | intake/capture filing.ts:126-163, :73-78 | ann brings it herself, by no public way, and has joined TIPS |
| capture (captureAddress) | intake/gathering asking.ts:148-161 | a member, an https address, no sign-in; not limited, which a public paper may not be |
| declareTable | substrate/datasets datasets.ts:870-874, 914-1024 | a member; header as wide as the rows; one delimiter, or one column; no telephone or address; no focus |
| createCalculation | substrate/analysis calculations.ts:190-263, compute.ts:199-222, 704-815 | her own sight of each input; closed grammar; no period chosen, so no resolution differs; kind "count" asks for no ratio; no threshold |
| citeLeg on a calculation | slice/citing legs.ts:41-65 | each leg once in its question, none a hunch |
| homeDetails, checkHomeDetails with publicAt | slice/case-evidence look.ts:122-140, 232-290, door.ts:34 | the case reaches the document; `shown` just read; `lists` null is allowed beside `publicAt` |
| prepareText, reviseText | slice/filings prepare.ts:170-262, filing-facts may-prepare.ts:12-27, declare.ts:169 | no determination and no statement, so no risk is asked; the held finding stands; `seen` just read |
| beforeApproving, approveText | slice/filings approving.ts:84-150, 187-230, 236-262; pointing, phrasings (en, test-port-ellery) | none of the phrases; no blank; all papers in ann's sight; stake readable; credit "team"; reasons given for what is asked |

## 7. Checks
Types clean after the last change: like-cases, case-judging, filing-facts, filings, case-checks, edge/words, app/plane, ui/subjects, ui/case, counsel-packets, plans, plan-replies, determinations, case-preparation, case-signing. ui/action has its five known errors and no other. biome run on all changed files. Contract bytes: like-cases under 37,000; case-judging 96,183; filing-facts 57,837; filings under 92,000; case-check-forms under 93,000. The lists of keys are up to date.
Runs, each a new file, once by `pnpm -w once`, all green the first time: like-cases `declared` (1 case), case-judging `counts-said` (1), filing-facts `people-counts` (1), filings `people-counts` (1), case-checks `people-list` (2). Avoidable: none. The first call for like-cases was refused by the gate before any test ran, as the lockfile had changed; after `pnpm install --frozen-lockfile` it ran. Kept: run-c-*.txt.
**A flaw that isn't mine, weight 2:** the gate says of slice/case-checks "never kept": its turbo.json leaves `moved.cases.ts` out of the part `test`, and the gate finds a file by whether its name stands in the text (tools/build-cache/src/reaches.ts, `namedIn`): "rules-moved.cases.ts", which half a added, holds "moved.cases.ts". It imports nothing of it. No pass of that part is kept, so my green file there, and every other file of it, would run again. Mend it on claude/br-1399-a before the list, by a name that doesn't end so (`rules-changed.test.ts` and `.cases.ts`). I left it, since that file is half a's.
No case of its own: a sentence that cites a DETERMINATION (by its held finding, or by a harm's amount), a question beneath a finding, and a workbook's ranges. By reading alone.
Suites due (once, by the lander): substrate/like-cases, slice/case-judging, filing-facts, filings, case-check-forms, case-checks, edge/words, app/plane, and those above whose inputs these are, as the build cache says; case-judging, filing-facts, filings, case-checks and edge/words were due for 1399 already.

## 8. Commits, read by nobody else
8e4e8a73a6 like-cases; db05f5f453 case-judging; e044c9c0d3 filing-facts, app/plane, lockfile; e85f452e4b filings and its words; 8c45716d56 case-checks, case-check-forms, their words.
A fresh reader should look at: `countsIn` in small-counts.ts (which steps go by the column, and that groups aren't people); `NUMBERED`, `IN_TIME` and `ONE` in case-judging stated.ts; `smallBeneath` in evidence.ts.
