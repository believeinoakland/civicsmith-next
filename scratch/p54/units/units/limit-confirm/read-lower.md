# limit-confirm: substrate/norms, norm-binding, analysis, read by a second reader (2 January 2027)
Read 032874dc51 and eb45902cdb against design.md, read-design.md and account.md. By reading and type checks alone; no test was run.

**Result: sound. No fault in the code. Two contract comments mended, no type, op or refusal changed.**

## Who reads each new item (from the types and the code)
| Item | Who reads it | Held |
|---|---|---|
| `LimitRead`, `limitReadsOf` | norm-binding `read_norm`; analysis `targetInText` | same test as `Norm.targetInText` (`limitFound`): hidden target = no target |
| `confirm_norm_limit`, `limit_not_open` | ui/subjects, edge/words (not built) | |
| fact kind `limit_read` | `factSeen`: withdrawFact, `normChangesSeen`, the row's id, find; `standingFacts` (what a limiting leaves behind); `HOLDERS` | every one goes by all of the target's passages |
| `NormChanged` `limit_read` | case-checks (asks `normChangesSeen` first), norm-answers (wakes), contradiction and reevaluation (by the norm), determinations (answers nothing), following (declared alone) | none tells a hidden one |
| `NormRead.limitReads` | `read_norm`'s caller, an AI too | |
| `"member"` | `read_calculation`, trial; `occurrenceEvidence` through `isLimitOpen`; left out for a case | |

## What weighed most
1. **A limit that the words lack passing as the rule's own: no.** Open only for `null`; `false`, `true`, never asked and no target are refused alike; `Norm.targetInText` is never moved; analysis says `member`, never nothing.
2. **Told to who may not see it: no.** Norm unseen gives `norm_unknown`; target unseen gives `limit_not_open`, as with no target; the feed, find, the id and the withdrawal go by every passage of the target. "One stands" is the same code.
3. **After the paper:** out of use: the reading stands, a new one is refused. Limited: hidden with the target. Expunged, or its file gave way: target and reading hidden at once, and the target's part goes in the consumer's run. Under a hold the rows stay, hidden.
   **Its words become readable and say otherwise: the reading stands**, as what was found was asked once at the declaring. It is always told as that member's. A member withdraws it, or corrects the rule. The contract didn't say so; now it does.
4. **The norm corrected:** the new one is asked anew and has no reading; the old keeps its own.
5. Two at once: judged again after each wait, and written in the same turn: one stands.
6. Duties: the scheduler's pass sees the same target and so the same reading. A standard's text that is kept inside the team gives it no calculation at all, as before.

## Mended
- analysis, `targetInText`: the comment said of every value but `true` that it isn't known whether the target was met, which `member` contradicts. Now: false or null, not known; `member`, `target` holds by that reading.
- norms, `LimitRead`: that it stands though the paper leaves use or is read better later.
- Three comments in src wrapped.

## Texts for an AI
Both true, and I found none shorter that stays true. `read_policy` and `read_standard` say of `null` "couldn't be told", which stays true; they don't tell of the reading. They were left.

## Cases
Each act held against its op: as the table in account.md has it. I found no wrong argument, and no act that its op would refuse. The made-up ids: none.

## For what is built next
- **slice/filing-facts, `calculationTold` (src/worked-out.ts):** beside the day a duty was met (account.md, reading 3), it gives every input's figure as bearing out a sentence. `calculationForCase` adds the threshold to those inputs where the evaluation read one (src/for-case.ts). So where that is a norm's limit, its figure can bear out a letter's sentence with no mark, for `null` and `member` both (`false` is left out by `countsUnfound`). account.md says that a calculation cited by itself gives no reading of a target: true of met or missed, not of the limit's figure. I didn't trace which recipes keep a threshold there. Look at it together with the met day.
bytes: norms 86112, analysis 99997 of 100,000, norm-binding 89617. Head a7ea2122b3, pushed.
analysis' contract has 3 bytes left: whatever the joint adds there needs this text, or another, cut first.
