# The open notices on seven slices and the case checker

22 December 2026, branch `claude/s-notices-slices`, by harvest map §6 item 354. Every open notice, 94 in all, one of them raised while this was done, was read against its package's contract and code: **83 change nothing (a), 1 changed a citation's title (b), 4 changed a contract, its words or behavior (c), 6 are left.** No notice is without a row.

**What changed**
- `slice/guides` (`xq44j7`, item 348 (e)): any contributing member could already take a guide out of the team's with a reason, but the reason stood only in the guide's history. It is now shown beside the guide with who and when, whether or not the author adopts it again. The assistant isn't given it.
- `tool/case-checker` (`bas156`, item 343): a timestamp dated on the first day an unnamed source handed the document over, or earlier, is reported (`tells_hour`). Before, it passed. The format's specification says so.
- `slice/bias`: words alone for `NotCitable` and for `3ez2qf`.
- `slice/bias`, **a defect found while reading `kernel/grammar`** (no notice): a title or reason such as `"a # b" and 'c # d' # e` threw an error in place of an answer, and so could a long reason cut within an emoji. The bundle's copy now curls the apostrophes and cuts between characters; the set keeps the words as written.
- Key lists regenerated for all eight: `slice/basis` gains `qf5gjf` (it already does it: `83qa0p` in `independentLegs`), the checker `razm7v` and `p454x5`. A check of all 422 titles cited found one stale, `ddfese`.

**Contract changes, for the coordinator to raise**

| Item | Change | Users |
|---|---|---|
| `slice/guides` `GuideShown`; `GuideWithdrawal` (new); `withdrawGuide` | `withdrawn`, required, `null` where there was none and to the assistant; the last is a comment | none in another package |
| `tool/case-checker` `TimestampFault` (new), `Difference`, `CheckerWordKey` | `tells_hour`, so one more word key, `timestamp.tells_hour` | none names them; `edge/words` when written. `slice/import` and `slice/public-read` use the package and type-check |
| `slice/bias` `SetFindingCode`, `SetFinding`, `registerWorkProducts` | comments | none names them; `slice/inquiry`, `slice/import` and `slice/case-drafts` use other items of bias |
| `slice/publication` `editionsOfFinding` | comment | `slice/public-read` (`src/pages.ts`); nothing to do |

Not a contract change: `slice/inquiry`'s contract cites the old title of `ddfese` four times (lines 328, 936, 1761, 1847) and of `3ez2qf` once (1645): its own unit's.

**Tests.** No old test was ported: the old code has none of this. Added 2 (guides 1, bias 1), extended 3 (guides 2, checker 1), dropped 0. The bias test and the checker's failed before; the guides' could not, the field being new. In the checker's, the two same-day cases that passed are now the ones reported: `bas156` changed. Passing: bias's cases 94, guides 102, case-checker 113. Dependents of the three type-check. Packages with only a comment or key list changed were not run.

**Decisions**
1. The last withdrawal stays beside a guide after it is adopted again or retired. *Tradeoff:* an old objection stays in view, against a member adopting past one they never saw. Earlier ones are in the history.
2. The assistant isn't given the reason, as it isn't given reviews. *Tradeoff:* it can't say why a guide was withdrawn; no rules check has read those words.
3. The checker judges by the earliest day of the source's receipts or, where there is none, of the hops of custody they made. *Tradeoff:* the token of a second handing over passes, as does a first one answered a day late; the format can't yet say which token it is, and the contract and the specification say so.
4. The checker reports this before the format refuses it. *Tradeoff:* until `slice/case-document` changes, a case can be made that the checker faults; none is signed (item 356 (b)).
5. `slice/network` keeps its own test of a restriction without `keptAway`, since `weeksToOpen` answers members alone and only an assistant's sight has it. *Tradeoff:* whoever opens it to the assistant must add it.

