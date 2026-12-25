# w3-member-sign-ins: waits to land (25 December 2026, 04:25 UTC)

Branch pushed at 2e22b0a9, tree clean, origin/main 1cda1258 merged in (it brought documents alone, so nothing was run again). No pull request is open.

Waits for: #522 (claude/w3-ai-accounts; shares app/plane, `compose.ts`; auto-merge is on) and #523 (claude/w3-calendar-users; shares app/plane `compose.ts` and `own.ts`, edge/words `test/unmet-types.ts`, the test worlds of slice/case-drafts, contradiction, docket, following, import, inquiry, registers and steps, tools/world, and pnpm-lock.yaml). w2-members and w3-attestations have merged. The eight other open pull requests are held on purpose.

Done: `package-keys --check` exits 0; `merged --dry-run` raises no contract notice; all 126 notices of `notices --below` were read.

Left, once both have merged:
1. Merge origin/main; `pnpm install`; `pnpm check` of the packages both sides changed (above), `pnpm typecheck` only if there were conflicts. In each world, 523's lines stay and the `scheduler` of `startFetch` goes; look also for a new world with that line.
2. `canon package-keys --check --since origin/main`; `canon merged --dry-run`.
3. `canon notices --below $(paste -sd, p)` (names in `p`). Those already read are in `ids`; read the new ones, and take the closed ones out of the description.
4. `nw93zrhr5`: `packages/slice/bias/CLAUDE.md` names `substrate/time` for `registerMeasure`. True on main today; once 523 is in it is `substrate/calendar`. One word: mend it here if 523 didn't, and list it as met.
5. Open the pull request with `pr-body.md` (written; made by `body.py` from `body-head.md`, `ids`, `full.txt`), then unsubscribe from it (`mcp__claude-code-remote__unsubscribe_pr_activity`). Neither merge nor turn on auto-merge.

The account below completes `account.md` (the builder's, older). No known fault, no question for Bob.

## The unit's account

- The blind check's findings V1 to V4 are all mended (commit ef13b2a7), none rejected; `pr-body.md` says each. V1 and V3 share one case in `sign-ins.cases.ts`.
- `pnpm check` of the 23 changed packages passed before ef13b2a7; of member-sign-ins and fetch after it (26 tasks, 0 failed). Dependents weren't run again: `ci` does.
- `contract.ts` is the paper word for word but for the comments of `browserOwner` and `armMemberSignIns`; the paper is out of the folder; that of `intake/fetch` stands.
- What is owed by others: docs/engineering/slices/port/owed/w3-member-sign-ins.md.
- Close with the pull request's number: `n5maxxv4s`.
- Also decided: `PLANE_ACTOR` is out of app/plane, since nothing used it; the words for `own_browser_name` are the builder's, not read by Bob.
