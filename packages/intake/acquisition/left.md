# `intake/acquisition`, written anew (branch claude/p10-acquire)

**Done.** The whole package, about 14,500 lines, and its tests, from the contract and the canon; nobody opened the earlier code (three workers printed names, sizes or doc lines of it by searches, and said so). `pnpm check intake/acquisition edge/words found/readers-civic` passes with `main` of 24 December merged. Nobody was compacted; the spine's worker reached 518K and the parts' 496K. No blind check yet. The scaffold's one case (a first reading owed while the ladder was a stub) was removed once the ladder was written.

**Contract changes** (each read against the whole contract by a worker that didn't write it). Users and what they must do: `docs/engineering/slices/port/owed/p10-acquire.md`.

- `UnreadItem.textLost`, so that hidden words (`hidden-words-kept`, and `hidden-words-untold` once `claude/p10-older-files` lands) are told by `unreadOf` and leave a document whole; `LOSES_NO_TEXT` holds the codes.
- `Named`, `NamesRefused`: telephone numbers and home streets are not taken into rows (`vkn739`).
- `InterpretStands` lists its codes; `contentOf` refuses `text_waiting` before the first reading's end, and has `notShown`; `ChangeShown` tells `machineRead`; a cut-off transcription isn't asked again; a saved state that no longer reads; what a copy put back does; details of refusals that `kernel/ops` drops are no longer promised, a place's bound goes as `outside`.
- Written later, and read the same way after they were coded, which found one leak (below): names of stated readings resolved again after a rebuild; `compareCaptures` where pictures were read in both; `no_reader` for dates; `links-unread` for web agendas; `documentsNaming`'s empty answer with a `next`; `contentOf` before the first reading's end.
- The leak, mended with its like: a list stopped short after passing 2,000 rows, those of documents the caller may not see counted, so an empty page with a `next` told of them (`documentsNaming`, `restingOnWorse`, two of the log's channels). `pageOf` counts only what the caller may see. Cost: a walk past many hidden rows has no bound.
- `found/readers-civic`: `memberCapture`'s words (fault 13).
  **Notices:** none open.

**Decisions, with their tradeoff**

- Each fact asked in several places has one function (39 listed): `standing`, `phaseOf`, `standsNow`, `mayLand`, `judgeComplete`, `purposeSeen`, `unitsAt`. Cost: a shared layer of 5,000 lines to know first.
- A claim stands on our own work row, not in the store's, whose live claim no wake can read.
- A page read again gives a new reading id; a body over one batch is partly unsearched until the index asks `unitsHeld`, as the contract has it.
- A kind's reader is given at most 8,388,608 characters, budget lines 200,000 cells or 8 MiB: chosen, not measured.
- Two captures are never told unchanged where a picture is unread; noisier for whoever watches.
- A PDF repaired by its reader counts as read in part, though all of it may have been read.
- A link that two agenda items may hold is tied to neither. A date carries no letter (`grade: null`), since under the scheduler it could tell of hidden receipts.
- A workbook is read whole once more as its reading ends, for its hidden parts; over 20 MB they are "not looked for".
- `readers_newer` goes by version constants raised by hand.

**Not proven by a test:** a real signed-in capture (the test world can't sign in; the rule and the reading are tested apart); a purge or withdrawal during a worker's call; the Drive conversion step; the roster table, org chart, staff names, CourtListener and CPUC registers; `notShown`; the real PDF and OCR workers; sizes near the limits.

**Doesn't work, or only in part**

- A web agenda's files are tied to no item, and says so: `found/formats` gives no place for a page's links. Most agendas are web pages.
- A PDF between 24 and 100 MiB is read whole in 128 MB and may end the program at each try, then `not_read`; no contract offers the "background" that `found/runtime-limits` speaks of. One at a time, not alone in its run.
- Words of names looked up stay in `slice/looks` after an expunging. **Serious; that package's to mend, and its flaw notice isn't raised.**
- An office file with several pictures lists all their places as unread until every one has words.
- Dates are drawn from agendas, minutes and policies alone; no contract names the date facts of other readers.

**Gaps in contracts:** no figure for the OCR confidence floor (`r90enf`), so none is applied; no code for an empty `pages` list, for a list over what its reader takes, or for "same text, other bytes" (`only_machinery` is used); nothing below us tells that a bundle is a question, so any visible team-wide one passes as a purpose; quotes are exact here and forgiving of spaces in `slice/content`.

**Possibly for Bob or the architect:** a register page a member saved and uploaded stays plain text here (392 (d)) while `slice/following` reads it; one Noticed item for each reading ended, so a request for 200 documents gives 200; the capability for calibration acts (`8arjxb`, open).
