# fl24-h: claude/six-filings at 7e2aad1a8, pushed, joined to claude/sm-23-g 40016e4f8 (935). No pull request yet: it lands after 935.
Page: docs/engineering/slices/port/owed/fl24-h.md. Description: S/p18/six-pieces/six-filings/pr-body.md (it now says that app/plane doesn't call registerSentLetters; its FILLs are still to be filled). 935's coming changes: from-935.md here.

## Read by nobody but the one who wrote them
- f465bcc83 (+464/-145 with its tests: src/cutting.ts above all, as-sent.ts, expunge.ts, exhibits.ts, test/cutting.test.ts, one new case in expunging.cases.ts)
- 0ade4dea1 (small: app/plane registers no reader of letters sent; as-sent.ts waits for it)
- The two merges, 3111d0617 and 7e2aad1a8, had no conflict.
d0d07a606 is now read whole. The older commits were read by the blind checker.

## Faults found in d0d07a606, all mended in f465bcc83
1. A stretch's rolling sum was kept bare: who has a reduced copy (no secret) could find its base by words still standing, and try by it what was removed (925). Masked under the secret.
2. Where the letter's own words share some of a passage (a law's name), the search could take that for its place: own words cut, and the passage left where a page's head stands beside it.
3. A line of the passage that every page of a long file has too: some 20 s of looking for 300 pages. Now 0.3 s.
4. A letter of which nothing was read (a picture), or only a cover: the copy was the note alone, and the letter's words were lost.
5. A second passage of a scanned letter, misread there: after the first removal the copy counted as typed, so it stayed. Also where the passage stands typed in an exhibit and misread in the letter.
6. A copy without the secret: the passage stayed and was said to be gone.
7. A run stopped after the act, with its entry then taken back or another passage due: dropped, or a throw at each firing.
8. A week at most: a newer passage put off an older one past it.
9. The stamp's digest of an approved file that went stayed plain after its sending was taken back.
10. Small: a bracket of the letter's own with that day was taken for the note; exhibitsFor said nothing withheld for an action that the call can't see.
In 0ade4dea1: with no reader registered, what was to go was dropped for good; it waits now, a day at a time.

## Checks, all passed at 7e2aad1a8
pnpm check of slice/filings, app/plane, edge/words, slice/action, action-dates, action-keeping, escalation, litigation-holds (action-dates and litigation-holds failed first by storage timeouts under load, and passed when run again); Biome; package-keys (53). Contract 97,000 bytes.
Not tried by a run: 7 and 9; the week's waiting; a real scan read by a machine (brackets typed into the file stand for it).

## What the lander still does
1. n5tc2hjyh and nast1mwzd are NOT mended in claude/sm-23-g 40016e4f8; claude/sm-b5-wh does it. Once that is in 935, merge 935 again and take it in, in src/as-sent.ts unless said otherwise:
   - `forgetAsItCame`: in forgetUnsent (expunge.ts), for each document with a row in TAKEN whose sendings were all taken back; asked again each day while a hold stops it. `sentLetters` stays true for it.
   - `{ of, again: true }`: where a text recorded later for the same document has a passage of a source already in TAKEN. `leavable` leaves those out now (its NOT EXISTS), and `wentFrom` calls them gone: both must tell what is new.
   - `{ machineRead }` in place of our brackets in cutOut's parts (wordsIn), and MACHINE_BEGINS / MACHINE_ENDS in place of MACHINE in partsLabeled.
   - `head` of asItCame in place of splitting on `came` in readOf; `came` may be null: app/plane src/filings.ts `passagesRemoved` and EntryShown.passageRemoved.came (nullable already).
2. app/plane must go on NOT calling registerSentLetters: a Port B pull request does it last of all. The page and the description say so.
3. After 935 is merged: merge origin/main, fill the description, `canon notices --below`, `canon merged --dry-run`, open the pull request.
4. Close: n4fh9ga3g, nvq71ak2d, ncg7qyzzt, naxjzfdbt, n3tfw8vcm, ntgfk1rjj. nesz30c95 is met by removePassage as its text asks: close it with 935 or here. n5tc2hjyh and nast1mwzd: 935's to close, once filings has taken them in. The older ones on slice/filings (nycr84pmv, nn26qb5gn, nd769mwqm, npkrne1nr, n4n4mt5xs, nb42zqkk4, nhhkz177h, ny5y1n583, n04wdshqh, nt6ptzn01, n0eydwcsg) by the description of six-filings.
5. claude/six-counsel-packets: src/show.ts gives `action?.action ?? null` to exhibitsFor; its world and that of claude/six-plans give `withholding` and register sentLetters.

Questions for Bob: the one in the viewer on xr88q9 (a poor scan of a letter sent; option 1 is built). None new.
Decided here, for the coordinator to know: under 100 letters of a longer passage, and under a third of it (half where the passage is found whole elsewhere), standing where the letter doesn't have the passage, are left there, as a law's name or a page's foot.
