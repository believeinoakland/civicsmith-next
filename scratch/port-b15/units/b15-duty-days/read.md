# Blind reading of b15-duty-days (step 2 of the duties)

## Before the drawing: what is asked, and where it can go wrong
Own days (nzsa10zvv; f1g411, kv68j0, z3v9ry, rctqk2, 84kats, 9d0fng)
1. An own number of days is counted from what sets the duty off, and must not be able to pass for a stated day: `date ?? trigger.when` (dueAsked) and `"cites" in ask` / `"statedBy" in due` (calendar, readers of a trace) are the traps.
2. Whose business days, and whether a last day that is closed moves on, the text often leaves open: both readings are counted, and "overdue" only after the later.
3. An event of an imprecise day, undated, put off or canceled must read as by a rule.
4. Whose day it is (law, report, contract, body) must stand beside the count; only a law's is lawSet.
5. how-far (pages of what stands overdue), facts due for confirmation, the assistant's forms, words and the page all branch on the shape.
Taking back (n2j97jjcy; nee22w, 8vc2p7, m3nb22, ar2gpe, 6t0dsw)
6. It names the match taken back. A name that is a count (seq) discloses; `at` can be shared by two matches of a second.
7. After it, what does the match before it do? The later match corrected it: if it came back, the duty would read met by what a member had corrected. Nobody who can't see the match may see that anything was taken back, its reason, or a changed state caused by it.
8. The recorded change: with no match in `Rests` it is seen by everybody. To one who never saw the match it is a second "pending" or a second "overdue", or a cause that names a match: each a hint.
9. A put-back copy without the new column; a match deleted by expunging, its number given again; the reason's text expunged; two members at once.
Withdrawn (contract of withdrawObligation; xpbt1b)
10. A time set off before the withdrawal and due after it reads "pending", then "overdue" for ever, though nobody asks it any more. What was met or overdue before stays.

## Held against the drawing (nothing run; read in the code)
Mended (unit.md, the page, the diff):
1. **Ruling 3 called offices late that aren't.** With no closed days held it took the next day that is no weekend day for the latest: a fifth day of 24 December 2026 gave 25 December, so an act on Monday the 28th read "met late". Against rctqk2, swbmf2, 84kats. Now the later day has no end (`/..`, as EDTF writes it; the page words it "or later" already). Done by the last day: met. After it: undetermined, never overdue. This needs an order in `overdueOn`, a reason in `metState`, and `countedOn`'s `why`, else `overdueNow` reads every event of such a duty for each page.
2. **One note said two things** ("is closed, or may be"): two codes now, `last_day_closed` and `last_day_unknown`.
3. **The taking back told others of a hidden match.** A change resting on no match was recorded on the day of the taking back where the due day had passed meanwhile: whoever can't see the match was given "overdue" weeks late, dated by a hidden act. It also left out for good whoever saw an earlier match that had been taken back under the hidden one. Now the change that the taking back makes rests on the match, always; the next one rests on none. The `isKnown` and `unmatched` of the drawing are out, which nobody asked for.
4. **A state that stays the same after a taking back** has to be recorded once, or the next change would be kept from everybody else.
5. **"Not due yet" of a day long past**, on a withdrawn duty: the page words it otherwise, and counts none of them as still to come.
6. **Two at once:** what governs is read in the writing transaction.

Read and found right: `after` in the place of `date` (`timedFromTrigger`, `mostBack`, `dueAsked`, `dayStated`; `OwnDaysAsk` typed apart, `DueAsk` unchanged); `"after"` before `"cites"` in calendar, and `factsDueRun`; one put off, canceled or undated is judged in `dueOf` first; the old copy (JSON only gains forms; `taken_back` null means a match); `seq` isn't given again, since matches go only with their duty, and it is told to nobody; `nothing_matched` for whoever sees none, whatever others see; F doesn't come back for whoever saw E; no caller sends three nulls today (the page refuses a form with no event chosen), so none takes back by mistake; the live deadline by the last change seen; plans, filings, case checks, datasets and question-reading read `match`, `met` and `due`, and are answered as where nobody matched.

Left, described:
- `nsqbx2hye` stays, and its last sentence no longer holds: such a member isn't told by the taking back. It is what is missing for them.
- Own business days are counted on the obligor's calendar; a text that means a law's own list may come out a day off (ruling 4 says so).
- Calendar days with no closed days held never come overdue. What would mend it is holding offices' closed days, not a guess.
- Between the page's asking and the act another match may be made, and is then what is taken back; it is named and kept (ruling 8).
- The canon folds on the page (`43wr4h`, `f1g411`, `nee22w`, beside `xpbt1b`) are Arch's, asked through the coordinator.

# First reader of the code, 30 December 2026

SOUND, with one mend.
1. **Mended: a withdrawn duty could still be told as late.** What was still to come at the withdrawal stood as "pending", but a match or a measured calculation dated after its day made it "met late" (`deriveOccurrence`), though nobody asked it any more. Now it stands as it did at the withdrawal, with the match shown; what was met in time reads met, and what was overdue by then stays late. One assertion in the case of the withdrawn obligation.
2. **Told, not mended (`nsqbx2hye`):** a member takes back F, which they see, while a later match E hidden from them stands over it. Their page says "Overdue"; nothing is recorded or noticed for them, and their recorded changes end at "met". From that difference a hidden match can be inferred. The consumer can't record it with one sight: the row would tell whoever sees E that the duty is overdue. It needs the readings that notice asks for. pr.md said that the flaw isn't widened: corrected, and the owed page says it.
3. Read and right: own days (closed last day, days not held, a band as the day counted from, the order in `overdueOn`), `countedOn`'s reason in the walks of what stands overdue, facts due; the one reader of matches in every caller; F, E, E taken back in any order with the consumer's passes between; an amount that can't be told between; exceptions; evidence that counts again; two at once; rows of an older or restored copy (`taken_back` null is a match); expunged rows keep it; datasets, plans, filings, understanding, question-reading and case checks are answered as where nobody matched; `slice/action-dates` and `slice/norm-answers` ask nothing that changed; the words.
