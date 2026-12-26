# Read 5, blind, of claude/sm-b3-find

Three leaks and one smaller one. Each was run in a throwaway case in packages/slice/contradiction/test/workers (removed, worktree clean).
1, 2 and 4 have one cause: a side that is a rule of a kept norm. `portionOf` answers a non-member "not held", so the
sides' documents come out empty (`documentOf`, sight.ts:259), and `isInKept` says no exactly where the text is kept.

1. LEAK. `conflictsToDisclose` tells a caller that is no member of a conflict over a rule whose text is kept.
   Where: contradiction/src/disclosing.ts:152, by `isInKept`, sight.ts:299.
   Who, what: the assistant asks what a finding must disclose. The finding cites an open passage; the other side is the
   rule; the conflict was concluded irreconcilable. It gets { candidate: id, held: the passage, standing: "unseen" }.
   Where no such conflict ever was, it gets []. So it learns the id and that it stands. It contradicts the function's own
   contract ("nor, to a caller that is no member, one that is for members alone").
   Sure: run (never: []; kept: one "unseen"). The same holds, by reading only, for an amount in a kept document that the
   caller may not see: its fact is null, so it too has no document. A passage in such a document is skipped rightly.
   Reach: at the function. I did not establish an op that takes the assistant to it today; docket_owes is interface only.
   Mend: in `isInKept`, take the documents by `(this.sees(side) ? this : this.whole).documentsOf(side)`, still asking
   this call's `keptIn`. In `marksOf` (marks.ts:142) set `membersOnly` only of a side that `eyes.sees`, or a norm the
   caller may not see would be told of by it.

2. LEAK. `mayHandOver` and `askForJudgments` let a pair with a kept rule go to the assistant.
   Where: contradiction/src/raising.ts:69-83 (`pairsStanding`, `forAnyone`); used by contradiction-acts/src/judging.ts
   (`askRun`, `mayHandOver`) through `formedBy(…, true)`.
   Who, what: a member asks for a judgment of a pair of key opposite_roles, one side a rule of a kept norm. `forAnyone`
   changes only what is kept in a document; the rule is still named and held by the member's own sight. The pair stands,
   so the request is made and handed on, and names the norm and its portion. To the assistant that portion is "as one not
   held", and `pairsToCompare` gives it no such pair. The contract promises that every pair is one it is given.
   Sure: run for `pairsStanding`: ann, forAnyone true: the pair, membersOnly; the assistant's own call: null.
   Read for the two callers above it, which refuse only on null.
   Mend: in `pairsStanding`, with `forAnyone`, answer null where a side is a rule whose own place is kept:
   `const at = eyes.placeOf(side)`, `"rule" in side && at !== null && eyes.keptIn(at.document)?.(at.extent) === true`.

3. LEAK, of a document the caller may not see. `membersOnly` on two claims tells that both rest on one hidden passage.
   Where: contradiction/src/sight.ts:306 (`shareKept`), told by `pairsStanding` (raising.ts:85), so by
   `pairs_to_compare`, and by `raiseCandidate`'s answer, so by `propose_judgment`.
   Who, what: two claims that all may see both cite, knowingly, one passage of a document limited to a project; the
   document holds a kept text. The assistant in a run of a member outside that project asks how the two stand (joined by
   an entity, or by nothing) and gets `membersOnly: true`. Without the kept text it gets the pair with no mark. So it
   learns that both rest on one passage of a document it can't see. `basesHeld` returns every leg and says that whoever
   answers from it leaves out each one not `seen`; `shareKept` doesn't look at `seen`.
   Sure: run (helper, the assistant in bo's run: membersOnly; bo: none; about that document: about_unknown).
   Mend: smallest is `target.kind === "content" && !hunch && seen`: such a caller is then answered as on main, as the
   member of its run is, with `joined` null. If the candidate is to stay withheld from it, keep `shareKept` as it is and
   set `membersOnly` in `pairsStanding` only for legs that are seen; `raiseCandidate` can't then tell its answer apart.

4. LEAK, small. `recommendationsOpen` still goes on from a recommendation on a pair with a kept rule.
   Where: contradiction/src/recommendations.ts:136, same cause as 1.
   Who, what: the assistant gives as `after` the id of a recommendation it was given before the text was kept. It gets
   what comes after it; an id that names nothing is answered from the start. So it learns that the recommendation is held.
   Sure: run (after = the held id: []; after = an id of nothing: the earlier one).
   Mend: the one of 1 covers it.

Looked at, nothing found
- The other reads go by `seesWhole` or `isMembersOnly`: candidate, history, list and counts, marks, relationship and its
  rederiving, items, candidatesToTell, how judgments fared, contested, contradictionOf, reevaluation's causes (open and
  closed), citing a contradiction in a case. Rule sides there are unseen, as where none ever was.
- Proposing and retrying: alike whether one stands or not. same_payment counts alike too.
- A mark made or taken back between two calls: nothing in the two contradiction packages is remembered past a
  call. "find in this" starts the document again where the last match given moved, or where the document went from nothing
  kept to something or back. Neither leak nor, I think, a defect: where one of two kept texts is opened between pages and
  lies in units already passed, its words are not given on later pages (find-in.ts:720, 733; read, not run). The first
  page had said `membersOnly` of the document.
- Members and the scheduler: nothing less found.
- slice/find, tables page by page: nothing given twice under one state of keeping, no kept word given, what is left out is
  told by `membersOnly` of `notRead`. By reading alone.
