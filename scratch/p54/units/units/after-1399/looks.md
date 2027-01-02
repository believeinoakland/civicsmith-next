# The looks and the comments of section 6, settled by reading

Read on `claude/br-joint-1396-c` at bece97eafe (`/home/user/br-joint-1396-c`). Nothing was run, changed, closed or raised. File names are those under `packages/`. "Left" is out of 100,000 bytes.

**In short.** 13 looks (11, and 2 by reading), none a flaw: nothing to do 10 (`n47q82fds`, `necckm37d`, `ng31cwckv`, `n000ne8jx`, `n26752yt2`, `nmwvjr056`, `nxvze7e2v`, `n6n9adgaq`, `n3mqzgr3y`, `nncybwsgb`), a comment 2 (`nbazc03t2`, `nms45spe3`), waits 1. The 19 on holds: exact words below, all fit, and **`comments.patch`** (`S/p19/looks/comments.patch`) holds them all, with the two beside them; `git apply --check` takes it on this tree. One possible flaw was seen beside them (part D).

## A. The looks

| Notice | What is to be looked at | What is so in the code | Answer |
|---|---|---|---|
| `n47q82fds` obligation-forms, `0f52ww` | an occurrence whose source can't be told to have been in force, because an event behind it was withdrawn, isn't overdue or met late but undetermined | `substrate/obligations/src/occurrences.ts:946-950, 967-970` does so, reason `event_withdrawn`; `obligation-forms/contract.ts:397-403` (`UndeterminedReason`) says it whole | **Nothing to do.** "The code reads `undetermined` with `event_withdrawn`, and `UndeterminedReason` says when and why." If the contract is opened for something else (38,163 left): in `Occurrence`, line 573, "say, overdue too," may become "say, overdue too (but see `event_withdrawn`),". |
| `nbazc03t2` provenance, `y0cd3w` | what a member says they made or got in person raises no task | `kernel/provenance/src/receipts.ts:311` still writes a raised row for it; the one reader passes it over: `ui/feed/src/tasks.ts:353-360, 376` (`isOwnRecord`), and `ui/feed/contract.ts:317-318` says so. So no task is made | **A comment**, `kernel/provenance/contract.ts:1144` (part B, provenance), since it says that the queue is read "to create each task". It goes in with `nqq16ja2k`, so it makes no suite more due |
| `nms45spe3` provenance, `q9dbj2` | the same, at the moment of capture; what a member was handed, sent or downloaded is asked about | the same lines; only the route `in_person` is passed over, and what was handed in comes by another route | **The same comment closes it** |
| `necckm37d` ops, `ne7r9a` | an act that answers item by item and did none has no receipt | `kernel/ops/src/dispatch.ts:193-207` answers the envelope (`written`, `by`, `at`) with each item's refusal in `written`. What a member is shown as a receipt is the shell's: `ui/shell/src/acts.ts:158-170, 867` (`didNone`) | **Nothing to do.** "The answer holds each item's refusal, and the shell, which shows the receipt, tells none where every item was refused." |
| `ng31cwckv` store, `5871np` | cover names locked in a complete copy; ties, contacts, standing questions, reminders, security tools, and the cover of somebody only proposed in neither | The site is the class `never` (`kernel/store/contract.ts:283-288`), which is right as it stands. The covers are a table of the class `leaves_locked`, the proposed ones of `never` (`kernel/members/src/tables.ts:100, 189-194`) | **Nothing to do.** "The class `never` does what it says; which table has which class is its owner's." 3 bytes left. If store is opened for something else, `LeavesLocked` (line 289) forgets the covers: "The table's rows are a source's, or words that may name whoever gave the team something:" may become "The table's rows tell of a source, of who gave something, or whose a cover name is:" (shorter) |
| `nmt8535jd` inbox, `zs1b3b` | an office that gave a paper is named as its giver and is no source; and names and web addresses in which a street address or telephone number stands aren't given outside | Giver: a source is made for `someone_new` alone (`intake/sources/src/givers.ts:76`), an office is kept by its name (`sources/contract.ts:401-404`). Inbox itself holds nothing of an office, but `inbox/contract.ts:961` says "one for each giver a member states" | **Waits for 1402** for the entry's last paragraph, on addresses and telephone numbers: no words written. For the giver a comment (part B, inbox), which goes in with `nepm8s8b6`. Inbox gives no name or address outside the team, so nothing else of the entry is its own |
| `n000ne8jx` plans, `h9ewz1` | a matter whose breach, or only cure, goes by a withdrawn event reads undetermined, in a closed plan's copy too; an ended escalation stays ended where the event is only the cure's | `slice/plans/src/done.ts:70-74, 153-161`: `reads` withheld gives `undetermined`; `cure` untold does, unless the word is `ended`. `src/sight.ts:206-211`; the closed plan's copy by `src/stands.ts:203-226` | **Nothing to do.** "`standsOf` and the copy at closing do so; a cure whose event was withdrawn is what the call may not see." 6 bytes left. If opened for something else, line 497: "but for a cure" may become "save a hidden cure" (4 bytes) |
| `n26752yt2` public-docket, `8ja28f` | the public entry of a response or statement filed as contesting says that the team filed it so, as its word; of a reaction nothing | `slice/public-docket/contract.ts:614-620, 636, 650`; `src/entry-format.ts:55, 110, 119, 126`, and `reaction` has no such field (129-136); written by `slice/docket-signing/src/prepare.ts:291` | **Nothing to do.** "`FILED_AS_CONTESTING` and its contract already say all of it." |
| `nmwvjr056` members, `x29w33` | the founder has no cover; covers put back or given, never in place of another; refused where taken; the member told; an invitation isn't checked | `kernel/members/contract.ts:17-25, 654-660, 1069-1075`; `src/covers.ts:122-128` (put back), `174-200` (given), `216-240` (told); `inviteMember` checks nothing (`src/members.ts:335-350`) | **Nothing to do.** "The rule on covers, `membersLocked` and `giveCover` say it, and the code does it." |
| `nxvze7e2v` export, `5871np` | as `ng31cwckv`: what each kind of copy leaves out, and says so | `slice/export/contract.ts:346-372` and `src/lacks.ts:8, 19-36`: `cover_names` of a reduced copy, and the five of members' own of both | **Nothing to do.** "`LacksCode` and `COPY_LACKS` name them all; the cover of somebody only proposed is in a table of the class `never`, which the manifest names as it does every such table." |
| `n6n9adgaq` restore, `5871np` | as above, as a copy is put back; a proposal of somebody to invite is over | restore shows what the copy says it lacks (`slice/restore/contract.ts:222-247`, `lacks`); the covers come back, and such a proposal ends, by `kernel/members/src/covers.ts:58, 122-128` | **Nothing to do.** "Restore passes on what the copy states, and members ends the proposal." |
| `n3mqzgr3y` import-keeping, `5qbxm3` | what follows a document goes the way that it went | `slice/import-keeping/src/removing.ts:289-291` asks with `follows`; the contract says only "or the refusal" (1085, 1319, 1336, 1363) | **Nothing to do.** "The code follows the document, and the contract never told the old rule." Only the code's own remark at `src/removing.ts:276-277` is old ("where a litigation hold placed since stops that, asks again") |
| `nncybwsgb` calendar, `5qbxm3` | the same | `substrate/calendar/src/expunged.ts:132-154` goes by `whenExpunged` of `kernel/passages` (`src/expunged.ts:303-310`, `follows`); `src/untold.ts:63` asks the whole team, and a locked copy stays | **Nothing to do.** "All of it follows the document, and the contract tells of no refusal." |

