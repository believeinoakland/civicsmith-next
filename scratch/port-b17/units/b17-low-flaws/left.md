Nothing left to run here: every test file of found/redaction passed on 3ba53f46d (178 cases by `pnpm check`, then pdf-lines by `pnpm once`).
Left to ci: slice/renditions and app/plane, which use redactFile (neither expects anything of a font's entries); edge/words (no code changed).
To be read by the coordinator: `git show 3ba53f46d` (some 25 lines of code).
Not to be closed by this pull request: nv6zyxj29 (a simple Type 1C font written anew). ids.txt has the two that are.
