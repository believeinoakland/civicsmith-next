# w5-removed-shown: written, checked and pushed; only the landing is left

Branch claude/w5-removed-shown, on claude/w5-document-deletion at 4ed9f131f. No pull request is open. It waits for claude/w5-publication and then claude/w5-document-deletion to be on main.
1. Merge origin/main in, `pnpm install`; `pnpm check` of the packages both sides changed among slice/public-docket, slice/publication, slice/public-read, ui/published, edge/words; `pnpm typecheck`; biome.
2. `canon package-keys --check`; `canon merged --dry-run --since origin/main`: expect this unit's four lines (slice/import twice, app/plane, ui/entry).
3. Look again for Bob's answers to qpbfggyy6 (what readers see of a case in a copy put back), q9v5vr4zg, qd8st048v and qpqcgvm6k.
4. `canon notices --below` the five packages; close with the pull request's number: account.md, "Notices this meets", and the one that w5-publication's merge raises on slice/public-read for `PublishedEntry`.
draw.sh and zz-draw.ts here draw the screens in Chromium at both widths (they write files into packages/ui/published/test for the time of a run, and take them away).