Not among these, since others open them: `nc4gch47k` (d) and `nf9ghac3k` (a, c).

## B. The comments: exact words

**Why the old words are untrue.** `askHold` has been `askHoldOf` since locks are registered (`kernel/store/src/holds.ts:102-145`, `app/plane/src/compose.ts:2937`): "a hold stands" is answered only where the judge says `covered` (`slice/litigation-holds/src/judge.ts:105-117`). What is asked over the whole team is never `covered`: it goes, and a locked copy stays; only holds that can't be read refuse it. So "while any hold stands it is refused" is wrong in all 19, and "the tombstone saying that a hold stood" holds only of what is covered, so it is dropped.

Each sentence points to `slice/litigation-holds`, "what is covered, and what is locked", as question 7 proposes. What is the package's own stays beside it: of what the hold is asked. The feeds (`...ExpungedUnderHold`) stay as they are, as in the packages that were mended before. **Line numbers are those of the tree as it is, before any of these goes in.** A replaced sentence may begin in the middle of a line; the patch has the line breaks.

### `slice/standing-acts` (`n5gevjac4`)

`packages/slice/standing-acts/contract.ts`. Left now 16,250; with this 16,224.

- **lines 1041 to 1042**
  - old: ````but a hold keeps it, it stays until no hold stands in the team, and nothing says so.````
  - new: ````but the holds can't be read, it stays until no hold stands in the team, and nothing says so.````
