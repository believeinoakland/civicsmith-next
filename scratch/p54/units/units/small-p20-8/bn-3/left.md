# bn-3: landing (26 December)

Pushed on claude/bn-3; no pull request. It lands with claude/w13-case-evidence (it holds that branch at 5e59ae48f and main up to 845). Its part of the description, decisions and Must act included, is in .../p18/wave13-pieces/w13-case-evidence/pr.md.

Done by the lander: a function that isn't the spreadsheet program's own (a macro's, an add-in's) now makes allRead false (src/sheet-functions.ts), since the account's point 6 let that promise fail; the lines of Must act that `canon merged` couldn't read are mended, one moved to Owed by others. pnpm check packages/substrate/analysis passed after it; dry-run raises nothing.

Left: main has gained 846 (slice/answer-check, slice/renditions), merges with no conflict by merge-tree. Holds it back: the order after w13-case-evidence, itself after claude/w12-project-stances; pull request 847 (claude/bn-1) changes edge/words too. Then merge main in once and run what both sides changed.
Notices below, 26 December: below.txt here. New since w13's list, not in pr.md: n2j59wvms (slice/project-stances bringStances: code of claude/w12-project-stances, to be mended there), n26mb0d3c (kernel/authority), nry9681wc (slice/case-judging); n8a1e7ft1 is gone. Fresh list to be asked when it lands.
