# looks-403: what is left

Pull request 678 (claude/looks-403, head 282feefec, main at 40ed0bb99 merged in) is open, auto-merge off, session unsubscribed.
It is finished but for one thing: 676 (claude/w5-publication) was opened meanwhile, changes the same file packages/app/plane/src/compose.ts, and its `ci` failed (share 3) on 25 December at 13:3x. By the rule of the same FILES this one waits for it.
`git merge-tree` of both heads (676 at its first push): no conflict; 676 touches other lines of compose.ts (publication, publicDocket, digests).

Next worker, once 676 is merged (or the coordinator says 678 may go first):
1. Merge origin/main in; no conflict expected. Both sides then change app/plane and edge/words: `pnpm check packages/app/plane packages/edge/words`, nothing else.
2. `canon package-keys --check --since origin/main`; write and commit any it names.
3. `canon notices --below app/plane,edge/words,slice/looks,slice/registers,slice/steps,ui/find,ui/intake`: the description of 678 names all 114 as of 13:30 (6 met, 9+1 left on registers and steps, 98 on packages only used). Read any new one, correct the list ($S/pr.py builds the body from $S/below.txt; $S/pr.json is what was sent).
4. Update "How it was checked" in the description (the merge of main), push, unsubscribe again if notices resume.

Everything else is in the description: notices each read, no fault, no new question. After the merge: `canon notices-done njkw330j4,neef2n7at,nj5mye2b5,n2mks7crd,n6c1xqkwh,npn44n0kg --by 678`.
