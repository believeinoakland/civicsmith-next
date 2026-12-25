# From w8-inquiry, for the pull request of w8-question-family

Title of this part: slice/inquiry: asking questions, and what the team does with one as a whole, written anew. Branch claude/w8-inquiry at 2f5d87126.

## What it does

- `slice/inquiry` is written from its contract; `src/later.ts` is gone and every item is bound. It asks, surfaces, takes up, rewords, ties and opens a question to the team; sets one aside and reopens it; keeps its waits and reminders; keeps which projects draw on it, and the feed of that; gives its two kinds of item; and defers what the machine surfaced and no member acted on in 30 days.
- `slice/question-keeping`: `subjectsOf`, the one judge of what a question may be tied to, is an item of its contract. `tieSubjects` and `openHeld` ask it, and neither judges a subject itself (BUILDERS.md, rule 12).
- `slice/question-keeping`, a flaw mended: `writeHeld`, `openHeld`, `expungeHeld` and `settleHeldFlag` failed with `kind_undeclared` in a transaction opened by any package but itself, against the contract. Each joins its caller's transaction now, and the tests open it on another package's store, as every caller does.

`contract.ts` of `slice/inquiry`: 47,322 bytes.

## How it was checked

- `pnpm check packages/slice/inquiry`: 32 tests pass, on the last code. Biome, the list of keys and the citations pass.
- `slice/question-keeping`: 40 tests pass, on its last code.
- A blind check read the code against the contract before it read the builder's account, and found eight points. All are mended, those of behavior with tests. Nobody but their writer has read the mends (c8181aeed).
- `merged --dry-run` on the branch: no contract notice.
- Not run: `edge/words`, `app/plane`, `tools/world-questions` and the users, which don't type-check until the family brings them into step.

## Contract changes, and who must act

All are under "Must act" in docs/engineering/slices/port/owed/w8-inquiry.md, and all are `-> none`, since the landing itself must do these:
- `InquiryStart` (`startInquiry`) has two new fields: `named` (`InstanceNamer`, new) and `hidden` (`HiddenReader` of `kernel/authority`). `app/plane`, `tools/world-questions` and the tests' world of `slice/citing` give both.
- `NobodyActed` (`no_member_acted`), new: the reason wherever nobody is the author of a deferral. `edge/words` gives it words.
- `takeUpQuestion`, `takeUpForTeam` can refuse with `in_published_case`. The code has its words.
- `INQUIRY_READINGS`: its comment alone. `subjectsOf` of `slice/question-keeping`: new, nobody must act.

## What the landing must do for it (the page has each in full)

- `named` answers for every kind of the record but a question, with `null` as the title of a kind that has none. The root's `NameReader` of `ui/feed` answers `null` for other kinds than a question, a project and a document; such a thing would be left out of its item without a word.
- `inquiryRebuild` goes to the restore, after `questionKeepingRebuild`. `questionBegun` goes to publication as `begun`.
- `edge/words`: `drawings_untold`; the fields `awaited` and `awaited_from` of `text_malformed`; `no_member_acted`. The page proposes the words.

## Decisions, for harvest map section 6

**How `slice/inquiry` does what its contract says** (25 December 2026, a session, under Bob's delegation, items 208 and 243; all readings). (1) A surfaced question isn't deferred for want of an act while a project draws on it that all its readers may learn of, for 30 days after that, or while drawings are untold: drawing on it is a member's act. A project hidden from any of them changes nothing. *Tradeoff:* a question that only a hidden project uses is deferred for the team, since anything else would tell of that project. (2) The system's reason is a code, `no_member_acted`, with nobody as its author. *Tradeoff:* a reader of a reason must look whether it has an author. (3) How a wait stands is never written; it is worked out from its day, its last look, its end and the clock. A new day is an act of its own after the look. *Tradeoff:* two lines in the history for one answer. (4) A tie that changes nothing writes and tells nothing, but is refused on an earlier or a divided question. (5) A finding of a published case is taken up as it stands, and in other words only once it is reopened. (6) A run over a question limited to a project counts as over that project (`2x4bv8`). (7) An item offers setting aside only where nothing the reader may learn of would refuse it (`dn2z24`). (8) What a question may be tied to is judged by `subjectsOf` of `slice/question-keeping` alone. (9) The items keep the ids `inquiry-1` and `inquiry-3`; `inquiry-2` is `slice/citing`'s. *Tradeoff:* the order is taken from `edge/words`, which is evidence and no proof.

## Notices

Each was read. Met by this piece, to be closed by the landing's number:
- `nc31fb0qs`: a requirement whose question was divided can be asked about again.
- `nb2csc3hn`: the feed of drawings goes on above the last position that left with the copy. It holds once the landing gives `inquiryRebuild` to the restore.
- `nafkzvvdn` (751): a question that another rests on is deferred, and not dismissed.
- `nwcd1neqz` (752): a rejected account keeps no private question shut.
- `npgfr9p8z`: `slice/project-stances` is named, as the entry has it.

Met in part; the other pieces do the rest, and the landing closes each once they have:
- `nwn652cc4`: `takeUpForTeam` asks as it opens. Its case of a question concluded or divided before anybody asked it is `slice/citing`'s.
- `nwzbapbnm`: the same share. That such a question is concluded at all, and `handBack`, are `slice/citing`'s.

Left, since what they ask is another piece's:
- `slice/citing`: `nh6bnf90p`, `nv84d3xgn`, `nhcsqv9qm`, `np5jffa8d`.
- `slice/question-reading`: `n0x4kyta4`, `nsebscrpg`, `n67v3w6ae`, `njp3pch5p`.
- `naadn3r54`, `na4266p6x`: they ask nothing of this package; the reasons are in the description of w8-question-pieces.

Beneath the family and not its own: `nk9v8h8fs`, `nkbsefffz`, `ns23mdbj0`, `nwygsmhfd`, on `slice/case-facts` (756, 769: no member leaves a home address or a phone number visible in what is published). They stand in the way of the merge until settled there.
`nvcm13v45`, which this piece keeps too, is no longer open. `slice/question-keeping` has no open notice.

## Left open

- Nobody calls `registerWorkOrder` or `drawingsWillBeTold` yet; `slice/project-stances` comes with its own wave. Until then no work serves anything, and nothing is refused as `drawings_untold`. The contract says both.
- No comment of the contract says how long what is awaited, or from whom, may be: 500 characters each, as a note. Recommended: `setWait` says so when the contract is next opened.
- No question for Bob was raised: none was met.
- Known faults: none in this piece.
