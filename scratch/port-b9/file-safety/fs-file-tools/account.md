# fs-file-tools: both parts are built; the branch is ready for the blind check and the landing

Branch claude/fs-file-tools, worktree /home/user/fs-file-tools, last commit c56b0cecd. `origin/main` is merged in up to 777 (aee492138). Part 1 (bf5181ab2) is pushed. The merge and part 2 are NOT pushed (my task named no push): the landing pushes them.

## Done
- `intake/file-tools`, whole: contract bound to its paper, 26,753 bytes. src/tools.ts has the one door (`sendTo` for a file or an address, `callFor` for what is about none, `doorOf` fills the slot).
- `intake/file-safety` at its paper, 86,657 bytes: src/door.ts (slot, `lookUpAgain`, `armFileSafety`, `figuresOf`), src/signatures.ts; its cases have a stand-in for the slot (test/workers/door.ts).
- `app/plane`: `startFileTools` right after `startFileSafety`, with the sealed secrets under its own `TOOL_KEY`, `attemptFigures`, a record hold of no bundle type and `FILE_TOOLS_ITEMS`; its name among withholding's forgetters; package and readings in src/own.ts. File safety is given neither `secrets` nor `figures`.
- `edge/words`: vocabulary `file-tools` for the six states of a tool, the sentences as they were; its refusals; `NotSent`, `OutsideTools`, `OutsideToolsRegistered`, `OtherFigure` and the third `RegistrationRefused` in test/unmet-types.ts; the owner of `secrets_unready` in test/read.ts. The two kinds of item keep their names and sentences.
- `ui/settings`: src/ops.ts, src/tools.ts and the test's list of contracts take the tools from the new package. No screen says otherwise.
- Papers: both taken out of splits/contracts. splits/file-safety.md, splits/README.md, splits/ORDER.md and owed/fs-contracts.md say it is built. The unit's page is docs/engineering/slices/port/owed/fs-file-tools.md.
- Checked: `pnpm typecheck` of the whole passes (the worlds that start file safety by hand, unchanged). `pnpm check` passes for intake/file-tools, intake/file-safety, intake/safe-views, app/plane, edge/words and ui/settings. biome clean; `package-keys --check` right for all six; `canon merged --dry-run`: "The merge would raise no contract notice."

## Beyond the task's packages
- `intake/safe-views`, tests and dev dependencies alone: its world added a tool by the ops that left, and would not type-check. It has one tool in the slot now and reads its count of views by `figuresOf`. Contract and src untouched.

## Contract changes against the papers
- file-safety: `WordsMalformed` keeps `main`'s words (a reason that begins with a web address is refused). Nothing else.
- file-tools, head, state `on`: a log tool that was on already is owed the figures "from the first it was not sent" (fault 2 below). New package, so no user yet but the three brought into step here.
- Must act: `none`.

## Notices
- `n3dq9nmbv` (flaw, `startFileSafety`): both points met. A weekly scan of a file or a copy notes `not_scanned` for a tool that is `not_ready` (case in deeper.cases.ts); an hour's figures are tried for two days, and the contract says so. TO CLOSE at the landing: `canon notices-done n3dq9nmbv --by <number>`. No other notice is open on the packages concerned (`jz11mv`, `9td2dh`, `5e6awq`, `sdhvdk` looked at).

## Faults of the moved code, mended
1. A tool of reputation turned on while a file's addresses were being looked up was not asked of that file for a week; the look now leaves due what `lookUpAgain` made due.
2. Testing a log tool that was on dropped the hours it was still owed; it keeps them.
3. A tool removed, or barred by the catalog, while its test was under way was called and then put `on` or `test_failed`; now neither.
4. A late answer about an hour's figures, after the tool went off and on again, moved the place they are sent from back; now it doesn't.
5. The last hour of the two days was dropped an hour early (`FIGURES_SENT_MS`).

## Decided, with the tradeoff
- `edge/words` has the tool states in a vocabulary of their own, `file-tools`, as the other packages have. The built-in scanner's "On" is said from it too, since file safety has that code no more. Tradeoff: one word of file safety's row on the settings screen comes from the other package's vocabulary; the word is the same.
- The stand-in in file safety's cases asks `isHeld` and nothing more of the door, so the case of an expunged document shows that file safety answers it truly. Tradeoff: one line of the door stands in it.
- file-tools' cases have an administrator who joined no project (`adm`), by which "only files they may see" is shown. Tradeoff: its members differ from tools/world's usual ones.
- `figuresOf` answers `null` too for an instant that begins no whole hour. Tradeoff: none that shows.
- `resultOf` for a tool that went off between two askings ends the sandbox's part at once, as the paper's table says; before, it was asked once more.
- "a tool goes through its states…" and "a tool turned off, spent or barred…" replace the old cases of a changed statement and of material limited since.

## Left for the landing
- Push, the blind check (two checkers for file-safety, being over 75,000 bytes), the pull request, closing the notice, the harvest map item.
- Rows the records worker takes: `n3dq9nmbv` in port/faults-now.md, and `qy191a3bt` in owed/bob-25-dec-late.md.

## Questions for Bob
None.
