# w5-document-deletion: waits for claude/w5-publication to merge (the lander's first look, 25 December, 13:15 UTC)

Branch claude/w5-document-deletion, pushed at 4ed9f131f, tree clean; it contains 5c09a6abf of claude/w5-publication. No pull request is open; main isn't merged in yet.
Held back by claude/w5-publication alone (no pull request yet; f699cf1cd, unpushed, in /home/user/w5-publication). Both change edge/words, slice/docket, slice/public-docket, slice/publication, slice/public-read, ui/published. The open pull requests 401, 403, 405, 406, 407 and 410 are open on purpose.

Done here: question qpqcgvm6k raised on 693q64 (what was made from a destroyed document goes too; q9v5vr4zg was read first, and asks something else). pr.md is drafted: fill its two "AFTER THE MERGE" places, and check its lines. The notices it closes were read; nvctm8q8h is a twelfth, met too.

When claude/w5-publication is on main:
1. Merge origin/main in (a trial merge with f699cf1cd had no conflicts; main alone conflicts in four files, all publication's), `pnpm install`.
2. `pnpm check` only of packages both sides changed: slice/publication, slice/docket, edge/words at least; slice/public-read for `late-archives` if main mended it otherwise. `pnpm typecheck` if there were conflicts.
3. `canon package-keys --check --since origin/main` (slice/action, slice/case-preparation and slice/filings are named today: not this branch's, ask again after the merge); `canon merged --dry-run` (three notices to expect: slice/import, slice/case-document, tool/case-checker; the two of slice/case-signing and slice/public-read are w5-publication's).
4. `canon notices --below slice/public-docket,slice/publication,slice/docket,slice/public-read,slice/import,slice/restore,ui/published,edge/words` (144 today; those on the changed packages are answered in pr.md; those of packages only used are to be looked at then).
5. Look for Bob's answers to q9v5vr4zg, qd8st048v and qpqcgvm6k. Then push, open the pull request, and unsubscribe this session from it.

For w5-publication's lander: ranOf.txt and for-w5-publication-ranOf.patch here mend its two failing tests of slice/public-read (domain.cases.ts:342, face.cases.ts).
The builder's notes are in left-builder.md. Scripts: run.sh <package> <cases>..., tc.sh.
