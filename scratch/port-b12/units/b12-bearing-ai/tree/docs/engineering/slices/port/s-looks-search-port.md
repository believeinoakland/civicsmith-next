# A run's look at the open web with no words: report

23 December 2026, branch `claude/s-looks-search`, `slice/looks` alone. Item 383, `arfq6z`.

## What was done

1. **A run's search of the open web is a look with no words.** Its subject is `{ kind: "web_search", engine }`: the engine's code, or `null` where an AI's provider does not say. The look says when, and how it came out: `partial` where it gave results (not named), `looked_absent` where it gave none, `looked_indeterminate` with a code where it was refused or not made. Words given beside the engine are dropped before anything is stored.
2. **No two such looks are at one subject.** Each writes a row under its own id. None counts as a revisit, answers another look or is answered by one; no channel or repair reader decides anything of it, and it is never a candidate for looking again. The subject is not in `LookSubject`, so the compiler refuses asking how one stands. A summary of the run still reads them together, as `qxbc6a` says.
3. **No words of a run are kept.** A look under a run whose subject is described in words is refused (`run_words`), at every level, so `look_words` holds none and no export can carry any. A member's lead and the looks on it keep their words, as before.
4. **The export and the rebuild** needed no change of code: the row leaves as it stands, and a copy put back reads each search as it was, still apart. A new case shows both.
5. **The authority `ratification` is gone from the contract.** A search of the tree found no user; the other uses of the word are other things. What it was for is still owed ("Questions").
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

- **`7senfn`, `arfq6z`, `y120j7`** name a ratification as a reason to look, and a re-fetch at signing. This report first recommended taking both out of the canon. *Corrected 23 December 2026: not folded, since the source of `y120j7` still calls for it.* A captured page may hold a stylesheet, font or icon taken from an earlier copy, up to a day old (`reuseDecision`; `PagePart.reused`). The old program fetched each such part again as the case was signed, and recorded that it was the same, changed, not to be had or not tried (old repository: `docs/development/CAPTURE-SCALING.md`, item 6, a session's decision of 31 July 2026 under Bob's delegation; `build/requirements/capture.md` R26, in a set Bob approved, K67; `reuseCheck`). That a reused part may be in a signed case is Bob's own ruling. Nothing later revokes the check. So the entries stay, `appendLook` keeps its citation, and the check is owed (`OWED.md`), with an authority for its looks.

## Owed by others

- **`slice/assistant`, in its code:** give each search as above, by `carryLook`, under a message id that holds no words.
- **The composition root:** register `wordsExpungedUnderHold` with `slice/action`.
- **`edge/words`:** `run_words`, and a search's three outcomes.
- **`OWED.md`:** its point 3 and both rows of `slice/looks` were met, and are taken out; what is owed above, and the fold, stand there.

## Fixes

From the blind verifier's nine findings (`s-looks-search-verify.md`): 8 fixed, 1 rejected as no fault of this package.

- **V1, fixed.** A search has a condition exactly when it is `looked_indeterminate`; else `condition_misread`. Three rows added to the case of what is refused.
- **V2, fixed.** The repair reader is asked of no search and of no address cut back, and its answers are put back beside the subjects it was asked of. The sentence it broke also says that a subject whose words are expunged is not asked about, and the reader was asked of those too: it no longer is. The cases of the frontier, of a cut address and of expunged words now look at what the reader is given.
- **V3, fixed.** A bound or a detail given with a search is refused, and its engine is held to the form of `EngineId` (`look_malformed`). A form cannot tell a code from words put as one (`towing_contract`), so the contract states the rest, for the engine and the condition, as the promise of whoever gives the look.
- **V4, fixed.** A reference under a run at the internet's level is refused (`run_words`); at the other levels it is a mention that a document's reading holds, and is taken. An address cannot be judged here: the contract states, as the giver's promise, that a run's search is never given as a look at an address that carries its words.
- **V5, fixed.** The two agree now: a look that was tried and could not be made is recorded as `looked_indeterminate`, as one held back by pacing always was; one never tried is not given. `y120j7` turns on "not attempted", so a search whose engine was not set up has its look, as `slice/assistant` expects.
- **V6, fixed.** A case added: words expunged by naming something purged are told of once under a hold, not when the confidential ground is refused, and not again.
- **V7, rejected here.** The contract lacks the authority until something gives it; the canon keeps `7senfn` and `y120j7` ("Questions", as corrected). `appendLook` keeps its citation of `y120j7`: that a look not attempted writes no row still holds.
- **V8, fixed.** `LookLogged` says that a search given as present is refused.
- **V9, fixed.** D18's reason names what it still holds of: a described subject or a reference under another authority than a lead.