- **lines 1058 to 1062**
  - old: ````While a litigation hold stands, or it cannot be told, the confidential ground is refused: a hold on the act, or on the project of a proposal or a declining, and any hold in the team for what belongs to no project, a watch or a request for the team at large among it, and for an AI's own words in a proposal that no member made theirs, with why it was set aside. The other grounds proceed, the tombstone saying that a hold stood; a lawful demand only of a kind an active profile lists.````
  - new: ````What a litigation hold does to the confidential ground `slice/litigation-holds` says ("what is covered, and what is locked"). It is asked of the act, or of the project of a proposal or a declining; and of any in the team for what belongs to no project, a watch or a request for the team at large among it, and for an AI's own words in a proposal that no member made theirs, with why it was set aside. The other grounds proceed; a lawful demand only of a kind an active profile lists.````
- **line 1124**
  - old: ````they go by themselves, or stay by such a hold, which nothing says.````
  - new: ````they go by themselves, or stay where the holds can't be read, which nothing says.````

### `slice/following` (`nz2qgyrmp`)

`packages/slice/following/contract.ts`. Left now 33,611; with this 33,582.

- **lines 20 to 22**
  - old: ````the words of an AI's that are left go for good, with why one was set aside, by a litigation hold on anything in the team: one that was those words goes whole.````
  - new: ````the words of an AI's that are left go the way that it went, for good or into a locked copy, with why one was set aside: one that was those words goes whole.````
- **lines 633 to 639**
  - old: ````While a litigation hold stands, or it cannot be told, the confidential ground is refused: a hold on the follow, or on the project of a proposal, and any hold in the team for what belongs to no project, a follow for the team at large among it, and for an AI's own words that no member made theirs, with why such a proposal was set aside, whether they are named or lie beneath a follow. Where the caller isn't told all of that, it stays by itself, and nothing says so; it goes for good once no hold stands (`LeftWordsTaker` of `kernel/work`). The other grounds proceed, the tombstone saying that a hold stood; a lawful demand````
  - new: ````What a litigation hold does to the confidential ground `slice/litigation-holds` says ("what is covered, and what is locked"). It is asked of the follow, or of the project of a proposal; and of any in the team for what belongs to no project, a follow for the team at large among it, and for an AI's own words that no member made theirs, with why such a proposal was set aside, whether they are named or lie beneath a follow. Where the caller isn't told all of that and the holds can't be read, it stays by itself, and nothing says so; it goes for good once no hold stands (`LeftWordsTaker` of `kernel/work`). The other grounds proceed; a lawful demand````

### `substrate/organisations` (`nd472nkfm`)

`packages/substrate/organisations/contract.ts`. Left now 25,947; with this 25,880.