## Left open, and what each needs
- **`n16bzf2ar`, `n7cn7mg1h` (publication), `ne0gnswbs` (public-read): an edition deleted for cause** (`mtb4xp`). The other half of `t5w5rx`, an order on a whole edition reaching that edition alone, is built (`orders.ts`, case `edition`) and tested. *First, `kernel/store`:* `expunge` refuses the published scope, and `deleteFile` takes no published file. *Then publication:* an owner's signed docket entry with its ground (a court's order, or unlawful to possess); removal of the edition's text, signatures, words, namings, archives, and each file no other edition or entry carries; a stamp that keeps number, fingerprint and ground; what `verifyEdition`, `editionAsSigned`, `editionsNaming`, `findingAt`, `caseFileOf` and the next edition's `previous` answer of one; a marker in an export; and the warning that copies elsewhere aren't reached. *Then public-read:* the page, case list, feed, finding, seals and fingerprint of a deleted edition, and a file asked for by its address. One question for that unit: whether the same file in another edition goes too when the ground is that it is unlawful to possess.
- **`nkt286x8g` (checker, `bas156`):** the rest waits for `slice/case-document`'s format: `earlierTimestamp`, the check `hour_told`, and which token is the day-end one (`../contracts/unnamed-source-time.md`). Then the checker repeats what the case says of an earlier timestamp, and the specification says what a day-end token proves.
- **`n2yk071w2`, `ntz0e3kt2` (checker, `p454x5`, `razm7v`):** the keys are taken; the check waits for `RowExtract` in `slice/content` and `slice/case-document` (`../contracts/registers.md`).

No question for Bob, and none technical beyond the one above.

## Every notice
Reasons used more than once. **Ops:** the new context `away` reaches no op, and every write here is in an op, or takes no context; what takes one outside an op only reads. **Words:** `kernel/ops`' own comment or refusal, not used here. **Tests:** used in tests alone, by calls that did not change. **Ids:** kinds are declared with four arguments, so the earlier form is slugged as the present one, as before. **Export:** only a link moved. **Alarm:** the consumers added are `slice/import`'s. **Work:** the proposals are kept team-wide, each row with its project, and shown by the call's sight, so none needs the project asked.

