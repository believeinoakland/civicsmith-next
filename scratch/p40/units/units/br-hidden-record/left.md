# br-hidden-record: where it stands (31 December 2026). Branch claude/br-case, worktree /home/user/br-case, all pushed
Stopped at the limit on context, after commit 7 of 12 of design.md §6. NO test was run. Every package named was type-checked alone (tc.sh in the scratchpad) and passed biome. Nobody but the writer has read any of it.

## Built (join.md in ../br-case is the ground, 73695fbcbd)
1. 7bf5e01ca8 substrate/norm-binding: `adoptionsBy`, `MayEnd.of`. Test: kept-adoptions.
2. 2d1f37b5d9 slice/norm-answers: `ruleToldApart`, `actToldApart` (src/told-apart.ts), `keptHere`; `besideIt` names rival versions. Tests: told-apart, rival-version, own-policy +1. In the same commit slice/question-reading src/duties.ts (the one sight).
3. b2198f5238 slice/case-evidence `dutyIn` with `apart`; test duty-apart. slice/question-reading: test sold-section, with test/workers/duty.ts split out of duty-hidden.cases.ts.
4. 43d29c0550 slice/success-records src/rests.ts asks `keptHere`; test own-policy.
5. 7635888923 slice/success-records: §8 point 7 settled.
6. The commit after it: case-words, case-check-forms (`RuleToldOtherwise.rule` may be null), case-document (comments), edge/words (`screen.case.act-otherwise`, two worded anew), ui/case (`ruleSide`), its test +1.

## Where the design was wrong, and what is built
- `ruleToldApart(answers, ctx, rule, { days, outcomeOf })`: not `listed: boolean`. The list is found by the act (the bodies above the office on its days), so `outcomeOf` is the act's event, or null. The rule is `{ project, norm, portion, office }`, the days are spans `{ first, last }`.
- `dutyBehind`: `apart` also where the call has none because the event was CALLED OFF by a hidden paper (no `notOwed` comes with that refusal). Only for a call that sees all the project does and isn't the assistant; any other gets the project's own only where its refusal is `notOwed`.
- A law of the list held in several norms is firm only where they agree, as `lawTold` has it.
- Point 7: built as the design leaned. A letter that counts in the project and is out of the call's sight still makes the case wait; one that another project alone holds counts for nothing: the owner isn't kept from the case nor told, and who sees the letter is told `unbroken`. Ground: 8vc2p7, w6sevv, 1286's aim that an owner can prepare. The old expectation in undone-unseen.cases.ts is turned, with its reason. Tradeoff: the case says nothing of an undoing that the team knows of, and no sentence says that a record not shown disagrees.

## NOT built: slice/case-checks (design §2.8), substrate/analysis (§2.9), the owed page and body
THE GAP IS CLOSED by the commit after 2210c75e54 (ended.ts `endOwn` looks at `apart`; one sight, `ownSightOfRules`). Until pins form 10 stands, `isStillApart` asks of the law's end alone, so a prepared case with a conflict of another reason (day, later start) is voided at its next look: safe, and to be gone with step 10.
Being built now (second worker): pins form 10 with `pinsOf` still reading form 9 (lifted: what lacks is `null`, asked again once as untold).
8. rule-apart.ts: drop `stoodTo`, `forceOf`, `isOtherwise`, `turnsOf`, `apartOn`, `apartEver`; `say` asks `ruleToldApart(given.answers, given.whole(), ...)`, then with `ctx` for `unseen`. At a leg `outcomeOf: null` and the leg's days (`{ day }` is a span of one day). At a determination the days are `[act.acted]`, `outcomeOf` the act's event where the case states an outcome by the rule (`"none" in rule` is none). First, once for the act: `actToldApart`, by `event`: `ActFits`/`acts` of chain (`chain.acts`) has the determination, `acted`, `office`: look whether it has the event (design: "the act's event is in `acts` of what `read` answers"). Its side is `{ at: { to: "determination", item }, says: act.what }`, `end: { rule: null, at: { determination } }`; its key has the determination and no rule, and `ruleOfKey` must not take it for a rule.
   kept.ts goes; bound.ts (and measured.ts) ask `keptHere(given.answers, project, ctx)`: `is` for `keptFrom`, `among` for `keptOf`. In `boundOver` leave out of `may` each entry with `of.length > 0 && of.every(kept.is)` (`isKeptDay` in slice/norm-answers/src/kept.ts), so that nobody is asked of its paper.
