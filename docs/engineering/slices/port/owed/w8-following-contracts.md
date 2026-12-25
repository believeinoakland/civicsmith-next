# `w8-following-contracts`: the contracts of `slice/follow-readings`, `slice/following` and `slice/watches`, on paper

The papers are [`slice-follow-readings.ts`](../../splits/contracts/slice-follow-readings.ts), [`slice-following.ts`](../../splits/contracts/slice-following.ts), [`slice-watches.ts`](../../splits/contracts/slice-watches.ts) and, beneath them, [`found-row-changes.ts`](../../splits/contracts/found-row-changes.ts), made by script from the contract of `slice/following` as `main` has it at `e3f7cae96`. No package has changed. Sizes in bytes, formatted, and as a contract bound to its code:

| Paper | Formatted | Bound | Checkers |
|---|---|---|---|
| `slice-follow-readings.ts` | 79,585 | 81,431 | two |
| `slice-following.ts` | 62,125 | 64,482 | one |
| `slice-watches.ts` | 40,864 | 42,572 | one |
| `found-row-changes.ts` | 6,975 | 7,404 | one |

`main` has the drawing's 175 items, none more and none fewer. Each stands in exactly one paper, where it was drawn, but for `RowCounts` and `RowChanged`: they are declared in `found/row-changes`, and `slice/follow-readings` passes them on. 108 read as they did, but for the handle; 67 differ, each for a reason under "Met", because it names an item that another package declares now, or (`portalEntries`, `FollowOrder`) in its line breaks alone. 67 items are new. What stands under "Met" holds on `main` once the code has landed.

## Met

On paper, for the units that write the code to make true:

- `slice/following`, the five notices, each by the piece whose code closes it:
  - `n115fsra4` (A): `slice/following`, `expungeFollowWords` of `{ whole }`, worded as `slice/standing-acts` words it. It reaches `slice/follow-readings` (`forgetReadings`, with the requests in `intake/gathering`) and `slice/watches` (`FollowReliers.forget`) in one transaction. Who may do it and who is told: `qny0exanm`. **The log of looks isn't reached:** see "Held" below.
  - `n78qx3m7p` (B): `slice/following`, `over` in `followWordsExpungedUnderHold`; and `slice/watches`, whose feed of notes (`notesExpungedUnderHold`) has it too.
  - `nakhwgshs` (C): `slice/watches`, `SecondLook` and `MarksTold`.
  - `nvxazjeqv` (F): `slice/follow-readings`, the table at `FollowLook`, and `ReadingSettled`, by which the change is told.
  - `npsqh258p` (K): `slice/following`, `acceptFollow`, worded as `acceptStanding` of `slice/sweeps` is.
- `following-build.md`, the rest of A to M: D in `expungeFollowWords`; E in `FollowReading` and `followLooks`; G in `NotRead`, `PolicyOver`, `PolicyStands`, `policyWatches`; H in the three `..._PACKAGE`; I, J, L in `IdentifierUnnamed`, `giveReading`, `NotRead`; M in the flags (`2aj7dr`).
- Its tables, each with the package that holds the fact: T1 and T2 at `FollowState` of `slice/following`; T3 at `FollowReading` and `FollowMove`, T4 and T5 at `FollowLook`, T6 at `ReadingsTold` and `TurnsPassed` of `slice/follow-readings`; T7 at `WatchLink`; T8 at `FollowProposal`, `SecondLook` and `PortalEntry`. What a copy put back knows: the three rebuilds and the three `..._PACKAGE`.
- Its four points "to be settled before code":
  - a team-wide bundle restricted to a project is deleted as any other by a caller who sees it, and its restriction then stands for good; `wholeRestriction` and `focusOf` still answer of it, and its owner may then expunge its history, all in one transaction (`deleteBundle`, `expungeHistory` of `kernel/record`). So `followHistory` can tell who could see it;
  - that a policy ended: `normsChangedAfter`, and `inForce` for the day at each turn (`FollowUpkeepConsumer`);
  - `requestsEnded` gives an order whose act is gone once, as `refused`, and one that was forgotten never (`forgetReadings`);
  - a text that will never come is judged `not_readable` (`FollowLook`, `RowsUnread`).
