# ui/case: ready to land, waits for 995 (27 December 2026)

claude/ui-case is pushed at 7baccbf62, with origin/main merged in up to 992 (935 and 994 are in). Done after that merge: `pnpm check` of edge/words, ui/projects and ui/home passes, package-keys is right, `canon merged --dry-run` raises nothing. The 94 notices below were each read, and pr-body.md beside this file names each.

What is left:
1. 995 (claude/sm-25-e: a finding against an office names the rule that applied) holds this back: it shares packages/edge/words/src/words/screens.ts and changes ui/question and app/plane too; its ci ran at 04:20 UTC and it merges cleanly with this branch. If its ci fails or it conflicts with main, land past it at once. ui/case reads nothing that 995 takes away (`none_cited`), so no code here has to change.
2. Once it is merged: merge origin/main in, `pnpm install`, `pnpm check packages/edge/words packages/ui/question`, type-check ui/interface and app/plane (`npx tsc -b test` in each), `canon package-keys --check --since origin/main`, push.
3. Run `canon notices --below ui/case,ui/shell,ui/home,ui/projects,ui/question,ui/interface,edge/words,app/plane` again and hold it against pr-body.md (d.i beside it is the list of ids it has now): 995 closes nd714y6ks and others on a finding against an office. Take those out; read and add any new one. Say in "How it was checked" what was run after 995.
4. Open the pull request with pr-body.md (its title is in the task), unsubscribe from it, stop.

- packages/app/plane/src/screens.ts differs from main by this unit's own five ids, which its type check asks for: it stays.
- Read by nobody but its writer: fb943e740, the mends of the blind check. No code was changed since but by merging main.
- Questions for Bob: none.
