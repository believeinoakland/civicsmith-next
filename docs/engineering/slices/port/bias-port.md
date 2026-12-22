# `slice/bias`: the port

22 December 2026, branch `claude/s-bias`. Every item of the contract is bound. The package type-checks, Biome is clean on it, and its 78 tests pass (75 in workerd, 3 in plain Node). `CLAUDE.md` says which file holds what.

## Tests

The old suite has 79 tests in 12 files. I read it by title, and `checks` whole; the counts are by title.

- **Kept, written again through the contract (about 50):** `checks` (verdict and threshold phrases with their over-strictness cases, taken word for word), `promotion`, `adopt-manifest`, `statement-in-force`, `debt`, `inhale`, `description-draft`.
- **Dropped (about 29):** `migrate`, `counts`, `fixtures`, `dec149`, `declared-ops`, the C-number rows, the lens notices to other modules, the purge declarations, the shape of the sweep's cursor: internals, words or old process.
- **Added:** every refusal code; a set at its size limits; an offered revision beside an adopted one; a pinned proposal; a lock that binds only by the team's adoption; interactions through a declared relation; strictest wins; undetermined lenses; draft marks; all of the evidence measures; proposals taken up and set aside; what an unseen project, set, debt or adoption answers; purges; more work than a firing takes.

## Contract changes

`grep` over `packages/*/*/contract.ts` and `src`: no package imports `slice/bias` (`substrate/time` names `registerMeasure` in a comment, unchanged). **No notice is needed.**

| Item | Change | Reason |
|---|---|---|
| `setAsideStatements` | new | a proposal must be able to be set aside (`n6tvvrzfc`) |
| `BiasStart.position` | new, `PositionReader` | `ContributeReader` does not say who joined a project, and the refusals `not_joined`, `not_an_owner` need it (`nv15z20mw`) |
| `BiasStart.randomness` | new | the opaque positions need a key, and randomness is passed in |
| `BIAS_READINGS` | new | an export needs each package's readings |
| `SetFindingCode` | `citation_outside`, `citation_unreadable` added | a passage outside its document, and no reader to ask, had no code (`n4ja7rpjk`, `5fyehr`) |
| `SetFinding` | may carry `heldFor` and `outside` | the refusal names the figure |
| `Statement.citations` | each may carry `unchecked` | `g89895` |
| `SOURCE_MAX` | new, 2,000 characters | a policy source's name and address had no stated limit |
| `WorkProductSource.page`, `remakeFinished`, `SetContentGiven`, `ProposalUnknown` | comments only | when `next` is `null`; called after the commit; a read's content may be given back; "or set aside" |

**Notices taken:** `n6tvvrzfc`, `n4ja7rpjk`, `nv15z20mw`. No citation title is stale.

## Decisions, with tradeoffs

1. **The bundle holds the standing revision; bias' tables hold every revision.** *Cost:* the standing words are held twice. An offered revision's documents are not edges until it is adopted.
2. **The gate judges structure, not wording.** The op judges wording. *Why:* when a language gains phrases, a set must still be retirable. *Cost:* the audit does not find a verdict written before a phrase was held.
3. **A move to `draft` or `retired` judges nothing;** a move to `proposed` or `adopted` judges the words again, wording included. *Cost:* a set can be refused at adoption for a phrase that passed when it was drafted.
4. **A revision that changes the state writes two history entries,** `revised` and `moved`, so none of the states entered is lost.
5. **The record keeps the first 500 characters of a reason, on one line,** since it takes one sentence. The whole reason is in the set's history.
6. **A statement removed may come back under its old id.** Its machine mark does not come back with it.
7. **A nullification keeps its kind, and an inference one must still say whether it permits or blocks.** The contract says it of every statement.
8. **Work re-made before its debt was raised:** the pass raises the debt and settles it at once, so the record shows both.
9. **The debt pass reads 500 pieces of work and compares 100 a firing; the measures, 50.** Work that waited over an hour goes first. *Cost:* a change of lens over 10,000 runs takes 100 firings.
10. **A measure's standing belongs to the words, kind, direction, subject and measure.** A new justification keeps it; new words start afresh; words that return get their first standing back.
11. **A measure that throws counts as not computed,** is tried again a day on, and is reported by the scheduler once the others are done.
12. **A standing with no settled case has no share,** so it has not fallen, and nothing falls below it.
13. **An accepted, edited proposal marks every statement's text as the machine's,** `edited` unless it is word for word one of the proposal's. *Cost:* a statement the member added in the same act is marked too: over-disclosure rather than silence.
14. **A member may take a proposal up for another project,** if they may write there.
15. **`Mr.` and initials end no sentence** (a capitalized word with no vowel); all else is the runtime's own sentence breaking. No word of a language is in this package.
16. **A lone position from before a purge is read as the start** by the two feeds; a list refuses it.
17. **Machine reading never offers a licence:** the shared lists hold phrases for what does not follow, and none for what does.

## Kept in one place, should Bob change an answer

Who changes adopted words or takes an adoption back: `mayAdopt` in `src/powers.ts`. When a measure has fallen: `lower` in `src/evidence.ts`. Who settles a debt: `resolveRun` in `src/debts.ts`. An uncleared document (`57ccjg`): `askPassages` and `citationWrong` in `src/judge.ts`.

## For others

- **Nobody replays the corpus' cascades in the meaning scope** (`kernel/record`'s `replayCascade` has no caller). Until a package does, a document withdrawn from use does not flag the bias sets, or anything else in that scope, that cite it (`tnxf4b`). One consumer serves the whole scope, so it is not bias' alone. *Technical; I recommend that the coordinator name one owner for the scope.*
- The composition root gives bias `positionReader`, `activeMemberReader`, `projectReader`, `contributeReader` and randomness, and registers `BIAS_READINGS`.
- A source of work products answers a position after every page that holds work; the pass treats `null` there as a defect.
- Findings from `bias.md` that still wait: `slice/assistant` and `slice/inquiry` register their work, `slice/understanding` the order, and whoever keeps the team's account of itself its reader.

## Questions

None for Bob. One technical, above: who replays cascades in the meaning scope.
