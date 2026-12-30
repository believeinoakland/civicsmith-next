# `slice/contradiction`: blind verification

23 December 2026, commit `16b35572` on `claude/s-contradiction`. Judged against the canon, the contract and the task. The package's tests were not run; six new probes ran in workerd over the real packages, on a copy outside the repository. Where a finding was only read in the code, it says so. The builder's report was opened after the code had been read; no finding rests on it. Paths are from `packages/slice/contradiction`.

9 defects, 6 gaps, 1 on the standards. V1 to V5 have one cause: what is done through a question the caller may not see is filtered in some reads and not in others. V6 leaves expunged words held.

Found sound, by reading: the machine's label is never told as found, and nothing of the assistant's is held unmeasured; no conflict closes but by a member's act; one stays when a side is held no longer; two sides already judged are answered and not judged again; the lists, counts and marks leave out what the caller may not see, but for V1 to V5; the clock and randomness are passed in, no state is kept between requests and no promise is left; every citation's title is current; no old ids, open-work marks or foreign SQL.

## V1 (defect) `src/questions.ts:504`

`contradictionQuestion` answers, for each respect, what a member said through a question the caller may not see: who, when and whether it is shown. The search over `standing.acts` never asks whether the act's own question is the caller's to see.

*Evidence.* Probe: Ann takes a conflict up in her private matter and concludes it as a difference in scope. Bo, to whom the conflict reads open, takes it up himself; his `contradictionQuestion` answers `said: { shown: false, by: "ann" }` for `scope`, beside `difference: null`.

*Breaks.* `m3nb22`; contract `CandidateState` ("One the call may not see is passed over: to that call the candidate stands as if nobody had taken it up"), `candidateHistory`.

## V2 (defect) `src/items.ts:149`

An item's detail stops saying `no_member_acted` as soon as anybody takes the conflict up in a hidden project, since `standing.acts` counts acts through questions the caller may not see. Everybody else's queue so tells that somebody acted in secret.

*Evidence.* Probe: a machine's duty; Bo's item has detail `no_member_acted`. Ann takes it up in her private matter: Bo's detail turns to `to_resolve`, while his `readCandidate` says `open` and his history only `raised`.

*Breaks.* `m3nb22`, `79rgdn`; contract `CandidateState`, `CONTRADICTION_ITEMS` ("Each names only what whoever reads it may see").

## V3 (defect) `src/items.ts:141`

The key that joined two sides is told where the question or passage they were joined through is hidden from the caller. `readCandidate` answers `joined: null` there; the item's `values.joined` gives the key, and `howJudgmentsFared` (`src/recommendations.ts:283`) counts the candidate under it. `opposite_roles` tells that a question the caller can't see rests on both passages.

*Evidence.* Probe: Ann's private question rests on two open documents in opposite roles, and the pair is judged. Bo, refused the question, reads `joined: null`, an item with `joined: "opposite_roles"`, and `opposite_roles: judged 1`.

*Breaks.* `64jrjc`, `m3nb22`; contract `CandidateShown.joined` ("held no longer or is not the caller's to see, which are not told apart").

## V4 (defect) `src/expunge.ts:194`

Expunging words written through a hidden question is kept as an act with no question, so everybody who sees both sides reads who expunged and the reason. The same holds, by reading, for the words of a recommendation only a hidden project sees, and for setting one aside (`src/recommendations.ts:223`).

*Evidence.* Probe: Ann expunges why she found a side wrong in her private question. Bo's history, which otherwise holds only `raised`, answers `expunged`, by Ann, "It told of my rent."

*Breaks.* `m3nb22`; contract `candidateHistory` ("An act through a question the call may not see is left out").

## V5 (defect) `src/questions.ts:451`

Concluding a hidden question with a respect taken from a recommendation closes that recommendation for the whole team, though to everybody else nobody has acted. It vanishes with no act that says why, and nobody else can take it any more.

*Evidence.* Probe: Bo's open recommendation; Ann concludes in her private matter, accepting it. Bo's `openRecommendations` goes from 1 to 0 while the candidate reads `open` to him and its history holds only `raised`.

*Breaks.* `m3nb22`; contract `openRecommendations` ("Answers the recommendations no member has decided on, on candidates the call may see"), `CandidateState`.

## V6 (defect) `src/expunge.ts:207`

Expunging an act's words leaves the same words where another act wrote them beside a side. `sameWords` compares only the column `words`, never `said_a` and `said_b`, so what may not be held stays, and is still shown as a mark.

*Evidence.* Probe: Bo says twice how two sides differ, each time with "as Dana Marsh owed it" beside side a, and the first time as his words too. He expunges the first act: the text stays in the table `words` and in `readCandidate`'s `difference.said.a`.

*Breaks.* `9vk4q9`, `2tmbhk`; contract `expungeFromCandidate` ("removes those words for good, with the same words wherever else an act on the candidate wrote them").

## V7 (defect) `src/consumer.ts:160`

A conflict that falls from resolved to explained because what showed the difference no longer stands is never put in the feed. The consumer tells only of a question a candidate was taken up as, not of one named in `EVIDENCE`; a shown passage withdrawn is likewise unheard (by reading). `slice/understanding` never learns that a duty is back.

*Evidence.* Probe: a duty resolved by a concluded question; that question is reopened, and two days pass with the consumer run. `readCandidate` says `explained`; `contradictionsChangedAfter` answers 0 changes.

