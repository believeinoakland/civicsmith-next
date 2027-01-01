# A litigation hold goes by the subject of its dispute (item 1349)

Design, 31 December 2026. Nothing is built and no test was run. Reasons stand apart, in `reasons.md`. File names are under `packages/`.

## 1. The one place

**`kernel/store` is the one place.** Every package that removes something asks through its `askHold` (about 100 calls in 50 packages) and nearly all then remove through its `expunge` (`kernel/store/src/holds.ts:93`, `src/expunge.ts:110`). There the answer is made, there a confidential removal is refused (`expunge.ts:157`), and there the rows are deleted. Who answers is one function, `holdCheck` of `slice/litigation-holds`, registered once (`app/plane/src/compose.ts:2847`; `src/held-asked.ts:22`).

**What changes there.** Today the answer is "a hold stands", "none" or "can't be told", and a package refuses or keeps things back. From now on there is a fourth case that no package sees: **lock**. The package is told "none", does what it does when no hold stands, and the store puts each row it deletes into a table of its own, the locked copies, in the same commit.

So most of the askers change in nothing. Today they do three things when a hold stands anywhere: refuse (B18 among them), keep an AI's words in silence, or try again a day later. All three stop by themselves, since none of them hears of a hold any more.

| New item of `kernel/store` | What it does |
|---|---|
| `registerLocks(store, locks)` | Registered beside `registerHoldCheck`, once. Two questions, answered at once and never waited for: `over(target)`, whether a removal of this target is locked; `own(member)`, whether that member's removal of a thing of their own is |
| `askHoldOf(store, {about, own}, work)` | One asking for a thing that has rows of its own bundles and rows of none. `about`: the bundles whose holds may refuse it. `own`: the member who alone sees it, or `null`. The answer reaches all its rows, as one for the whole store does |
| `keepLocked(tx, table, key, ground, hold)` | For words that a package overwrites or clears without `expunge`: copies the rows as they stand, where the answer locks and the ground is that they are confidential, or `null` for a clearing on a schedule; else nothing |
| `isLocked(store, digest)` | Whether a locked copy names a file, so that its bytes stay |
| `releaseLocked(hold, most)` | Drops locked copies for good, in batches; does nothing while any hold stands |
| `destroyLocked(tx, target, ground, by)` | Destroys the locked copies of one thing on one of the other three grounds |
| `removedWhileHeld(store, after, limit)` | The feed of what was removed as unlawful to hold, or locked, while a hold stood and no package was told: one line an act |

No existing item changes its shape. `askHold` for the whole store never says "a hold stands" in a running Civicsmith; where only `registerHoldCheck` is registered, as in the packages' tests, everything works as today.

**Why the test suites of the forty stay valid.** A suite is due only where its own package changed, or an item of a contract that it uses. The new items are additions.

## 2. What a hold keeps

`slice/litigation-holds`, meaning scope:

| What | Where |
|---|---|
| What it is on, its project, what prompted it | `hold`, as now |
| Why it was placed | `words`, slot `why`, as now |
| **The sentence that says what the dispute is about** | `words`, a new slot `dispute`, by the act that wrote it; 1 to 300 characters. It is removed for good with the hold's other words |
| **Who is told** | a new table `told`: hold, member, the act, when. Rows are only added |
| **That a member said a thing of theirs bears on it** | a new table `bears`: member, hold or none, when. Never leaves in a copy, is shown to nobody, and is cleared after a day |

- `place_hold` takes the sentence and the names. Both are asked for; "nobody else" is an answer to the second.
- `tell_of_hold` (new) gives a standing hold a sentence that it lacks, or words it anew, and names more members. Nobody is untold.
- The form says beside the sentence: "Everybody you name reads this sentence, with your name. They don't learn what the hold is on. Leave out what they may not know."
- Beside the names: "Think of everybody who may have something about it. Whoever isn't told may remove what only they see."

**Who sees what.** Whoever sees what the hold is on sees all of it, as now. A member who was told and doesn't see that reads the sentence, who placed it, since when, and later that it ended: no project, action or reason. They get an item in their To-do: "You are asked to keep what you have about: [sentence]. Nothing is kept for you: when you remove something that only you see, say there whether it bears on this." To anyone else the hold isn't there.

