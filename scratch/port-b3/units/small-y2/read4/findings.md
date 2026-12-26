# Read 4 of the last mends (decd18cf3, HEAD 73b154a3a). No leak found.

Paths under packages/slice/. "Run" = seen in a throwaway case in slice/determinations' own world, since removed.

## 1. An older copy that comes late is taken for the newest. SOMEBODY LEFT UNTOLD (and, the other way round, told falsely). Run
determinations/src/stirred.ts:51 (`ORDER BY rowid`), with copies.ts:79 (every newer copy is now compared).
The order of comparing is taken for the order of the copies. It isn't, where an archive's older copy comes in after a newer one was compared.
- a) Newest copy B lacks the piece: Ann is told `piece_moved`. Ann then captures the web archive's copy A, taken between the cited copy and B, which still has it. Next round: `stirred` is [], though nobody looked and B still lacks it.
- b) Newest copy B holds the piece: []. An older archive copy A without it comes in: `piece_moved`, though the piece stands in the newest copy.
Broken: `Stirred` in the contract ("a piece stands no longer in the newest copy"); whom something did move is told.
New with this mend by reading: before it only the newest copy was compared, so A never got a row.
Same line, and by reading older than the mend, both run:
- c) The source goes back: B (gone), C (stands), then B's text is served again. B is newest, its row is kept at the older place, and `stirred` is [].
- d) B lacks it, C holds it and was compared, C is expunged. `newerCopies` answers B alone, but C's row still hides B: []. The other way round (B holds it, C lacks it and is expunged) `piece_moved` stays.
Smallest mend: in `piecesGone`, go by the order `newerCopies` gives now, of the copies the call sees, and leave out rows of copies no longer in it. A copy known at the last look but never compared counts as the newest too, else a late older one is told past it.

## 2. Bo's look takes away what Ann was told of by a copy hidden from Bo. SOMEBODY LEFT UNTOLD. Run (the hidden copy's row was put in by hand, as told.cases.ts does)
determinations/src/stirred.ts:50-59 (one entry for each piece: the last row that is seen wins, settled or not).
Copy C, limited to DUES, lacks the piece: Ann `piece_moved`, Bo []. Then open copy B lacks it too: both are told. Bo looks, which settles B by name and not C. Ann now reads [].
Broken: an act settles, by name, only what that member was told. Older than the mend by reading, but this is the case that comparing every copy was meant for.
Smallest mend: with 1. Tell where the newest copy seen lacks the piece AND some copy seen that lacks it is not in `copiesKnown`.

## 3. A side found wrong a second time is not told to a member who sees one side alone. SOMEBODY LEFT UNTOLD. Run
determinations/src/questions.ts:45-52 and 101-111 (settled by the call's own cause name).
Bo is told `found_wrong_unseen` under a finding, and looks at the determination. Ann reopens the conflict (nothing stands), then says again that the side is wrong. Ann is told `finding_reopened`; Bo reads [].
Why: to Bo that cause has no date, and its name counts only the closings made in slice/reevaluation (reading.ts `timesFoundWrong`). A look at a determination closes nothing there, so the second time has the first one's name (464d4a both times; Ann's went fe5288 to d9f914).
Broken: two changes are never counted as one; whom something did move is told. New with this mend by reading: before it the pin held the whole record's name, which has the instant.
Smallest mend: for `found_wrong_unseen`, settle by a name that changes each time. Either reevaluation makes the move an opaque digest of the mark's instant (it gives no instant out), or the pin keeps the whole record's `found_wrong` name beside Bo's, sealed.

## 4. What stood before the determination is told to Bo as moved since. NEITHER (told falsely). Run
determinations/src/questions.ts:101-111 (first pin: the whole record's names and the maker's own).
A side is found wrong; then Ann makes the determination, on a finding resting on it. Ann reads [], Bo at once reads `finding_reopened`, until somebody told of it looks. Bo's name for it (`found_wrong_unseen`) is neither in the whole record's reading (`found_wrong`) nor in Ann's. The old `isSame` matched the two.
Broken: the contract's own "but for those known as it was first named here". It tells Bo nothing that reevaluation doesn't tell Bo already.
Smallest mend: with 3. At the first pin, settle the `_unseen` name of each `found_wrong` the whole record reads.

## 5. The cost of a listing is bounded by nothing the package says. NEITHER. Counted by reading; time run
determinations/src/listing.ts:122-126, questions.ts:76.
`causesOnce` saves only what is shared. 100 determinations of one finding each, none shared: 100 `causesOn`, one after another, at EVERY listing, though nothing moved. Before the mend it was asked only where the feed told of a move or something was left over. At the bounds (page 200, 50 findings each): 10,000.
Each `causesOn` is a new `Reading` of the whole question: every accepted version's chain, the flag, and the editions, filings and conflicts of a published finding, which `causesOn(…, null)` then throws away. Run: 100 of them on the simplest published finding took 2.6 s here, so about that for such a page.
No contract of the package bounds it: `DETERMINATIONS_PAGE_MAX` and `DETERMINATIONS_MAX.findings` only bound the factors, and the one text on cost is the consumer's.
Smallest mend: have the contract of `determinations` say it. To make it less without going by a feed: one `Reading` for a list (an item of reevaluation that takes many questions), which leaves out editions where the version is `null`.

# Walked and found whole
- Standings in money: a hidden newer one changes nothing for Bo; Bo's look leaves it to Ann; one expunged is told to those who saw it. By reading.
- Flags on another team's edition: those older than the first pin are not told; a later one is told to who sees the leg, and settled by name. By reading, and the branch's case.
- Merges: success-records resolves both ids, over one merge or two. There is no unmerging: `splitEvent` makes a new event with a new id, so a success then made about that one carries nothing over, as before the mend. By reading.
- Several documents gone in one run count one each, also where one move tells of both; unlike cascades at one instant fall back to being counted by themselves, so too many and never too few. By reading.
- `reviewing`: required by the type; given in app/plane (compose.ts:2083, made at 1131) and in both worlds that start determinations. By reading; no typecheck run.
- Hidden copies: none tells Bo anything. A copy gone before it was compared is passed over.

Not settled: the name kept for one member alone (`alone`, questions.ts:43, for `rests_on_weaker`) carries a fall's number. If a call can read a weaker letter than the whole record does, the first real fall later has the same number, and that member isn't told. I found no way to such a letter.