- `w4-capture-users-watch`, `w4-capture-contracts`: `armReadings` calls `armCapture` once a transaction with `forgetRequestsUnder` has committed. A stop of our own is `stopped_here` and never a failure of the source. A source gone back to an earlier text is a change, also where only an archive shows it.
- `w6-acquisition-contracts`: `undetermined` is never a confirmation nor "unchanged", is compared anew, and flags what cites the document once for each such version (`FollowJudged`, `FollowWrote`). `text` for `readingsAfter`; `acquiring` stays for `textStatesOf`; `compareCaptures` is asked by `call`, so `interpreting` isn't needed.
- `w4-norms-contracts`: `portionsOf`, by the handle of norms that `FollowingStart` has. No second one.
- `slice/following`, "Watching and flagging several at once": **not written.** `yjtmcf` and `2aj7dr` speak of *an* item, a note is written about one, and `crnvxr` lists "Watch" and "Flag" among its acts without saying of how many. A screen can call the act once for each item picked. The row can go.
- `slice/registers`, `slice/following`, `slice/operations`, "Nine citations of `rrsk3k`": `slice/following`'s share.
- `slice/plans`, C2: `WatchLink.matters` leaves out what the call can't see, by `PlanReader.mattersSeen`; a link that serves nothing else is shown to it nowhere.
- Item 556 (`j69h1r`): each package says which of its tables travel. None is a source's.
- `p16-refusal-facts`: `IdentifierUnnamed`, `KeyMalformed`, `PortalMalformed`, `NoteMalformed` and `RowsUnread` tell a size and its bound, and a portal which list. `AsksByName` tells no name: the registry may hold it out of the caller's sight.

Points on which the contract was silent, or said otherwise than the canon:

- `m3nb22`, "relied on". `main` tells whoever sees a watch that another plan or project relies on it, one they can't see included. So a hidden project's link changes what an outsider reads. `reliedOn`, `watch_relied_on`, the question and its item now count only what the call may see. See "Asked of Bob".
- `9jg1bq`, a removal: an archive's copy confirms none and undoes none. An answer that the address is gone is an answer: it never counts as failing (`ReadingsTold`), and is told as a removal alone.
- `e7asd4`, a reading under way as its follow is changed or set going again: a body's is cut, any other goes on by what the follow now says (`FollowMove`).
- `8ghvb1`, a file held from use that is served again: held from use still, never `unchanged` (`FollowLook`).
- `xrm1nx`, a copy given while a look waits: the copy is judged first, and the look against it (`NotLater`).
- `19f91f`: what is taken up for another project is refused `other_project`, a code of its own, since `project_unknown` says that none is held or seen (`acceptFollow`).
- `xjs68v`: a link's question passes on once its member may no longer see the link, the matters it serves among it; and an answer that a stop left half done is found again by what its watch's owner shows (`answerWatchQuestion`).

## Owed by others