## 3. What is "tied to that"

The table in the head of the contract (`REACHES`, `src/reach.ts:36`) goes on saying it, worked out at each asking from the records and kept nowhere: the action, entry, case or project; what belongs to these by `kernel/record` (`focusOf`), `slice/action` (`placeOf`, `actionsNaming`), the docket (`filingFor`) and `registerBundleAction`; what prompted the hold, with its document; the notices sent about it; a policy captured from the project's confidential material. When a document is filed under an action, or taken out of it, the next asking finds it so. Nothing has to be kept in step.

**The one row that goes:** "a thing of no project is reached by every hold". No machine and no AI judges whether a thing bears on the sentence. For what others see nothing need judge it: it is locked. For what only its owner sees, its owner says it.

The judge answers one of four things of a target:

| Answer | When | What follows for a confidential removal |
|---|---|---|
| none | no hold stands; or the thing belongs to a project, action or case that no hold reaches | it goes for good, as now |
| **covered** | a hold reaches it, and **everybody who sees the thing may see that hold** | refused, as now |
| **locked** | a hold stands, and the thing belongs to no project, action or case; or where it belongs can't be told; or a hold reaches it that somebody who sees the thing may not see | goes out of sight, a locked copy stays |
| can't be read | the holds themselves can't be read, hold or none | refused, "can't be told just now", as now |

"Everybody who sees the thing may see that hold" is worked out without a caller, by the records alone. It is so where the hold is on something of no project, which all see; or where every project of the thing is the hold's own project. For a document one thing more is asked, of `intake/withholding`: that it is limited to that project. A document that others see too is locked, and so is a thing of two projects of which one is held.

`holdCheck` gives "covered" as true. For the whole store it is never true. `locks.over` gives "locked", and is true for the whole store while any hold stands.

## 4. The table of cases

Confidential removals. "Sentence" is the one of section 5.

| The thing is seen by | No hold stands | A hold stands | Told to the member |
|---|---|---|---|
| **its owner alone**, owner not told of a hold | goes for good | goes for good | sentence |
| **its owner alone**, told, says it doesn't bear | – | goes for good | question, sentence |
| **its owner alone**, told, says it bears | – | out of sight, locked copy | question, sentence |
| **some others, or the whole team**, in no project, action or case | goes for good | out of sight at once for everybody, locked copy | sentence |
| **some or all**, in a project, action or case that no hold reaches | goes for good | goes for good | sentence |
| **those of the held project** (covered) | goes for good | refused, stays in sight | that a hold covers it, which they can open |
| **also others**, who can't see the hold that covers it | goes for good | out of sight at once, locked copy; whoever placed that hold is told that something it covers went out of sight | sentence |

- **Once shared stays shared.** A thing that was ever shown to somebody else counts as seen by others, where the package's rows still tell so. Where they don't tell, it counts as shared.
- **An AI's own words** go with the rest, all at once, and the locked copy holds them. Whoever removes a part no longer leaves words that others go on reading. This is what happens today with no hold.
- **A member's own reason for setting an AI's proposal aside** goes out of sight with the rest and is locked with it.

