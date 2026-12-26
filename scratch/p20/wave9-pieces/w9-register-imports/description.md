<!-- The part of slice/register-imports, for the description of claude/w9-registers-family. -->
## `slice/register-imports`: bringing rows in from a public register

**What it does.** The package is written anew from its contract (83,465 bytes), the third of the three pieces of the registers (wave 9 of `splits/ORDER.md`; items 525, 528, 529, 713 and 770 (d)).

- A member chooses which rows of a register to bring in, by a filter that a project can prefill. Before any row comes in, the plan shows what the import would add, what each file covers and how long it may take.
- A reading goes on after any stop, with the same rows, files and counts. It never mixes the rows of two files, and it says why it was cut where it was.
- No row comes in without a period that a member confirmed or the file itself says. A watched reading passes over a part whose period nobody has said, and names it (`ImportReading.unsaid`).
- What a project brought in is watched, once a week. Its turn tells the project what came to the rows its filter covers since the turn before, by whichever reading, each row once. An import is stopped, and never removed whole (item 799 (c)).
- A register's own answer for one filer, license or docket can be followed, and a service outside (CourtListener) can send alerts of a docket, by the team's own key.
- Older words of a register or an import can be expunged. Where that happens under a litigation hold, it is told to the package that keeps the holds.
- The assisted part (proposed searches, matches and watches) is written, and held back in one place until the assistant's providers are judged to work (`REGISTERS_WAIT`).

**How it was checked.** `pnpm check packages/slice/register-imports` passed on 02431d17b (117 tasks); only a page of documents changed since. A blind check of the code against its contract, in two halves, gave 34 findings, two of them met by both halves. All were real, and all are handled: most in the code, with a test for the most part, and a few in the contract's words, as said below.

- **Nobody but their authors has read the mends** (a7008a815 and 02431d17b).
- Not tried by a case: that the row of who asked is taken back where asking is refused; the two codes a plan refuses with where the register changed or a document's files can't be had; a correction to a file of which a stretch had come; a missing sealing key, and a key that opens no more; a 404 from the alert service.
- Not run: the tests of `edge/words`, due in the landing, once this package's codes have their words there.

**Contract changes.** Must act: `app/plane`, `edge/words` and `ui/find`, each in this same pull request, as [`w9-register-imports.md`](docs/engineering/slices/port/owed/w9-register-imports.md), "Owed by others", says. `slice/projects` uses `ProjectFactsReader` and has nothing to do. A dry run of `canon merged` would raise no notice. Changed since the paper became the contract:

1. `ImportReading` gains `unsaid`; `ui/find` shows it as parts of which a member is still to say what they cover.
2. `RegisterImportsStart` gains `hidden`, the reader of whether a project is hidden; `app/plane` gives authority's `hiddenReader`.
3. `AlertNotRunning` may be `keys_unready`, a code the package had already.
4. Words alone: `ImportReading`, `importRegister`, `takeOverStanding`, `RegistersConsumer`, `REGISTER_IMPORTS_PACKAGE`, `AlertService`, `askForAlert`, `readingRows`, `proposeForRegisters`, `ProposalUnknown`, `interestSource`, and the comments at `ImportEndedCode`, `StandingPausedCode`, `AlertCameCode` and `AlertsUnreadCode`. Some of these say less than before, since the code can't keep more: an alert may cost further pages of a long answer, and one request an hour where none came; a search from the assistant is held only in answer to a request.
5. A new dependency, `intake/gathering`.

**Notices** (each read on 26 December 2026). Met by this piece; the landing closes them:

