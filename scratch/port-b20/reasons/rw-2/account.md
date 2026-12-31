rw-2: account. Branch claude/rw-2, worktree /home/user/rw-2, one commit cbeaf5337 on claude/rw-1 (e2976cf2d; its pull request 777 was open when I began). Not pushed, no pull request.

DONE
- One `memberReason` (canon pv4be6) in each package: null where blank, too long, or `beginsWithAddress` of kernel/provenance says yes. In src/shapes.ts of substrate/entities, norm-binding, judgments; in src/subcontracts.ts of substrate/contracts, which has no shapes.ts and kept its reason limit there. Code `text_malformed`, detail as before in each (norm-binding and judgments name the field, entities and contracts give none).
- It reads the reason in: entities withdrawAlias, withdrawRelation, withdrawIdentifier, reportWrongResolution; contracts recordContract, withdrawSubcontract (the flaw was there as the task says; seen by reading); norm-binding recordAdoption, recordImposition, declareBenchmark, withdrawBinding, acceptNormsProposal (the member's reason), setAsideNormsProposal; judgments registerProceeding, correctProceeding.
- setAsideNormsProposal: refused after "not_a_member" and before the proposal is looked for; null is taken. A blank or overlong reason stays `arguments_malformed` (parseSettingAside, unchanged).
- Two reasons under other names, not in the notice, mended too: entities declareRelation `justification` (screen: "Why you say so") and testify `basis` (screens: "How you know").
- edge/words: REASON_TEXT_MALFORMED given to contracts and entities; both taken out of SAME_CONDITION. norm-binding and judgments unchanged.
- kernel/provenance in the four package.json (moved from devDependencies in norm-binding and judgments), tsconfig.json and the lockfile; in no start. Two lines in each CLAUDE.md.
- Page: /home/user/rw-2/docs/engineering/slices/port/owed/rw-2.md

LOOKED AT AND LEFT
- entities: labels, aliases; addIdentifier's basis (a passage). contracts: setKind, holdTerms, holdClause, setPeriod, joinSubcontract take no reason. judgments: a facet's number and description; linkJudgment and recordTreatment go to the norms' core, which refuses.
- norm-binding: the `why` of what is proposed, as the task says. A member may propose too (proposeToNorms admits the interface; its tests do so; I found no screen that offers it), and an edited acceptance carries the edited `why` in the kept uptake. Such a `why` that begins with an address is still taken. I raised no notice; whoever lands decides whether it is a flaw.

CONTRACT CHANGES AND USERS (`canon merged --dry-run`: "The merge would raise no contract notice")
- entities TextMalformed (comment): ui/document, entry, find, intake, settings, subjects. Must act none.
- contracts TextMalformed (comment): edge/words, changed here. Must act none.
- norm-binding setAsideNormsProposal (+TextMalformed): ui/subjects. Must act none. Its own comment is unchanged, as the task has it; rw-1 added one sentence to the like ops of time and organisations.

NOTICES
- Met: nwky52gwc, nrw7nje68, nkknwx6b0. contracts' flaw had none.
- Left open, not this unit's: ndh5n0xm9 (entities `entityOf`, a read with no call's context). It is newer than the task and asks for a new contract item.
- contracts also has five from folds on the rule for figures: nmcvmvar9, nmr0mhkr9, nx9hg7m5v, nz5g6121f, npkdxnh9v. None is cited in the package. nz5g6121f only rewords; the other four are new rules, which I read and did not judge against contracts' sums (`contractValue`, `debtService`). Look at those before closing them.

DECISIONS
- declareRelation and testify: the task says that a basis stays as it is where it isn't a reason. Here it is the only reason the act takes, and the screens send it with `reason: "own"`; rw-1's second commit went by the same test (a claim's memberWord, a source link's evidence). Tradeoff: a member who names only a public page as how they know must put a word before it. To undo: one line each in src/resolve.ts and src/relations.ts, its test, and the comment of TextMalformed.
- The set-aside reason goes through memberReason and not beginsWithAddress alone (rw-1's way), since norm-binding counts characters as kernel/work does, to the same 2,000: nothing that the envelope takes is refused for its length. No tradeoff known.
- contracts keeps its limit in UTF-16 units as before.

TESTS
- One refused reason in a standing case: contracts withdrawSubcontract, norm-binding withdrawBinding, judgments correctProceeding, entities withdrawRelation. Beyond the one a package, entities has one each for declareRelation and testify, which nothing else shows. norm-binding: a proposal set aside, refused with an address on an unheld id (so before the look), taken with null.
- `pnpm check` of the five packages, once: 164 tasks passed, 0 failed (80 ran). No code changed after. Biome clean. Key lists agree with the canon. ui/subjects typechecks; the other screens are left to `ci`.

QUESTIONS FOR BOB: none.

LEFT FOR WHOEVER LANDS: rw-1 (777) merges first; then merge main, push, pull request, notices above.
