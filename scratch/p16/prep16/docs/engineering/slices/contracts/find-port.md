# `slice/find`: report on the contract

22 December 2026, branch `claude/contract-find`. Mode: contract only; no implementation, nothing bound.

**Done.** `packages/slice/find` did not exist. It is scaffolded as the merged ones are (package file, project files, `CLAUDE.md` with its keys generated, root reference, lockfile). `contract.ts` has `declare` items and no `src/`: the vocabulary; a search in lanes, its counts and the values of a field; browse; "find in this"; selections; three slots; the index's consumers, its check, its making again and its removal. The notes are `find.md`: 27 things a member would meet, 11 choices of structure, what others must change, 8 technical questions.

**The brief and what was found.** The task speaks of the package's `CLAUDE.md` and `contract.ts` as existing, and its steps 3 and 4 of an implementation and tests; "contract only" and "run no test" govern. The log of looks and the frontier, which `pdj829` still counts under finding, are `slice/looks`'.

**Tests.** None kept, dropped, added or run (`RULES.md` 6). The old test files of `retrieval` (35) and `retrieval-browse` (14) were listed by name, not opened; what follows is from the requirements. For the build:
- carry over: widening of an all-of that finds nothing; the tally over the rest of the query; stable paging; a proximity inside one unit; a selection at 10,000 and 10,001 things, expired, drifted, and judged again; the matchers' tables of money, dates, periods and requirements; a table's column as one match; an uncalculated formula; people by reference and by name; "nothing" only when all was read; browse's order, narrowing and totals; a tally past its bound; more ids than one statement binds;
- drop: refusal numbers and sentences, projection plan and clear, the two facet forms, relays, saved forms, decorations, whole-bundle reads, the frontier (`slice/looks`), the grammar (`found/query`);
- new: every answer with a hidden project's item, document and restriction present and absent, equal field by field, `unread` and every bound included; a statement made without sight throws; text landed before its document's limits are read; a document opened to the team, withdrawn, removed; a query over each pair of lanes, with the narrower one cut; each slot unfilled and unreadable; an owner that refuses or breaks its promise; an empty focus; the full-text engine against `wordsMatch` on one table of words, in workerd; the index made again after a restore, while searches go on.

**Checked.** `turbo run typecheck` on the package passes, and `biome check` is clean on it. The titles of the entries cited were written from the canon as it stands. No other package was changed.

