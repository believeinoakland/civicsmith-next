# Blind check of 3d96f4181 (claude/sm-22-g2)

F1-F4 were run in one temporary case (removed). Paths are in packages/slice/determinations.
The builder's page owed/fl22-g2.md is in the commit's diff, so it was seen before these were written.

## Faults

F1. src/reading.ts:104 (`thenShown`, `if (then.ok) return then.value`) - a reason that isn't so, and nothing said to be withheld. The mended fault's like, for the WHOLE of a kept standard.
  Input: standard with kept text, period start 2000-01-01, end not stated; a member's `recordKnownThrough` through 2025-01-01, source in the standard's own text; act of 2024-06-03; `determine` on the whole, compliant.
  Member: inForce in_force {knownThrough}. Assistant: inForce undetermined {boundNotStated: end}, withheld FALSE.
  Contract head, "what is withheld": nothing reads as not established that is only withheld. `readsAsItIs` (standing.ts) already compares the call's answer with what is so; `thenShown` doesn't.

F2. src/reading.ts:105-107 (new code) - withheld although nothing it turns on is withheld.
  Input: act with no date; portion "3 (b)" of a kept standard, unclear.
  Member: inForce undetermined {eventUndated}, withheld false. Assistant: inForce null, withheld TRUE.
  Contract head, "the day of the act": an act with no date asks the norm nothing. So the portion plays no part, the assistant sees the event has no date, and binds beside it says date_undetermined. Before the diff withheld was false.

F3. src/reading.ts:105 with norms.ts:79 (`untold`) - whom the norm binds is told wrongly, to a member too, for a portion held no more. The new comments say binding turns on no portion; this branch still makes it so.
  Input: policy bound as a benchmark, portion "3 (b)", act dated 2024-06-03; the document of the portion's passage is purged.
  In one answer: the whole reads binds benchmark; the portion reads binds undetermined, why date_undetermined, of a dated act.
  By reading, not run: a row whose document stays then reads "diverges" and not "below_benchmark" (rq3rct), while `comparisonRead`, mended here, reads it below. Older than the diff.

F4. src/standing.ts:197-204 (`readsAsItIs`), used by standingShown, items.ts and stirred.ts:150 - a cause withheld that may be seen.
  Input: kept standard adopted, determination noncompliant on portion "3 (b)", then the adoption withdrawn.
  Member: because [norm_moved]. Assistant: because [], withheld true; yet the same answer now tells it binds benchmark, which is the whole cause.
  Less sure: it is said to be withheld, so nothing false is told. But the diff settles that binding is told.

## Doubtful, for a decision

D1. The assistant is given `requires` {document, address} of rows against a kept text, and the portion's path, in determinationOf and openComparisons (reading.ts rowShown / normShown, comparisons.ts comparisonRead). `portionOf` and `normDocuments` of substrate/norms answer both to it as not held, and say that the asker in the scheduler's call keeps them from its own caller. The determination's contract shows a piece as its document is seen, and 5cajqx speaks of the text alone; no words of the text are answered. Older than the diff. The new case asserts that the path is shown and doesn't look at the rows.

## The case

- It fails without either mend: it asserts null + withheld + binds for the portion, and below_benchmark in the comparison.
- It does not reach F1-F4: dated act, stated period, no fall, no purge.
- It never asserts the assistant's row reading in a determination on a portion that is a benchmark (right when run: below_benchmark).

## Found right

- Comparison for a norm not kept: `binds` takes no portion, so the reading is the same; a portion gone now reads below, rightly.
- A member's reading of a portion they see is unchanged (first branch). One whose passage lies in a document kept from the member now reads withheld rather than untold: right by the contract (by reading, not run).
- determine/propose refusals tell the assistant the same for a passage in the text and one outside it.
- The world's new kind: unbound benchmark, always kept. No other kind changed.

## Added after reading body.md

- "Known faults: none" doesn't hold: F1-F3. F2 comes from its decision (1), which is right only where the act has a day.
- Decision (2), that binding is no part of the text, makes F3 and F4 inconsistent with it.
- Decision (3), the assistant's comparison refused by one code whatever the passage: fits "a thing hidden is refused as one not held". No fault.
- Decision (4), the one kind in the world: no fault. The body doesn't mention D1.

# Second read: 499d23710

One temporary case was run, and removed.

## (A) Faults

S1. src/bundles.ts:209-211 (`determinationDocument`) - the note of a row now kept from the assistant is still in the bundle's document, which the assistant may read and a search reads.
  Input: a determination on a kept standard, its row noted "NOTEWORDS quoting the code". `determinationOf` as the assistant: rows [], withheld true. `readBundle` as the assistant: "## Notes - member > NOTEWORDS quoting the code".
  The file's head and `TeamText` of slice/find ask the owner to leave out what fewer may see. `isOpen` asks `openToAll` alone, which is of members, and not whether the row's norm has a kept text. Opened by this mend: before it the assistant saw the row and its note. The search itself was not run.

