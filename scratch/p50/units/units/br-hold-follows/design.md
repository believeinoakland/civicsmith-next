# br-hold-follows: what goes because a document was goes the way that the document went (5qbxm3)

## The judge
One judge stands already, in the lowest place: `askHoldOf(..., { follows })` of kernel/store. It locks the copy under the id that is followed, so that `destroyLocked` of that id finds it; it destroys where that id went for good; it waits for nothing. What was wrong was only that some places asked it without `follows`. So no new judge was made: the asking of whoever forgets an AI's words is written once (`askedToForget`, kernel/work), and `WordsForgetter` is told the document.

Ways a thing D can go, and what a copy K of its words must do:
| D | K with `follows: D` | K without it (before) |
|---|---|---|
| removed as confidential, no hold stands | goes for good | the same |
| removed as confidential, a hold stands in the team: locked | locked, found by D | locked under no id, or (asked over a covered bundle) refused and live until the hold ends |
| removed for good (its owner's alone) | goes for good | locked: the fault of the four notices |
| removed as unlawful to hold, or on an order or a demand | destroyed; the act says that a hold stood | the same |
| locked first, its locked copy destroyed later | K's locked copy goes with it | K's locked copy stays until the last hold ends |
| the last hold ended | `releaseLocked` drops all locked copies | the same |
| what was locked is never undone | nothing comes back | the same |

Who learns: whoever placed the hold and the administrators hear of each locking and each destroying as unlawful to hold by `removedWhileHeld` (kernel/store), which slice/litigation-holds reads; the member who removed D is refused nothing; readers of K find nothing and aren't told that a locked copy stays.

## Every place that keeps or destroys a copy of words because something else went (by search: `askHold(`, `askHoldOf(`, `documentsGone`, `cascadesSetOff`, `whenExpunged`, `WordsForgetter`, on this base)
| Place | Before | Now |
|---|---|---|
| kernel/passages `whenExpunged` (16 packages of substrate, slice/filings, slice/contradiction, slice/contradiction-acts, ui/feed) | follows | as it was |
| kernel/passages `forgetsWords` (money, ties, office-acts, organisations, obligations, norm-binding, analysis-proposals, plans, plan-replies, filings, register-imports, action-dates, determinations, question-keeping, case-drafts, review, interpretation) | no | **follows** |
| `WordsForgetter` by their own asking: docket-inbox, wizard-scripts, following, counsel-packets, guides, citing, contradiction, sweeps, understanding, intake/withholding (flags) | no | **follows** (`askedToForget`) |
| the same in slice/steps | no | left (Port B's): left.md |
| slice/assistant `removesProposed`, which calls them all | doesn't say the document | left (exchange with an AI): left.md; WITHOUT its one line the two rows above change nothing |
| slice/assistant's own runs, finds, web | follows | as it was |
| slice/sweeps `settleExpunged` | no | **follows** |
| slice/reevaluation `removeLeaving` | no | **follows** |
| intake/withholding `removePassage`, `forgetAsItCame` (a passage in a letter) | asked over the letter, waits while it is covered | **follows** the passage's document |
| slice/review-copies evidence (`clearGone`) | destroyed with no asking | **as `went` says**; remembered while a locked copy stands |
| slice/case-evidence, slice/contradiction `forgetOne`, slice/understanding, slice/norm-answers, slice/docket-inbox consumer, intake/sources, intake/inbox, slice/case-preparation `goAsWent` | follows | as it was |
| a member's own act on words (all other `askHold` / `askHoldOf`) | follows nothing | as it was: it is no consequence of another removal |
| a paid address cut back (intake/sources paid.ts) | a member's own act over the whole team | as it was; the contract's sentence was the old rule |
| schedules (looks, feed, assistant answers, standing upkeep) | no ground, no document | as it was |

## The evidence of a review copy (slice/review-copies `locked.ts`)
A copy quotes several documents; the store finds a locked copy by one id. So what it rested on is kept (`locked_rests`) under a name of this drawing's own (`drawn_words.owner` is "<draft> <epoch>"), since destroying by the draft's id would take the draft's own locked words too. Once a day `DraftComposer.went` is asked of it again: destroyed -> `destroyLocked(name)`; no locked copy stands any more -> forgotten.
`whatWent` of slice/case-checks answers now the whole way (`WayWent`), for a prepared case and for a copy's evidence alike: slice/case-preparation's `destroyedOf` moved down into it, so that there is one judge.

## What a case's owners are told (slice/case-checks `moved.ts`)
- A look (`flag_looked_at`, `looked_again`) is told by `projectChangesSeen` (slice/project-stances) in the project's own sight; else it only sets `untold`: the case is judged again and stands where it comes out alike. Of a look on a conclusion that settled causes of slice/reevaluation alone, for which no name tells what it was of, it isn't known: `withheld`.
- A connection that the project's own papers don't have is marked by the whole record. That it moved is told only while every document it rests on is carried by the case or open to the project (`derivedMoveTold`); else `untold`, once for each new mark.

Waits, by the task: kernel/store's gap (court orders, items 727 and 731).

## The one judge of a text that quotes several things (third reading)
`wayOfText` of intake/withholding (src/way.ts) is given what went, each with its id, instant, act (or `null`) and whether all of it went, and whether that is known to be all. Nobody else ranks anything. `askHoldOf({ follows })` of kernel/store stays the judge of ONE thing.

| What went | Answer |
|---|---|
| any on a ground that no hold stops, or itself proved unlawful to hold since | destroyed, by that act |
| else any known to be locked | follow the first of these |
| else any whose way isn't told, or it isn't known to be all | follow nothing: the asker's own id, so locked while a hold stands |
| else (all told, none locked) | follow the first that went |

Askers: `inTurn` (a letter, `removePassage` and `forgetAsItCame`), `wayOf` of slice/case-checks (a prepared case's text; a review copy's evidence by `DraftComposer.went`). Who only gathers: `wentOf`, `wordsGone`. Who only carries out: `goAsWent`, `clearAsWent`, `lookAtLocked`. Whether nothing at all went is `whatWent` = `stands`; slice/case-preparation drops a text at once on that word alone.
