`intake/source-parts` in code, by its contract on paper (harvest map §6 items 525, 528, 529, 532 and 556; wave 5 of the splits): what is held of sources leaves the team only in a complete copy, in parts that are locked, one for each member, under a passphrase that only that member knows.

**What it does**
- `intake/source-parts` (new). While a complete copy is being taken, a member who may see something of a source is asked for a passphrase; the parts are made in one turn, all of one length, with chance in the place of those of members who didn't choose; the pages are given out sealed. Where a copy was put back, each part stays closed until its member opens it. A member is told if something they may see stayed out, and nobody else is.
- `app/plane` starts it after `substrate/people` and registers the three owners: `intake/inbox`, `intake/sources`, `substrate/people`.
- `edge/words` has its acts, refusals, items and codes.
- `slice/docket`: `seen` of its two kinds of inbox item answers for a member who is away as in a session of theirs, so that what was sent is in their part. `slice/case-drafts` did so already; a case holds it now.

Nobody can ask for a complete copy yet, so nothing is reached but `sourcePartStanding` and `partsAsked`, which answer that there is none. What others owe before one can be taken is on the unit's page, `docs/engineering/slices/port/owed/w5-source-parts.md`.

**How it was checked**
- `pnpm check` passed on `intake/source-parts`, `edge/words`, `app/plane`, `slice/docket` and `slice/case-drafts` as the unit was built, and again on the first two after the checker's findings were mended (V1 to V6, A1, A2: all mended).
- After `main` was merged in: @@AFTER@@

**Contract changes, and who must act** (the dry run raises no notice)
- `intake/source-parts`: new; its one user, `app/plane`, is in step here. Must act: none. Against the paper: whether a making stands is settled once, the first time `partsMade` is asked after every page was given out; `SourcePartStanding` has `kept`, whether that copy's parts are here; a row that holds nothing beside its own key makes nobody one who may see something; the parts put back stay behind in every further copy until `qs50tj6m6` is answered.
- `slice/docket`, `slice/case-drafts`: no item changed.

**Technical decisions**, as the text of a harvest map §6 item (its number is the discussion session's to give):

> **The source part of a team's copy is a package in code, and whether its parts stand is settled at one moment** (25 December 2026, decided by the sessions that built it, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). By the contract of item [618](618.md): `intake/source-parts`. **His answers govern** (1) and (2): `qrydrr2dx`, `qs50tj6m6`. (1) *Reading:* a making stands or is made anew by one asking, as the copy is about to be completed; an expunging and chance both count then, and neither before or after. *Tradeoff:* sealed pages that hold what was expunged go out until then. (2) Parts put back stay behind in every further copy. *Tradeoff:* what only an unopened part holds is lost once the earlier Civicsmith is gone. (3) The queue asks the three owners at every reading whether the member may see something of a source. *Tradeoff:* the cost of that look, all year; not measured. (4) A page is 1 MiB sealed, and a part 4 MiB or a fourfold of it. *Tradeoff:* at least four pages for each member. (5) What stayed out is told by what a row says, value by value. *Tradeoff:* more is compared than by whole rows. (6) `openMyPart` is `terminal` and asks for no password. *Tradeoff:* the full dialog for an act that only gives back. (7) A part's opening has the instant of the call that completed it. *Tradeoff:* the owners may hold different instants for one part.

**Left open**
- What `slice/export`, `slice/restore`, `kernel/store`, `tool/team-copy` and the screens owe, on the unit's page. No complete copy can be taken before.
- The parts may be made some minutes after the instant given, since the program sets its alarm after each request; nobody can choose from that instant on, as the contract has it.

**Known faults:** none.

**For Bob:** `qrydrr2dx`, on `m99y27`: decided while he is away, and he is asked whether he agrees. `qk9pwfqd5`, open before, changes nothing here whichever way he answers.

**Notices.** None is met by this. Each named by `canon notices --below` is passed by, since nothing here touches what it is about:
- On `slice/docket`, where one function changes, the one that says who sees an inbox item; they are for its split (`w10-docket-contracts.md`): @@DOCKET@@
- On `slice/case-drafts`, where one case is added and no code changes; they are for its split (`w9-case-drafts-contracts.md`, which says of `ndgrh5hw6` that none of its tables is a source's): @@DRAFTS@@
- On packages that `app/plane` and `edge/words` only use, in acts and reads that this doesn't touch; those on `slice/export`, `slice/restore` and `kernel/provenance` about the two kinds of copy are theirs to meet, with what the unit's page says they owe:
@@REST@@

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
