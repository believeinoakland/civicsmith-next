# 8b: left (Port #30's worker, 29 December 2026)

**Head:** `claude/br-8b`, see account.md for the commits; pushed, tree clean, main merged in. No pull request.

**Left, in order**
1. A reader who didn't write them reads the three commits after `abfe1f96b` (5838d5be4 the merge, 34810101c, and the test commit after it). The rest of the branch was read blind on 29 December by the worker who wrote these three. Above all: `normsPursued`, `isUnnoted`, `heldNorms` (`slice/escalation` `src/line.ts`), `noBreachOf` and `mayEnd` (`src/exit.ts`), `restsOn` (`src/items.ts`), `noteReadings` in `runOpen` (`src/opening.ts`); `noteNorms`, `noted`, `rests`, `rested` (`slice/norm-answers` `src/for-above.ts`).
2. Merge origin/main, `canon package-keys --check --since origin/main`, open the pull request with body.md.
3. The part of a rule (1114) is not here: `claude/br-6b2-part`.

**Joining (tried with `git merge-tree`)**
- `claude/br-day`: `slice/norm-answers` `src/reading.ts` and its CLAUDE.md. Keep both: their `datedOf` stands before my `eachHad`; the old head of `hadOf` on their side goes.
- `claude/br-6b2-d`: `slice/norm-answers` CLAUDE.md alone (the list of ops: keep both names).

**Notices:** `canon notices --below` on the changed packages names 395, nearly all of requirements that other units answer (72kdx3, 9vk4q9 and the like). This unit now changes `slice/norm-answers` and `slice/determinations` too, so theirs stand in its way as well (n3e2qxnzh and ng9bjrcz0 are the day unit's). Which of them hold a merge is the coordinator's to say, as for the other units.

**Seen, not mended**
- `NormHeld.wasBroken` has no reader outside its package any more. Kept so that the change stays small for the two branches; it can go once they are in.
- Between a change and its noting (seconds, until the next firing) an escalation's page says that a rule is pursued to whoever sees no paper kept from them yet; once noted, whoever may not see a paper of its earlier outcome is told that it is withheld. The determination's own page is the same.
