# P2, B: reading the three commits a075aaa510, fba99ced3e, a8deaa0330
NO TEST WAS RUN. Type checks (nice, one at a time) pass for slice/breach-effects, success-records, case-checks, edge/words; biome and `package-keys --check` pass.

## 1. Decision on finding 3: it is RIGHT and stays. The seven cases stay as rewritten
**By vs0tsj:** "That the document is the office's own is told by what it states itself: that the office wrote, sent or signed it." What another paper says isn't what the letter states. The code before counted it all the same. Notice np7aqkctv asks the same way; nak7qjn3r and n2r9zd00w ask that an owner isn't told of a hidden paper, which the finding meets by construction.

L is the letter, H another paper. bo sees L, ann sees L and H. "Told" is what the cure reads.
| Whose words | H is | The letter's own statement | Before | Now | Right, by |
|---|---|---|---|---|---|
| L's own | none | in force | stands, both | the same | vs0tsj |
| L's own | none | withdrawn | not told, both | the same | 8vc2p7, c8rw4e |
| H's alone | open to all | never read in L | **stands, both** | not told, both | vs0tsj |
| H's alone | hidden from bo | never read in L | **stands, to bo too, by a paper he can't see** | not told, both | vs0tsj, 8vc2p7 |
| L's and H's | hidden | in force | stands, both | the same | vs0tsj |
| L's and H's | hidden | bo withdrew it | bo: not told; **ann: stands** | not told, both | vs0tsj; nobody is told that H exists |
| the same, the event joined to an open one | hidden | withdrawn | as the row above | not told, both | the same |
| the same, then read in L anew | hidden | in force again | stands, both | the same | vs0tsj |
| L's and a register's, open, which is then removed for good | H hidden | withdrawn | ann: stands | not told, both | vs0tsj |
| L's own | L itself hidden from bo | any | bo isn't told of the cure | the same | 8vc2p7 |

- **Does a hidden paper show itself by what is missing?** No. An attestation that counts now names one document, L (`documentsNamed` of time: the dated fact's and the passage's). So everybody who sees L sees it, and a withdrawal by any of them takes it from all.
- **Is something untrue said of an office?** No. The cure then reads "nothing recorded shows now that the document is the office's own", which is so, and an edition's owners are told "undetermined". The way back is one act: read it in the letter.
- **What ann loses:** she could carry a cure that only her hidden paper upheld. By vs0tsj she never could.

The seven cases, traced by hand against the code: joined-own (2), withdrawn-removed (2), line-told (1), withdrawn-holds, withdrawn-since. All expect the "Now" column. They hold.

## 2. The guards that lost their use
| Code | Decision | Why |
|---|---|---|
| `isUntold` (undoing.ts) | **stays** | in use: a letter limited to another project than the case's. The project withdraws what it sees of the event, and the letter's own word, out of its sight, must not uphold the cure for the case (`curesLinked` by the project's sight) |
| `cameBy` | **stays** | gives the id under which a joined event's withdrawal is found |
| `isWithdrawn` in `undoneNot` | stays | the same |
| `isLinkedSince` (eyes.ts) | **taken out** | a link needs the letter's own word, which whoever sees the letter sees; a withdrawal is later than that. Left in, it could make a cure that bo had read vanish for him alone, where events were joined |
| last clause of `isCarriedSince` (outcomes.ts) | **taken out** | it asked that the whole record tell otherwise than the call, which can't be for who sees the letter |
| `isSince` in cures-beside.ts | kept for a later act alone | for a letter as `isLinkedSince` |
| `shownIn` of `undoingOf` (contract) | taken out | only that clause read it |

They would have hidden rows linked before this rule; no team's copy is installed (fl23-m2.md), so there are none. Tradeoff: nothing behind the one rule of `ownTold` catches a later mistake in it.

## 3. Who judges whose a paper is, by the types
By `Participant`, `Role`, `Attestation`, `HolderAt`, `CureShown.because`, `CureLinked.document`, `OutcomeOver.why`, `OutcomeOut.why`:
| Place | Judges | Sound? |
|---|---|---|
| breach-effects `ownTold`, by `ownBy` (linking) and `undoneNot` (each read) | whose a paper is: **the only place** | yes |
| breach-effects `cureShown`, `outcomeStands`, `curesLinked.isOwnStill`, `breachEnded` | take its answer | yes |
| success-records `withdrawn.ts`, `cures-beside.ts`, `why-out.ts`, `over.ts`; case-checks `late.ts` | take its answer | finding A below |
| determinations `acting.ts` | whose an ACT is | another question |
| escalation `not_the_office` | to which office an action goes | another question, same word |
| organisations `partyReader`, interest-checks `told.ts` | who signed a contract, who took part | not a paper |
| filings `pointing.ts`, action-keeping `eyes.ts` | who holds an office now | not a paper |
| ui/subjects | shows whether the words name them | since 1395 |

`namesNeither` and `hasOneOf`: read line by line, the 25 rows of names-in-text traced by hand; no flaw. Who held the office is asked by what is open to all, so it reads alike to everybody.

## 4. Findings
| | Weight | What | Mended |
|---|---|---|---|
| A | **2, public, of an office** | The like of finding 6 (left-b 6): days that only ceased to tell the order had the owners told "Your team doesn't stand by that any more", so that they would take back in public that the office undid its act. And an owner from whom a day is hidden got another key than the rest, so one outcome owed two entries | 98cf19eba2 |
| B | 4 | `isLinkedSince` could hide a cure from one member alone (above) | bcb7605a08 |
| C | 5 | The same in `isSince`: the breach stated to outsiders with the undoing left apart, not held back | last commit |

No finding of weight 1. Nothing outside these files, so no notice was raised.

**A, as built.** For a letter: `order_untold` reads "undetermined now", key `... undetermined`, for every owner. New `not_after`, which reads "doesn't stand by that any more": a later act that the days put before the breach or that proved to be the very act, and a letter older than the act by what the WHOLE PROJECT sees (`isUndoingBefore`), so alike to all.
Words: `order_untold` "The days that the record has don't tell any more that the document came after the act."; `not_after` "The record shows now that what was said to put the act right didn't come after it."
Tradeoff: where only a hidden paper says that the act was later, who sees it reads "undetermined" too.

## 5. The branch without a case (left-b 4)
For `not_the_office` **it can't be reached**: of such a cure nothing is withheld (`cureShown` withholds the norm, without which the cure isn't told at all, or the days, which are asked only of the order). The same branch is reached by `order_untold`, and is tested there.
New: success-records test/order-told.test.ts, three cases. Each act against its op:
| Act | Why it passes |
|---|---|
| `canceled`, `linkCure`, `carryOutcome`, `publish`, `slot.published` | as in outcomes-over.cases.ts, same arguments; act of 3 June, letter of 4 August |
| `placedAt`, `governs` (attest, chooseGoverning) | support.ts, as in moved.cases.ts; testimony is open to all |
| `askForDate` at a paper limited to DUES | as in success-records event-withdrawn.cases.ts; ann sees DUES |
| `determined("compliant")`, `cured` | as in outcome-removed.cases.ts |
| Expected | the act on 4 August: same day, `order_untold` to both; on 1 September: `not_after` to both; back on 3 June: nothing. Hidden paper of 1 September: ann `order_untold`, bo `undetermined` (as breach-effects cures.cases.ts has it, `withheld` true). Later act of 10 September, breach moved to 20 September: `not_after` to both |
A determination rests on its finding, not on the day, so it stays live as the act's day moves (`standingOf`).
case-checks outcome-over.cases.ts: one more reason, and `not_after`.
