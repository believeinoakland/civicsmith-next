# Findings on the last mends of 946

## 1. LEAK. Taking up a candidate that only a kept text joined opens it to the assistant, and shows what joined it
- Where: `packages/slice/contradiction/src/candidate.ts`, `joiningOpen` (the loop over `eyes.dependents`), used by `joiningTold`, `seesWhole`. The question comes from `contradiction-acts/src/questions.ts`, `takeUpRun` / `roleOf`: it always gives the two sides as `supports` and `cuts_against`.
- Row: an open document A and a kept document B, joined by the entity HARBOR-7, which B names only in its kept text. The machine judged them. Marked: the assistant's `candidates` gives 0. A member takes the candidate up. The assistant's `candidates` then gives it: `joined {opposite_roles, question Q}`, `takenUp {question Q}`, `raised {by machine, membersOnly}`, and `facts.entities` with a = HARBOR-7, b = `not_read`, membersOnly.
- What that tells: the question said to join the two is the one opened *of* the candidate, so the machine had joined them by something else, which is not told. A names one entity, so B's kept text names it too. The same candidate also comes back into the counts, history, marks, `pairs_to_compare` and `conflicts` reads, which all go by `seesWhole`.
- Promise broken: `contradiction/contract.ts` at `CandidateShown`: it "isn't there ... whoever raised it and whatever was done on it"; 5cajqx; 8vc2p7. (The clause "or as legs of a question" lets it through by the letter; the act itself makes those legs.)
- How sure: run (throwaway test, removed).
- Smallest mend: in `joiningOpen`, pass over the questions that the candidate was taken up as (the `TAKEN` table). The `isJoined` path of `candidatesOver` needs the same, or `pairsStanding` through that question still gives the candidate's id.

### 1b. LEAK, weaker. The same by `raised.at` alone
- Where: `reading.ts` `raisedOf` and `historyRun`; `raising.ts` (`already: true`).
- Row: the open joining comes later and is independent (another question citing both, or an entity named openly afterwards). The assistant is told `joined` by that, with the machine's `raised.at` from before it was there, so something else had joined the two. "One that something open joins too says only that" is not kept.
- How sure: read. That `joined` is replaced while the rest of `raised` stays is what the package's own case in `holding.cases.ts` shows.
- Smallest mend: where `joiningTold` puts an open joining in the place of a kept one, leave `at` out or say it is withheld, in `raised` and in the raising's entry of history. This is a choice of contract, since `at` is not nullable now.

## 2. LEAK. A page of `find_in_this` goes on with a table's header read before the mark
- Where: `packages/slice/find/src/find-in.ts`: `Begun.tables` is restored in the constructor of `Reading`, and `gather` keeps it; `isMoved` in `through` looks at the last given match alone. The header is in `segments.ts` (`Going.header`).
- Row: a docx, "It cost $9." and then a table whose header cell is "Secret levy" over $5 and $6. The assistant finds money, limit 1: page 1 gives $9. The header cell's paragraph is then marked as kept. Page 2 gives the column with `words` and `header` "Secret levy". A find begun after the mark gives `header: null`.
- The last match given still stands, so nothing restarts. It is the same where a page ended for length with `given` 0, since `isMoved` then never looks. The count of rows and the place of a column can also take in rows kept since.
- Needs a mark on a part of a document that takes in a table's header or some of its rows and not all of it. A document kept whole gives nothing.
- Promise broken: 5cajqx; `keptFrom` ("every package that gives a call words of a document ... asks it"); the mend's own comment in `through`.
- How sure: run (throwaway test, removed).
- Smallest mend: keep in the position a digest of what of the tables' cells was kept as they were gathered (or the places of the header and rows), and go through the document again from its start where `keptIn` answers otherwise now.

## 3. LEAK, not reachable yet. A request handed over after the mark still names the pair and its key
- Where: `contradiction-acts/src/judging.ts` `askRun` (`askForWork(..., { pairs }, null)`), `kernel/work/contract.ts` `WorkRequest`, `HandOver`.
- Row: a member asks for a `same_entity` pair while all is open; the text is marked; the member hands the request over. `WorkRequest.ask` is `{pairs: [{key: "same_entity", a, b}]}`, plain data kept by the member's route and given as it is. The assistant then learns that the two documents name one entity, though `pairsToJudge` gives `null` and `proposeJudgment` refuses with `pair_unformed`. A request for respects names the candidate's id alone, and `candidate_unknown` then tells little.
- Promise: `PairMembersOnly` itself says that such a request would tell the assistant. The contract of `askForJudgments` says only what `pairsToJudge` and `proposeJudgment` answer after the mark, and nothing of what the request says. `kernel/work` promises no look at the request as it is handed over, so no contract there is broken: the gap is between the two.
- How sure: read. No package registers an assistant's route yet, so nobody gets it today.
- Smallest mend: say it in the contract of `askForJudgments` and leave it owed to whoever builds the route: ask the kind's package again at the hand-over whether the request may be handed on.

## 4. SOMEBODY TOLD LESS. An openly joined candidate vanishes for the assistant once its open naming is disputed or stale, where the document holds a kept text elsewhere
- Where: `contradiction/src/candidate.ts` `joiningTold` (`joiningOpen(...) ?? "kept"`), by `sight.ts` `mayTell` / `concerned`, which leave out disputed and stale references.
- Row: B names HARBOR-7 in its open first paragraph and holds a kept second one. The assistant sees the candidate, `same_entity`. A member reports the resolution as wrong. The assistant's `candidates`: absent. The member still sees it. With no kept text in B the assistant still sees it, with the same `joined`. A new reading that makes the references stale should do the same (read, not run).
- Promise broken: `CandidateShown`: only one joined through an entity named "only in a text kept inside the team" isn't there; where what joined the two is held no longer, `joined` is `null`. Here no kept text ever named it.
- How sure: run for the dispute (throwaway test, removed).
- Smallest mend: in `joiningTold`, judge the *place* of the references to that entity whatever their standing: where one, disputed or stale too, stands in a place not kept from the call in each document, the candidate stands. Otherwise say in the contract that it fails closed.

## Looked at, nothing found (all by reading)
- Before and after the mark, by a kept text alone, by two, by a kept and an open one, and with the mark taken back: candidates, judgments of no conflict, recommendations, history, lists, counts, `none`, marks, `how_judgments_fared`. A member, one who is away and the scheduler are kept from nothing.
- Refusals: `pair_members_only` is told in a member's own session alone, after `not_a_session`; the assistant gets `pair_unformed`, `candidate_unknown` and `not_a_contradiction`, each as for what never was.
- Ids are drawn at random and positions are sealed.
- `conflictsToDisclose`: is for the publishing member's call and the system's, neither kept from anything. A caller that is no member, who sees one side alone of a pair joined by a kept text, would be told `unseen`; the contract has no such caller.
- The machine's reason where one side is kept: left out in all four places, by the documents alone.
- `ui/document`: a `null` reason shows the respect alone; a member is given no such `null`.
- The search lane leaves kept units out before it counts, in groups below the most that `unitsNamed` takes.