*Breaks.* `6vd4ys`, `1z5vwa`; contract `contradictionsChangedAfter` ("returns the changes since"; `ContradictionChanged`: "where it stands now"), `sayHowTheyDiffer` ("the candidate is explained again").

## V8 (defect) `src/unseen.ts:135`

What two projects said to each other can't be read any more once a duty that a member made of a lead is reopened: the weight is a lead again, so `toldOf` answers nothing. The conflict leaves `unseenConflicts` and `conflictResponses` answers `conflict_unknown`.

*Evidence.* Probe: an undetermined pair made a duty by `flagCandidate`; Bo's project asks and responds; Ann reopens it. Bo's `unseenConflicts` goes from 1 to 0 and `conflictResponses` refuses his own response with `conflict_unknown`.

*Breaks.* Contract `ConflictEnded` ("What was asked and answered can still be read"), `UnseenConflict` ("One that ended stays in the answer, so that what was said between the projects can still be read"). It meets "a lead never" there, so the fix has to choose what is told, not the exchange itself.

## V9 (defect) `src/expunge.ts:194`

A member's expunging on a candidate that a run over a hidden project judged does not open it, though it is an act on it kept in its history. The package's `CLAUDE.md` says that every act of a member calls `openToAll`; this one does not. `askForRespects` does not either, if asking counts as an act on the candidate.

*Evidence.* Probe: Ann expunges the machine's reason on a hidden run's candidate; `readCandidate` still answers Bo `candidate_unknown`.

*Breaks.* `3b8zze`; contract `proposeJudgment` ("until a member does any act on it"); `CLAUDE.md`, "How it is built". Either the code or the two statements must change.

## V10 (gap) `src/deciding.ts:57`

A side can be given as what shows that the two sides differ: the question whose claim is one of the two sides, once concluded, resolves the duty in one act. `concludeCandidate` refuses the sides' own legs for this; `sayHowTheyDiffer` has no such check. No test shows it.

*Evidence.* Probe: a duty between two claims; one's own question is concluded; `sayHowTheyDiffer` with `shownBy: [{ question: <that question> }]` answers `resolved`.

*Breaks.* `0fk9vy`, `gmrm05`, `tkdmtt`; contract `TurnedOut` ("the two sides' own not among them"). `ShowsNothing` does not name the case, so the contract needs a word too.

## V11 (gap) `src/values.ts:16`

A text on more than one line is accepted as a reason, an explanation, what is said beside a side, an asking and a response; only a question's words, a machine's reason and a way to be reached are held to one line.

*Evidence.* Probe: `flagCandidate` with the reason "Two\nlines." is accepted.

*Breaks.* Contract `TextMalformed` ("A text is blank, longer than its bound, on more than one line, or not one a document can carry"). If several lines are meant, the contract's comment is what is wrong.

## V12 (gap) `src/items.ts:161`

A lead's item always offers `takeUpCandidate`, also where a side is an amount read from no passage (a row of a table), for which that act is refused `side_uncitable`.

*Evidence.* By reading, not probed: `FactSource` admits `tableRow`; `Eyes.readFrom` answers `null` for it and `targetOf` then `null`, which `takeUpRun` refuses. The door is a fixed list.

*Breaks.* `dn2z24`; contract `CONTRADICTION_ITEMS` ("Each item's own door leaves out an act that would be refused for its sides or where it stands").

## V13 (gap) `src/candidate.ts:208`

A passage of a document taken out of use still shows a difference: `shows` asks only whether the passage's observation was withdrawn, while `Eyes.isHeld` also asks whether the document is in use. The same passage would be held no longer as a side, yet keeps a duty resolved.

*Evidence.* By reading, not probed.

*Breaks.* `0fk9vy`, `gmrm05`; contract `sayHowTheyDiffer` ("If what showed a difference is removed later, the candidate is explained again").

## V14 (gap) `test/workers/questions.cases.ts:1`

Refusal codes in the contract that no test names: `not_a_session`, `not_a_participant`, `not_joined`, `not_citable_now`, `place_refused`, `observation_withdrawn`, `question_divided`, `question_aside`, `version_not_accepted`, `claim_missing`, `version_legless`, `leg_uncitable`, `falsifier_malformed`. The evidence codes and the position codes pass through this package's own mapping (`evidenceRead`, `positionRefused`), so nothing else proves them.

*Evidence.* A search of `test/` for each code finds none.

*Breaks.* `2nzkzj` (a promise the package's contract makes).

## V15 (gap) `test/workers/pairing.cases.ts:1`

No test shows a pair formed because two documents state different kinds, half of the rule `same_entity`, nor what a hidden question must not change: V1 to V5 are all in the one situation of a conflict taken up in a private matter, whose test reads only `readCandidate` and `candidateHistory`.

*Evidence.* `src/pairing.ts:174` is reached by no case; in `questions.cases.ts` the private case asks nothing of items, recommendations or `contradictionQuestion`.

*Breaks.* `8qveea`, `m3nb22`, `2nzkzj`.

## V16 (standard) `src/unseen.ts:58`

Two comments speak of what is not there: `askingOf` explains a `side` it does not take, and `EVIDENCE` (`src/tables.ts:103`) explains a column `gone` that the table does not have.

*Evidence.* The signature is `askingOf(whole, one, project)`; the table's columns are `n, act, candidate, respect, named, shown`.

*Breaks.* `253mer`.
