# br-case-public: design

## n409stcen: a count under 100 over a figure not found
Cause: `cannotTell` (slice/case-judging src/untold.ts) called every unitless figure under 100 "can't be told", before asking where it stands.
Mend: `TextHeld.unfound` (slice/case-document) gives, with a claim, the title and the publisher's words on a contradiction, the figures that each calculation with `countsUnfound` beneath them was given and came to. A count that stands there, and that nothing else shows or could come to, is refused (`claim_not_shown`, `words_not_shown`).
The ONE judge: `cannotTell`. The checker that outsiders run calls the same `checkCaseDocument`, so its answer is the same by construction; its specification says the rule.

| Text | Until now | Now |
|---|---|---|
| a claim | told | refused |
| the title | told | refused (same mistake) |
| publisher's words on a contradiction | told | refused (same mistake) |
| a sentence of the account or a statement | refused already | the same |
| words on a calculation itself (`disclosed`) | told | told: they speak of that calculation, which says beside it that it rests on an entered figure |
| an exclusion, a claim on another edition | told | told: the case doesn't hold what they speak of |

Kept as told, so that no true sentence is refused for nothing: a count that may be worked out or rounded from what does show the text; a rule's number; a number that stands only in the calculation's question, its definitions or its counts of rows left out.
Ways out, on the page: change the words; add evidence that shows it; read the figure in again from a passage that has it, or have it worked out.
Bound: up to 200 findings beneath are looked through; what only a deeper one has is told. Tradeoff: a long hostile line would else be walked anew for each of its findings.

## njz8zvetm, second report: a side that had no words when signed
Cause: an edition states such a side by a sentence of its own, and nothing in it says so.
Mend: `CarriedSide.noWords: true`, filled where the sentence is (slice/case-checks src/conflicts.ts), for a side with no words, one in a covered copy and one in a list that isn't given. The alternative, the sentences in a contract that slice/docket-signing reads, was left: a sentence can change with a release, an edition stays. It changes the published form, before any team published a case. The reading of it is br-docket-says's (left.md).

## n8hqp1eqq: a void case told several causes by "or"
Cause: `determination_changed` stands for all of them, and `SlotMoved` says only that something moved.
Mend: `determination_changed` and its sentence stay as they are for everybody. Beside it stands `rules`: what moved (`RuleMoved`: worked_out, cause, same_act, outcome, act_fits, list) and which determination of the case.

| Where a void is told | Who reads it | `rules` |
|---|---|---|
| `PreparedShown.state` (`caseShown`) | an owner who may see all the case rests on | yes |
| the same | another owner, a member | no |
| the item "A prepared case has to be prepared again" | owners, by the row's causes | no |
| `heldStateOf`, `heldNow`, `heldMovedAfter` | other packages | no |
| refusals of signing (`not_held`) | the signer | no |

The ONE judge of who is told: `caseShown` (slice/case-preparation src/shown.ts). `HeldState` as it is worked out never has `rules`, so no other place can let it out.
Tradeoff: the act is named by a link to it, not the rule by its title: the void case's text is gone, and the act's page names its rules.

Left general on purpose: where only judging the case again found a difference, or a document that the case doesn't carry was removed or limited, no `rules` is given, since nobody there knows whether the reader may see why. The sentence of all causes stands then.
Migration: `ended` has a column `rules` by a second step.

## nscvdhk33, nq799nk7d
They stand on slice/docket-inbox and slice/import, and in none of this half's packages. Nothing built.
