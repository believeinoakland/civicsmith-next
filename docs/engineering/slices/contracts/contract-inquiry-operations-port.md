# `slice/inquiry` and `slice/operations`: contracts brought up to date before their code

22 December 2026, branch `claude/contract-inquiry-operations`, from `main` at pull request 237. Contracts only. What was decided, with every tradeoff, is in `inquiry.md` (51 to 59, structure 17 to 23) and `operations.md` (36 to 39). **What still blocks each one's code is there too, by package.**

**Tests:** none kept, dropped, added or run: neither package has code. The two packages and all that depend on them type-check (74 of 74); Biome is clean on the five packages changed; no citation has an old title. The old code was not opened again: nothing here ports behaviour. Of the entries the contracts cite, those that changed since and those this work touches were read again, not all of them.

## What was done
1. **What understanding asked of inquiry, all four.** A leg's condition says what, since when and which move, with `concluded_anew`. `flagOf` and `settleFlag` read and clear the record's flag. `basesHeld` gives the live basis and accepted versions with their legs, to the scheduler's call too. A leg on a question keeps how that question then read (`LegShown.cited`).
2. **A leg on a deleted edition is undetermined** and nothing newly cites that edition; the deletion flags what rests on it. An edition an order withholds has a condition of its own.
3. **What contradiction asked:** a question opens with legs (`readyLegs`, `OpenedFor.legs`); projects' conclusions without sight, and a change of one in the feed; `in_tension_with` is never a leg. **Projects:** the questions asked in a project.
4. **Two promises that couldn't be kept.** `questionOf` and `concludeFor` answer at once, yet promised what became of each leg, and an occurrence is read only by waiting. They answer `ConclusionMade` now. `concludeFor` also gave no `seen`, which contradiction must answer.
5. **Operations.** Any contributing member of its project takes a sweep over, and ratifies nothing by it (Bob, item 357). A redacted copy no longer closes an address. `http` is fetch's to judge. A watch or request outside the projects holds back limiting its document. The order of work is told what an act is over. A search is told the words of requests and sweeps.
6. **A lawful demand no profile lists is refused** in inquiry's expunging too (item 350 (b)).

## Contract changes, and who uses them
| Item | Change | Users |
|---|---|---|
| inquiry `LegCondition` | an object; codes are `LegConditionCode`, with eight new | understanding, projects, by words |
| `LegShown.cited`, `CitedReading`, `LegMove`, `basesHeld`, `BasisHeld`, `flagOf`, `settleFlag` and their types | new | understanding, contradiction, by words |
| `readyLegs`, `LegOpened`, `LegsReady`, `OpenedFor.legs`; `openFor` refuses `LegUncitable` | new | contradiction, understanding (`null` there) |
| `ConclusionMade`; `Question.conclusion`; `concludeFor` answers `{seen, conclusion}` | changed | contradiction: `concludeCandidate`, changed here |
| `projectsDrawing` (each with its drawing); `QuestionChanged.what` gains `drawing` | changed | steps, contradiction, case-drafts, by words |
| `questions` (`project` with `how`); `QuestionShown.publishedIn` gains `deleted` | changed | none |
| `AcceptedFinding.since` | new | import: comment changed here |
| `InquiryStart.demandKinds`, `DemandKindUnlisted`, `restingReader` | new | the root |
| operations `takeOverAct` | `NotAnOwner` gone | projects, by words, which already say it so |
| `WorkOrder` gains `over` | changed | understanding: `workServes`' comment changed here |
| `actsResting`, `OPERATIONS_TEAM_TEXTS` | new | the root |
| `AddressClosed`, `Schedule.degraded`, `FieldFault`, `SweepFields.scope` | words | following, registers use `AddressClosed` or like it; no change needed |

The tables of `understanding.md`, `contradiction.md` and `projects.md` say what is made.

## Notices taken, to close with this pull request
- `slice/inquiry`, all 18: `nbrfrqw0s` `neej8xysf` `nwqbzkcr4` `nje0w7n1j` `nswwpt70p` `nwets6ct3` `nyncrdjzg` `nz2btwn22` `naphm266j` `nvj7srpts` `n3tx4b1y7` `nyjryj9et` `nhcc6qcwx` `nc09g64er` `nrzc1kad8` `nqdm8wz15` `nj57qbnby` `ny5jg4tb9`
- `slice/operations`, all 12: `ncjd4s493` `n6xbn7baf` `ngess6g7g` `nypq1jtdd` `nfynvbqfa` `nkn4p65rv` `nr0mkx7tn` `n4gh8pkfr` `ncj9hv35a` `nf6y0axjk` `n4rgef45k` `nxrkhhjdy`

Read, and nothing to change: the registry's hold, positions, the export's group, the id grammar, a step for the team, what hangs on the alarm, a page's link, hypotheses of a project made discoverable, a register's part chosen before the verdict, the two shapes of proposals (neither package has a project's scope), a remembered sign-in's identification, and the watched reader, which already read team watches alone. For `away`, each contract now says that nothing is written for such a call.

## What others owe
- **`intake/fetch`** (on `claude/s-fetch-browser`): the fallback's figures; `http`. **`intake/acquisition`, `intake/file-safety`:** code. **`intake/sources`:** code (on `claude/s-sources`). **`slice/content`:** code, and the law's notice beside a register's row. **`slice/basis`:** a withheld source's document shown to be genuine keeps its letter.
- **`slice/following`:** `FollowOrder` says what a follow is over. **`slice/understanding`:** a cause for an edition deleted, which its notes foresaw.
- **`hgsrwd`'s monthly figure** has no owner; `operations.md` says why it isn't here.

## Questions
All technical, each recommendation followed; none for Bob.
- **`mtb4xp`, `t5sg25`:** what a leg on a deleted edition counts for. *Recommend* folding: "A leg on an edition since deleted is undetermined until a member cites something else."
- **`ddfese`, `z7fmf4`:** a question whose only edition was deleted. *Read:* still published.
- **`72kdx3`:** whether a watch, and a question's subject, rest on a document. *Read:* yes.
- **`hgsrwd`:** an owner for the figure.

**For the blind check, where a fault is likeliest:** a condition or `basesHeld` that tells of what the call can't see; `settleFlag` against events its caller wasn't shown; `readyLegs` against what moves before `openFor`; the refusal to limit a document where a hidden project watches it.
