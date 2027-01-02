# limit-confirm, the lower part, as it stood at eb45902cdb: substrate/norms, norm-binding, analysis (2 January 2027)
Branch claude/br-limit-confirm, head eb45902cdb (032874dc51 norms, eb45902cdb the other two), over 0e01f1102d. Pushed. **No test was run.** Type checks pass: the three, and slice/norm-answers, determinations, case-checks, filing-facts, substrate/analysis-proposals, obligations. **ui/subjects fails to compile, as expected until the next step:** edge/words lacks words for `limit_not_open`. So nothing above may be landed from this head.

## As built, where the design left it open
- The act refuses in this order: arguments_malformed, not_a_member, text_malformed, norm_unknown, limit_not_open, then the passage (CitationRefused).
- "One reading stands" is asked in the judging, which `acted` repeats after each wait, in the same turn as the write; not once more inside the transaction (the design's words): nothing can come between.
- `LimitRead` carries no passage: it is the target's own. The row keeps it (`cites`).
- A reading isn't in `besideRead` of src/removed.ts nor in `GOING`: the target that it goes with tells it.
- analysis: `isLimitOpen` (false or null) beside `targetInText`, for the trap in `occurrenceEvidence`. `isLimitUnfound` is unchanged.

## Bytes of the contracts
norms 85,992; norm-binding 89,617; **analysis 99,978, 22 left.**

## New text told to an AI, whole (Arch reads these)
1. `read_norm` (norm-binding), added at the end: "`limitReads`: members who say they read it there: name them, unless withdrawn."
2. `read_calculation` (analysis): "Where `targetInText` is given" became "Where `targetInText` is false or null"; added: "Where `member`, say who read its limit there (`read_norm`)."
told.mjs: ask 73.5 > 73.7; **check 74.6 > 74.9 of 75, 58 bytes left**; case_account 69.7 > 70.0. None else is over 70.

## New cases, each act held against its op in src (not run)
| Case | Act | Why it passes |
|---|---|---|
| norms limit-read (1) | declare_norm of a policy with a target | the same arguments as limit-in-text, which passes |
| | confirm_norm_limit, Ann | member; reason given; the norm is seen; the reader answers `null`, she sees the one paper, none stands; the paper is in use |
| | the same by Bo while it stands | refused limit_not_open: isLimitRead |
| | withdraw_norm_fact, Bo | factSeen: the norm, the paper and every passage of the target are open to him |
| | confirm with the paper out of use | limit_not_open is passed (the one before is withdrawn), then document_not_in_use by `settled`/`ask` |
| | confirm, Bo, in use again | as the first |
| norms (2) | confirm of: found, missing, no target, a part not named a target | targetInText true, false, absent, absent: each limit_not_open |
| norms (3) | released policy, its metric in a paper limited to PROJECT_A | the same as limit-in-text's last case; Ann is in the project |
| | Bo withdraws; Bo confirms | fact_unknown (target.rests holds the hidden paper); limit_not_open (the target is withheld) |
| | Ann withdraws once the paper is expunged | fact_unknown: no target part is left |
| analysis limit-read | create, accept | the arguments of limit-unfound, which passes |
| | confirm, withdraw, Ann | the reader answers `null`; the policy's one paper is open |
The four traps: no id is made up; nothing goes past a type but `ask as never`, as in limit-unfound; no older case compares a whole norm's read with a reading in it (the field is left out where there is none); the new table stands in NORMS_READINGS, which readings.test.ts compares.
Not in a case: find at a passage. A norm of which somebody doesn't see a paper is left out of find whole already, so the reading can't show there.

## Reading 3: what a duty's page and a letter say (read, nothing built)
**No lower contract has to change for either.**
- **The duty's page** reads the duty's own rule already (`readNorm`, ui/subjects src/due-date.ts:284), and that answer now has `limitReads`. So beside "met by a calculation" the page can say that a member read the rule's limit. Only for a duty whose source is that norm. For "overdue" it can say it where a calculation that counts says not met (`meets` false).
- **A letter: yes, it can state it with no mark.** slice/filing-facts src/worked-out.ts, `occurrenceTexts`, gives the day on which a duty was met as something that bears out a sentence, whatever it rests on. So "the board met this on 20 February" passes as the record's fact though only a member read the limit. It gives no "overdue" and no "missed"; the day that it fell due is given, and is true without the limit.
- **Smallest mend:** there, leave the met day out where the calculation that met it is held to a norm whose limit a member read: `evidence` of the occurrence > `calculationForCase` > `threshold.norm` > `limitReadsOf`, all in hand in that package. The sentence is then not borne out. A calculation cited by itself gives no reading of a target (looked at).
- Not looked at yet: a case's document (slice/case-document, case-evidence src/duties.ts), which is published. Next step.

## Open notices on the three packages (canon, read today)
Would change a contract item that we or the joint use:
- **nqsh977ry** (analysis `InputRef`): a count over passages, and days between two papers' dates, as inputs. It adds to `InputRef` and the recipe; a design of its own is asked for, and analysis' contract has 22 bytes left: **the package has to be split before it.**
- **nk11dd1v5** (analysis `CalculationKind`): recipes for like cases; its contract work is substrate/like-cases, whether analysis' too I can't tell.
Code alone, no item changes as far as the notice says: n4qnr2qc6 (waits on `normEvents`, which is there; nqc1my2ee of norms closes with it), nqmy24r91, nhfsbtkzf (before a page binds a workbook's input).
Met by B2, closing with the joint: nkxdyawpv, nzjx277ar, nz5nm8x03, naw5txw8v, ng65nex4d. Ours: nvcdx4787. norm-binding has none.

# The rest (after the reader's a7ea2122b3, joined with 9f6447f675)
**No test was run.** Type checks pass: edge/words, ui/subjects, slice/filing-facts, slice/case-checks.

## Traced: what leaves the team, or states a duty
| Where | What I found | Done |
|---|---|---|
| slice/filing-facts `occurrenceTexts` | the day a duty was met was borne out where only a calculation held to such a limit says so | left out (`isMetByUntoldLimit`), unless an event said to have met it has that very day |
| `calculationTold` | the limit's figure and the result were borne out where the recipe reads the limit as its threshold, itself or through a calculation beneath | the calculation bears out nothing (`countsUntoldLimit`), a member's reading or none. One only set beside the limit bears out what it did |
| a case's document | states no target as met or missed, and of a duty only a member's match with an event. But an input that is a rule's limit stood there with no mark | `limitEntered` of slice/case-checks: the mark that a figure typed in has. A member's reading reads "can't be told": a case names no reading |
| slice/case-checks src/ended.ts | asks whether a duty was met in time to leave out that its law ended; says nothing of it | nothing |
| slice/determinations | states no duty as met or overdue and no target. It gives a calculation's figure with `countsUnfound`, true for a limit that wasn't found; of one that can't be told it says nothing, as of every figure of which it can't | nothing; **left open:** its amount can enter a letter by src/points.ts with no mark where it is worked out by such a limit. I read `isAmountUnfound` there and didn't change it, since the mark would be a field of slice/determinations' contract |
| slice/filings basis, action dates | "overdue" there is of an action's own dates | nothing |

## The duty's page
`limitSaid` of ui/subjects src/due-date.ts: where the time reads met or overdue and a calculation that counts says so, the page says who read the limit, from the rule that it reads already. **No case draws it.**

## New text told to an AI in this part: none. told.mjs: ask 73.7, check 74.9, case_account 70.0.

## The three lists of BUILDERS.md
1. Nothing. 2. The act and the refusal have words; `Calculation` and `Trial` stand in test/unmet-types.ts as `shape`, since `member` is a code written in them. 3. Nothing: ui/subjects asked norms already.
test/say.test.ts has no list that a screen's sentence with a placeholder goes into, as far as I read it.

## Cases, held against the code (not run)
- filing-facts limit-read: `declare_norm` with the fields of policies' detail; `create_calculation` with the recipe of limit-unfound, whose threshold is the norm's; `confirm_norm_limit`: `null` to Ann, none stands. **Least sure of all:** that world's policies with a real reader of passages; whether `found` is asked after it is set (it is read as the act asks).
- ui target-form, limit-in-text: given readings; fields by the names that the form gives them.
- **Without a case:** the met day in a letter, the mark in a case, the sentence on a duty's page.
