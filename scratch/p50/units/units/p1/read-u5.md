# Second reading of U5 (branch claude/br-p1-u5)
By reading; **no test was run.** Typed after my mends: norm-answers, filings. Biome on both and contradiction; package-keys clean. My commits, read by nobody else: **a1a51c28e5** (norm-answers), **e3dc3ec0d0** (filings), **1a080ed886** (contradiction, one comment).

## 1. norm-answers: an event behind a rule
P: the project's papers. H: a paper of another project. "Named": when the rule, adoption, relation or line that names the event was recorded.

| The event | Before U5 | Now | Does H show? |
|---|---|---|---|
| P alone | binds | binds | no |
| P; H attests it after it was named, same day | not known | binds | no |
| P; joined since with an event of H, same day, either one kept | not known | binds | no |
| the same, H's event gives another day, P's governs | not known | binds | no |
| the same, H's day governs, or H calls it off | not known | not known | yes, by "not known": the tradeoff the design decided |
| P and H both, before it was named | not known | not known | yes, in the same way: decided ("all of these must count") |
| H alone | not known | not known | the event isn't told of; the project's own letter still counts |
| parted again, or H withdrawn | binds | binds | no |
| P withdrawn, H stays | not known | not known | no: P gives no day any more |
| P and P0 before it was named, P0 withdrawn or gone since, H attests later | not known | U5: not known. **Mended:** binds | U5 yes, now no |
| the same without H, as a statement with P0 not to go out | stated | U5: P0 stood in its way. **Mended:** stated | - |
| P; named by this rule, H after that, then named again by an act of another project | not known | U5: not known, since the last naming counted. **Mended:** any one naming is enough: binds | U5 yes, now no |
| P withdrawn, H stays and gives no day | not known | U5: could count by no paper at all. **Mended:** not known | - |

The nine uses of `eventDocuments` (lines as in the design), and the tenth:

| Line, function | Asks | Judgment |
|---|---|---|
| 115 `lineCounts` (missed by the design) | does a line count | `eventPapers`, by the line's instant: right |
| 268 `startDocuments` | lists papers | stays: each is asked singly later |
| 291 `factsOf` | does a relation count | `eventPapers` from `answerCounts`, all papers from `timeDocuments`: right |
| 304 `answerCounts` | does an answer count | `eventPapers`: right. (The account lists 304 among those that stay; the code is right.) |
| 379 `uncountedOf` | what counts for nothing | `eventPapers`: right |
| 752 `boundOn` | what is left out of the binding | `eventPapers`: right |
| 978, 981 `timeDocuments`; 1023 `overrideDocuments`; 1084 `ruleDocuments` | list papers | stay: filtered singly at the end of `ruleDocuments` |
| consumer.ts `documentsHere` | which papers to listen for | stays: more papers only mean more looking |
| for-above.ts `dayNamed` | the day of the act itself | stays: no rule's event |

An event that took back a vote, and one behind an "outside" record, have no instant here, so they go by what was known before any joining alone: less is said, never more.

**For U6** (the rule as it is now): an event counts by the papers by which it was known at an instant that something naming it was recorded, of those that attest it still. Any one such instant is enough. All of these papers must be the project's, and they must give the day that the whole record gives. Else by all its papers.

## 2. Figures
- `notInText` and `beneathNotInText` come only from `amount === false`, and never both: money gives `inText` or `beneath`. Where it can't be told, nothing is said on a side; an export says `undetermined`.
- A fact follows the sight of what it was read from, so who sees the amount may be told of the root, and nobody else is told. Where a side's words are withheld neither flag is given.
- `yearUnfound` counts pairs formed of what the call sees. Every place of export that renders a money fact goes through `factTold` or `moneyRow`.
- Still silent: the year on a side that a member set (`SideShown`), as left-u5.md says. s9p9w3 must keep that as not built.
- Until U6, slice/case-checks carries the amount in the words' place **without** its mark. They must land together.

## 3. Phrases
- Pointing out holds approval back until the member resolves the sentence (v0sc9r), by confirming that it only asks. For a rule quoted in a notice that is untrue. **Mended (weight 2):** for a position, what stands in quotation marks isn't looked at, the older phrases and a profile's too. Two sentences added to `positions.test.ts`; one sentence in the contract.
- **Left, weight 3:** a rule in the member's own words ("By section 12 the board must not meet in secret"), "The city should not have paid twice", and the second sentence of a quotation that runs over several are still pointed out. Dropping "must not" goes against the notice's text, so I left it.
- No older case holds such a sentence but "The town ought to buy it.", told once as before.

## 4. Contract of contradiction
Held item by item against the old text: no rule was lost in `SideShown`, `ToDisclose`, `questionsToHandBack` or the head. That the confidential ground waits under a hold is no longer said at `expungeFromCandidate`; it points to the rule of `slice/litigation-holds` ("what is covered, and what is locked"), which exists. One unclear phrase on the document's date put right. 99,995 bytes.

## 5. Cases
- Each act was held against its op: `mergeEvents`, `recordFact` with `source: { fact }` and the stage of an expenditure, `cite`, `version`, `move` and `conclude` as in telling.cases, `pairsToCompare`, `takeRendering`. I found no refusal.
- Expected answers traced: joined-behind (all three), beneath-side, year-unfound ([1, none], [3, 2], [1, 1]), export beneath, positions.
- Older cases: none found that turns, by search of those that join events, attest again or limit a paper.
- **No case covers** the mended rows of the table in 1; I added none.

## Left
First runs as left-u5.md lists them. U6 takes the rule above and passes `beneathNotInText` on. slice/filings is opened by two commits now: eb85327663 and e3dc3ec0d0.
