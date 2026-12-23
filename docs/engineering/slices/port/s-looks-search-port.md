# A run's look at the open web with no words: report

23 December 2026, branch `claude/s-looks-search`, `slice/looks` alone. Item 383, `arfq6z`.

## What was done

1. **A run's search of the open web is a look with no words.** Its subject is `{ kind: "web_search", engine }`: the engine's code, or `null` where an AI's provider does not say. The look says when, and how it came out: `partial` where it gave results (not named), `looked_absent` where it gave none, `looked_indeterminate` with a code where it was refused or not made. Words given beside the engine are dropped before anything is stored.
2. **No two such looks are at one subject.** Each writes a row under its own id. None counts as a revisit, answers another look or is answered by one; no channel or repair reader decides anything of it, and it is never a candidate for looking again. The subject is not in `LookSubject`, so the compiler refuses asking how one stands. A summary of the run still reads them together, as `qxbc6a` says.
3. **No words of a run are kept.** A look under a run whose subject is described in words is refused (`run_words`), at every level, so `look_words` holds none and no export can carry any. A member's lead and the looks on it keep their words, as before.
4. **The export and the rebuild** needed no change of code: the row leaves as it stands, and a copy put back reads each search as it was, still apart. A new case shows both.
5. **The authority `ratification` is gone.** A search of the tree found no user; the other uses of the word are other things.
6. **`wordsExpungedUnderHold`, new,** met by notice `nvx43j3ef`: see below.

**`slice/assistant`'s contract** can be given all that it expects: every search has a look (`WebSearched.look`), since none is ever only counted; its engine and outcome are codes; `Rest`'s `found` reads from the state. No comment there is wrong, and nothing there was changed.

**No migration of older rows:** `slice/assistant` has no code, so no run ever recorded words, and no copy holds any.

## Tests

9 cases added (what is kept; never one subject; every refusal; the run's summary; handing over; the frontier; the export and the copy put back; nothing to expunge; the feed under a hold). 1 changed (the internet frontier used a run's described search). The list of tables that never leave gained one. None dropped. Old tests: none to port. The old code kept a run's web searches in the run's own log, with no subject recorded, and left them out of its frontier; the tests of its observation log were triaged when the package was ported.
The package's tests ran once: 121 of 123 passed. The one case that failed, with the file it is in, was a fault of the test's own helper, which put rows back as of their first migration; it was corrected and that file run again, all passing. Only an unused import was removed elsewhere since. The package and the 28 packages above it that depend on it, directly or not, type-check, and biome is clean.

## Contract changes

| Item | Change | Users |
|---|---|---|
| `WebSearchSubject` | added | none yet; `slice/assistant` will |
| `LookGiven.subject`, `SubjectSeen` | take it too | `slice/steps` (`StepLook.subject`), `slice/assistant` (`Look`), `intake/acquisition`, `intake/capture` (they give looks): nothing to change |
| `LookRefused` | `run_words` added; `look_malformed`, `run_owed` and `present_unnamed` also cover a search | `slice/steps`; `edge/words` owes words for the code |
| `ActAuthorityKind`, `ACT_AUTHORITY_KINDS` | `ratification` removed | `slice/projects`, `slice/operations`, `slice/following` and `slice/assistant` fill other kinds |
| `appendLook`, `carryLook`, `answeredAfter`, `FrontierLooked`, `readFrontier`, `DescribedSubject`, `LOOKS_PACKAGE` | promises say the above; a message id never holds a search's words | as above |
| `wordsExpungedUnderHold`, `WordsExpungedPosition`; table `removed_under_hold` (never exported) | added | the composition root, for `slice/action`'s `registerRemovedUnderHold` |

## Notices, all twelve open ones read (closing them is for the merge)

- **Taken with a change:** `n9aedn38v` (`arfq6z`). `nvx43j3ef` (`kernel/store.expunge`): it now says that each package that removes under a hold tells of it by a feed of its own; `5qbxm3` names leads and the words kept with a look, and looks had none.
- **Nothing to change:** `n4z9rj9r7` and `ng5b019h8` (already how `cutLookAddress` works); `nvevpse69` (a run over the record alone reaches no lead, and its item is read only of a project); `nfgng3ehr`, `nsbv787nn`, `n98kmfae8`, `nc8yngj35`, `n7d4kgmke`, `na2qc1hnp`, `nqe6h3nd0`.

## Decisions, each with its tradeoff