S2. src/norms.ts `normTold` - an outsider's answer changes when something hidden is added.
  Input: norm LP 401, nobody adopts it; determination found compliant. bo (in TIPS, not in DUES) reads binds benchmark, withheld false. Then ann records an adoption whose act is a policy restricted to DUES. bo reads binds NULL, withheld TRUE. In 3d96f4181 bo's answer didn't move (by reading).
  Breaks jppjc8 (such a policy is answered "exactly as an absent norm, and is counted nowhere"), 8vc2p7, m3nb22, and norm-binding's head ("each answer is worked out as if it were not held"). The determination doesn't name the adopting policy, so the rule of what is withheld doesn't call for it. By reading, a hidden overriding norm or hidden version does the same through inForce, and a date by a limited attestation too.
  Mend: `null` only where it is a text kept from the CLASS of caller (F1) or the portion named that is kept; else what the call reads. `stirredShown` and `standingShown` told such a difference before this commit, and the contract says so of `stirred`; that is older, and wants the same look.

## (A) Right

- F1, F2, F3 are met by `normTold`; F4 by `fallTold`, which tells a cause only by an answer that is told.
- The scheduler reads as a member does. An adoption hidden beside an open one changes nothing for bo (run).
- D1: rows, evidence, harm and comparisons go through the same Eyes, so document and address of a kept text of a named norm are left out and said to be withheld. An open comparison left out fits its contract ("that name nothing the call may not see").
- The keeping is by document, not by passage: a row on another part of the same document is left out too. That is the contract's new wording, and is said to be withheld.

## (B)

- `readContent` of slice/content: a flaw. Shown by a run; notice raised on it.
- A piece of a kept text in a determination that doesn't name that standard: seen as said (run: shownBy tells document and address). No flaw of slice/determinations: its contract keeps only the text of norms the record names, 5cajqx speaks of the text's words, none are answered here, and nothing tells that the piece is a standard's. What makes it lead to words is `readContent`. No notice.

# Third read: 39ee79bab

S1 and S2 are met. One temporary case was run, and removed.

(a) `event_moved` - a FAULT; origin/main has it too, by the same line (src/stirred.ts, `same(seen, now)`; main read, not run).
  Input: an event with two attestations: a paper saying 5 June, which governs, limited to DUES; and a testimony saying 3 June. ann determines. Then ann has the testimony govern.
  bo (not in DUES) reads 3 June before and after. After: bo's `stirred` is [event_moved, flagged], as ann's; before it was []. So bo learns that another day stood, out of a paper hidden from them (8vc2p7; the contract: "told only where the call sees the thing that moved"). `flagged` tells the same, since the flag's source is the event, which bo sees.
  No item is lacking: `limitedTo` and `seenOrGone` of substrate/time are made for a package that keeps what a reader was told. Keep with the event's pin the attestation that governed and who could see it then, and tell `event_moved`, and `flagged` by that event, only to a call that could. The same for who took part. So no notice: it is to be mended here.

(b) a hidden override masking a kept one - NO fault, here or on main; it can't come about. Only a layer whose kind the overriding norm is may write an override (`writeOverride`), and only substrate/policies does, of a policy by a policy (src/acts.ts refuses another target: `not_a_policy`). Policies register `textKeptInTeam: null`; the one kind with a kept text is `standard`. So no kept text overrides anything. `isOverridden` in `restsOnKept` is then never true in what is shipped: harmless.

(c) notes on rows against any standard - a FAULT, made by this branch; on main those notes are found (and the assistant is given those on kept texts, which this branch rightly stops). By reading; the world has no free standard. Remedy agreed: the item of claude/sm-22-s. Notice raised on DETERMINATIONS_TEAM_TEXTS. BUILDERS 6 lets a notice stand in for a mend only for a flaw found on main, and this one isn't on main yet, so by that rule the branch takes the item before it lands.

# Fourth read: 39ee79bab..3f7d67e41 (slice/determinations)

One temporary case was run at 3f7d67e41, and removed.

## To mend before it lands

R1. src/event.ts `eventPinNow` / `readDay` - who could read the day that stood is judged by the attestation that governed for the whole record alone. Whoever read the same day by another attestation is told nothing.
  Input: a paper says 5 June and governs, limited to DUES; an open testimony says 5 June too. bo reads 5 June. An open testimony of 3 June is made to govern; bo reads 3 June. ann: [event_moved, flagged]. bo: [], withheld false. bo read both days, so by the rule is told; before this change bo was. `taken` (`dayTaken`) has the same fault for a day between (by reading).
  The same `readThen` gates stirred.ts:157: with that event, an openly recorded adoption is openly withdrawn, bo's `binds` goes from binds to benchmark, and bo hears no norm_reads_otherwise; ann does. That the norm moved had nothing to do with the day.

