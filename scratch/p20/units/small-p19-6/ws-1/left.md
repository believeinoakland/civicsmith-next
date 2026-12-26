ws-1: waits to land for pull request 791 (claude/cs-1), open, ci green, held by its own known fault (nsqcq09ne, 2nd part), which claude/ms-1 (built on cs-1, not pushed, no pull request yet) mends.
Shared files: packages/slice/operations/contract.ts and CLAUDE.md. If ms-1 opens a pull request of its own that carries cs-1, it holds ws-1 back alike.
A trial merge (git merge-tree) with claude/cs-1 and with claude/ms-1 as of f761863f0 has no conflict.

DONE: origin/main (0271595c1, with 799) merged in; package-keys --check clean; merged --dry-run raises the three notices on slice/watches that the owed page states; pushed at 7e8bc89c6.
Changed while landing (intake/review): the account's "known limit" 7 let the contract fail (a copy at another address was dated by the document's entry), so it was mended: an archive's copy gives a turn only at the address where it brought its document in. Case added; pnpm check packages/intake/review passes; no other package needs running for it.

LEFT, once 791 (or ms-1's) has merged:
1. git fetch; merge origin/main into claude/ws-1.
2. pnpm check packages/slice/operations alone (both sides changed it), and substrate/time or intake/review only if main changed them.
3. canon package-keys --check --since origin/main; canon merged --dry-run; look once more at open pull requests' files (798 and 800 share none now).
4. canon notices --below slice/operations,substrate/time,intake/review; fill the two FILL lines of /tmp/claude-0/s/095118760139/scratchpad/p19/small-p19-6/ws-1/body.md, push, open the pull request with that body (title in the task), unsubscribe from it. No merge, no auto-merge.

THE UNIT'S ACCOUNT: /tmp/claude-0/s/095118760139/scratchpad/p19/small-p19-6/ws-1/account.md is an older one; the current account is what body.md and docs/engineering/slices/port/owed/ws-1.md say.