| Id | Package | | Why |
|---|---|---|---|
| nr9r5a6zk | basis | (a) | What stays open is the checks and the format, not the grading method |
| n7y4rrnhr | seal-format | (a) | Ids; `opening.ts` slugs the kind as the value is, so both forms are read |
| n9h75085p | seal-format | (a) | The same |
| npq3w9mea | seal-format | (a) | Standing intent's ids; a project's is opaque as before |
| n5va5nv5n | bias | (c) | Words: the comment of `registerWorkProducts` now says a question's own conclusion owes nothing |
| n8zjjp3sh | bias | (a) | Ids; `BIAS_SET_ID` is only declared |
| naqj9se4c | bias | (a) | Ids (`limits.ts`) |
| njcjr10m5 | bias | (a) | Ids |
| nk3dvbs3g | bias | (a) | A set is limited to its one project, and `keptAway` shares none with `projects` (`state.ts`, `sees`) |
| n9q7eavet | bias | (a) | `19f91f`: prints no case |
| n58kvtt0g | bias | (a) | `askRun` refuses `not_a_member` where there is no session, before it asks |
| n60e9zhkc | bias | (a) | `SetFinding` takes it whole; its words are changed under nd3ewgpfj |
| n690gfsb7 | bias | (a) | Words |
| n6kwsbg7z | bias | (a) | Words |
| n8vafnvnk | bias | (a) | Tests; writes only in ops |
| n8yne2wq1 | bias | (a) | Reads the five kinds of phrase alone (`wording.ts`) |
| n92ckm062 | bias | (a) | `isMember` asks for a session too |
| nce5w5y1n | bias | (a) | Ops, once the key of positions is drawn as a set is made (V5): before, the feeds could write it |
| nd3ewgpfj | bias | (c) | Words: `heldFor` was already passed on (`judge.ts`); the contract now says what it may be |
| npv1s9jtp | bias | (a) | Asked only in acts |
| nr3cbkbyj | bias | (a) | Only asks whether there is one |
| nv2d6aafp | bias | (a) | Tests |
| nxrq46k4k | bias | (a) | Words |
| na5qgx54g | bias | (a) | Export |
| ngcrnsw94 | bias | (a) | Export |
| n2nk4rs6w | bias | (a) | Standing intent's ids |
| nacftqs8n | bias | (a) | Work |
| nwdkggkeg | bias | (a) | Work |
| nwv9wdhqn | bias | (a) | Work |
| n5wqenax8 | bias | (a) | Alarm |
| ns9d4fawg | bias | (a) | A sentence added to `ENTITY_ID`'s comment, by a merge not in this branch; bias only reads ids of the kind |
| nh8g7g0a6 | network | (a) | Tests |
| njer8x4cr | network | (a) | Tests |
| nqjq2ka72 | network | (a) | Decision 5 (`reads.ts`, `weeksToOpen`) |
| nrv4gkrqz | network | (a) | The same (`seesChange`) |
| nd9r8f6ab | network | (a) | Asks publication of each naming whether it is withheld; one no longer named opens nothing (`open.ts`, `names`) |
| n18z25996 | network | (a) | Tests |
| n8qd13pms | network | (a) | Ops; `weeksToOpen` only reads |
| nmrymra8s | network | (a) | Tests |
| nx8a8dg0f | network | (a) | Tests |
| n1rbn8d4e | network | (a) | Export |
| na4jgjtw4 | network | (a) | Alarm; its own weekly seal is listed as before |
| n4hbnnmdz | publication | (b) | Title, in three places, and the comment beside it |
| n6f0n0yf9 | publication | (a) | Ids; `CASE_KIND` is only declared |
| n78cv5r6k | publication | (a) | Ids; no earlier form |
| nrxze3vrk | publication | (a) | Ids |
| n16bzf2ar | publication | left | An edition deleted for cause |
| n7cn7mg1h | publication | left | The same; the half on a whole edition is built |
| n3fw6byrf | publication | (a) | Tests |
| nap64am0k | publication | (a) | Tests |
| ng36wza85 | publication | (a) | Tests |
| nkdjfj40w | publication | (a) | Tests |
| nkh287fbg | publication | (a) | Holds the published files alone |
| nz3r51a4g | publication | (a) | Ops; an edition or entry is verified through the op `keyStanding`, which one away is refused, and `publishEdition` takes nothing unverified |
| ndhg2z2t2 | publication | (a) | Export |
| n398dj4wc | publication | (a) | `start.ts` refuses every kind but `published`, the new one too |
| ns610tk33 | publication | (a) | Alarm |
| n4qsf220h | public-read | (a) | Ids (`paths.ts`) |
| ngnrsgj43 | public-read | (a) | Ids; a question's id is read in every form |
| njs7591zy | public-read | (a) | Reads `administers` alone |
| nwy2khyt0 | public-read | (a) | `19f91f`: `FeedWords` are the edge's, and a case's title goes in as a value |
| ne0gnswbs | public-read | left | An edition deleted for cause |
| n1gxvxrm1 | public-read | (a) | Tests |
| n7fa672ce | public-read | (a) | Words |
| ndzfgdz6f | public-read | (a) | Words |
| ne5e8hrfa | public-read | (a) | Words |
| nkm5jxk3w | public-read | (a) | Words |
| nne43vseh | public-read | (a) | Ops; `showMatterStake` takes no context |
| nqxbks71k | public-read | (a) | Tests |
| nvntwm9r0 | public-read | (a) | Words |
| nz280skds | public-read | (a) | Tests |
| nzrg12kpw | public-read | (a) | Words |
| n0jt9hf6f | public-read | (a) | Export |
| nqn19fnfg | public-read | (a) | Alarm; rechecking the domain is listed as before |
| nj9fd64xd | guides | (c) | With the next |
| ny2w6a4y7 | guides | (c) | The reason was not shown beside the guide |
| n1r3qyk8w | guides | (a) | Words |
| n34zp1aqe | guides | (a) | Words |
| n8a93hmw5 | guides | (a) | Words |
| nf9gv75gs | guides | (a) | Tests |
| nmej29154 | guides | (a) | Ops; every item that takes a context is one |
| nn2y3hmc8 | guides | (a) | Words |
| ny3rngktn | guides | (a) | Tests |
| ny72qjwf5 | guides | (a) | Words |
| nf907k3fd | guides | (a) | Export |
| n441p4qff | guides | (a) | Work |
| nmkgktzgp | guides | (a) | Work |
| nwhdqwr3c | guides | (a) | Work |
| nkt286x8g | case-checker | left | Part built; the rest waits for the format |
| n3hfd887j | case-checker | (a) | `19f91f`: a case is already printed in its format's words, by `fixedWords` |
| n2yk071w2 | case-checker | left | Key taken; no case carries a register's row yet |
| ntz0e3kt2 | case-checker | left | The same |
| nwajjkmjj | case-checker | (a) | A case's and a project's ids are opaque as before |
| nc2ra61z0 | case-checker | (a) | Holds every version published; version 1 is still the only one |