- **A search that gave results is `partial`, naming nothing.** `m8ym60` refuses a `present` that names nothing, and the results are in no log; `qfja78` lets a partial look say that nothing can be named. *Against:* a screen must word it for a search ("found something"), and a run's summary there never reads `present`.
- **`run_words` holds at every level,** not the internet's alone: an AI writes such words from what a member asked wherever it looks. *Against:* a run's search of the record in words has no look of its own; `arfq6z` lists none.
- **The engine stands in the subject, not in the detail,** so that a search cannot be recorded without saying it. *Against:* one more kind of subject.
- **A search under any authority but a run is refused** (`run_owed`): a member's own search is no look (`x2ecqv`).
- **The feed says that an act was made, once, and never of what.** *Against:* where a member expunges by a purged thing's id under a hold, whoever keeps the holds learns that there were words, though the member's own answer does not say so (`arfayn`). `5qbxm3` asks for the telling.

## Questions (technical; the recommendation is followed)

- **`7senfn`, `arfq6z`, `y120j7`** still name a ratification as a reason to look, and a re-fetch at signing, which no entry asks for (`../contracts/case-signing.md`, T3). *Recommend:* take "a ratification" out of `7senfn` and "the re-fetch at ratification" out of `arfq6z`, and retire `y120j7`. `appendLook` cites `y120j7`; the citation goes with it. Until that is folded, the canon names an authority that the contract lacks.

## Owed by others

- **`slice/assistant`, in its code:** give each search as above, by `carryLook`, under a message id that holds no words.
- **The composition root:** register `wordsExpungedUnderHold` with `slice/action`.
- **`edge/words`:** `run_words`, and a search's three outcomes.
- **`OWED.md`:** its point 3 and both rows of `slice/looks` are met.

## Fixes

From the blind verifier's nine findings (`s-looks-search-verify.md`): 8 fixed, 1 rejected as no fault of this package.

- **V1, fixed.** A search has a condition exactly when it is `looked_indeterminate`; else `condition_misread`. Three rows added to the case of what is refused.
- **V2, fixed.** The repair reader is asked of no search and of no address cut back, and its answers are put back beside the subjects it was asked of. The sentence it broke also says that a subject whose words are expunged is not asked about, and the reader was asked of those too: it no longer is. The cases of the frontier, of a cut address and of expunged words now look at what the reader is given.
- **V3, fixed.** A bound or a detail given with a search is refused, and its engine is held to the form of `EngineId` (`look_malformed`). A form cannot tell a code from words put as one (`towing_contract`), so the contract states the rest, for the engine and the condition, as the promise of whoever gives the look.
- **V4, fixed.** A reference under a run at the internet's level is refused (`run_words`); at the other levels it is a mention that a document's reading holds, and is taken. An address cannot be judged here: the contract states, as the giver's promise, that a run's search is never given as a look at an address that carries its words.
- **V5, fixed.** The two agree now: a look that was tried and could not be made is recorded as `looked_indeterminate`, as one held back by pacing always was; one never tried is not given. `y120j7` turns on "not attempted", so a search whose engine was not set up has its look, as `slice/assistant` expects.
- **V6, fixed.** A case added: words expunged by naming something purged are told of once under a hold, not when the confidential ground is refused, and not again.
- **V7, rejected here.** The code is right, as the verifier says; `7senfn` and `y120j7` are the canon's to mend, by the fold asked for under "Questions". `appendLook` keeps its citation of `y120j7` until then: that a look not attempted writes no row still holds.
- **V8, fixed.** `LookLogged` says that a search given as present is refused.
- **V9, fixed.** D18's reason names what it still holds of: a described subject or a reference under another authority than a lead.

**Contract changes.** No type changed. What is taken or promised did, for `LookRefused` (`look_malformed`, `run_words`, `condition_misread`), `WebSearchSubject`, `LookState`, `appendLook`, `FrontierLooked`, `LookLogged` and `LOOKS_PACKAGE`. Of the packages whose contracts use looks (`intake/acquisition`, `intake/capture`, `slice/assistant`, `slice/case-preparation`, `slice/following`, `slice/operations`, `slice/registers`, `slice/steps`), only `slice/assistant` gives searches; its contract already fits.

**Tests.** The package's tests ran once: all passed but the new case for V6, whose setup purged a document while the hold it had set stood, which the store refuses. The case was corrected and its file run again, all passing.

**Owed by `slice/assistant`, besides the above:** a condition with each search that was refused or not made, and only then; no bound or detail; never a look at an address that carries the words of a search the run made.

**Possible questions for Bob:** none. The fold of `7senfn`, `arfq6z` and `y120j7` is the coordinator's to decide.