- **lines 1132 to 1135**
  - old: ````so the hold asked is any in place: while one is, or it cannot be told, the confidential ground is refused, and the other three proceed with that recorded on the tombstone, which `linesExpungedUnderHold` tells the package that keeps the holds, for those owed word of it: this act tells no one.````
  - new: ````so the hold asked is any in place. What a litigation hold does to the confidential ground `slice/litigation-holds` says ("what is covered, and what is locked"); the other three proceed. What was answered is recorded on the tombstone, and `linesExpungedUnderHold` tells it the package that keeps the holds, for those owed word of it: this act tells no one.````

### `kernel/provenance` (`nqq16ja2k`, `nbazc03t2`, `nms45spe3`)

`packages/kernel/provenance/contract.ts`. Left now 2,256; with this 2,083.

- **lines 835 to 836** (`nqq16ja2k`)
  - old: ````The longer address is destroyed as an expunging on the confidential ground destroys, so while a hold stands, or it cannot be told whether one does, it is refused; and it is made````
  - new: ````The longer address is destroyed as an expunging on the confidential ground destroys, so a hold does to it what `slice/litigation-holds` says ("what is covered, and what is locked"); and it is made````
- **lines 1205 to 1206** (`nqq16ja2k`)
  - old: ````Under a hold, or where it cannot be told whether one stands, the confidential ground is refused; the other three proceed, and each tombstone````
  - new: ````What a litigation hold does to the confidential ground `slice/litigation-holds` says ("what is covered, and what is locked"); the other three proceed, and each tombstone````
- **lines 1144 to 1145** (`nbazc03t2`, `nms45spe3`)
  - old: ````This is the queue the task inbox reads to create each task; a reader keeps its own position.````
  - new: ````This is the queue the task inbox reads to create each task, but for a receipt of the route `in_person`, which raises none: what a member made or got themself nobody issued. A reader keeps its own position.````

### `substrate/people` (`nqpvcpgcg`)

`packages/substrate/people/contract.ts`. Left now 49,628; with this 49,561.

- **lines 724 to 726**
  - old: ````so the hold asked is any in place: while one is, or it cannot be told, the confidential ground is refused, and the other three proceed with that recorded on the tombstone, which `peopleExpungedUnderHold` tells the package that keeps the holds: this act tells no one.````
  - new: ````so the hold asked is any in place. What a litigation hold does to the confidential ground `slice/litigation-holds` says ("what is covered, and what is locked"); the other three proceed. What was answered is recorded on the tombstone, and `peopleExpungedUnderHold` tells it the package that keeps the holds: this act tells no one.````

### `slice/looks` (`nmhpetam8`)

`packages/slice/looks/contract.ts`. Left now 7,927; with this 7,762.

- **lines 696 to 697**
  - old: ````The longer address is destroyed as an expunging on the confidential ground destroys, so while a hold stands, or it cannot be told whether one does, it is refused; and it is made````
  - new: ````The longer address is destroyed as an expunging on the confidential ground destroys, so a hold does to it what `slice/litigation-holds` says ("what is covered, and what is locked"); and it is made````
- **lines 1131 to 1132**
  - old: ````so the litigation hold is asked of the whole store: while any stands, or it cannot be told, the confidential ground is refused for a lead or a look.````
  - new: ````so the litigation hold is asked of the whole store, and of a lead that its author never shared as of what is theirs alone. What it does to the confidential ground `slice/litigation-holds` says ("what is covered, and what is locked").````
- **lines 1137 to 1138**
  - old: ````words a hold keeps stay, and the answer does not say so.````
  - new: ````where the holds can't be read the words stay, and the answer does not say so.````
- **lines 1165 to 1166**
  - old: ````While a hold stands, or it cannot be told, the confidential ground is refused. It tells no one:````
  - new: ````Where the answer given is that a hold covers it, or can't be told, the confidential ground is refused. It tells no one:````

### `slice/understanding` (`nj4qdzjjp`)

`packages/slice/understanding/contract.ts`. Left now 5,636; with this 5,515.

- **lines 35 to 36**
  - old: ````the words of an AI's that are left go for good, with why one was set aside, by a litigation hold on anything in the team.````
  - new: ````the words of an AI's that are left go the way that it went, for good or into a locked copy, with why one was set aside.````
