# claude/w8-inquiry: slice/inquiry written from its contract (writers 1 and 2; whole)

Commits, pushed: 3dcf4c277 (slice/question-keeping alone: `subjectsOf`, and writes that join the caller's transaction), 23c93d8a3, 511f2c1ad.
Every item is bound and src/later.ts is gone. `pnpm check packages/slice/inquiry` and biome pass; question-keeping passed whole with writer 1.
`pnpm check packages/edge/words` fails on this branch at the type check of tools/world-questions: that package and app/plane are still to be
brought into step by claude/w8-question-family. So the tests of edge/words for the new codes are still owed, in the landing.
No earlier code of the package was opened. Against the rule on other packages' files, writer 2 read parts of some, not only items by `canon item`:
kernel/notice's and found/civil-time's contracts, and source of ui/feed, slice/contradiction, slice/steps and edge/words. Nothing in app/plane, edge/words, tools/world or the starters was changed.

## Contract changes, with their users
- slice/question-keeping `subjectsOf`: new; its user is slice/inquiry, whose `tieSubjects` judges nothing of a subject itself. Must act: none.
- slice/inquiry `INQUIRY_READINGS`: its comment alone. Must act: none.

## Notices taken
nc31fb0qs (C6), nb2csc3hn (C8), nafkzvvdn, nwcd1neqz, nvcm13v45, npgfr9p8z; this piece's share of nwn652cc4 and nwzbapbnm (C1).
To be closed by the landing's number.

## Points of the contract left as they are, with a recommendation (all on the page)
1. An item's instances must state a title or that there is none (kernel/notice), and nothing given to `startInquiry` reads a title. Each is given
   by its id with `null`, so that a project which set the item aside gets it back when another instance is found. Recommended: `InquiryStart`
   takes the reader of kinds and titles the root gives ui/feed. `INQUIRY_ITEMS`, yhdy2t.
2. An answer to a wait that gives today as the new day: the table says "waiting", `WaitState` says "looked". It reads "looked". Recommended: a
   clause in the table. fa7ast.
3. No comment bounds what is awaited or from whom: 500 characters each, as a note. Recommended: `setWait` says so.

## Decided by writer 2, each with its tradeoff
- Where a wait stands is worked out from its day, last look, end and the clock, never written. Tradeoff: none seen.
- A reminder's row stays once its wait has ended, and is read as nothing. Tradeoff: a dead row (ids and a day) until a purge.
- An item's position is what the last item already told its reader, so no secret is kept. Tradeoff: each page works out all of the caller's items.
- Catalog ids `inquiry-1` and `inquiry-3`; `inquiry-2` is left to slice/citing's kind. Tradeoff: if the old ids differed, what members did with
  such items in an earlier copy wouldn't be found; I know of no installed copy, but didn't check.
- The item of a surfaced question offers setting aside only where a published case or a project that draws on it wouldn't refuse it (dn2z24).
- `drawings_untold` is answered before a question's own state is judged, of every question alike. Tradeoff: a divided question reads so too.
- A project that begins to draw is told `since` by this copy's clock as it hears; the feed holds a question once, at its last move.
- `questionsDrawnOn` begins anew where the row to read after was purged. Tradeoff: some may be read twice, none is missed.
- `inquiryRebuild` marks drawings untold only where a package has said that it tells them. `last` leaves, so the feed needs no other work.
- What `text_malformed` tells of a wait names `awaited` or `awaited_from`; they need words in edge/words (page).

## Decided by writer 1, each with its tradeoff
- `question_earlier` is learnt by a writing that changes nothing, undone with the refusal. Tradeoff: a refusal costs one writing more.
- A run over a question limited to a project counts as over that project (2x4bv8); a run that can't be told is `arguments_malformed`.
  Tradeoff: that code names no cause.
- Drawings, and an act one hidden project alone may read, count as no act for the 30 days (m3nb22). Tradeoff: a question an open project draws on
  may still be deferred; one act takes it up again.
- The cadence of n8zqgv is the 30 days. Tradeoff: what serves nothing may wait up to 60 if over 20 are due at every firing.
- One that can't be deferred is written in `passed_over`, not tried again. Tradeoff: it stays surfaced if what refused it ever passed.
- The system's reason is the code `no_member_acted`, whose words edge/words still needs.
- Untying what isn't tied succeeds if it could be tied; an act that changes no subject writes nothing. Opening asks for no password.

## Tests
aside, waits, drawings, asking, ageing (workerd), shapes. The tables of waits and of drawings are each walked; a copy put back is tried for the
feed and for `drawings_untold`; ageing's order beyond a batch of 20 is shown.

## Questions for Bob
None.

## For whoever lands it
/home/user/w8-inquiry/docs/engineering/slices/port/owed/w8-inquiry.md: how it is started, what fills its slots, the words owed (`drawings_untold`,
`awaited`, `awaited_from`, `no_member_acted`), the codes nobody meets, Must act. claude/w8-question-reading and claude/w8-citing need 3dcf4c277.
