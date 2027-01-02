# What P1's papers found (claude/br-p1-u7, 2 January 2027)
**No test and no type check was run:** the `.ts` changes are comments alone (the diff from 94ca01a353 has no other line). biome is clean on all the changed package files. origin/main isn't merged in, so `canon package-keys --check` wasn't run; no `// canon:` line was changed.

## Done
1. **Sentences made untrue** (folds.md, part 2): all mended, each held against the code. Not mended: slice/case-checks/src/left-out.ts:380, whose comment is the title of `2scjq0` and can only follow its fold (whoever lands: fold, `canon stale slice/case-checks`, the title); case-form-answers.md, out of date before.
2. **The two comments on holds: untrue, both mended, but not as folds.md had it.** They said that an AI's words wait while any hold stands in the team. By the code only `covered` refuses, and that is a hold that everybody who sees the thing may see: here one on the project itself. Any other hold locks a copy and lets the words go out of sight. folds.md's "at once, always" was wrong in the first case. account-u1.md and account-u6.md were wrong in the second. Code unchanged. slice/determinations contract.ts: 99,978 bytes (was 99,981).
3. **The page on who must act** is there. Dry run on origin/main: three items of this unit weren't stated, and are now. I ran it a second time, against claude/br-joint-1399, to set 1399's apart: nothing "not stated". What is 1399's and 1418's stands in folds.md, part 3.
4. **Three flaws raised,** none stood: `ngjvy04w3` (slice/looks `LookAuthority`), `nayna2wx2` (slice/case-check-forms `CannotGo`), `nh4ty6q9h` (slice/norm-answers `NormStatement`). The first has its mend in ui/case; it isn't on `theCase`, since the notice there is closed by P1 and a report could go with it.
5. **body.md, folds.md, closes.md** are brought up to this and to read-u1b-5.md (2e7ac121f9).

## Left for whoever lands
- Merge claude/br-p1-u1 (2e7ac121f9) into claude/br-p1-u7; neither touches a file of the other.
- claude/br-joint-1399 has no page on who must act: its merge raises "who must act is not stated" for some seven contracts unless one is added.
- After the fold of `2scjq0`: its title in left-out.ts.
- Five other packages have `5qbxm3` open and the same words in their contracts (closes.md). Not looked into.

## Commits that nobody but me has read
07c1b536c5 (the mends and the page), 701487c0be and 5059a2e645 (the page alone).