- **lines 297 to 298**
  - old: ````Where it was confidential and a litigation hold stands by then, the removal waits for the hold's release.````
  - new: ````They go the way that the document went, for good or locked (`slice/litigation-holds`, "what is covered, and what is locked").````
- **lines 1339 to 1341**
  - old: ````While a litigation hold stands the confidential ground waits, and the other three go on: a hold on the project, where all that is named was made for one project, and otherwise any in the team, as for an AI's own words that no member made theirs, and why such a proposal was set aside.````
  - new: ````What a litigation hold does to the confidential ground `slice/litigation-holds` says ("what is covered, and what is locked"); the other three go on. It is asked of the project, where all that is named was made for one project, and otherwise of any in the team, as for an AI's own words that no member made theirs, and why such a proposal was set aside.````
- **line 1351**
  - old: ````that there was nothing there, or that a hold keeps the words, is not told,````
  - new: ````that there was nothing there, that a locked copy stays, or that the holds can't be read, is not told,````

### `slice/wizard-scripts` (`nj23j4xdy`)

`packages/slice/wizard-scripts/contract.ts`. Left now 51,863; with this 51,806.

- **lines 754 to 755**
  - old: ````While a litigation hold stands, on anything in the team or, for a proposal kept to a project whose words are a member's, on that project, or it can't be told, the confidential ground is refused; a lawful demand````
  - new: ````What a litigation hold does to the confidential ground `slice/litigation-holds` says ("what is covered, and what is locked"); it is asked of anything in the team or, for a proposal kept to a project whose words are a member's, of that project. A lawful demand````

### `slice/aspirations` (`nvjcmppzf`)

`packages/slice/aspirations/contract.ts`. Left now 57,816; with this 57,744.

- **lines 693 to 694**
  - old: ````While a litigation hold stands the confidential ground waits, and the other three go on: a hold on the project, where all that is named was done for one project, and otherwise any in the team.````
  - new: ````What a litigation hold does to the confidential ground `slice/litigation-holds` says ("what is covered, and what is locked"); the other three go on. It is asked of the project, where all that is named was done for one project, and otherwise of any in the team.````

### `slice/plan-replies` (`nn8pydjcq`)

`packages/slice/plan-replies/contract.ts`. Left now 62,422; with this 62,369.

- **lines 478 to 481**
  - old: ````A litigation hold is asked of the proposal's plan, and counts as it does there; but an AI's proposal goes by any hold in the team, since its words may rest on anything: the confidential ground waits for each, and the other three go on, with that recorded and told (`optionWordsExpungedUnderHold`).````
  - new: ````A litigation hold is asked of the proposal's plan, and for an AI's proposal of any in the team too, since its words may rest on anything. What it does to the confidential ground `slice/litigation-holds` says ("what is covered, and what is locked"); the other three go on, with what was answered recorded and told (`optionWordsExpungedUnderHold`).````

### `intake/inbox` (`nepm8s8b6`, `nmt8535jd`)

`packages/intake/inbox/contract.ts`. Left now 24,662; with this 24,531.

- **lines 860 to 861** (`nepm8s8b6`)
  - old: ````whether a litigation hold stood; and what still holds````
  - new: ````whether a litigation hold covered it, or none could be asked; and what still holds````
