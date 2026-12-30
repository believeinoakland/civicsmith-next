# w6-users-content: done and committed, not pushed (branch claude/w6-users-content, worktree /home/user/w6-users-content)

Starts from claude/w6-starts (f6fe168d8, not on main yet: it waits for its own landing), with origin/main merged in up to 590 (w5-users-docket, w5-users-rest, w4-capture-users-slices, w4-norms in it). claude/w4-capture-users-rest isn't on main: it changes some of the worlds touched here by a line; whoever lands merges it in.

## Done
- (a) `slice/content` takes `text` beside `acquiring` (left for `textStatesOf` alone); `slice/contradiction` and `slice/inquiry` take `text` and `interpreting`, and lost `intake/acquisition` from package.json, tsconfig and `dependsOn`, since neither calls an op of it. Every call of a function taken from the family was looked at. The three worlds take `startAcquisitionFamily`; `app/plane` and `tools/world` give the handles.
- (b) The listener goes by the chains alone, takes `now: null` (type `Changed` in src/listening.ts, which holds with main's type and the paper's), and marks nothing anew where there was no reading before. Two cases in attesting.cases.ts, told to the listener itself.
- (c) 405's change of surviving.cases.ts holds on main and is taken.
- (d) What is marked "After" is left where it stands.
- Wave 7: `derived`, `capturing`, `scheduler` are left out all three or given all three; the worlds of contradiction and inquiry, and tools/world, give none. `PlaceFinding` is `outside` and `facts`; `PlaceMalformed` tells `field` and `reason`, or `size` and `bound`; inquiry passes both on.
- edge/words needed no new word: the four facts and every code of `found/passages` told as a reason have one (looked at by calling `refusalWords`). One line in its test/unmet-types.ts for the new start code.
- Beyond the packages named, one or two lines each, or they don't compile: the worlds of slice/registers, standing, steps, case-drafts, docket, find and import give `text: acquiring` and `interpreting: acquiring` until their own unit.

Mended on the way, the same fault elsewhere: `sayHowTheyDiffer` of slice/contradiction dropped what `cite` tells of a place; `narrowLeg` of slice/inquiry refused a malformed place without saying what is wrong with it.

## Checked
`pnpm check` of slice/content, contradiction, inquiry, app/plane and edge/words passed after the merge of main (163 tasks, 0 failed; content's tests ran more than once, since its files changed between). The seven other worlds, tools/template and ui/feed (the users of tools/world) type-check; their tests were not run, so `ci` is the first to run them with the changed starts and with tools/world making no copies. Biome is clean. Key lists are right. (A first merge commit held conflict markers; it was never pushed, was undone with `git reset --hard HEAD^1` and made again.) `canon merged --dry-run`: no contract notice.

## Contract changes
- slice/content: `ContentStart`, `startContent` (one code more), `PlaceFinding`; comments of `PlaceMalformed`, `PlaceOutside`; new `CopiesGivenInPart`. Users in step: app/plane, all worlds, inquiry, contradiction.
- slice/contradiction: `ContradictionStart`. slice/inquiry: `InquiryStart`; comments of `startInquiry`, `purposeWordsReader`, `LegConditionCode` (`edition_deleted` no longer says on what ground); two stale titles of `mtb4xp`.
- "Must act": none, in docs/engineering/slices/port/owed/w6-users-content.md.

## Notices, for whoever lands (close with --by <number>)
- Mended: nc9mbjwqb.
- slice/content, read, ask nothing: n0fy78zga, nz4zhhww6, nef1zrp7e (as w7-content-contracts.md found); by the split's fold: n1jxr3j7h, n4e454wrt, n6hvpf8t4, nd6nyqjsr, nn2qw49e3, nxtgz9jy1.
- slice/contradiction, asks nothing: nftb6qz2c.
- slice/inquiry: ne3wdazfm, ne355a6s9, n967ph92p ask nothing (ruling-606.md); nnc7r9c5w taken (titles, comment).
- Stay open, others' jobs: nnvqx8dy3 (wave 7); n0febwv3y, np4yqcjs2 (wave 9); nwzbapbnm, nwn652cc4, nmrthqe10, n0x4kyta4, nsebscrpg, nh6bnf90p, nc31fb0qs, nb2csc3hn, nv84d3xgn, nhcsqv9qm, n67v3w6ae (wave 8).

## Decisions, all technical
- One or two of the three that make copies are refused by a code of the start (`copies_given_in_part`), as every start refuses, and not by a type that allows only all or none. Cost: one code that goes again in wave 7.
- "Each item of a copy" is these ten, each asking first, so that none writes before it throws: `photoMarks`, `markPhoto`, `withdrawMark`, `readCopy`, `howItTravels`, `carry`, `carriageLapsed`, `coverDocument`, `coveredText`, `tellsCovered`. `printedDetails`, the seal, pictures and translations make no copy and work. Cost: a world of a test that asks how a document travels must give all three.
- A place of a kind that nothing produces, in another space, or without its `ref` tells `field` as `kind`, `space` or `ref`, and `reason` as the refusal's own code. The paper names only the field and why; an unknown kind tells the code alone. Cost: none seen.
- `narrowLeg` leaves a malformed place to `cite`, so where the document is out of use too, that is what is told, and not the place.
- The two cases of the listener import src/listening.ts and src/state.ts: until the landing no contract can tell the listener such a change. Cost: they rest on two inner names, and can go by `voidText` afterwards.
- `slice/inquiry`'s world gives its helper `holds`, which 590 brought.

## Left for the landing of this unit
After claude/w6-starts has merged: merge main in, `pnpm install` for the lock file, type-check the worlds that conflicted. The next units open the other worlds: what each owes is on the page, under "Owes".

Questions for Bob: none. Known faults: none beyond the open notices above.
