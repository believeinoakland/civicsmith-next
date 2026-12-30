# Parts 1 to 5b are done (30 December 2026); left: the merge of main, the runs, the pull request
Branch claude/ui-action at d51c128c2, pushed, worktree /home/user/ui-action. ids.txt: the ten notices to close at the merge. body.md is the pull request's description, ready but for its item number.

## First
Pull request 1288 (claude/br-joint-34), then Port B's 1287, land. Then merge origin/main in, `npx biome check` the files, typecheck ui/action, ui/matter, ui/projects, ui/home, ui/interface, edge/words, app/plane, and `canon package-keys --check --since origin/main` (not run in 5b, since main wasn't taken in). 1287 changes ui/matter's published-form.ts and rule.ts, and edge/words' screens.ts.

## What runs then: nothing of this ran on this code
1. By `pnpm -w once` in the package's folder, the changed test files, each until it passes:
   - packages/ui/action: test/send.test.ts, test/counsel.test.ts, test/action-page.test.ts, test/action.test.ts, test/request.test.ts
   - packages/ui/matter: test/matter.test.ts
   (test/drawn.ts of ui/action changed too: all its files rest on it. hold.test.ts didn't change and goes with the check.)
2. Then one `pnpm check` each: ui/action, ui/matter, ui/projects, ui/home, ui/interface, edge/words, app/plane. Nothing beside these.

## 5b: read
- d96f1fae9 whole: right, but for what drawing showed below. All five test files of ui/action, line by line against the code: every expected key is a word there is and is drawn where the test says; no wrong word found. The words that come of codes were looked up by `codeWord`. Of ui/matter's test the two new cases alone.
## 5b: drawn, and mended in d51c128c2 (read by nobody else)
look/ in this folder: `node look.ts <state,...|all> <wide|phone|both> [light|dark] ["js first"]`, states in states.ts, pictures in look/out. It uses the shell's own page, test/chromium.ts and the packages' own test/drawn.ts and given.ts. A run of all takes a minute and is never cut off, else its Chromium stays.
- Start an action, phone: a statement had half the width beside its button. The button stands beneath.
- Start and send: each quote mark of words that accuse stood on a line of its own; such a sentence "waited" for a member's word, though none lets it stand; the page said that only a sentence saying other than what it cites stops a letter.
- A refusal ran into the way on with no space. The stamp said "Written by As the team". The choice of credit said "By their name" of the reader.
- Action: beside a statement whose evidence moved it wasn't said that what stands there is what is stated now. "What it claims" headed a part that holds no claim.
- Matter: "other" stood as a code among the legal tools.
Seen and left: an attached action on Matter is called "An action", since the escalation gives no name; "An action" can't be told from another but by its page.

## Noted
- n7jtqhner on `beforeStarting` of slice/action-dates stands: small, but a contract's change, so left for whoever has that package.
- ntky5p503 and n43c6npn9 wait for item 1229's unit (Port B), nebxk0z4n for unit 14b.
