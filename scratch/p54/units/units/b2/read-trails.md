# B2, the fresh reading of 0d31f7c0d4..47da7909f7 (trails of a hidden project, nxwcj3xe0)

NO TEST RAN. My table was drawn from the types and tables (`MoneySetId`, `money_set`, `set_act`, `proposal.money_set`, `detector_result.subject`) before account-trails.md was opened.

## The table
Columns: who has joined; who sees it without having joined (an administrator, or any member where the project isn't hidden); who can't see it, an invited one and an AI kept from it included; the whole record's sight.

| Place | Joined | Sees, not joined | Can't see | Whole |
|---|---|---|---|---|
| `readSet` | told | told | `set_unknown`, as for no id | told |
| `createSet` with the project | made | `focus_refused` | `focus_refused`, as for an id of no project | not a member |
| `actInSet` | done | `focus_refused` | `set_unknown`, at the same point as for no id | not a member |
| `proposeToMoney`, an inclusion | held | held | `set_unknown` | - |
| `openMoneyProposals` (open, aside, `of`) | told | told | left out, not counted; a position `position_malformed` | told |
| `acceptMoneyProposal`, `setAsideMoneyProposal` | done | `focus_refused` | `proposal_unknown` | not a member |
| `setsOf` by concerns, project, neither | told | told | left out before the page is cut; a position `position_malformed` | told |
| `factsAttributed`, so the paid side of contract money | counts | counts | counts nothing; `unseen` and `removed` don't tell it | counts |
| `setsIncluding`, `isSetTold` | told | told | left out, false | told |
| `detectorResults`, `detectorNoticedBy`, undetermined | told | told | withheld, not counted | runs over all |
| `factsResting` | - | - | a hidden trail of a project the paper goes to isn't counted; the limiting act tells no id | - |
| notes of what went (`actsRemoved`) | within the set alone | same | none | - |
| facts' feed, search, timeline, flows, labels, `readFact` | name no set | | | |
| `moneyMoved` | one digest, internal, shown nowhere | | | |
| id | opaque; refusals of a hidden and an absent id are one code path | | | |

Checked also:
- Hidden later, opened, left: everything above is asked of the fence and the position at each call, and nothing derived is kept but the detectors' results, which are judged as they are read. Who leaves a hidden project loses their own trail as an absent one; of an open one they read on and can't act.
- Trails from before: ids `MSR-2026-0001` still parse (`legacyForm`) in `readSet`, `setsOf` and the detectors' reader. Their gaps stay, and can't be mended, since an id never changes. Order is by when begun, then `rowid`, so old and new lie right.
- A project that is purged: its fence is closed to everybody, the scheduler too, so its trails count for nobody.
- Team's copy and export: the rows travel whole, as every declared table does; no reading of an exported row names a set. No public page names one.
- The assistant's tools: none reads or lists trails; it meets one only in proposals, which the fence judges.
- Limiting a paper (`limitToProjects`): a trail of another hidden project still stops it, as `rests_elsewhere` with no id (`heldAndVisible` knows no MSR). The contract of intake/withholding states that for a hidden project's bundle, and analysis does the same; left.
- Item 1425: nothing here is narrower, but for a proposal made in a run over an open project (`isToldOf`, by sight), below.

## Found and mended, one thing
An inclusion proposed for a trail that others are told of could be taken up "edited" into a trail of a hidden project. Whoever was told of the proposal then saw it decided (in the list of those set aside, by whom and when), with no act in the trail it was for: so there is another trail that they can't see. A proposed fact edited into an inclusion did the same. Now an edit goes into no trail of another project (`arguments_malformed`); into one of no project it may still go. No page offers such an edit (ui/subjects sends `as_proposed` alone). src/proposals.ts, one clause in the contract (99,995 bytes of 100,000), one act in trail-hidden.cases.ts. Money's type check and biome are clean.

## The writer's four choices
1. An attribution counts only for whom it is told to, `unseen` false: right (8vc2p7).
2. To propose asks no more than to read: right.
3. Setting aside is acting: right.
4. `isToldOf` by sight: narrower than item 1425 for an open project, never wider for a hidden one. It was so before; left to landing T, as the account says.

## The cases, traced by hand, none run
- money trail-hidden: all four pass by trace, mine included. `begun`: Ann is `joined` in A by her sight, the assistant has no run so its proposal has no project, and reads are all seen. Bo and Ivy are fenced, position null. The attribution: default fact is actual and paid. Resting: within [A], `hidden` true leaves [], false gives the set by `LEFT_BEHIND`.
- money-sums trail-hidden: passes by trace. Ada is `joined` in B by the case's own line; each trail has one payment, so nothing is undetermined; ratio 1 over 0.5 is "higher"; Ann sees both facts and the withheld one goes by its subject alone.
- Older: every other case that makes a set gives `focus: null` (resting, words, late-to, trail-aside, checks, detectors); sets.cases is turned where it must be (id's form, `focus_refused`, Bo's `focus: null`). `() => null` in resting and tying meets no set of a project. Worlds that answer `fenced` make no set of a project. edge/words: money has words of its own for `focus_refused`, so SAME_CONDITION stays; they differ from the shared ones, as say.test asks.

## Left
- This commit needs another reader.
- ui/subjects, as the account's "Must act" has it: who hasn't joined is offered acts that are refused, and a next trail that starts with that project.
- The entries to fold (7gkfw3, 0htwma) stand as in account-trails.md; main isn't taken in.