**Contract changes.** No type changed. What is taken or promised did, for `LookRefused` (`look_malformed`, `run_words`, `condition_misread`), `WebSearchSubject`, `LookState`, `appendLook`, `FrontierLooked`, `LookLogged` and `LOOKS_PACKAGE`. Of the packages whose contracts use looks (`intake/acquisition`, `intake/capture`, `slice/assistant`, `slice/case-preparation`, `slice/following`, `slice/operations`, `slice/registers`, `slice/steps`), only `slice/assistant` gives searches; its contract already fits.

**Tests.** The package's tests ran once: all passed but the new case for V6, whose setup purged a document while the hold it had set stood, which the store refuses. The case was corrected and its file run again, all passing.

**Owed by `slice/assistant`, besides the above:** a condition with each search that was refused or not made, and only then; no bound or detail; never a look at an address that carries the words of a search the run made.

**Possible questions for Bob:** none. `7senfn`, `arfq6z` and `y120j7` were not folded ("Questions").

## What `slice/assistant` can now rely on

- `carryLook` takes each search of the open web as a look whose subject is `{ kind: "web_search", engine }`, under the run's authority, at the internet's level. `engine` is a code, or `null` where the AI's provider doesn't say.
- The state is `partial` where the search gave results, `looked_absent` where it gave none, and `looked_indeterminate` with a condition where it was refused or could not be made.
- Every search has a look of its own, so `WebSearched.look` is always filled; two alike are never merged. The same message id handed over twice still writes one.
- The log refuses words given with a search, or as what a run looked for (`run_words`), so nothing of a search has to be expunged from it.
- What the log cannot check stays the assistant's to keep: no words of a search in the message id, the engine, the condition or an address.

## Landing

Merged with `main` at item 395, which had changed documents alone since the branch was cut. The tree type-checks; no test was run again, since no package was changed on both sides. Item 394 (the assistant searches with words from confidential material) changes nothing here: the log holds no words whatever they came from. All twelve notices were read again and none needs work.

## Text for harvest map §6

Recorded as item 397, in these words.

> **A run's web search in the log of looks, as built** (23 December 2026, decided by the session under Bob's delegation, items 208 and 243; it builds item 383, `arfq6z`; `../../engineering/slices/port/s-looks-search-port.md`, which holds every other point with its tradeoff). (a) *Each search is a look of its own, naming its engine, or that the AI's provider doesn't say which, and no words;* no two are ever at one subject. *Tradeoff:* nobody can ask whether a run looked for a thing before. (b) *A search that gave results is recorded as "partly found", naming nothing* (`qfja78`), since a look recorded as present must name what it found (`m8ym60`). *Tradeoff:* a screen must word it for a search. (c) *A run's look described in words is refused at every level.* *Read by the session:* `arfq6z` speaks only of the open internet. *Tradeoff:* a run's search of the record in words has no look of its own. (d) *The log can't tell words put as an address or a code,* so whoever gives the look promises there are none. *Tradeoff:* a mistake there would keep them. (e) *The package that keeps the holds is given each expunging of words that went on under one, or while that couldn't be asked: by whom, when and on what ground, never of what.* It tells the hold's placer and the administrators where the ground is that the material is unlawful to hold (`5qbxm3`). *Tradeoff:* they learn that there were words. (f) *"Ratification" is out of the contract's reasons to look,* since no package gives it yet; the canon keeps it (`7senfn`, `arfq6z`, `y120j7`). The old program fetched a page's reused parts again at signing, and nothing has revoked that. *Tradeoff:* until it is built (`OWED.md`), a case doesn't say whether such a part was checked.