- **lines 881 to 883** (`nepm8s8b6`)
  - old: ````While any litigation hold stands in the team, or none can be asked about (`kernel/store`'s `askHold`, of the whole store, since a hold cannot be matched to an inbox item), the confidential ground is refused; the other three proceed and record it, a lawful demand````
  - new: ````What a litigation hold does to the confidential ground `slice/litigation-holds` says ("what is covered, and what is locked"); it is asked of the whole store (`kernel/store`'s `askHold`), since a hold cannot be matched to an inbox item. The other three proceed and record what was answered, a lawful demand````
- **lines 961 to 962** (`nmt8535jd`)
  - old: ````and one for each giver a member states (`recordGiver` of `intake/sources`).````
  - new: ````and one for each person a member states as a giver (`recordGiver` of `intake/sources`): an office that gave something is none.````

### `slice/register-imports` (`ndjfacggf`)

`packages/slice/register-imports/contract.ts`. Left now 8,080; with this 8,004.

- **lines 1089 to 1091**
  - old: ````so any litigation hold in the team covers it: the confidential ground is then refused, and the others proceed, the mark saying that a hold stood (`registerWordsExpungedUnderHold`).````
  - new: ````so any litigation hold in the team is asked about. What it does to the confidential ground `slice/litigation-holds` says ("what is covered, and what is locked"); the others proceed, the mark keeping what was answered (`registerWordsExpungedUnderHold`).````

### `slice/contradiction` (`napz5fc8f`)

`packages/slice/contradiction/contract.ts`. Left now 6; with this 81.

- **line 23**
  - old: ````those words and that reason go for good; all else stays.````
  - new: ````those words and that reason go as it did; all else stays.````
- **lines 248 to 249**
  - old: ````Where it was confidential and a litigation hold stands by then, the removal waits for its release.````
  - new: ````All of it goes as the thing went, for good or into a locked copy.````
- **line 1152**
  - old: ````though the candidate's removal waits for a litigation hold, and until noted,````
  - new: ````before the candidate goes, and until noted,````
- **lines 1355 to 1356**
  - old: ````Under a litigation hold the confidential ground waits; of one project's own words alone that is a hold on the project, else any in the team.````
  - new: ````Of one project's own words alone a hold on it is asked, else any: `slice/litigation-holds`, "what is covered, and what is locked".````

### `slice/guides` (`nwyt7kcwj`)

`packages/slice/guides/contract.ts`. Left now 42,425; with this 42,352.

- **lines 14 to 15**
  - old: ````the text goes for good, but for one that a member made theirs, and so does why it was set aside, by a litigation hold on anything in the team.````
  - new: ````the text goes the way that it went, for good or into a locked copy, but for one that a member made theirs, and so does why it was set aside.````
- **lines 748 to 751**
  - old: ````While a litigation hold stands, or it cannot be told, the confidential ground is refused: a hold on the project for a proposal from a run over one that a member made or made theirs, any hold in the team for the rest, since they belong to no project, or rest on what an AI's run had read, as why an AI's was set aside may too. Where the caller isn't told why another set one aside, that alone stays until no hold stands,````
  - new: ````What a litigation hold does to the confidential ground `slice/litigation-holds` says ("what is covered, and what is locked"). It is asked of the project for a proposal from a run over one that a member made or made theirs, and of any in the team for the rest, since they belong to no project, or rest on what an AI's run had read, as why an AI's was set aside may too. Where the caller isn't told why another set one aside and the holds can't be read, that alone stays until no hold stands,````

### `slice/watches` (`n53mb5f2y`)

`packages/slice/watches/contract.ts`. Left now 38,666; with this 38,679.

- **lines 571 to 574**
  - old: ````While a litigation hold on the item stands, or it cannot be told, the confidential ground is refused; so it is, while any hold stands in the team, for an item that is no document and belongs to no project, an entity among them. The other grounds proceed, the tombstone saying that a hold stood; a lawful demand````
  - new: ````What a litigation hold does to the confidential ground `slice/litigation-holds` says ("what is covered, and what is locked"). It is asked of the item; and of any in the team for an item that is no document and belongs to no project, an entity among them. The other grounds proceed; a lawful demand````

### `slice/import-lens` (`nbyssmsw0`)

`packages/slice/import-lens/contract.ts`. Left now 71,855; with this 71,795.

- **lines 337 to 339**
  - old: ````A litigation hold is asked of the project whose application it is, or, of one of the team's, of any in the team: while one covers it the confidential ground waits, and the other three go on.````
  - new: ````A litigation hold is asked of the project whose application it is, or, of one of the team's, of any in the team. What it does to the confidential ground `slice/litigation-holds` says ("what is covered, and what is locked"); the other three go on.````

### `slice/import-arrivals` (`n2jwrdtrq`)

`packages/slice/import-arrivals/contract.ts`. Left now 52,293; with this 52,221.

- **lines 672 to 674**
  - old: ````No hold is asked of a project, since an imported case belongs to none: while any stands in the team the confidential ground waits, and the other three go on.````
  - new: ````No hold is asked of a project, since an imported case belongs to none, but any in the team. What it does to the confidential ground `slice/litigation-holds` says ("what is covered, and what is locked"); the other three go on.````

### `kernel/members` (`n03m4ys80`)

`packages/kernel/members/contract.ts`. Left now 5,704; with this 5,664.

- **lines 1571 to 1573**
  - old: ````While any litigation hold stands in the team, or it can't be told whether one does, the confidential ground is refused and the other three go on.````
  - new: ````Any litigation hold in the team is asked about. What it does to the confidential ground `slice/litigation-holds` says ("what is covered, and what is locked"); the other three go on.````

### `intake/sources` (`npkqtg6ta`)

`packages/intake/sources/contract.ts`. Left now 1; with this 5.

- **lines 1424 to 1426**
  - old: ````While any litigation hold stands in the team, or none can be asked about, no service can be named, since that destroys what a hold keeps, and the arrival, where it was signed in, stays lowered as it is; a mark can be taken back.````
  - new: ````A litigation hold does what `slice/litigation-holds` says, "what is covered, and what is locked". Where none can be asked about no service can be named, and the arrival, if signed in, stays lowered; a mark can be taken back.````

## C. `nz2qgyrmp`: is its fault in code mended?

**Yes, by reading.** It says that a member's own reason is destroyed at once though a hold stands elsewhere in the team. The line is there still (`slice/following/src/expunging.ts`, `proposalGone`, the branch `beneath`, by `restFor`), and asks the hold of the proposal's project alone. But the judge looks at every hold that stands in the team first, and answers `locked` for what none of them covers openly, so the store keeps the row as it was. It goes for good only where it is its owner's alone by the place and they were told of no dispute, as `5qbxm3` has it. So it is a comment now. No case of following's that shows this was looked for.

## D. Seen beside, for you to weigh (nothing raised)

**A member isn't asked whether their own thing bears on a dispute, where the package asks by `askHold`.** Possibly a flaw, weight 4; read, not run.
- *So:* a member who was told of a dispute removes, as confidential, something in a project that was theirs alone ever since. It is locked at once, without the question.
- *Cause:* `askHold` gives no ground (`kernel/store/src/holds.ts:106`), and `heard` takes a missing ground for a schedule, which asks nobody (`slice/litigation-holds/src/judge.ts:84-101, 116`). Acts of a member's that ask so over a project, or something in one: `slice/following/src/expunging.ts:247`, `slice/standing-acts/src/expunge.ts:121`, `slice/wizard-scripts/src/removing.ts:152`, `slice/guides/src/expunge.ts:180`, `slice/import-lens/src/expunge.ts:130`, `slice/watches/src/flags.ts:156`, `slice/contradiction/src/expunge.ts:228`.
- *Should:* `5qbxm3`: what only its owner ever saw is theirs to remove for good, unless they were told of a hold and say that it bears on it. Nothing is lost by it: the copy is locked and goes with the last hold.
- *Lines:* some 15, `askHoldOf(..., { over, ground: ground.ground }, ...)` in seven packages that the sweep makes due anyway. Not checked: whether their screens then put the question, and whether a ruling wants it so.

**Old words in code, not in contracts** (no notice asks for them): `slice/contradiction/src/expunge.ts:314, 339-340`, `slice/import-keeping/src/removing.ts:276-277`, `substrate/calendar/src/untold.ts:33-36`.

## E. Item 1402

Looked at each: only `nmt8535jd` rests on the older rules on addresses, by its last paragraph. The "address" in the words for `kernel/provenance`, `slice/looks` and `intake/sources` is the web address of a paid search, cut back by `pv4be6`, and no person's.

## F. Not verified

No type check, no formatter and no test was run on the patch. That the line breaks please biome isn't known (it leaves comments alone as a rule).
