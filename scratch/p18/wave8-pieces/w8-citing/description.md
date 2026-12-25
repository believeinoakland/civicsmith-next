# From w8-citing, for the pull request of w8-question-family

Title of this part: slice/citing: what members do with a question's evidence, written anew. Branch claude/w8-citing at 54bf25c51. It holds claude/w8-inquiry (2f5d87126) and claude/w8-question-reading (335ec0669), and beyond them changes its own package, its page of what is owed and the lockfile.

## What it does

- `slice/citing` is written from its contract; `src/later.ts` is gone and every item is bound. A member cites, changes, withdraws and restores a leg; clears a hunch; groups reasons in sets; writes, moves, hides and compares accounts of the support, and takes up or sets aside those suggested; narrows a citation, or moves it to a newer copy or keeps it; records bias statements; concludes and divides a question; and removes from it what may not be held.
- It tells whoever cited a passage, once for each newer copy, new reading or text cleared, where the passage changed, isn't found or can't be determined. For the packages above it opens, concludes and hands back questions, and accepts a member's own account.
- Every act runs one course: judged before it waits, judged again in the transaction, written once by `writeHeld` of `slice/question-keeping`. One table says what a leg carries when it is written again.

`contract.ts`: 79,304 bytes.

## How it was checked

- `pnpm check packages/slice/citing` passes on the last code (595c81d3d; what came after is its page alone). Biome, the list of keys and the citations pass.
- Two blind checks read the code against the contract before they read the builder's account, and found 16 points. All were real and are mended, but for the half of one that is fault 2 below. Nobody but their writer has read the mends (595c81d3d).
- `merged --dry-run` on the branch: no contract notice.
- Not run: `edge/words`, `app/plane`, `tools/world-questions` and the users, which don't type-check until the family brings them into step.
- Shown by no case: `read_again` from a real second reading (one case puts such a row in by hand); `in_published_case`, which `slice/question-keeping` judges and shows; `legs_over`, `versions_over`, `question_earlier`.

## Known faults, each to be mended within the family before it lands

A promise of a contract fails in each (BUILDERS.md, rules 6 and 7).
1. `slice/question-keeping`, `ActSaid` (`ny0mfpkfk`) doesn't name the suggestion that was set aside or expunged, so `questionHistory` tells that one was, by whom and when, to somebody who may not see what it rests on (`aqdamk`, `m3nb22`). Mend: the line holds the proposal's id and to whom it was limited; `slice/citing` writes both (`setAsideRun` of src/suggestions.ts, src/expunging.ts); `actsSeen` of src/history.ts of `slice/question-reading` judges by them. The same as fault 3 of w8-question-reading.
2. `slice/question-reading`, `QuestionAct` names a leg by its key alone. So the citation that a leg had in the live basis before it was narrowed or moved to a newer copy is kept and shown by no op, though `x3v5c1` asks that it stay readable. `slice/citing` does its half: the line keeps the leg as it was, with its target (`ActSaid.on`). Mend: `QuestionAct` gets the leg's `target`, with the same sight applied.

## Contract changes, and who must act

All `-> none` (the page, "Must act"): the landing itself brings the users into step.
- `statementsBearing`: `bearing` may be `null`, where the attribution isn't held or can't be read (`rmtb4v`).
- Comments that say more, or something else:
  - `suggestVersion`, `acceptSuggestedVersion`, `setAsideSuggestedVersion`, `VersionListed`, and the table of a leg: an account that a member proposed is theirs, and no machine's draft (`vtsr1n`).
  - `acceptSuggestedVersion`: `opens_to_team` is of an account held to a hidden project alone (`3b8zze`).
  - `writeVersion`: what is taken word for word of a machine's draft keeps its mark (`0xnnfv`).
  - `handBack`: once nobody is answered what the package kept of the question; one concluded keeps its conclusion, and is anybody's to conclude once reopened.
  - `EffectMalformed`: a statement's effect is judged against the letter with no statement counted (`cr56x4`).
  - The table of a pairing: one told of a new reading whose text is then cleared says so, in the same notice.

## What the landing must do for it