**Clearing on a schedule** (discarded knocks after seven days; a member's ended standing question; days worked out from a document since gone): it happens on its day, hold or none, and a locked copy stays while one stands. Nothing stays in sight longer because of a hold. What a hold covers is still not cleared (drafts, prepared texts, a run over a held project).

**What was expunged elsewhere** and is followed up by another package a moment later: done at once in every package; none waits a day for a hold.

**A member leaves.** Nothing is removed by it, as now. Their private notes stay unread by all, as now. A told member who left is told nothing more, and what they said stands. If the last person who placed a hold leaves, any member who sees what it is on can release it, as now.

**A project ends.** Its hold stands on. Ending removes nothing.

**Time limits.** A hold has none. Locked copies have none of their own: they go when no hold stands.

**The other three grounds** (unlawful to hold, a court's order, a listed demand): the rows are destroyed and never locked. Whoever placed a hold and the administrators are told of what went as unlawful to hold, as now. Where no package is told of a hold any more, `removedWhileHeld` says it to `slice/litigation-holds`, which judges whose holds stood at that instant.

**An earlier locked copy that proves unlawful to hold.** `destroy_locked_copy` (new op of `slice/litigation-holds`) takes the id of a thing since removed, a ground of the three and a reason, and asks for the password. It answers the same whether or not there was a copy: "If a locked copy stood, it is gone." It may be used by whoever may use the package's other removals.

**Purge.** One of the whole store is refused while any hold stands, and one of a bundle where it is covered or locked, as now. No op of Civicsmith reaches a purge.

## 5. The one sentence

At every removal for good, on all four grounds, whether or not a hold stands, word for word:

> "It goes out of sight at once, for everyone, and can't be brought back. If a team has to keep things for a legal dispute, a locked copy that nobody can open in Civicsmith may stay until that is over. This is said at every removal, whether or not there is such a dispute."

It is joined in `edge/words`, in the one place where an op's words are looked up (`actWords`), to every op that expunges. It isn't written out per op. The same place takes out what contradicts it: words of single ops that speak of a hold.

The answer after a removal, its history, its count and its receipt are the same in every case but "covered".

**The refusal of what is covered** reads: "A litigation hold covers this, so it can't be removed as given in confidence until the hold is released. The hold stands on its action, case or project, where you can open it." It is met only by those who can.

## 6. How one who was told says "it bears on this"

Only a member who was told of a hold that stands, or placed one, meets the question. In the shell's one form that asks for the password of a removal, once "given in confidence" is chosen:

> "You were asked to keep what you have about: [sentence]. Does what you are removing bear on it?" Yes, keep a locked copy / No

One question for each such hold. Neither answer is chosen beforehand, and the button waits for it. The shell sends the answer first (`say_it_bears`, with the hold, or none), then the removal. `locks.own(member)` is true where that member's last answer, no older than ten minutes, names a hold that stands and of which they were told. An answer that comes without its removal does nothing but lock what they remove of their own in those minutes.

The question is asked at every confidential removal of theirs, since the shell doesn't know who sees the thing. For what others see the answer changes nothing.

**Which things have an owner alone.** Five packages know it and say so by `own`: private notes (`slice/understanding`, `src/notes.ts:77`), leads never shared, with the words of the looks made on them (`slice/looks`), a standing question over no project (`slice/standing`), a run of the assistant over no project (`slice/assistant`), a source's record that nobody else was let see (`intake/sources`). Everything else counts as seen by others. A wizard's script is read by every member (`slice/wizard-scripts/contract.ts`), so B18's words go out of sight, locked, and Cleo reads what anybody reads.

## 7. Locked copies

- **What one is:** a row of the store's own table (`kernel_locked`): scope, project, package, table, the bundle asked of, the row's values, by whom, when. Values longer than 1 MB are kept in parts.
- **Who can open one:** nobody in Civicsmith: no op, screen, search, AI, export or count reads it. It is not encrypted: whoever holds the hosting account can read the storage, as they can read all else in it, and the page on what a hold does says so.
- **Files.** Bytes stay while a locked copy names their digest. `intake/captured-files` and `slice/import-keeping`, which delete bytes, ask `isLocked` and try again a day later. Copies made from a file (page images, text for reading) go at once.
- **The search index** is made again without the row, as now.
- **As a hold is released:** nothing at once. A day after the last hold in the team ended, the consumer `left-words` drops the locked copies in batches, and their files follow. If a new hold is placed within that day, they stay. While another hold stands, all of them stay. The pass also runs where copies are left and no hold stands, so none is forgotten.
- **Nothing tells of it:** no history, item or tombstone. The tombstone was written at the removal and says that no hold was met.

**What the owner of the instance can still see.** Administrators read who placed a hold that they can't see, by name alone, as now (`unseen`). They don't read that locked copies exist or how many.

## 8. Backups, copies, copies outside

- A team's copy carries the holds, their sentences and who was told, as it carries holds now. It carries no locked copy and says so in words that are always the same: "What was removed for good isn't in it, and neither is a locked copy that may stay for a legal dispute."
- So a team under a hold keeps its first Civicsmith until the hold ends. The Litigation hold screen says so to those who see the hold.
- A copy put back starts with no locked copies; its holds stand.
- The host's own backups run out by themselves. Nothing here reaches them, or files that members took out.
- **Published cases.** Editions don't change (items 727, 731). A document in one that is unlawful to possess can be destroyed (item 772), hold or none, and is never locked. Nothing is built for courts' orders.
- **An edition set to publish later** waits for the holds on its own project or case, as now. No caller uses the answer for carried documents yet (`publishingHeld`). Whoever first does refuses only by a hold that the project's members see.

## 9. Holds that stand from before

They stand as they are: covered things as now, no sentence, nobody told. Whoever placed one gets an item once: "Say what this dispute is about, and who has to be told." Until then a thing that only its owner sees goes for good. No team works with Civicsmith yet, so no data is brought over. What the old takers left in a trial instance is taken by one last pass of `left-words`, before they are removed from the code.

Migrations, all forward and empty: `told`, `bears` (`slice/litigation-holds`); `kernel_locked` and the feed's table, made by the store as it makes its own.

## 10. Leaks looked for

| Where it might show | Answer |
|---|---|
| A refusal (B18) | only "covered" refuses, and only to those who can open the hold |
| "Can't be told just now" | only where the holds can't be read, hold or none |
| Something that stays in sight past its day, or a removal that waits a day | nothing waits for a hold any more; discards go on their seventh day |
| A tombstone, a document's page ("a litigation hold covered it, or may have"), the screens for deleting an import or a published document ("a litigation hold stands in your team") | the store tells packages "none" in the locked case, so these lines appear only where a covering hold is seen; the team-wide line goes from the words |
| What an AI's words left behind for those who may read them | nothing is left behind |
| A count, a list, a page's total, the search | the live rows are gone; locked copies are in none |
| An export's list of tables, or its marks of what was removed | the locked table isn't a declared one; marks already travel without the hold's answer |
| Time | one more look in the same storage and one more write. No waiting, no message to another program. No measurement is proposed |
| Log lines | the store writes none of this to a log; an error names the table and never "locked" |
| A failure that only happens under a hold | long rows are kept in parts; a locked write that fails refuses the act as any failed write does |
| Bringing the same file in again | `putFile` may find it still held; the caller answers "stored" either way |
| Words such as "no hold covered it" | none is written anywhere |
| The end of a hold | nothing moves for a day, and then nothing tells |
| The question in section 6 | asked only of those who already know of the hold |
| The To-do item for the placer (last row of section 4) | to the placer and administrators; it names the thing only to those who could see it, never who else saw it |

## 11. Traps

1. **Packages that ask of the whole store instead of the near hold.** Nine ask "the whole team" where an AI's words are involved and trusted that to include the hold on the thing itself: `slice/citing` (`expunging.ts:79`), `steps` (263), `guides` (181), `review-copies` (141), `docket-inbox` (64), `determinations` (313), `plan-replies` (53), `counsel-packets` (`remove.ts:52, 59`), `contradiction` (`expunge.ts:91`). Without a change, what is covered would go out of sight, locked, and not be refused. Each asks by `askHoldOf` with the thing's bundle, one line for two, and its branch for "a hold elsewhere" goes. `action-dates`, `filings` and `following` ask the near hold first already.
2. **Rows of a held bundle that go by an answer for the whole store**, as when an address is cut everywhere: locked, never refused midway. So a missed case costs a refusal, never the evidence.
3. **Words that a package overwrites or deletes without `expunge`** aren't seen by the store. Five places: `intake/inbox` (`cleared.ts:35`), `intake/sources` (`paid.ts:149-171`), `slice/standing` (`acts.ts:290`), `slice/assistant` (`expunging.ts:142`), `substrate/calendar` (`untold.ts`). Each calls `keepLocked` first. The builder reads the other plain deletions under an asking once and lists them in the pull request.
4. **`left-words` asks `askHold` whether a hold stands** (`left-words.ts:67`) and would now always hear "none". It asks its own table (`anyStands`), and `releaseLocked` looks again by itself.
5. **An answer is used only if nothing was written since** (`holds.ts:43`). The locks are asked in the same turn as the check, under the same rule.
6. **A removal on another ground** must not lock: `expunge` and `keepLocked` are both given the ground.
7. **Derived rows** that a package can make again from live ones are locked too where they go by `expunge`. That is only space.
8. **An act that removes in several commits** may meet a hold placed in between: each commit stands by its own answer.
9. **The two sentences on discards** ("nothing is cleared away while a litigation hold is in place") tell of a hold by what stays. They go.

## 12. What is built, in order

One branch, landed once: the packages are ready for the new answer before `app/plane` registers it.

| Order | Package | What | Lines (code, contract, cases) |
|---|---|---|---|
| 1 | `kernel/store` | section 1 | +430 |
| 2 | `intake/captured-files`, `slice/import-keeping` | `isLocked` before bytes go | +25 each |
| 3 | `intake/inbox`, `substrate/calendar` | `keepLocked` | +15 each |
| 4 | `slice/understanding`, `slice/looks`, `slice/standing`, `slice/assistant`, `intake/sources` | `own`; the last three `keepLocked` too | +15 to 25 each |
| 5 | `slice/citing`, `steps`, `guides`, `review-copies`, `docket-inbox`, `determinations`, `plan-replies`, `counsel-packets`, `contradiction` | `askHoldOf`; the branch for a hold elsewhere goes | each −20 to −150 |
| 6 | `slice/litigation-holds` | judge, sentence, `told`, `bears`, three new ops, items, `left-words` | +520 |
| 7 | `edge/words` | the sentence, new words, old ones out | +60 |
| 8 | `ui/action` | placing a hold, telling more, the told member's view | +180 |
| 9 | `ui/shell` | the question | +70 |
| 10 | `app/plane` | registering | +20 |

**24 packages, 24 suites, each once**, `ui/shell`'s in `ci` alone; 25 if `intake/withholding` needs a new item to say, with no caller, to which projects one document is limited. About +1,500 and −700 lines.

**Not touched:** some 30 further askers, `kernel/work`, `kernel/record`, `kernel/authority` and `kernel/ops` among them. Their branches for "a hold stands somewhere" can't be reached any more and do no harm. Each gets one notice, to take them out with its next change; no suite runs for that alone.

**Freed by it, each a separate small unit:** removing one's own account for good (`expunge_observation`) and a source's link to the wrong person (`expunge_people_item`). Both acts exist and need only their buttons.

## 13. What falls away

- In the nine packages of step 5: `isLeft`, `left`, "kept in the team", the second asking, and refusing by an AI's words a member may read. `action-dates`, `question-keeping`, `sweeps`, `filings`, `following`, `case-drafts` lose theirs with their next change.
- `registerLeftWords`, `leftWordsTakers` and `registerLeftWordsTakers`, once no package gives a taker.
- **The shared judge of "what goes, what stays" for `kernel/work`** (HANDOFF 6.1), as far as it was for holds: where nothing stays behind, there is nothing to judge. `withoutFreeWords` stays for what follows when a paper that an AI read is removed.
- What `nd3fwv4gz` still owes (`case-drafts`, `review-copies`).
- The daily second tries for a hold in `contradiction`, `docket-inbox` and `understanding`.
- The screens' words on a hold elsewhere in the team.

**Closed by it:** B18, `n02grms00` (its three ways become one), `nd3fwv4gz`, and the two acts above.

## 14. Canon, for the architects

- `5qbxm3`: "(Not built yet …)" goes. Two sentences more: a hold that somebody who sees the thing may not see doesn't refuse, but locks; and an AI's words go out of sight with the rest.
- `zvg7vw`: "(… aren't built yet)" goes.
- `84qp3v`: discards go on their day, and a locked copy stays while a hold stands.
- `6pgw5k`, `7vkb7r`: the sentence, who is told, the new acts.
- A new entry on locked copies: what one is, who can open it, when it goes, and that no copy of the team carries it.

## 15. Whose decision

All of the above is technical and decided here, but these, recorded as readings that Bob can overturn:

1. A thing covered by a hold that some of its readers can't see goes out of sight, though today it is refused.
2. Discarded knocks leave the archive on their day also under a hold, as locked copies.
3. No one can open a locked copy in Civicsmith, whoever placed the hold included, and a team's copy doesn't carry it.
4. "Seen by its owner alone" ends for good once somebody else has seen the thing.

**One thing only he could decide, and it needn't be decided to build this:** whether a team's lawyer should one day be given the locked copies through Civicsmith, and by whose act. It belongs with the media lawyer's look at the whole (item 1349, reading 4), before a team's first real hold.
