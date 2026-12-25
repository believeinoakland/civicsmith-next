# `p16-copy-kinds`: a team's copy says which kind it is

Harvest map §6 item 556 (`5871np`, `pg8wrt`). Every copy made today is a reduced one, and says so where it is begun, in its manifest, in the log and the notice, as it is checked, read and put back, and in the log of what was put back. What it leaves out follows from its kind and from the class of each table it states; `leftOut` stays what members wrote. The kind stands in `slice/export` (`TeamCopyKind`, `kindOf`), since `kernel/store` has none while `qs50tj6m6` (on `j69h1r`) is open; there is no table of `complete_copy_only`.

## Met

- `slice/export`, of [`p16-store-copies.md`](p16-store-copies.md): "the kind of a copy, in the act, the manifest, the log and the notice".
- `slice/restore`, of the same page: "a reason of its own why a table of `leaves_locked` comes back empty" (`only_locked`).
- `slice/export`, of `OWED.md`: "The two kinds of copy", in part: the kind in the manifest, the log and the notice, and what a reduced copy leaves out, named. The rest stands below.
- `slice/restore`, of `OWED.md`: "Both kinds of copy", in part: the kind is read, logged and told, and which tables are empty because a source's records leave only locked. A copy that carries such a table open, by its rows or by what they are rebuilt from, is refused by name before anything of it is given (`table_only_locked`).
- `tool/team-copy`, of `OWED.md`: "Which kind is taken", in part: it is said, with what it leaves out.
- `edge/words`, and the screen of Your team, of `OWED.md`: "Of item 556", in part: what a copy left out.

## Owed by others

The job of the complete copy, once `intake/source-parts` has code, and by Bob's answer to `qs50tj6m6`:

- `slice/export`: `beginExport` begins a complete copy too, asked for with the day for the passphrases, and signed for by an administrator; the kind it writes in the log is then no longer a constant (`KIND` in `src/log.ts`), and the manifest, the log and the notice take it from there. `ExportManifest` and `ExportLogEntry` say who signed. The parts are carried and listed. `readManifest` and `verifyExport` check a complete copy, and `kind_unread` goes, or stays for a kind of a later release.
- `slice/restore`: `readCopy` and `beginRestoration` take a complete copy; its parts are given and kept closed; `completeRestoration` calls `copyPutBack` with the kind that the log keeps (`RestorationEntry.kind`). `only_locked` in `CopyRead.empty` then says of a complete copy that the rows are in its closed parts.
- `tool/team-copy`: `take` asks for one kind or the other; the parts are carried through as bytes; `kind.complete` has its word, and `lacks` gets one for what may have stayed out of a complete copy.
- `app/plane`: `startExport` and `startRestore` are given `intake/source-parts`. Today nothing changes there.
- `edge/words`: `screen.team.copy-lacks` says that every copy is a reduced one, and `begin_export` that none has a source's records: neither may any longer. `kind_unread` and `found.kind_unread` go with the code.
- `ui/settings`: Your team asks for a complete copy, signs for it, and shows who signed one.
- `intake/source-parts`: takes `TeamCopyKind` for `copyPutBack`. It stands below `slice/export`, so the type then moves to `kernel/store`, as [`w5-sources-contracts.md`](w5-sources-contracts.md) has it, and `slice/export` takes it from there.

Flaws found here, each with its notice: no screen shows the notice of an export (`ns9wy9tqn`), of a private lead left out (`nbh0zp46d`), or of who was let in first (`n4spg3m3e`). The ops answer them; they reach no queue.

## Must act

- `slice/export` * -> none: who uses a changed item is brought into step here, but `app/plane`, which passes the ops on and reads no kind.
- `slice/restore` * -> none: the same.
- `tool/team-copy` * -> none: `runProgram` takes and answers what it did, and prints a few lines more; its words are in step here.
