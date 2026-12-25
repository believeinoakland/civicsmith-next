# w3-calendar-users: pull request #523 is open, waits to land

Branch claude/w3-calendar-users at a8ff26e4, pushed, tree clean (worktree /home/user/w3-calendar-users). main at d699d700 (with w3-time-acts) is merged in; #520 and #521 came since, documents alone, no conflict. #523 is open with pr.md as its description, unsubscribed, auto-merge off.

Waits for #522 (claude/w3-ai-accounts), opened first, which changes packages/app/plane/src/compose.ts too, in other places (joinedSince, confirmPassword).

## Checked after the merge of main
`pnpm check` passed for app/plane, edge/words, slice case-drafts, contradiction, docket, following, import, inquiry, registers, steps, substrate analysis and time, tools/template. Don't run them again unless main changes them.

## Left
1. Once #522 is merged: merge origin/main in, `pnpm install`; `pnpm check packages/app/plane`, and any other package both sides changed.
2. `canon package-keys --check --since origin/main`; `canon merged --dry-run`.
3. `canon notices --below` again (packages: ours.pk here); compare with the ids in pr.md, read what is new, add it, and PATCH the description of #523.
4. Push; stop. The workflow merges.
5. After the merge, for the coordinator's shell: `canon notices-done nm473151q,npxntfkp0,nkfar3pdw,n99tmj158,nrgrj7w51,nnnfe0pwq,ntqxkem84,npk5z4hcf,nrf9g4mar,n6xjtmxm3 --by 523`.

No question for Bob. No known fault.
