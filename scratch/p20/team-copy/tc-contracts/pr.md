Three contracts on paper, for the complete copy of a team's record: one with an administrator's signature and its sources locked (harvest map §6 items 525, 528, 529, 532 and 556; `5871np`, `m99y27`, `j3d8gp`). Documents alone: nothing under `packages/` changes, and no complete copy can be made yet.

**What it does**
- Adds, in `docs/engineering/slices/splits/contracts/`, the contract of each package as it stands on `main`, changed by what a complete copy asks: `slice-export.ts` (87,370 bytes), `slice-restore.ts` (33,805) and `tool-team-copy.ts` (15,950). A `diff` against the package's own contract shows the change.
- Adds the unit's page, `docs/engineering/slices/port/owed/tc-contracts.md`: the states of a complete copy, who holds each fact, what was decided, what the packages beneath must give word for word, the order of the five units that build it, and the words to fold into the canon.

In short: an administrator signs first, for one copy, and names a day; the operator then begins the copy with the program; members choose passphrases until that day; the locked parts are made and taken last; the copy is completed only while its signer is still accepted and its parts still stand. The restore is given each page of the parts twice, to check and then to keep.

**How it was checked**
- The three papers type-check together, with what they ask of `found/signatures` and `intake/source-parts` declared beside them.
- A checker read them against the canon. Its 11 findings were all real, and all are mended in the papers.
- No test was run, since no package changed. The key lists agree. `main` was merged in without anything left to take.

**Contract changes, and who must act** (the dry run raises no notice): none, the contracts being on paper alone. When the code lands: `tool/team-copy` and `slice/restore` (`ExportCopy.sourcePage`), `app/plane` (four more fields of `ExportStart`), `edge/words` (14 codes) and `ui/settings`. The page says which unit does each.

**Technical decisions**, as the text of a harvest map §6 item (its number is the discussion session's to give):

> **A complete copy is signed for first, then begun, and its locked parts are taken last** (25 December 2026, decided by the sessions that wrote the contracts, under Bob's delegation, items 208 and 243; readings, and none of it Bob's words). For item [556](556.md): (1) An administrator signs for one copy, by a number and a day; the operator then begins it with the program. *Tradeoff:* a signature can lapse unused. (2) The signed text names no copy, for none exists yet, so only the team's log ties a signature to a copy, by its fingerprint. *Tradeoff:* from the copy alone nobody can tell that it was the one signed for, and a check says so. (3) The day ends at most 10 days after the signing; the operator has at least a day to begin, and members at least one to choose. The figures are ours; the canon gives none. *Tradeoff:* no complete copy within two days. (4) The parts' making is settled inside `completeExport` alone, last of all. (5) A manifest states what its copy leaves out, instead of that following from its kind, which replaces item [633](633.md) (2) in that much: an old copy goes on telling the truth when the list changes. (6) The program ends while passphrases are chosen, and is run again. *Tradeoff:* a person has to come back. (7) The restore takes the parts twice, so a refused copy leaves none of them behind. *Tradeoff:* 4 MiB a member or more is sent twice. The rest stands in `docs/engineering/slices/port/owed/tc-contracts.md`.

**Left open** (on the unit's page)
- The code: claude/tc-beneath, then claude/tc-export, claude/tc-restore, claude/tc-program and claude/tc-screens.
- The words for `2qtvrv`, `cvdzrd` and `pg8wrt`, to be folded by the architecture role before the code lands. `cvdzrd` waits for the question below.
- `qs50tj6m6`, on words that may name a giver. Until it is answered the papers leave those words out of a complete copy and say so; the page says what each answer changes.
- `slice-export.ts` has some 2,000 bytes to spare under 90,000. The page says where it is cut if it passes that.

**Known faults:** none in the papers.

**For Bob:** `qtwdp4caf`, on `cvdzrd`: what can still stop a complete copy once an administrator has signed for it. It was decided while he is away (item 494).

**Notices.** None is met or closed, since no package changes; the page says which unit closes each. While this was written, `nbewfkkmk` was raised on `askForParts` of `intake/source-parts`: nothing sets the alarm for the parts. Nothing on `main` calls it yet, this branch doesn't touch that package, and claude/tc-beneath mends it.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emhh9YZu8pKScEPNya
