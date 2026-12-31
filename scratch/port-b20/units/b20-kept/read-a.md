# Half A read (first reader, from 72f805b058)

**SOUND.** By the code; nothing run. Two comments in contracts mended.

## The chief questions
- **Goes while a hold stands: no.** `next` answers nothing while `anyStands`, and the run asks `askHold` for the whole team in the turn in which the rows go; every batch is a run of its own. Two holds, one begun anew before the day or between batches, one on another project: all are rows of `hold` that `anyStands` reads. The kernel's `expunge` is given the same answer and would refuse too. The other grounds leave nothing (`stayingBy`, `going`, `stays`).
- **Stays for good: no.** Unknown answer or throw: `again` = began + a day, the wake moves on, so `judgeHold` doesn't hold it. A pass cut short notes nothing and is asked again at the next start or alarm. A failing package: the others get their turn in the same run; the failure is thrown where none has a full batch. A row whose removal threw would keep its own package's batch of 20 back, but none of the refusals that `expunge` has can come from these rows. A quiet team: the release arms (`acts.ts:125`). What was left only by an unknown answer, with no release after, waits for a firing that comes anyway: accepted by the paper, said in the contract.
- **The scheduler:** `endedRows` is true only where a batch was full, each of which removes 20 rows; after the last the wake is null or a day on. No spin.
- **Learning of a hold.** Lines, feeds and counts: none. guides: the lists join the text, so a proposal without one is listed to nobody; the reason's writer meets `nothing_to_expunge` on every ground, and `remains` is null, before and after alike. action-dates: `located` answers alike of a left row and a missing one (`isGoneTo`), and in the day between release and taking a repeated act makes no line, since a left row beside is told in none and `isAnyTaken` counts only under a hold. steps: every read asks `gone = 0`. Whoever may be told all is refused by the hold at any time, so the day tells them nothing new.
- **A member's words lost: none.** What ALL took up since stands on the action; a guide's text once taken up is the member's and untouched; a step's likewise.
- **A copy put back, old rows:** found from what stands. Marks and instants of `kept` don't travel; the pass is then made afresh.

## What the builder left, weighed
- **The reason in guides that its writer can't remove by name:** not weighty. It is shown to nobody but who may be told all, goes a day after the last hold, and letting the writer remove it would tell them that a hold keeps it.
- **action-dates' tombstone at each repeated removal:** not weighty. Naming the same act on a date again finds the left row beside it, and expunges and puts it back; so it grows by one per act of a member with their password, never by itself. No op reads those tombstones. The last name is then that of whoever repeated it. Could be spared by returning early where the row is marked already and unchanged; not worth a run.

## Mended
1. slice/guides, head of the contract: "always to whoever set it aside" was untrue once the text is gone. 2. slice/action-dates: lines of a comment reflowed. pr-a.md: rulings 6 and 9 told more exactly. left-a.md: a line.

No types and no tests run: comments alone. No other reader needed for half A.
