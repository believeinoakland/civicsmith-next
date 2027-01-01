# U1b, third reading, and its form with item 1418 (claude/br-p1-u1, head 464763cea3, pushed)
**No test was run, the new cases neither.** Types of determinations, breach-effects, success-records and filing-facts (src and tests) and biome on what changed are clean. 1418 merged at c3cede3f2 in 9c322e539f: no conflict, none of its files changed. `pnpm install --frozen-lockfile` was needed (substrate/norm-forms is new). origin/main isn't merged in, so `canon package-keys --check` wasn't run.
SR, BE, DET, FF: slice/success-records, breach-effects, determinations, filing-facts.

## 1. Who learns what (drawn from the two diffs, the code and the contract of substrate/time)
Not blind: read-u1b-2.md, whose table stands first, and read-u1b.md were open before the table was done; account-u6-1418.md came later, by the coordinator.
W: withdrawn for bo or his project, held still by ann's hidden paper. O: seen by all. Then ann joins them.

| | O's id kept | W's id kept |
|---|---|---|
| DET page to bo | W, withdrawn, as before | **withheld** (Port B's, section 6) |
| DET `isActLost`, to judge for bo | lost, as before | **not lost: the whole record's reading counts** (Port B's) |
| Case, to ann | in no case, `event_withdrawn` | the same, by `isOtherSince` |
| Case, to bo | the same | in no case; only that something is out of his sight |
| Letter, the act's day, to bo | undetermined, as before | withheld |
| Cure by the office's letter, whose event W is | was **told as the office's own again: mended** | **told so again** (Port B's) |
| Superseding a determination made since of W by one of O | was possible: **mended** (`act_differs`) | refused, W isn't seen |
| List of successes by O, to bo | W's isn't listed | W's is withheld |

**a5371aa000:** `wentAt` right as far as it went (the earlier of file and removal; the day of a withdrawal was missing, now in). Its `isOtherSince` was wrong in one case, three events joined: it counted all attestations that the standing event holds, a lost third one's too, against those of what the project sees, so that an act the project never knew could read "withdrawn". Replaced.
**3e56983c10:** right. What was withdrawn is asked before the day, and one made since is withheld before that. No change.

## 2. What was changed
- **DET (49b9b20634):** `knewUntil` (src/spelling.ts) takes `wentAt`'s place, by `knownByEach`: of each paper the earliest of its withdrawal, its file giving way and its removal, and of these the last, by `compareInstants` (nmmpxp948). `actUntil` uses it for an act withdrawn too: with one paper withdrawn and another removed later, what was made in between stays told. `tellsOfAct` the same. `knewEvent` takes `as`; asked in the three places of account-u6-1418 (`readOn`, `runSupersede`, `drawOn`).
- **BE (470eaf14b1):** the day is asked by the id given (`dateSeen`), as U6 asked. **It changes nothing today:** every caller passes the id of `determinationLine`, which is the standing one already; and the one answer it could turn (`isDateWithheld`) is asked only where both acts are told to the call. The real fault stood beside it: `undoneNot`/`ownBy` took the hidden attestation of W, now held by O, for O's. New `isUntold`: an attestation that came by an id withdrawn for the asker tells nothing. read-u1b-2's table had this row as right ("false too"); it wasn't.
- **SR (0c628d4bef, 464763cea3):** `isOtherSince` by `knownByEach`; and `actIs` answers `counts` for an act whose papers are gone, without asking by the standing id, which may be that of another event that was withdrawn.
- **FF:** a case only.
- **Contracts:** none changed. DET 99,981 bytes, SR 57,870, BE 39,470, FF 59,096.

**On `eventIs`, where read-u6-2 and account-u6-1418 disagree:** both are half right. `as` isn't needed: each asks by the id under which the thing was kept. But the old form wasn't right either (section 1, a5371aa000), and read-u6-2's form, which compares two counts, misses a withdrawal where a paper of O's was withdrawn and its file then gave way: that one is counted on one side alone. The form taken: nothing known by the id before any joining, and a withdrawal the project could see that is one of the id's own attestations before any joining, matched by its documents and instant.

## 3. New cases (never run)
| Case | Expected |
|---|---|
| SR withdrawn-joined (2) | O's id kept: both owners as before. W's kept: ann as before; of bo only that no rule is given, so that it needn't change with Port B's answer |
| SR listed-joined, one line | bo by O after the joining: 0 |
| DET lost-since (2) | withdrawn, then removed: the later one stays untold to bo; superseding by O is `act_differs` before and after, and ann may |
| BE joined-own | `not_the_office` to bo before and after; the cure stands to ann |
| FF joined-letter | the day `undetermined` before and after, O's id kept |

Each act against its op; ids are those that the op before gave, but FF's `PREP-2026-aaaaaaaaaaaaaaaa`, copied from the older cases. Paths from packages/.
| Act | Refusals at | Passes, since |
|---|---|---|
| `holdEventFound`, `holdEvent`, `askForDate` | substrate/time src/event-found.ts:34, 75-79; events.ts:253-256; dated-facts.ts:257-269 | ann is a member and brought the paper, limited to a project of hers; `directness` defaults to direct |
| `attest`, `addParticipant` | as read-u1b-2 §3 has `attest` (event-acts.ts:326-332); `addParticipant`'s **weren't read**: the act is copied from BE event-withdrawn, third case | ann sees the event; the attestation's id is read back |
| `withdrawEvent` by bo | src/withdrawn.ts:46-55 | he sees it by the open paper or word; no source's row; a reason |
| `mergeEvents` by ann | src/event-acts.ts:718-727 | she sees both, W by the hidden paper; two events; a reason |
| `expungeDocument` | intake/withholding src/removing.ts:199-216 | ann sees it; the ground needs no more; no hold |
| `beginDetermination`, `supersede` | DET determining.ts:197-219; judging.ts:59-69 | ann sees the act. bo's are refused at 219: he sees the one made since, which isn't told to be of a withdrawn act, and O |
| `linkCure` | read-u1b-2 §3 | the letter is dated after the act; no cure stands |

- **No case:** a file that gave way, for which I found no helper in these packages' tests (by search); the two instants of one act in `actUntil`; `as` in `readOn` and `drawOn`; three events joined (`isOtherSince`); `actIs` of an act whose papers are gone.
- Least sure: in BE joined-own, that the whole record finds O among the office's events after the joining. If not, the case passes without the mend too.

## 4. Older cases held against the new form: none turns
DET joined-unknown, joined-statement, event-withdrawn-joined (2), gone-since (2), papers-gone (2), since-withdrawn, judging:524, told:435, named; BE event-withdrawn (3), cures:375, undoing; SR listed-joined, joined-unknown, joined-case, joined-cure, outcome-removed:157 and 176, rules-over:154, successes:132, withdrawn, withdrawn-since; FF event-withdrawn, gone-letter. By reading, and only as far as the changed lines reach. **Of the other cases of these four packages that withdraw or remove without joining I read none anew**; for an event never joined the new lines answer as before, but for the two instants of `actUntil`.

## 5. What read-u1b-2 left unread
- **How a figure is found** (case-judging src/stated.ts, FIGURE, `figuresIn`; filing-facts src/evidence.ts `laid`, `checked`): "£72,000" reads as GBP 72000 in the sentence and in the piece laid, so no fault; "£61,000" is in nothing that is cited, so one fault, and `lacks` names it. gone-letter 2 is as expected. How `checkSentences` itself weighs a figure (sentences.ts) I didn't read.
- **The shared helpers:** read `bring`, `limit`, `capture`, `concluded`, `canceled`, and DET's `begun`, `stating`, `determined`, as to what they call; the refusals of the ops inside them not. `published`, `placed`, `ruleOf`, `judged`, `oneOfEach` not read: the new cases call them as older ones do.

## 6. Left
1. **Port B's** (settled by the coordinator): where the LOST act's id is the one kept, DET stays at `unknown`, until substrate/time gives one answer, with the page that joins events. With it go, by the same cause: `isActLost`, BE `isWithdrawn` of the letter's event, and bo's case and letter. No second copy of `eventLost` was written.
2. **A purge alone** has no instant in the record: such an act's later determinations stay told of the line's first only. Withdrawn first and purged then is right now.
3. SR `cureWithdrawnAt` goes by the last withdrawal, not by `actUntil`: a cure linked while the project still saw the act by a second paper, removed since, stands among `apart` in a letter, so it warns too widely. Weight 4, untrue of nobody; not mended.
4. First runs, at the coordinator's word, by `pnpm -w once`: SR withdrawn-joined, listed-joined; DET lost-since; BE joined-own; FF joined-letter; and those owed before.
5. Joining with claude/br-p1, which has the same merge of c3cede3f2 (06972fefe0) and norm-answers' new `wasTold`, which DET `toldBefore` asks. No notice was raised or closed; nmmpxp948 is met here, nym3gzt75 but for point 1.

## 7. Commits that nobody but me has read
49b9b20634, 470eaf14b1, 0c628d4bef, a153f13fe9, 464763cea3, and the merge 9c322e539f. Read 470eaf14b1 first. a5371aa000 and 3e56983c10 have now been read by two.
