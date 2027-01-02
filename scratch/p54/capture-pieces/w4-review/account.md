# w4-review: `intake/review`, whole (parts 1 and 2)

**Done.** Every item of the contract is bound, on claude/w4-review over origin/claude/w4-capture and origin/claude/w4-gathering as merged on 25 December. `pnpm check packages/intake/review`: passed (type check and tests, 82 s). Page: /home/user/w4-review/docs/engineering/slices/port/owed/w4-review.md. States and holders of facts: head of /home/user/w4-review/packages/intake/review/src/state.ts; what each file has and the rules for a change: its CLAUDE.md.
- Part 1: the start, all tables, documents held, versions, repeats, the held list, set-asides, releasing, suggestions, origins, matches, accounts.
- Part 2: `capture-derive` (phase 4), digests, the page as it looked, links with furniture, verdicts and `links_to` edges, both frontier channels, the folders, limiting, expunging and cutting back, readings, rebuild.

**Contract changes:** none but the bindings. Must act: none.

**Notices of hcfqvy**, to close with the pull request's number: `nqc6qbts6` (asks nothing), `nvqsn9tdr` and `n0p1h86ra` (no verdict rests on an archive's copy). `n9n5sk9q0` is met. Raised: a flaw on `intake/fetch` `archiveFolder`: it refuses the scheduler for a document a member captured in their own call, so that document's folder is never read and `adjacentFrontier` lacks it.

**Gaps in the contract, left as they are** (all technical but one; on the page with recommendations)
- `linkVerdicts`, `classifyLink`: no code for a page out of use or not read yet; `link_unknown` is answered.
- `Companion.unavailable` doesn't say what it counts.
- `corroborateCopy`: no code for a document out of use.
- `releaseDocuments`: what was said of a batch is read by nothing later.
- Possible question for Bob (`gse9ge`): no act takes a mistaken match back, and the posted copy can't be retired meanwhile. Recommended: any member who holds contribute withdraws it with a reason.

**Decisions of part 2, each with its tradeoff**
- A reader is told a copy is made by what it is made of (which parts are held, whether the address was cut), not by the state of the making: a second sighting takes nothing away; one hash of the parts at each reading.
- The copy's instant is the document's entry, so it is the same bytes when made again; when it was made stands beside it.
- A part out of use is left out as the copy is read; the copy then has the digest of what is given.
- Digests: the stack's own handler where it is certain, else the conservative one, so more counts as a difference. A missed boundary is named in the method.
- A page of an unknown or cut address: what leans on it is `unresolvable`, but for a part whose known address proves where it led. A cut has the copy and links made anew, since addresses resolved against the longer one hold what was cut; they read as not made until the next run.
- Furniture: by place where the page marks any; else by three open pages of the site carrying it, judged as the page falls due and not at each reading, so it may lag.
- Verdicts weigh only what every reader of the page may see, against the page's first serving; the publisher's serving nearest on either side, an archive's nearer copy keeping it from being rested on. A member of one project may so be told less than they could be.
- A timestamp counts as the canon says even where a later version differs. What a watch showed stands once nobody can tell of it any more.
- `VERDICT` is no append-only table: a verdict of another page must go with a capture it rests on, and the hold's answer for that document lets no append-only row of the page's be removed. The code alone keeps it from being overwritten.
- What is said of a link is kept by how it is written, not by its place, which could move.
- An edge stays on the version it was first written to unless a verdict names another, so a new version of what a whole site links to rewrites no page. Backlinks of the newer version then don't list those pages; `linksOf` offers the newest all the same.
- A folder no act lets be read waits for its document to fall due again; one that gives no whole answer is asked again after an hour, then twice as long each time, a month at most.
- A run makes 25 documents, judges 2,000 links, reads 3 folders.
- Tests drive one run of the consumer directly (`cutOff`), since nothing in the contract cuts one off.

**Decisions of part 1:** rungs (release and account attested, retire terminal, none asks a password; set aside, restore, declare, corroborate, classify reasoned); repeats computed at each reading (a little work, never stale); "just before" in `newerDocuments` is the last serving that everybody who sees both sees, so a hidden version is never hinted at; the held list passes over what is no item, so a few set aside among many cost a walk; `filesHeld` counts files of inner archives; "in hand" is given, pulled, in person or cut from such an archive; two addresses naming two systems leave the origin undetermined; what a reviewer was shown is sealed for that member, so any change asks for a new review.

**By accident:** nothing of the old capture was opened. Part 2 saw, in searches, a few lines of the code of packages beneath (phases of consumers, uses of `decodeText`) and read `intake/gathering`'s CLAUDE.md; part 1 searched two words in `intake/capture`'s new `src/tables.ts`.
