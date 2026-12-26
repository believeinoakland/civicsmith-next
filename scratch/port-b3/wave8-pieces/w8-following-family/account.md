# w8-following-family: account of all three writers (26 December, 00:25 UTC)

WAITS TO LAND: claude/ms-1 and claude/ws-1 aren't on main yet. No point (a) to (r) is left. Branch claude/w8-following-family pushed at 34f7633be; it holds origin/main up to 2b1a12205, all of claude/ms-1 (with cs-1) and claude/ws-1, and the three pieces. No pull request is open.

## Done
- Writer 1: (a), (b), (q) app/plane starts the three (holds, RESTING, forgetters, readers, rebuilds; `marksReader` bare). (c) tools/world-following starts them. (k) slice/registers `interestSource`: `addresses`, one reading under an instant (column `counted`).
- Writer 2: slice/follow-readings (h) one mark per document handed on, (i) `identifiersHeld`, (m) a policy's text told once. slice/following (j) `normHeld`. slice/watches (n) `since`, (p) `meetingsChanged`, `putOffFrom`, `versionsServed`.
- Writer 3:
  - (d), (r) edge/words: codes/slice-following.ts parted in slice-follow-readings.ts, slice-following.ts, slice-watches.ts, and found-row-changes.ts (found/row-changes is a dependency now). `slice/following` leads to the words of what `Follow` and `PolicyWatch` tell. New words: `WhyNothingRead`, `reads_otherwise`, the act `expunge_second_look_notes`, `listings` and `under`. test/read.ts and test/unmet-types.ts in step. The five failures were all traced: codes, one act and one kind's code without words, and refusals now declared by other packages. None was main's.
  - (l) `PortalEntry.later` by `heldLater`, with its case in rows.cases.ts.
  - (e) `failingTold` of ui/intake, ui/find, ui/subjects says `why` and `leadsTo`; a case in each. In ui/subjects one import and one condition of src/proceeding.ts and a comment of proceeding-page.ts changed too.
  - (f) slice/watches test/workers/family.cases.ts, two cases: a register followed for a plan from its first reading, through change, flag, plan closed and answer, to its stop and the reason expunged; and a copy put back while a reading waits.
  - (g) one page, w8-following-family.md; the four pages it takes in are gone.
  - (o) was met already: 799 took `screen.find.later-unlooked` out, and `nec9m2046` is no longer open.
  - A small mend: `portal_malformed` told its list as a bare value; it is a code with words now (slice/following src/subjects.ts).

## Checks
- Passed whole, each: edge/words, ui/subjects, ui/intake, ui/find, slice/following, slice/watches, slice/follow-readings, slice/registers, app/plane; `pnpm typecheck` whole; biome on the changed folders. slice/find passed with writer 1 and wasn't named again since.
- app/plane failed once, "Durable Object storage operation exceeded timeout" in "while a copy is written…", with the machine's load at 16; run again alone it passed (72 s).
- Key lists agree with the canon.

## Contract changes, with users
- slice/follow-readings `PortalEntry` (field `later`), `portalEntries` (comment): edge/words; no screen lists entries yet. None must act.
- slice/follow-readings `FollowWrote`, slice/watches `MeetingsNamed`: comments alone. None must act.
- `canon merged --dry-run` raises one notice of this unit's own: slice/register-imports for `StatedInterest`, `InterestSource`. The others it names, on slice/watches and slice/follow-readings, are those of ms-1 and ws-1, met here.

## Notices to close with the pull request's number
nkz9ndhs7, nvbagbdt2, n80c2fzma, nf7t4253g, nzqnww5qg, ne2em9a9w; n40ecwjhq, n78qx3m7p, nakhwgshs, nvxazjeqv, npsqh258p, nm7bt8c7x, n4xy4nd6h, ncayvgnvg, n728sn36y, n3kk52dev; n1yetrjn6, n2cqqkmyz, n6ye68s5c, n9n5ws9v6, napd3hvmw, nj5sqk8gd, nmpe6kn04, ntmzfetv0, nxvk2hj9z, nqenbwt6n. With them those that the merges of ms-1 and ws-1 raise on slice/watches and slice/follow-readings. The landing counts slice/registers as changed, with its open notices of wave 9 (item 440).

## Decisions (technical, items 208 and 243)
1. A stated interest's turn that meets a member's own reading under way is that reading, for a week. What it found is told to that member, not to the project.
2. A world that links no watch to a plan needn't give three readers. One that forgets them learns it by an error that names the reader.
3. Which text a look told is kept in a column, not worked out. One column more.
4. For the checker, a fault met and mended beyond the task: what a look judged late finds, where later looks say otherwise, flags alone and leaves the status. It has no case of its own.
5. `nameMeetings` moves the watches of every document that names the same body and rule where the meetings come out otherwise.
6. `slice/following` leads to follow-readings' words, so screens go on asking there. Tradeoff: a list of codes kept beside the type, held by the compiler. The keys of the moved words change (`following.fee` is `follow-readings.fee`); nothing is installed or translated.
7. ui/subjects asks for a follow's looks only where some readings failed by the source and some by our own copy, since `failing` tells one reason. Tradeoff: that code stays for the mixed case. ui/intake and ui/find tell the last reason alone there.
8. `heldLater` is asked entry by entry on the page answered. Tradeoff: a page of many entries held nowhere takes as many questions.
9. A copy carries no member's browser, so after one is put back a follow waits as `browser_unread` until a member takes it over or acts; the second case of (f) holds it so.

## For the canon
`1a76ee`: a followed portal's list is compared now; its title and the sentence "ruled and not built" go.

## Owed
On the unit's page: slice/plans, slice/litigation-holds, slice/register-imports, a feed of intake/file-safety, a comment of slice/operations, and the screens still to come.

## Questions for Bob
None met.
