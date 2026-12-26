# The port state page: how it is counted

For the worker who updates the private artifact "Civicsmith port state" ([`ARCH-HANDOFF.md`](ARCH-HANDOFF.md) has its slug). Rules and commands alone; the numbers stand on the page.

**The page.** Read the live one with `read_artifact`, change it, and publish to the same slug with the version just read. Keep its form: what is built, moved, written and held, the waves, the known flaws, what needs Bob. It says at which moment and commit it was counted, what moved since the last version, and what couldn't be confirmed. It gives no finishing date. What a document alone says is marked so; where a document and `main` or GitHub differ, `main` and GitHub hold, also against what a porting session says has merged.

**On another account** the page may not open, since it is private to the account that made it. Then make a new one by these notes, with the title "Civicsmith port state", from the old page's source text if Bob gives it, and put its slug in `ARCH-HANDOFF.md`.

**Packages.** Run in a checkout of `origin/main`. A package is a folder `packages/<group>/<name>`; `tools/*` isn't counted.

- All: `ls -d packages/*/* | wc -l`
- **Name alone** (it passes on another package's items; not built): `for d in packages/*/*; do [ ! -d $d/src ] && grep -q 'it is a name alone' $d/CLAUDE.md && echo $d; done`. A package that has a `src/` of its start alone and passes everything on counts here too: read its `CLAUDE.md`. Some hold these words and have code since: `src/` decides. `docket-inbox` has a start and counts here until its code lands. `kernel/record-forms` has types alone, no `src/`, and counts as built.
- **An old contract and no code:** `grep -lE 'No implementation yet|none is bound' packages/*/*/CLAUDE.md`. `slice/filings` has one file of phrasings and counts here.
- **Built:** the rest. `e2e/journeys` has tests alone; it is counted, and said apart. Those still to be written anew are said apart too.
- **A contract on paper:** a file in `docs/engineering/slices/splits/contracts/`; **paper alone** where the package has no folder yet.
- **Written, not merged:** its own code on a branch at GitHub, by `git log origin/main..origin/<branch>`; said as written, never as sound, since `ci` runs only on a pull request.
- **There are to be:** the folders, plus the pieces with a contract on paper and no folder, plus the screen packages of [`survey/j-interface.md`](../engineering/slices/survey/j-interface.md) without a folder, plus `app/browser-tool`. A drawing that waits for Bob isn't in the total. It rests on documents, and each new cut adds to it.

**Waves.** The pieces are those of [`splits/ORDER.md`](../engineering/slices/splits/ORDER.md), which also gives their number. A piece has landed when its own code is on `main`; a start, users or test worlds are no piece. The packages beside the waves are counted apart.

**Screens.** The 88 of the canon, listed in `survey/j-interface.md`, against `packages/ui/interface/src/screens.ts`, less those registered there that aren't among the 88 (About, and one edition of a published case), plus the page for an unknown address, in `ui/shell`.

**Flaws.** `canon notices --json` lists the packages with open notices, and `canon notices <package> --json` each one's; count `kind` = `flaw` and `state` = `open`, and part them by whether the package has code. Notices of a changed requirement or contract are work to take up, no flaws. [`faults-now.md`](../engineering/slices/port/faults-now.md) has the job of each, and its rows don't match the notices one to one.

**Pull requests.** `gh api 'repos/believeinoakland/civicsmith-next/pulls?state=open&per_page=50'`, and `state=closed` for what merged since, by `merged_at`. The held ones are said apart.

**Questions.** `canon questions --json` for the open ones, grouped by subject as in `ARCH-HANDOFF.md`, each by what it asks and with its link; `canon questions answered --json`, by `answered_at`, for the answers since. That lists only answers not yet applied; the applied ones are in `canon questions folded --json`, by `answered_at` and `answered_by`.

**Return** the main numbers in 8 lines.