R2. src/event.ts - a person put in another's place and back: the flag is lost to everybody.
  Input: an actor of the act's event corrected from X to Y (open testimony), taken in, then back to X. After the first: [event_moved, flagged] for both. After the second: [] for ann and bo. `daysTaken` knows of days alone, so `moved` is null and `isUnseen` drops the record's flag on the event. The rule gives it to who could read before, between and now. In 39ee79bab the flag was told (by reading).

R3. src/event.ts:65 - a pin made before this branch throws. `whenBy` is not in it: "TypeError: Cannot read properties of undefined (reading 'every')", at readDetermination, and by reading at the list and wherever stirredShown is asked. `stood` is exported, so a copy taken by main's code and put back in this has such pins; the new column of `moved` was given a second step for just that case. `tookBy` is missing from them too.

R4. src/moves.ts `daysTaken` - time, in a member's read. Every date move of ANY event since the look is read, and `eventNow` asked of the store twice for each row, before anything is known to have moved; `since` asked by `thing`, which has an index. `moved` is never cleared.
  Measured, with 2,000 rows of another event written in by hand: reading one determination 2.7 s; a list of 4, 0.3 s before and 15.3 s after. It grows with moves times determinations listed. Ask it by the event's ids, and only where the event reads as it was pinned and the record flags it.

## Right

- What the sealed day keeps of an expunged document: a digest under the copy's own secret, the attestation's id and the projects it was limited to; no day, no words, shown to nobody. The pin keeps the day in plain, as it did before this branch.
- A look: every feed is taken in before the pin is made, so nothing is lost or told twice at it. The new pin starts from its own mark.
- A copy put back: `moved` never leaves, so the entries are taken in anew with the day that stands then; a move that came back earlier is told to nobody, as the contract's new words say.
- The consumer: 500 `dayTaken` took 0.9 s; a page is 500. It reads each participant's sight, which it doesn't use.
- A hidden day added, purged or limited later moves nothing for bo, by reading and by the builder's case.
- Not a fault by the stated rule: a reader whose own day moved while a hidden one stood for the whole record is told nothing.

## Fifth read (head 93dcb9343; one temporary cases file, run alone, removed)

NOT CLEAN. ann sees all, bo sees TIPS and not DUES. Each was seen in a run.

1. **Something hidden added after a look changes what bo is told.** An open adoption is withdrawn: bo hears `norm_reads_otherwise`, and of a breach `norm_moved`, `withheld` false. An adoption by a resolution limited to DUES is then recorded: bo's `stirred` becomes empty, `because` empty and `withheld` true, though bo reads `benchmark` as before. When the hidden one is withdrawn, all of it comes back. The same with the hidden adoption there before the look: the open withdrawal is never told to bo. Page and list alike; the kept standard likewise, whole and by a portion. Against `Stirred` ("of any other, nothing"), `Standing` ("every cause, but for one about a thing the call may not see": bo sees the norm) and `8vc2p7`. Cause: `isSo` in `stirred.ts` and `fallTold` (`standing.ts`) compares what the call reads with what the whole record reads *now*.
   Mend: compare what the call reads now with what it read at the look (as for the event), pinning beside `then` the answer as the whole team reads it; and tell a fall also where `normFallsBy` refuses what the call itself reads.
2. **What a hidden paper says decides whether bo is told of an open move of the day.** The status rests on a paper bo sees (limited to TIPS), a hidden paper governs, bo reads the 3rd, and the day openly moves to the 5th: told where the hidden paper says the 8th, silent where it says the 5th. `daysRead` adds `stood.when` for any seen paper of `whenBy`, the status's too. Mend: add `stood.when` there only where it is `null` (all that a status can do), or where the seen one is the governing one.
3. Gap (a), run: a limited paper bo sees says the 7th, bo reads the 3rd, the day openly moves to the 7th. No hidden paper: `event_moved`. A hidden paper governing at the look: silence. "If known" covers the words of `Stirred`; `8vc2p7` it breaks, for a hidden paper's being there changes the answer, and bo sees the move. Mend: pin every dated attestation in the order it governs, and take the first that the call could see; `substrate/time` holds that order (`datedInOrder`) and doesn't tell it. As a word alone, true but still against `8vc2p7`: "It isn't known to who saw some limited statements of the day and not the one that governed."
4. Gap (b), run: broken as worded. "If known" is said of the event alone; bo sees the norm, the adoption and its withdrawal, and hears nothing, only because a hidden paper dated the event at the look. The team's pin of 1 mends it for who sees nothing limited; the order of 3 for the rest.

Held: ann, the assistant and the scheduler; a hidden day, a hidden participant and a hidden adoption that came after the look with nothing open moved; the hidden paper purged; an older pin (event silent, no error); page against list, and the totals. Time, 20 determinations, the consumer not run: a read 60 ms, 240-290 ms after 1,200 moves of another event; the list 1.3 s, then 4.7-5.3 s. That is `since` reading a feed nobody gathered, which the branch doesn't touch.
