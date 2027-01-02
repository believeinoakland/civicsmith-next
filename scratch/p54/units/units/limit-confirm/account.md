# limit-confirm, built so far: substrate/norms, norm-binding, analysis (2 January 2027)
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