- On `slice/register-imports`: `n40j35hz8` (`p454x5`), `n9ka54wtx` (`s2v2jc`), `nwahwd564` (`razm7v`), `ndxc5gnx7` (`3gq50j`), `nsf1swrdj` (`6w0wxd`), `ngfk4knp9` (`9pvqmf`), `np8nd3zgk` (`kq53rp`), and `npy8e4dhw` (`StatedInterest`, `InterestSource`: each interest gives its addresses, and `read` answers alike under one instant).
- On `slice/registers`, for this package's code: `n5xgxk5p4` (`expungeRegisterWords`: its contract says that the address asked stays in the log of looks, and an expunging under a hold has a feed of its own), `nxtynbw0y` (`ImportReading` says that the address of an answer for one number holds that number), `n4df3fj3s` (`askForRegisters` draws the id first), `ncfd20abg` (`openRegisterProposals` refuses a place the call may not see).
- On `slice/registers`, met for that piece's part before, and now whole: `ndq3mkvfv` (`Unwatchable` tells its reason; the rest is told by the other two pieces), `ne3tezdp4`, `nkd028mj3`, `ns51gq5c6`, `n29z840w1`.
- `neef2n7at`, met too, is no longer among the open ones; nor is `ndjebgje8`.

Left by this piece: none.

**Technical decisions, as the text of a harvest map §6 item** (this piece's part)

> **How rows are brought in from a public register** (26 December 2026, decided by the sessions that built it, under Bob's delegation, items 208 and 243; readings, and none of it Bob's words). In `slice/register-imports`, for items 713, 770 (d) and 799 (c). (1) A turn reads 8 MiB; a source that serves a file only whole is read up to 32 MiB. *Tradeoff:* a larger one has to be captured first, and the reading says so. (2) A source is asked "unchanged" only where no other reading moved a row of the part since. *Tradeoff:* a full reading more, now and then; a project's import that found all as it was reads its file whole again. (3) A file without size or tag goes on after a break by a mark of each 64 KB. (4) Whether an import is watched is judged by a daily upkeep. *Tradeoff:* an import goes on being watched where the cause goes again within the day. (5) What a watch found is what its project hasn't been told, by whichever reading. *Tradeoff:* a few calls more, none to the source; and what a member's own reading found is told to that member alone. (6) A watched reading asks its source under `register`, not `follow`, so that it presents as the import's own member. (7) A watched import that lost a column its filter asks is cut `register_changed`. (8) A plan opens three files at most. (9) A register asked for one number is asked at that number's address only where it is of one part. *Tradeoff:* else the whole file is read. (10) An alert's entry is new by its id in the service. (11) Taking up a proposal does the act first and marks it after. *Tradeoff:* stopped between, it is open again after 15 minutes, though the act was done.

**Known faults**

- **A register asked for one number that has no rows is said to have changed its headings** (`ReadingCut`, `headings_changed`; `ktanx7`). `openRegisterFile` of `slice/register-list` refuses an answer with the right headings and no row as `not_that_register`, as it does one with other headings. So a watched import of a number without rows is cut each time with a wrong reason, and rows held of that number are never told as gone. Neither piece could change the other's package. **This has to be mended before the family lands:** `openRegisterFile` (`src/reading.ts`) tells the two apart, and this package takes such an answer as one that holds none of the number's rows, with a test.
- `ndjebgje8`, named by the part of `slice/registers`, is mended (9aafe3641), on `main` and in this branch, so that fault is gone.

**What is left open**

- CourtListener's real answers haven't been tried with a key: the entries of a docket newest first, twenty to a page, and a free key's bounds (125 a day, 5 a minute). It stands in `OWED.md`, before alerts are offered; the landing puts its row under this package.
- `readImportAgain` has no refusal for a part of the register added since: the reading is cut `period_unconfirmed` before any row comes in, and the member confirms then.
- A reading that overlaps an import's very first one may be told to the project although that one found the same rows held.
- With a scanner that gives no answer, a reading waits as long as that lasts, and says that it awaits the verdict.
- What the other packages owe is whole on [`w9-register-imports.md`](docs/engineering/slices/port/owed/w9-register-imports.md).

**Questions for Bob:** none. Nothing was decided for him.