**Contract changes elsewhere.** None made. Asked for in `find.md`. Five block part of the code: `intake/capture` (documents in batches, and their facts without sight), `intake/acquisition` (units without sight, to make the index again; kind and format in batches), `slice/content` (words over what members typed; observations' text), `found/recognisers` and `found/jurisdictions` (the matchers and their words). `claude/below6` is changing the first two, so it could take them.

**Notices.** The package has none open.

**Decisions.** Points 10 to 27 and the 11 choices of `find.md`. The four that most deserve a second look: documents and subjects as lanes beyond `h231mb`'s list (T1); a condition foreign to a lane asked of the document (11); a slice's rows declared to `kernel/dimension` in place of a slot here (structure 1), which `slice/inquiry`'s contract must know for its legs; and `e4pp29` answered by looks that are taken up, with nothing in the background (T2).

**Questions.** T1 to T8, all technical. None new for Bob.

**Provisional.** `qveq1w5bf` (grades compared) touches this only through `found/query`. `r36beb` and `kqqm58` are provisional, `h0wn1x` open: the default focus is the selection exactly.

**Not read.** The old sources, whose surface was taken from their requirements and the survey. The dimensions' contracts but for how each answers a search; `intake/sources` and `slice/looks` in part; the drafts of `slice/following` and `slice/inquiry`, whose branches held nothing yet. Provisions of `kernel/store` for full text by their comments alone.

**For the blind check, where a fault is likeliest:** a bound or a position that a hidden row could move (`Looked` by `narrowing`, `unread`, the tally's order); what `TeamText.read` lets out; `about` and `cited` across sight; `gone` and `came` on a selection; what "nothing" may claim when a document is in another language; `WithinTold`'s counts.

## Fixes

22 December 2026, after the blind check (`find-verify.md`). 29 findings: 29 fixed, none rejected; V16, V17 and V18 need something of a package below before they can be built. The package has no implementation, so no test could be written; what each fix needs tested is listed below. The package's type check and `biome check` pass. Where this section and the report above differ, this section holds.

- **V1** fixed: a lane asks the parts apart where only widening joins them, and gives a thing once; `join_unsupported` is of a typed `OR` or exclusion alone.
- **V2** fixed: every hit says what is undetermined for it (`Hit`), is given and counted apart; "everything" in a selection holds what matches, and says how many it did not hold for that.
- **V3** fixed: `about` and `type` are asked of a dimension's records too.
- **V4** fixed: the search, both counts and the vocabulary carry `notSearched`; the meaning level is never whole while any stands.
- **V5** fixed: what the index has not taken in is read from the record under the call's sight, so only changes the caller may see use up the bound.
- **V6** fixed: the scope leaves out all that is asked of a passage, not its words alone.
- **V7** fixed: `Looked` gives every cut (`Cut`), a focus or selection too large among them; the tally and the counts carry them.
- **V8** fixed: `allFoundNone` names the lanes not looked in whole by all the words; `join: "all"` looks on there. The other fix offered, widening only where every lane was looked in whole, would leave a large record never widened, against `k8nvg1`.
- **V9** fixed: `countValues` answers all of `AskRead`, and the lane's count.
- **V10** fixed: `not_minutes`, `kind_untold`, acquisition's four reasons and `undetermined` are apart.
- **V11** fixed: `Came` has `untold`, with why; `setMoved` answers `moved`, `untold` or `same`.
- **V12** fixed: the key of a match is also of its kind and what was read; no two of one answer share one.
- **V13** fixed: said once on `Only`, for every op.
- **V14** fixed: a part a lane cannot hold is false there.
- **V15** fixed: only documents the call may see are asked of.
- **V16** fixed on this side: `searchStanding` and `findStanding` take a context made for one member. That context is `kernel/ops`' and `kernel/credentials`' to offer, now listed among what blocks.
- **V17** fixed: `held` and `part` by why; `over_limit` apart from `damaged`; each document named carries where its text stands. That a limit cut a document read in part is asked of acquisition.
- **V18** fixed: `readBetter` in the tally and `repair` as a field; asked of acquisition for many documents at once.
- **V19** fixed: `recordedMore` on a match, `recordedUntold` on the answer.
- **V20** fixed: a selection's search names its reading (`ReadAsk`).
- **V21** fixed: selections holding the document, and all made of a search, are let go; why no tombstone is left is said, and `d5kpaf` no longer cited.
- **V22** fixed: `team_type_reserved`; the name of a lane whose package has a hyphen is stated.
- **V23** fixed: with a position the answer is of that lane alone; subjects are not searched by the two marks they cannot have, and a browse names them in `leftOut`.
- **V24** fixed: an observation's piece rests on the observation, the answer carries it (`observations`), and it can be held.
- **V25** fixed: one `FindPosition`, with its promise.
- **V26** fixed: `query_too_long` and `search_cut` are codes of their own.
- **V27** fixed: no look writes. The index is written by its consumer alone, and `readSelection` is authored; no line is asked of `kernel/ops` for it. Both paged answers state their limit.
- **V28** fixed: `w0w9vr` is named, with the cost, under 20 and T2.
- **V29** fixed: wrapped again.

**Contract changes, with the reason.** Those above, all in this package. No other package's contract on this branch uses an item of it. On `claude/contract-following`, `marksReader` is written to a shape of its own (`MarksRead`) that is not this contract's `MarksReader`: the two must be brought together where the branches meet.

**To test when it is built** (beside the list above): a widened query over a money condition, each thing once over all pages; an undetermined grade in every lane, its count, and "everything" without it; a payment that concerns a person in a document that does not name them; a hidden project's burst of 10,000 changes, with an outsider's answer equal field by field; `passage:hidden=yes` over held documents; a focus of 1,001 documents read to its end; all the words found past a cut; two amounts and two people in one place, four keys; a selection whose project was hidden since; `text:a OR b` and `b -text:a` in passages; a visible item through a limited document; every hit's place in the order undecodable from its position; an expunging with selections open; a search leaving every table as it was.