- `slice/action`, then `slice/litigation-holds`: `holdCheck` answers that a hold stands, while any stands in the team, of a bundle that belongs to no project and is neither a document nor an action (`nzpr2d8jd`; `action-build.md`, C1). By that alone a follow or a flagged item of no project is kept. `RemovedUnderHold` takes `over`.
- `intake/gathering`, on `claude/w4-gathering` and `claude/w4-capture-pieces`, before it lands: the comment of `forgetRequestsUnder` says that what the log of looks keeps under the act is "`forgetLookWords`' of `slice/looks`, called in the same transaction". By item 624 nobody calls it for a standing act or a follow. It should read: "What the log of looks keeps under the act stays too, each row with the address that was asked." The paper says the same, and goes as the package lands.
- `slice/sweeps`, as its code is written: `acceptStanding` refuses another project `project_unknown`, which says something false of one the caller sees. It takes a code of its own, as `acceptFollow` has (`other_project`).
- `slice/find`: `Marks.flagged` gets `readonly note: string | null` and `readonly expunged: { readonly by: Actor; readonly at: Instant; readonly ground: ExpungeGround["ground"] } | null`, as `MarksTold` has them; the comment of `registerMarks` names `slice/watches`. **Before the landing.**
- `ui/find`: `src/find-browse.ts` shows of a note that is `null` that it was expunged, by whom, when and on what ground, in place of an empty one. With `slice/find`.
- `slice/registers`: no line of its code changes. Its start keeps `following: Following`, since the act of following stays there, and its slot is filled by the root. Its tests' world starts following by hand (`test/workers/support.ts`) and takes the starter. Its comments that name `slice/following` for the turns come right as it is written anew, in wave 9.
- `slice/plans`, a contract alone: `readonly watches: Watches` from `slice/watches` in place of `following: Following`, `dependsOn` with it; `planReader` answers `mattersSeen`, and in `standing` by which projects each matter is seen (`seenBy`); its three comments name `slice/watches`. At its own job.
- `slice/standing`: takes no handle and imports the right package. The comment of `standingWatches` names `slice/watches`, at its next change.
- `slice/inquiry`, `slice/action`, `slice/plans`: fill `registerMarkable` of `slice/watches`, as before of `slice/following`.
- `slice/operations`, on paper: `watchedReader` names `slice/follow-readings` as whose reader the root joins it with.
- `app/plane`: `startFollowReadings`, then `startFollowing` (with `readings`), then `startWatches` (with `following`), each with its own holds; `FOLLOW_BUNDLE` and `FOLLOW_WORK` for the second; `FOLLOWING_ITEMS` and `WATCHES_ITEMS`. `followsResting`, `watchedReader`, `registerInterestSource`, `interestTurns` and `registerFollowOrder` take `readings`; `standingBehind` and `followWordsExpungedUnderHold` `following`; `marksReader`, `registerStandingQuestions` and `notesExpungedUnderHold` `watches`. `FOLLOW_READINGS_PACKAGE` takes `FOLLOWING_PACKAGE`'s place in `RESTING`; it and `WATCHES_PACKAGE` stand among `forgetters` and `FOLLOWING_PACKAGE` no longer does, since it keeps no document. The three packages, their readings and rebuilds stand in its lists; `followingRebuild` runs before `followReadingsRebuild`. **In the landing.**
- `edge/words`: `codes/slice-following.ts` is parted in three, each code under its package; the act `expunge_second_look_notes` with its refusals; `other_project`, in place of `project_unknown` at `accept_follow`; `whole` of `words_expunged`; `row_changes` needs none. `NotRead` keeps its words under `slice/following` as well, since `Follow.running` answers with it: `ui/find` and `ui/intake` ask for them there. **In the landing.**
- `ui/intake`, `ui/subjects`: nothing. Each imports the right package already. No screen offers `expunge_follow_words` yet; the one that will shows the documents a follow brought in first (`followLooks`).
- **The plan of the splits, for the coordinator:**
  - **`found/row-changes` is not in the plan.** `splits/following.md` allows it where a builder would compact, and `follow-readings` is the largest source `ORDER.md` names. It needs a canon entry, which Bob approves in the viewer. If it isn't wanted, its items go back into `slice-follow-readings.ts`, which then binds at about 89,000 bytes, and pull request 1 below falls away; no promise changes.
  - `splits/ORDER.md`, wave 8: `found/row-changes` before `follow-readings`; 2 + 7 + 2, the two for the users of this family; "What each wave makes stale": before `following`, the world of `registers`, and `find` with `ui/find`. In "The likeliest to be compacted", `follow-readings` 275 becomes about 195, with 80 of contract, and `row-changes` (about 80) stands beside it.
  - `splits/README.md`, the row of following: `follow-readings` 80 (81 bound), `following` 62 (64 bound), `watches` 41 (43 bound), and `found/row-changes` 7, measured on the contracts. Under "Open" the point on `follows` is settled as recommended.
  - `splits/following.md`, at its head: "The contracts are in `contracts/`. Reading and comparing rows is a package of its own, `found/row-changes`; `readingCut` is part of `followMoved`; each consumer stands in the package that does its work: see [`w8-following-contracts.md`](../port/owed/w8-following-contracts.md)."

## Owes

For whoever writes the code, by piece. All are written from the papers alone.

