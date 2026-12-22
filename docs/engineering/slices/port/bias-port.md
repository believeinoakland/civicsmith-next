# `slice/bias`: the port

22 December 2026, branch `claude/s-bias`. Every item of the contract is bound. The package type-checks, Biome is clean on it, and its tests pass. `CLAUDE.md` says which file holds what.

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
| `StatementsTaken`, taken by `acceptStatements` | new: each statement says which proposed one it came from | the arguments could not tell a member's own statement from the machine's (V5; `711200`) |
| `SetFinding` | may carry `cited`, the passage's place | every passage refused is told, and which (V8; `5fyehr`) |
| `ArgumentsMalformed`, `ReasonMissing`, `DebtSettled`, `StatementsRefused`, `SetNotice`, `MachineDraft`, `content_malformed` | comments only | say what V2, V3, V4, V6, V7 and V9 settle |
| `WorkProductSource.page`, `remakeFinished`, `SetContentGiven`, `ProposalUnknown` | comments only | when `next` is `null`; called after the commit; a read's content may be given back; "or set aside" |

**Notices taken:** `n6tvvrzfc`, `n4ja7rpjk`, `nv15z20mw`. No citation title is stale.

## Decisions, with tradeoffs

1. **The bundle holds the standing revision; bias' tables hold every revision.** *Cost:* the standing words are held twice. An offered revision's documents are not edges until it is adopted.
2. **The gate judges structure, not wording.** The op judges wording. *Why:* when a language gains phrases, a set must still be retirable. *Cost:* the audit does not find a verdict written before a phrase was held.
3. **A move to `draft` or `retired` judges nothing;** a move to `proposed` or `adopted` judges the words again, wording included. *Cost:* a set can be refused at adoption for a phrase that passed when it was drafted.
4. **A revision that changes the state writes two history entries,** `revised` and `moved`, so none of the states entered is lost.
5. **The record keeps the first 500 characters of a reason, on one line,** since it takes one sentence. The whole reason is in the set's history.
6. **A statement removed may come back under its old id,** with the machine marks it had when it was last held.
7. **A nullification keeps its kind, and an inference one must still say whether it permits or blocks.** The contract says it of every statement.
8. **Work re-made before its debt was raised:** the pass raises the debt and settles it at once, so the record shows both.
9. **The debt pass reads 500 pieces of work and compares 100 a firing; the measures, 50.** Work that waited over an hour goes first. What a piece serves is asked once, as it is read from its source. *Cost:* a change of lens over 10,000 runs takes 100 firings, and one whose gap closes while it waits keeps its place.
10. **A measure's standing belongs to the words, kind, direction, subject and measure.** A new justification keeps it; new words start afresh; words that return get their first standing back.
11. **A measure that throws counts as not computed,** is tried again a day on, and is reported by the scheduler once the others are done.
12. **A standing with no settled case has no share,** so it has not fallen, and nothing falls below it.
13. **The member says which proposed statement each of theirs came from** (`StatementsTaken.from`), and only those carry the machine's mark; one word for word the machine's carries it whatever they say. *Cost:* a member who rewrites a statement and says it is their own is believed, as `own_words` is already.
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

## Fixes

The blind check's findings (`bias-verify.md`): 11 checked, 11 fixed, none rejected. No other package's contract or source uses `slice/bias`, so the changed items raise no notice.

- **V1, fixed.** Every act that may move a lens (adopt, withdraw, revise, move) runs through `movingLens` in `src/evidence.ts`, which compares the fallen statements in force before and after at each level, and tells of a new one at that level alone (`67za9c`).
- **V2, fixed.** A proposal's words, and those taken up, are held in parts in a table of their own (`proposal_words`), so whatever the limits allow is held. Its bars together are at most a policy's length, or it is refused `statements_refused`.
- **V3, fixed.** Every text argument of bias' own ops, and every text of a set's content, a source or a proposal, is refused where it holds half of a surrogate pair: `arguments_malformed`, `content_malformed` or `statements_refused`.
- **V4, fixed.** Text of only white space, controls and invisible marks is blank wherever blank is judged, as `parseSettingAside` has it.
- **V5, fixed by a contract change** (`StatementsTaken.from`, decision 13). A statement left without `from` is refused, never read as the member's own.
- **V6, fixed.** A statement brought back is compared with the last revision that held it, so its mark goes on and its read content is taken.
- **V7, fixed.** A resolve is refused `debt_settled` once the lens is back at the work's own, or at one resolved for this work already; the pass records `lens_returned`.
- **V8, fixed by a contract change** (`SetFinding.cited`). Each passage refused is its own finding.
- **V9, fixed in the notice.** What is never in force is told of as an override alone; the contract says a nullification is in force as nothing and is listed only among the overrides, where the lens discloses it already.
- **V10, fixed.** What waits is taken by an index, a batch at a time; lists read a page at a time. `raise` also read every debt to number a new one (not in the finding), and no longer does. Measured over 1,200 pieces: about 650 rows a firing, first and last, and at most 20 for a page of one. The measures' consumer still reads every measure due at each firing; their number is bounded by the statements of adopted sets, so I left it.
- **V11, fixed.** A case for each promise named, a pass stopped between two writes and one stopped before its mark included.
