# claude/w10-docket-family: finished by its three writers; not opened as a pull request, waits for the blind check and the folds (head 35b4c5073, pushed)

**Read by no blind checker yet:** all of this branch beside the pieces (parts 1 to 3), 433559aa9 (the mend of signing's 20 findings), 87aaec713, and what writer 3 changed in slice/docket-signing's code: `settleCopy`, `fromCopy`, `isKeptOf` and `follow` in src/placing.ts, the export class of `under_way` in src/tables.ts, and one sentence of its contract.

**What was done**
- Joined: the three pieces, the ground, both units on orders, and origin/main to 4cefa663a (#845), claude/ct-1 (#843) in it. The old docket was opened nowhere: git left a changed src/conflicts.ts of it in the tree at the last merge, which was removed unread.
- app/plane starts the three with their holds; what went for court orders is out. The slots of waves 11 to 14 stay unfilled.
- edge/words: the docket's words in three files. Orders, an edition deleted whole and a home left visible are out of edge/words, ui/published, ui/entry, ui/subjects, slice/import-arrivals, slice/import-keeping, tools/world-imported. The names on court-orders.md's list were looked for again after the last merge: none is left.
- ui/published: what a sender is told, and how they take a response back by writing to the team. No drawing of that page exists beside which it could be read; it was looked at in Chrome at 1280 and 390 wide.
- (f): `family.cases.ts` of slice/docket-signing, four cases over the three pieces. Its world starts slice/docket-inbox too, a development dependency alone.
- (g): docs/engineering/slices/port/owed/w10-docket-family.md takes in eight pages, which are gone; links in ORDER.md, splits/docket.md, bob-25-dec-late.md and six-plans-contracts.md follow.

**A flaw that case 4 found, mended here:** of a team's copy taken between a placing's two commits the entry was public and nothing told of its placing, so the response stood as owed though listed, and an owner could list it twice. Now what is signed and not done travels, for administrators only. Put back, it is followed where the public docket has the entry, and dropped where it has not.

**What was run**
- After the last merge of main: `pnpm typecheck` whole, and `pnpm check` of slice/docket, docket-inbox, docket-signing, app/plane, edge/words, ui/published, slice/network, slice/review-copies, slice/import-keeping, slice/import-arrivals: all pass. Biome passes on what changed.
- slice/publication, slice/case-document, slice/case-checks (no test file) and intake/withholding passed before that merge, and ui/entry and ui/subjects in part 2; none was run again. What else rests on these is ci's.
- An earlier run, and one after it, failed in cases that differed each time, all by "storage operation exceeded timeout" while about ten other jobs loaded the machine (load 25 to 36 on four processors). Each such package has passed whole since.
- The key lists of the other 22 packages changed are what the canon says; slice/docket-signing has none until the first fold.

**Contract changes, with users** (the page's "Must act"; one line asks for something)
- slice/docket-signing `DOCKET_SIGNING_PACKAGE`: the sentence on what travels. app/plane, nothing to do.
- slice/case-document `CarriedSide` (comment): slice/case-checks must act. slice/case-checks `CaseFault.by`; slice/publication `dropCarried`, intake/withholding `PublishedReader`, app/plane `Told`, ui/published `publishedCase` (comments): nobody.
- Those of the pieces and of the two units on orders: in their description.md, and brought into step here.
- `canon merged --dry-run` says "who must act is not stated" of every contract here until slice/docket-signing has its entry; with the first fold in, it is to be run again.

**Notices.** Met, to be closed by this pull request:
- slice/docket: n0hpsbvde n5cqa3wqb n5e0wt0r1 n74nm8zmk n8yhy393x n94a77hjq nab5ntm9r naw8jef0m nc1h47c9t nc2c5ew9c ne7b6y98g nftkqxdkn ng4reptpa ng4vytzhb ng6t9m0y6 nj9dh2yzk nmkxs8sep nrfdfpwrn nv5nq3h98 nw64wzkr0 nwmx1y059 nyfgf1s8y nzbkxxm8v
- slice/docket-inbox: n9w9wk5np na5typa2r nafjzt039 nz2gdxf2h nzyemasvp
- slice/case-document: n2c034cax nv96jkexf nypdmexcm. slice/case-facts: nk9v8h8fs nkbsefffz ns23mdbj0 nwygsmhfd. slice/case-judging: n7aqs4ssz n8jb54py3 n9svzndk9 ng7bjf55w nhvjbqsyj. slice/publication: n1cpcbc4n nh4r66rgp nmygrn1cj nn0bvdwv0
- slice/network: nhznt452y. slice/public-read: nh6h7r14v nkj0kn8ec. tool/case-checker: nc4b9vc1x nht6agymd. ui/published: nssb445m6
- njjmwtr9r is mended on main by #843; the case that waited for it passes without its stand-in.
- `canon notices --below` can't be asked before the first fold.

**Technical decisions, each with its tradeoff** (those of the pieces and units are in their description.md)
1. n1cpcbc4n: a failed drop ends a minute after a later one's answer. An owner who signs again within that minute is refused once more.
2. slice/case-checks names the docket entry that deleted a document (`by`). No tradeoff.
3. The kinds an imported docket is judged by stay a list of their own. A kind added later is refused until it is told of.
4. The four things any giver of a response is told speak of "whoever sent it", since members read them too. Two voices in one list.
5. `text_malformed` of docket-inbox names a reason that begins with a web address among its causes, so a sender outside, who gives no reason, reads it too.
6. Items ask for no value that may be null or is a code; the screen says them.
7. A `field` fact of slice/docket is owned by it. One more name in each refusal.
8. ui/published leaves an undrawn part of a review copy out of its facts, and tells it among what is missing.
9. A signed entry not done travels for administrators, by its table's class (it changes decision (1) of docket-signing's description). An administrator who takes a copy holds the text of an entry before it is public; and a placing not public in a copy put back is dropped, so its owner prepares and signs again.
10. What was signed before a copy was put back is known by its instant against `putBackAt`. Were the old machine's clock ahead, such a row is finished or stopped as after any stop instead, and its owner is asked to sign again.
11. The crossing cases live in slice/docket-signing, the topmost piece. Its tests run again when an item they use of slice/docket-inbox changes.
12. Which settled conflict a disclosure of both sides stated is told by counting, not by reading it, since nobody can read it any more. Where another side in the very same words was in a settled conflict of its own, one may be counted for the other.
13. `citationsMoved` answers nothing of an older edition where a copy put back lacks the newest, and says `laterLost`. Its owners aren't told of passages the older one quotes.
14. `docket-late` looks for what came in in ten removals and ten deletions a firing. An archive found to hold what was removed is told of some firings later.
15. An entry that a copy says was placed and its public docket lacks counts as listed, as `slice/docket` has it.

**For whoever lands it:** the folds, docket-2 first, then court orders (the page's "For the canon"; `0yrydr` goes too and is in neither fold); then `canon package-keys` for every changed package and slice/question-reading; the notices the second raises where nothing is owed; the pull request. To number: the decisions of every description.md, and item (5) of the coordinator, reasons that begin with a web address.
**For the coordinator:** tools/template's consumer fires again and again under a hold (the page), and has no canon entry to raise it on.
**One recommendation left on the page under "Owes"**, no broken promise: `EntryTold.persons` could look through a member's words in a filing too.
Possible questions for Bob: none.