- **The slot (`registerFollowed`).** `slice/following` holds what stands; `slice/follow-readings` asks each time and keeps no copy. Beside its readings it keeps, for each id, when the next turn comes and after which instant none does. Both are worked out anew in the transaction of each change (`followMoved`), so `follows` is read by an index and never sorted whole. `followMoved` is called after the follow is written, since it asks the slot what that wrote.
- **`readingCut` of the drawing is part of `followMoved`:** a cut and a turn always go together, and which reading is cut is one table (`FollowMove`). Only the package that filled the slot has the hold for it and for `forgetReadings`.
- `slice/follow-readings`: tables `turn` (rebuilt), `reading`, `look`, `address`, `listed` (a portal's entries and a body's lists), `left_out`, `interest`, `waiting`, `claim`, and where a comparison's numbers are shelved (`RowShelf`). A row under a follow has that follow as its bundle column, so that the hold's answer of the follow covers it.
- `slice/follow-readings`: the order of a list is one index over the turn's instant, none last, then the id; what is due needs no order of its own, for its instant is the earliest. A last day that has passed is told at once by `runningOf`, and the row is put in its place with it by the instant kept.
- `slice/follow-readings`, a reading that goes on in a later call: it finds itself cut, or its follow gone, by its own row and the slot, and writes nothing.
- `slice/following`, `{ whole }`: `askHold` of the follow; then in one transaction `forgetReadings`, `FollowReliers.forget`, the reasons, the proposal it was taken up from, `deleteBundle` with a code for its reason, `expungeHistory` of every version, and the line in the history; then `armFollowing`. The row stays, `expunged`, with its project. A proposal's row has the follow as its bundle column once it is taken up.
- `slice/following`: tables `followed` (follows and policies' watches), `entry`, `proposal`, `under_hold`, `norms_read` (the position in the feed of norms).
- `slice/following`, `SubjectRefused`: `own_host` and `AddressCode` are answered by `covers` of `slice/follow-readings`, which holds the handle of fetch; `slice/following` takes none.
- `slice/following`, items: each is worked out as it is read, from `readingsSettledAfter` and `toldOf` in the reader's own call. The producers' order is by id or by the feed's position, never by the turn, which moves.
- `slice/watches`: tables `link`, `answer`, `mark` (never exported), `flag`, `meetings`, `under_hold`. `asked` and `reliedOn` are worked out at each reading. Whether another member may be asked is judged by `joined`, `owners` and `custody` with `WatchStands.seenBy` and the `seenBy` of the matters (`PlanReader.standing`), for no call is theirs.
- `slice/watches`: an address or a standing question is stopped by its owner's own act, outside this package's transaction. So the answer is written first, as being carried out, with the member, the day asked and the watch's last day as it was; then the owner acts; then it is marked. If the program stops between, each later reading works out whether it was given: the watch has ended, or its day is the one answered, or was stated anew since by the same member. For an address that is read from its history; for a standing question from its day, which only its own member sets. Else it was never given, and is overwritten by the next answer. The row is a claim until it is marked and doesn't travel.
- `found/row-changes`: about 80 KB of source, no table, no sight, no clock. `slice/follow-readings` gives it the bytes once released, and rows that `found/readers-civic` read of a court's register or a portal's page.
- *Tests:* `slice/follow-readings` fills the slot by hand; `slice/following` starts it, and `slice/watches` both, by hand, for the starter rests on them. One test walks each table.
- *A starter for the tests' worlds* is worth it, though one world alone needs it today. With it the landing leaves `slice/registers` alone; without it that would be a sixth package. In wave 9 `register-imports` has a second such world. It is `tools/world-following`, beside `tools/world-standing-acts`, on which it rests.

**In what order, and in how many pull requests:** four, `main` whole after each. They come after the landings of capture, norms, acquisition and standing acts, whose promises they rest on (`forgetRequestsUnder`, `portionsOf`, `textStatesOf`, `watchReader`). They don't wait for 403.

1. *`found/row-changes`,* by itself. Nobody uses it yet.
2. *Users, one job:* `tools/world-following`, which starts `slice/following` and answers its one handle as `readings`, `following` and `watches`; the world of `slice/registers` takes it. The three are one type on `main`.
3. *Users, one job:* `Marks` of `slice/find`, with `ui/find`, `edge/words` and `app/plane`, which adds `expunged: null` to what `marksReader` gives until the landing.
4. *The landing:* `slice/follow-readings`, `slice/following`, `slice/watches`, `app/plane` and `edge/words`, with the inside of the starter. The old package goes whole, so none of the three can land alone: an item that goes up to `slice/watches` can't be passed on by the package beneath it. It closes the five notices.

The first three meet in no package and may go side by side.

- **Held: the log of looks.** This unit was asked to take a follow's addresses out of the rows of `slice/looks` too (`forgetLookWords`). Item 624 has since held that for a follow as for the other standing acts: it goes further than what Bob approved in item 558 (c). So the papers leave the log as it is, and say so. It waits for his answer to `qny0exanm`. If he wants it gone, `forgetReadings` calls `forgetLookWords` in its transaction, once 403 is on `main`, and nothing else here changes.
- **To be asked of Bob,** by whoever lands this page, on `mwn6jz` (`--kind question`; no question stands on it): *Should somebody be told that a project they can't see relies on a watch?* **Context.** Several plans or projects may rely on one watch, such as a followed page. Your rule says that such a watch is shown but not offered for stopping, and that no other plan or project is named. Another rule says that nothing a hidden project does may change what an outsider sees. They conflict where the one that relies on the watch is hidden: "another project relies on this" tells that there is one. **Options.** 1. Only what the member may see counts. Cost: somebody may stop a watch that a hidden project relies on, without knowing; that project's plan then shows it as ended. 2. It is told of a hidden one too, without a name. Cost: anybody who sees the watch learns that a hidden project exists and is interested in it. 3. As 1, and the hidden project's members get an item when the watch is stopped. Cost: one more notice, and more to build. **What I decided, while you are away:** 1. A hidden project's secret can't be taken back once told, and a watch can be set going again. A project that wants a watch nobody else can stop follows the page for itself. **How to undo it:** it is one rule in `slice/watches`. *Do you agree, Bob?*

## For the canon

By the architecture role, once this has merged and before a piece lands.

- `331bs0`, body: "What members follow: a public body, a register, a register's answer for one identifier, a dataset or a policy portal, and the watch of every policy the team holds from a public address. It keeps what is followed, for which project, who stands behind it, its last day and its history; what is proposed for following; and the act by which words that may not be held are taken out. It tells members what changed. When a thing is read and what came is `slice/follow-readings`', and who relies on it `slice/watches`'." Its title: "`slice/following`: what members follow, and the policies the team watches".
- `xnhp1d`, body: "The readings of what is followed: what a source was asked, when its turn comes and why it isn't read, what came, which version was served, what differed, which rows were left out, and what a portal lists. It takes the turns of projects' stated interests too, and hands what a source's own rows state to the packages that hold it. What members follow, and why, is `slice/following`'s, which it asks by one slot." Its last sentence goes.
- `x39jdq`, body: "Watches and the plans they are linked to, with their answers; a member's private marks; flags for a second look, with the act that takes a note out for good; and whose meetings a document is about. What members follow is `slice/following`'s." Its last sentence goes.
- A new entry for a package of `found/`, among the foundation packages beside `7y9861`, tier foundations. Title: "`found/row-changes`: the rows of a text, and how two versions differ". Body: "Tells how a text writes its rows, reads them one at a time however long it is, and sets two versions against each other row by row and field by field. It keeps nothing and says nothing of what a difference means." Why: "Together with `slice/follow-readings` it passes what one builder can hold." Its folder and key list come with its code.
- The keys that the three implement alike, divided by which paper cites an entry under each:
  - `slice/follow-readings`: `xnhp1d`, `d9hd76`, `j2vacr`, `9jg1bq`, `a5aw7m`, `5mwm51`.
  - `slice/following`: `331bs0`, `a5aw7m`; and of groups that are the others' the entries it cites alone: `6vd4ys`, `p5p0rd`, `sdgnch` and `t6kyg6` of `5mwm51`, `aqe6nw` of `d9hd76`, `mwn6jz`, `xjs68v` and `yjtmcf` of `wmskb9`, and `9jg1bq`, for what an item says.
  - `slice/watches`: `x39jdq`, `wmskb9`; and `v4vvtc` and `k96jgc` of `a5aw7m`, `aqe6nw` of `d9hd76`.
- `5d3t3q` stays as it is: see "Held" under "Owes". The sentence that `w7-operations-contracts.md` first proposed isn't asked for a follow either.
- `m7q03v` holds: it names the consumers by what they do.

## Must act

- `slice/following` * -> none: no contract on `main` changes; the papers are documents.
