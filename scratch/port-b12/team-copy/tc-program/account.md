# claude/tc-program: account

Committed on claude/tc-program in /home/user/tc-program; not pushed, no pull request. Based on origin/main acac0117f (all four tc-names units and LINK_KEY are on it); main has moved since (765, 766), and is not merged in.

**Done**
- tool/team-copy: the paper is its contract.ts and has left docs/engineering/slices/splits/contracts/. `take --complete`: says what the kind leaves out (`COPY_LACKS`), begins, says the kind and the signer, and ends with status 2 and `program.choosing`. A later run takes tables, files, then the parts' pages (`sources/<making>/<part>/<page>.bin`), checks and completes. `taking.json` also keeps the signer and the making whose pages the folder may hold. `check` and `put-back` say the kind, the signer, each lack. `put-back` gives the pages by `checkSourcePage` and `writeSourcePage`.
- dist/bundler: `pause` in the entry. e2e/journeys/test/folder.ts: `pause`, nothing else; no journey run.
- edge/words: all new words; `say.test.ts` takes the placeholder `{key}`.
- Page: docs/engineering/slices/port/owed/tc-program.md. Links to the paper in tc-contracts.md and tc-source-key.md now lead to the contract.
- slice/export and slice/restore untouched.

**Contract, against the paper:** one comment, of `TeamCopyWordKey`: `taking_again` is also said of parts made again, so its words give no reason. The paper has it said and lists no key for it. Users: edge/words, in step. `canon merged --dry-run`: no notice would be raised. "Must act": none.

**Tests:** two new cases (test/workers/complete.cases.ts): a complete copy over two runs with the day between, checked, put back, and its part opened there; and one whose parts are made again after an expunging. Existing cases changed for the new lines printed. In "broken off at any call", `export_progress` no longer counts against the calls allowed per run: the program now asks it once more as it starts. A folder lost midway, the ten-minute limit and the limit of 20 makings have no test, since the task asked for no more.
`pnpm check` of the four packages: dist/bundler, edge/words and the types passed. In that run tool/team-copy failed one old case with ECONNREFUSED from the test runtime, while the log warned that the machine's memory was over 90% used; that memory was the cause is my inference. Run again alone, with nothing changed, the package passed whole. `biome check` is clean; key lists and citation titles are current.

**Notices** for the landing to close by the pull request's number: n5qwgj44g, nbjhtb5sp, neff4twx5, nhk7ve866. What each asks of tool/team-copy holds. `canon notices --below` also lists others on packages beneath; I read none of those and left them.

**Technical decisions, with the tradeoff**
- Waiting: 15 seconds a time, 600 in all for a run, not for each making. Parts made again late in a run may end it sooner, to be run again.
- Parts made again count as none of the five rounds, since chance does it one time in two; at most 20 makings a run, then `program.parts_unmade`. An honest Civicsmith reaches that about once in a million runs.
- A making that no longer stands is destroyed as soon as any answer shows it, not only before the next is taken. One more look after a refused completion.
- `program.taking_again` lost its count and its reason for tables too. The reader learns less there; the `took` lines that follow still count.
- After `goes_on`, the signer comes from `taking.json`, since `exportProgress` doesn't answer it. The final report takes it from the manifest.
- `program.unknown_secrets` is one key, so its one sentence tells of both kinds, right after the line that says which it is.
- `kind.complete` carries the sentence that the parts stay closed, so `check`, which has no key of its own for it, says it too.
- The kind asked for is held against what the Civicsmith answers, so one that begins the other kind ends at `program.folder_kind`.
- A reduced copy is begun without the argument `kind`, so an earlier release's Civicsmith still takes it.
- A page of the parts lost after completion can't be had again: the check says so, status 1.
- In the tests, `keyStanding` is a stand-in that accepts every key, and the opener is made by hand to found/part-locks' stated form, not from a passphrase.

**Bob's answers:** `canon questions answered` printed nothing for q8mcrynqk, qtwdp4caf, qrydrr2dx or qk9pwfqd5. Main records the first two as answered (items 774 (a) and 769 (g)), and this follows them. The other two I found only as "his answer governs"; the lander should look again.

**Possible questions for Bob:** none.
