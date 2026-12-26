What a complete copy of a team's record (harvest map §6 items 556 and 712) asks of the packages beneath `slice/export`. Nothing on main calls the new items yet: claude/tc-export takes them, by its paper (`docs/engineering/slices/port/owed/tc-contracts.md`).

## What it does

- `found/signatures`: `NS_COPY`, `CopyField`, `CopyPermission` and `copyStatement`, the text an administrator signs to permit one complete copy. The namespace is its own, so the signature serves for nothing else, and no two permissions make one text.
- `ui/signing`: `MemberNamespace` takes `NS_COPY`.
- `intake/source-parts`: `armParts` sets the alarm for whatever of the parts is to be made, so they are made though nobody calls (flaw `nbewfkkmk`). A purge of the whole store ends a copy being taken, from that moment and without a call.
- `edge/words`: `CopyField` joins the test's list of types that no member meets.

## How it was checked

- `pnpm check packages/intake/source-parts` passed on the code as it is here. `pnpm check packages/found/signatures` passed after its last change, which came after main was merged in. `ui/signing` and `edge/words` passed before that and haven't changed since. `dist/bundler`, `slice/publication` and `app/plane` type-checked before the last fixes, after which their contracts changed in comments alone.
- Main was merged in without a conflict and brought documents alone, so nothing else was run again.
- New tests: the statement, with each field refused; the walk of a copy's states, with purge, asking and purge in one millisecond. `test/declared.test.ts` now says that `under_way` is the one table a purge clears.

## Contract changes

`canon merged --dry-run` raises no notice. Must act, for each: none.

- `found/signatures` `Namespace`: one namespace more; `dist/bundler` and `slice/publication` name only their own.
- `found/signatures` `NS_COPY`, `CopyField`, `CopyPermission`, `copyStatement`: new.
- `ui/signing` `MemberNamespace`: no package names it.
- `intake/source-parts` `armParts`: new.
- `intake/source-parts` `SOURCE_PARTS_ITEMS`: its comment alone. Both items end where a purge ends a copy being taken.
- `intake/source-parts` `SOURCE_PARTS_PACKAGE`: its comment, and one table more, `under_way` (class `never`), which a purge clears.
- The rule "the states of a copy's parts", the row "done with": a purge ends a copy too; and a member is still told that something of theirs stayed out of a copy that `endParts` let go of before the purge.

## Technical decisions, as the text of a §6 item

**A purge ends a copy being taken by clearing its mark, and a permission for a copy is one exact text** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings, and none of it Bob's words). For item 556, in `found/signatures`, `ui/signing` and `intake/source-parts`. (1) Each copy being taken has a mark in a table of its own, which a purge of the whole store clears in its own transaction, in place of comparing the asking with `lastWholePurge` as the paper had it: two instants can't tell which came first within one millisecond, or once the clock was set back. *Tradeoff:* the report of a purge counts one table more, which tells that a complete copy was being taken; every administrator is told that anyway. (2) A purge doesn't take back that something of a member's stayed out of a copy let go of before it, since a completed copy exists outside whatever is purged here (`m99y27`); only of a copy that the purge itself ended is nobody told. *Tradeoff:* that item outlives a purge. (3) `askForParts` and `partsMade` stay synchronous and `armParts` is apart, since their caller writes beside them without a wait. *Tradeoff:* the caller must remember to await it. (4) `copyStatement` names the first field at fault, in the text's order. *Tradeoff:* a second fault shows only once the first is mended. (5) A reason that shows a reader nothing, zero-width characters alone included, is blank and refused. *Tradeoff:* `slice/export` still judges a reason by `trim`, so its next job takes this refusal as `reason_malformed`.

## Left open

- No test shows a purge stopping a making midway. The code looks at the copy's state again after each wait, and the tests show a purge before the making and after it.
- Whether parts put back go along in a further copy waits for Bob's answer to `qs50tj6m6`, as before; this branch doesn't touch it.
- What is owed stands in `docs/engineering/slices/port/owed/tc-beneath.md`.

**Known faults:** none. **Questions raised for Bob:** none.

## Notices

Closed by this pull request: `nbewfkkmk` (`intake/source-parts`), mended here; `n6t415nsv` (`ui/signing`, `ext5xa`), whose device keys are on main already (pull request 393); `ne5we9k2a` (`found/signatures`, `t1np75`), whose new words this branch makes true.

`canon notices --below` names 94 others, all on packages that the changed ones only use, `edge/words` above all. Each was read; the branch lands past them (item 533).

On the kinds of a team's copy, which claude/tc-export and the jobs after it build; this branch only gives them what they need beneath: `slice/export`: n3f7kadte, ng9whkjat, nmdz5sztv; `slice/restore`: n049b2t3n, neqnpx95g; `kernel/provenance`: nc81j0dzq, nzc2vycb5; `slice/public-read`: nkj0kn8ec; `slice/bias`: n3nphjad9.

On flaws and reworded entries of packages in which the branch changes nothing, and which ask nothing of the statement, the parts or their alarm; each needs its own package's contract or code changed:

- `substrate/entities`: nxztk9rnq
- `tool/case-checker`: nq2hqr0zk
- `intake/acquisition`: nr3kac6vw, nnht6tt7j, n0zwtcdgs, n1n934d00, n3cx6qkb4, n7zyr13hm, na52qc09t, njvvn30w9, nnhw9c918, nt0sv4cvt, nt7g2rpeq, nz97qgqbb, nzg5cefm2
- `slice/action`: nrc1mh7ag, nneeqyyyj
- `slice/case-document`: nacsc5zn1, npm2gc6pc
- `slice/case-drafts`: ny036h6wr, nhaf189te, n4wt9zenx, nk27zmq85
- `slice/case-facts`: njmxs004w, nce1g47p3
- `slice/case-judging`: ntq7z3j2m
- `slice/content`: nnvqx8dy3
- `slice/contradiction`: n0febwv3y, np4yqcjs2, nvjy63jwf, n8r6sp0a0
- `slice/docket`: nc2c5ew9c, nw64wzkr0, ng4vytzhb, ne7b6y98g, nmkxs8sep
- `slice/filings`: nycr84pmv, nn26qb5gn, nd769mwqm, npkrne1nr, n4n4mt5xs, nb42zqkk4, nhhkz177h, n5vtqatjy
- `slice/following`: n115fsra4, n78qx3m7p, nakhwgshs, nvxazjeqv, npsqh258p, nm7bt8c7x
- `slice/import`: nwyam7e8z
- `slice/inquiry`: nwzbapbnm, nwn652cc4, n0x4kyta4, nsebscrpg, nh6bnf90p, nc31fb0qs, nb2csc3hn, nv84d3xgn, nhcsqv9qm, n67v3w6ae, np5jffa8d
- `slice/network`: nhznt452y
- `slice/operations`: n5ae0wmy8, npecr7ev7, nka9vbk56, nhdkf31v4, naj2pg6qt
- `slice/registers`: n5xgxk5p4, new10q472, nrn5g6s3d, n2363re3q, nz270fskv, n1h7danhm, nxtynbw0y, ndq3mkvfv
- `substrate/analysis`: n0p5n3k54, n3g0cjzyg
- `substrate/datasets`: nxshjf5ht, n09de5ydk, n2ra7kejd, nznx2jrak
- `substrate/money`: nzc6x7mf5
- `slice/projects`: njmekaycm, ndqwb1yt1

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emo7ZpmN9Vde1ZVC14
