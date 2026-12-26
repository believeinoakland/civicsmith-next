# p16-copy-kinds: account. Branch claude/p16-copy-kinds, two commits on claude/p16-store-copies (0b9791877), not pushed. Nothing is left but to land it, after p16-store-copies.

Done
- slice/export: `TeamCopyKind`, and `kindOf` (a manifest that states no kind is `reduced`). The log keeps the kind from the beginning (table `log`, step 2). `beginExport`'s answer, the manifest, `exportLog` and `exportNotices` say it. A copy that calls itself complete is refused with `kind_unread`, before its shape is judged. Pages and markers of a table the checker expects to carry none are `withheld_carried`, whatever the manifest says.
- slice/restore: `CopyRead.kind`, `RestorationEntry.kind` (its `log`, step 2), and `NotCarried` `only_locked`. Rows that a copy states of a table which is `leaves_locked` here are a fault (`table_misstated`, `withheld_carried`) and are never put back. The store-copies branch still allowed them, as for a class that became `never`; for `never` that stays.
- tool/team-copy: says the kind and what a reduced copy leaves out once the export has begun (before anything is taken), when it is finished, on `check`, and when read before being put back; and the kind again once put back. A run that goes on with an export already begun says it only at the end, since `exportProgress` tells no kind.
- edge/words: words for all of it. `begin_export`, `screen.team.copies-says` and `screen.members.why-leaves-help` no longer promise everything.
- ui/settings, Your team: each copy's kind as a tag; above the list, what a reduced copy leaves out. No screen draws `exportNotices` (nor `letInNotices`): stands on the unit's page as of no job yet.
- Page: docs/engineering/slices/port/owed/p16-copy-kinds.md (met in part, what the complete copy adds by package, Must act). One line in ui-drawings.md.

Checks
- `pnpm check` of the five packages: 147 tasks passed, first run. No code changed since. Typecheck of app/plane, dist/bundler, e2e/journeys: passed. Biome clean. Key lists current. No other dependent's tests run.
- origin/main has moved since the base; I neither merged it nor tested the two together.

Tests
- New: one through the whole way (tool/team-copy, putting-back.cases); `kind_unread` (verify.test); a page of a table that leaves only locked, at fault in a restoration (releases.cases).
- Extended: the locked-table case of verify.test; the refusals of a manifest (refusals.cases); the copy of an earlier release, now with an export log at step 1 and no kind, which proves that migration; expected values in log.cases, putting-back.cases, taking.cases.
- Not tested: step 2 of slice/restore's own log from its earlier shape (same one-column statement).

Contract changes and users
- slice/export: `TeamCopyKind`, `kindOf`, `KindUnread` new; `beginExport`, `ExportManifest`, `ExportLogEntry`, `CheckCode`, `readManifest` changed; comments of `WithheldCarried`, `verifyExport`.
- slice/restore: `CopyRead`, `NotCarried`, `RestorationEntry`, `readCopy`, `beginRestoration` changed; comments of `judgeCopy`, `registerRestoredReadings`.
- tool/team-copy: `TeamCopyWordKey` has five keys more; comment of `runProgram`.
- Users are changed here, but app/plane, dist/bundler and e2e/journeys, which need nothing. Must act: none. `canon merged --dry-run` raises no notice.

Notices to close with `canon notices-done <id> --by <number>`: `nzk02016z` (slice/restore, j69h1r).
- p16-store-copies' description already closes `n3vnae3ns`, `nyrt5zb4p`, `nx7776de0`, `ny1p0m2f8`.
- Stay open, since each asks for the complete copy too: `n3f7kadte`, `nabnj6w2t`, `nap4j8g1v`, `ng9whkjat`, `njswq6e80`, `nmdz5sztv`, `ntq0d6rf9`, `nxv0wrp77` (export); `n049b2t3n`, `neqnpx95g`, `nrm72yf4t`, `n6c5b8h02` (restore); `n5qwgj44g`, `nbjhtb5sp` (team-copy); `nrmq5g5hj` (ui/settings: who signed). `n23gykytp` (56px7a, tests under load) is not this unit's.

Technical decisions
- `TeamCopyKind` stands in slice/export, as kernel/store has none and isn't this unit's. Tradeoff: it moves down when intake/source-parts needs it.
- A field `kind`, and `leftOut` untouched: what a kind leaves out follows from it and from the classes. Tradeoff: a reader of the bare manifest must know what `reduced` means.
- `kind_unread` comes from `readManifest`, so `readCopy` and `beginRestoration` refuse with it too. Tradeoff: nothing else of such a copy is checked, so its other faults aren't named.
- Two real migrations, though nothing is installed (h6t7f0). Tradeoff: a step more in each log.
- The words say that all words on why a document is genuine stay behind, as is so today, and not only those that name somebody. Nothing said promises that paid marks or the fact of genuineness are in a copy: intake/sources still keeps them `never`.

Questions for Bob: none new.