9. ended.ts `endOwn`: the conflict where the ends differ, or whole's answer is `apart`; `unseen` by the owner's own the same way; `last` only where the owner's end differs from own's. `ownSight` there, in `endedStated`, `isStillApart` and cited.ts `derivedMark` becomes `ownSightOfRules`; `ownSight` stays for left-out.ts alone, with a comment that says why.
10. pins.ts form 10 and moved.ts as §2.8 says (`rulesStood`, `actsStood`, `derived[].apart`, `isRuleStillApart` and the untold mark gone, TOLD.norms/bindings by `normChangesSeen`/`bindingChangesSeen`, `staleHere`), measured.ts by own sight.
11. substrate/analysis src/for-case.ts: `isMarkedFor` out of the condition, after 10 and never before. The provisions joint changed this package since the paper: read for-case.ts anew.
12. docs/engineering/slices/port/owed/br-hidden-record.md ("Must act", one package to a line), CLAUDE.md of case-checks, body.md (canon text: §7), the notices (none closed yet).
Tests still to write: case-checks act-not-shown, duty-not-shown, not-told, stale-again, rule-not-shown +1; expectations that turn: §4 of the design. turbo.json of case-checks: name new test files in the `!test/...` lists of test:judging and test:moved, or these two run again for each change of one.

## "Must act" lines so far
- `substrate/norm-binding` `adoptionsBy` -> none: a new item.
- `substrate/norm-binding` `MayEnd` -> none: `slice/norm-answers` passes over what only gives a kept policy's day in this change; whoever doesn't look at `of` asks as before. (`slice/case-checks`: step 8.)
- `slice/norm-answers` `ruleToldApart`, `actToldApart`, `keptHere` -> none: new items; `slice/success-records` asks `keptHere` in this change. (`slice/case-checks`: step 8.)
- `slice/norm-answers` `stoodFor` -> none: `rests` may name papers of a rival version that had ended too; whoever keeps them compares them anew.
- `slice/case-evidence` `dutyBehind` -> `slice/case-checks`: step 9.
- `slice/case-check-forms` `RuleToldOtherwise` -> none: `ui/case` draws it in this change.

## The runs, once each, lowest first, new files by `once` first
substrate/norm-binding (kept-adoptions), slice/norm-answers (told-apart, rival-version, own-policy), slice/question-reading (sold-section, duty-hidden), slice/case-evidence (duty-apart), slice/success-records (own-policy, undone-unseen), then slice/case-words, slice/case-document, tool/case-checker, slice/case-checks, edge/words, ui/case, ui/published.

## Doubtful, for a reader
- "Disagrees" is said of an act also where the hidden paper only leaves its day open, a machine-read day nobody checked among them (design §8, 2): kept as the paper has it.
- `besideIt` works out `aloneOn` for each other version; an older version that ended long ago is now among `rests`, so a case asks whether its papers may go. An exact list of `rests` elsewhere may turn; reading.cases.ts:600 was looked at and has one version alone.
- In success-records rests.ts the events of a kept policy's adoption are still named by their papers (`events` of `bindingTurnsOn` don't say whose they are).
- told-apart.cases: that `limit` on the letter of a norm that repeals is taken without refusal in this world was read from the like in case-checks rule-not-shown.
- Not looked at: an occurrence that a hidden paper says was MET is stated as the call sees it (cited.ts reads with `making.ctx`).