"For `claude/w8-question-family`" in docs/engineering/slices/port/owed/w8-citing.md has each in full:
- Start it by `startCiting` after `startQuestionKeeping`, `startInquiry` and `startQuestionReading`; bind `CITING_ITEMS` (`inquiry-2`, `cited_passage_moved`) and `VERSION_WORK`, which `slice/inquiry` no longer has.
- Give `CITING_READINGS` to the export, `citingRebuild` to the restore after those beneath, `questionsExpungedUnderHold` to `slice/litigation-holds`, and each package that opens questions its hold by `bindQuestionOpener`.
- Words in `edge/words` for the codes, the facts and the act `accept_suggested_for_team`; `bearing: null` is worded apart from "none bears"; an account is labeled the machine's only where `by` is the machine. Then run the tests of `edge/words`.
- Mend the two faults above.

## Decisions, for harvest map section 6

**How `slice/citing` does what its contract says** (25 December 2026, a session, under Bob's delegation, items 208 and 243; all readings). (1) A version made from another keeps the machine's mark on what it takes word for word, whatever the act says (`0xnnfv`); an account a member proposed is theirs (`vtsr1n`). (2) Whoever takes a leg out of a set of reasons asserts what is left, in the words that stood. *Tradeoff:* their name is on words another wrote. (3) A copy still being looked over or read is told of only after a day, as undetermined. *Tradeoff:* a real change may be told a day late. (4) A leg cited on an old copy is told of for every newer copy held that lacks the passage, as `07z04q` has it, one notice for each pairing. *Tradeoff:* for a page captured daily, many at once. (5) A rejected account that is accepted, moved back or concluded on is judged as cited now, and its passages are handed over again to be interpreted. (6) A question handed back keeps its conclusion; once reopened, anybody concludes it. (7) A leg's instant is in whole seconds, and a second change in one second is refused (`343836`). *Tradeoff:* nobody changes a leg within the second it was cited. (8) Whether a suggestion is held to its hidden project is settled as it comes, as for a question. *Tradeoff:* one made over a project hidden later stays seen. (9) Suggestions are listed by id, so that a reader misses none when one goes. *Tradeoff:* not in order of arrival; each carries `at`.

## Notices

Each was read.

Met by this piece, to be closed by the landing's number:
- `nhcsqv9qm`: the second of two changes within one instant is refused.
- `nv84d3xgn`: `acceptSuggestedForTeam`, an act of its own.
- `np5jffa8d`: a version that has as evidence what is held as a hunch isn't accepted, nor concluded on.
- The entries of the family as divided (item 640), which ask nothing more of the code: `n1h83awd4`, `n3xmabdby`, `n56gc3ktg`, `n8k5dsb1q`, `nh3e4mg64`, `nj9nmfnrd`, `njb6thgp1`, `njnq35rhz`, `nmfjrk4g5`, `nqv2548yr`, `nvz5s3pgq`, `nxsdr69fn`.

Its share is done, and the landing closes each with the other pieces' share:
- `nh6bnf90p`: every act that writes a leg on, or counts it again, refuses `target_limited` unless the member says `limited`.
- `nwzbapbnm`: `handBack` frees a question whose opener has gone. `slice/contradiction` calls it in wave 9. That a question nobody asked can still be opened to the team is of `slice/inquiry`.

Left, and why:
- `ny0mfpkfk`: fault 1 above.
- `n3dq9nmbv` (`intake/file-safety`, `startFileSafety`): a tool given no file at its weekly scan, and a log tool out of reach. This package takes a type alone of that one, and is asked nothing. It has to be settled there before the merge.
- `nc31fb0qs`, `nafkzvvdn` (`slice/inquiry`): that piece's.
- `n49q578sx` (`intake/acquisition`, `readAgain`), raised by this unit: a document whose stored file is shorter than what was captured is read again without end. This package isn't concerned.

## Left open

- `HeldVersion` of `slice/question-keeping` doesn't say how its digest is made, and its comment and that of `VersionState` speak of the machine's suggestions alone. Words only; the page has the new ones.
- Decision 4 could pair a newly cited leg with the newest copy alone and with those that come later. Technical, and no promise fails meanwhile.
- For Bob: no question was found.