## Fixes
After the blind verification (`notices-slices-verify.md`): 8 fixed, 0 rejected. Contract changes: the comment of `TimestampFault` alone, which no other package names.

| Id | | Why |
|---|---|---|
| V1 | fixed | With no receipt, a token is judged by the earliest day of the custody hops whose maker is withheld, never of another's; the contract and the specification say so. The second case is stated as a limit and not faulted: a day-end token of the 4th may be dated the 8th where the source came again that day, so a fault could accuse a sound case |
| V2 | fixed | The contract and the specification say that a later day doesn't prove which timestamp it is, and why |
| V3 | fixed | Tested: several receipts out of order; none, with hops of the source and of another; no day at all |
| V4 | fixed | `trshaz` cited at the fault, the judgment and the test; `fj0ceq` at the fault and the judgment, whose limit it is |
| V5 | fixed | The key is drawn in the act that makes a set, without which no row a position names exists; both feeds now only read. Tested by counting the rows written |
| V6 | fixed | Tested: `not_citable_yet` and `observation_withdrawn` each reach the finding as `heldFor` |
| V7 | fixed | The table corrected as found; checked again by grep |
| V8 | fixed | A page measures each guide as it is answered, with its reviews and withdrawal; so do the other pages of the package. Tested with thirty guides that fit alone and not with their reviews |

The packages changed, bias, guides and the checker, type-check and pass; no contract's types changed, so no dependent was checked.

## On landing

22 December 2026. `main` merged in with no conflict and no package changed on both sides, so no test was run again here; the whole tree type-checks, the eight packages have no stale citation, and `ci` runs the tests. The blind check's one finding on the table of contract changes (V7) and its one on a row of the notices (V5) are both answered above; the 88 notices of rows (a), (b) and (c) are closed by this pull request, and the 6 marked left stay open.

**Not made here:** the two old titles in `slice/inquiry`'s contract. Both entries changed in substance, not only in title: `ddfese` now lets a published finding be divided once it is reopened, and `3ez2qf` now says who owes a shared question's bias debt. The contract's text has to be read against them, so they stay with that package's own open notices.

## Text for harvest map §6

> **The open notices on seven slices and the case checker** (22 December 2026, decided by the session under Bob's delegation, items 208 and 243; `../engineering/slices/below/notices-slices-port.md`). It carries out part of item 354. Of 94 notices, 88 are met and 6 wait: three for the deletion of a published edition for cause, which starts in `kernel/store`, and three for the case format. (a) *The last withdrawal of a guide from the team's, with who, when and why, stays beside the guide after it is adopted again or retired* (item 348 (e)). *Tradeoff:* an old objection stays in view, against a member adopting past one they never saw. (b) *The assistant isn't given that reason,* as it isn't given reviews. *Tradeoff:* it can't say why a guide was withdrawn, against words no rules check has read. (c) *The checker reports a timestamp dated on the first day an unnamed source handed the document over, or earlier; where there is no receipt, the day is that of the source's own hops of custody* (item 343). *Tradeoff:* the token of a second handing over, or of a first one answered a day late, passes, and the contract and the specification say so; a stricter rule could accuse a sound case. (d) *The checker reports this before the case format refuses it.* *Tradeoff:* until `slice/case-document` changes, a case can be made that the checker faults; none is signed. (e) *`slice/network` keeps its own test of a restriction without asking what is kept away from an assistant,* since it answers members alone. *Tradeoff:* whoever opens it to the assistant must add that.
