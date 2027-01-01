# Unit 7, part A: what is left (builder A stopped at about 410,000 tokens)
Branch claude/sm-b29-shell. Arch's answers 1 to 9 stand in arch-answers.md; 9 says go for the guard with typed words, which is IN the branch (there is no patch to apply).

## What ran
- Types: the whole `turbo typecheck` of ui/shell, ui/wizards, ui/apart, edge/words at the first commit (99be24128c), green. After it only `tsc -b test` in ui/shell, ui/wizards and ui/apart, no error.
- NO TEST HAS RUN. The new files were walked by hand, not run.

## In the order to go on
1. Run once each (`pnpm once`): ui/shell/test/again.test.ts, ui/apart/test/ticked.test.ts, ui/wizards/test/rung.test.ts (no browser), then ui/shell/test/losing.test.ts (a browser; only if there is room).
2. Types by turbo of ui/shell, ui/wizards, ui/apart, ui/assets, edge/words, app/plane and what rests on the shell's contract (all ui/*).
3. Old cases not yet searched: ui/interface, dist/installer and dist/bundler (they start the interface) for a reload or an address opened after words were typed; ui/entry's tour for the order of a walked step (the ways now stand before what it says); every ui/* test for an act that weighs "reasoned" with `reason: "none"` whose mark it expects. In ui/shell's own suites no case was found that leaves a page after typing into a field that counts (`lines` or `ownWords`), nor one whose missing line stays after it was given.
4. F2's sentence beside the key, F1's and F11's words are B's. Of section 3 for A nothing else is unbuilt; F16's `placed` is out by section 2. Look once that no key an act is given is a text shown once (F8): the keys in ui/settings members.ts and keys.ts and ui/case were looked at by search only.
5. `biome ci --changed --since=origin/main`, `canon package-keys --check --since origin/main`, `canon merged --dry-run` with the page docs/engineering/slices/port/owed/b29-shell.md ("Must act": ui/shell's `GuideDesk.ring` takes a list, `onAct` a key, used by ui/wizards alone; the rest is additions).
6. Complete pr-a.md.

## To run at the landing
ui/shell in ci alone; here ui/assets, ui/apart, ui/wizards, edge/words, app/plane (two digests were worked out with the test's own functions), and by the contract every ui/*.

## What the reader should weigh
- start.ts: `#asks`, `#wentElsewhere` (the secret is taken from the address first, held by the question's closure alone, `#secret` null meanwhile), `#holds`, `beforeunload`, `#loadAnew`. given.ts: `#drawn` becomes `#stands` in `settle`, and `#taken` loses what no longer stands. `#copied` still holds the last text copied, as before.
- `took`: names and values of every field an act read pass from acts.ts to given.ts, which keeps only those of fields for words; a typed secret is in that map until the act is answered.
- After "Stay here" on Back, a browser may pass over the entry before when Back is pressed again with nothing touched between; "Leave anyway" is right.
- The missing line calls an act's `args` while the page is drawn. `remember` in `args` then changes the memory and draws nothing (`isJudging`), or it would never end; only ui/shell's own test page does so, found by a search of all ui/*/src.
- An act of nature "look" doesn't count as having kept the words it read.
- screens.css: the last block. Nobody has looked at a picture of it: an act open at a row's end, both widths, and the line at the page's foot (it makes the work shorter at its foot by 32 or 52 pixels, and moves and covers nothing).
- The guard came to some 170 lines of code and 90 of cases, comments not counted (said as 240 to Arch).
