# A litigation hold goes by the subject of its dispute (item 1349)

Third edition, 1 January 2027, after a second blind reading (`blind.md`). The store's part is built on `claude/br-hold-1`. File names are under `packages/`; `deletes.md` lists every deletion that the store wouldn't catch.

**Changed since the second edition:** (A) a private matter counts as its owner's only if it was hidden since it was made, and the thing was made in it: section 4. (B) What follows a removal does as that did: section 1. (C) A file destroyed as unlawful takes another only if that one has the whole of it; `intake/captured-files` names the files: section 5. (D) `intake/inbox` comes with landing 2, and two things of `intake/sources` with it: section 12. The rules for the triggers: section 1. One judge in place of `locks.on` and `isDocument`: section 1.

## 1. The one place: `kernel/store`

Every package that removes something for good asks through its `askHold` (some 50 packages) and removes in the same turn, inside that asking. One function answers, `holdCheck` of `slice/litigation-holds`, registered once (`app/plane/src/compose.ts:2847`).

Today a package hears "a hold stands", "none" or "can't be told", and refuses, keeps things back or waits. From now on, wherever a hold stands but doesn't cover the thing openly, the package hears **"none"**, does what it always does then, and **the store keeps a locked copy of every row that the work deletes or overwrites**, in the same commit.

**How nothing is missed.** It isn't left to the packages. While such an asking is open, the store watches the tables:

- Before the first statement of a commit that updates or deletes in a declared table, and before `expunge` deletes in one, the store creates a trigger on that table which copies each row, as it was, before it changes. The triggers go before the commit ends; a commit that fails takes triggers and copies with it.
- Plain `UPDATE` and `DELETE`, `ON CONFLICT DO UPDATE`, `expunge`, and the tables of every package that joins the transaction are all caught so. Where a statement replaces (`INSERT OR REPLACE`, `UPDATE OR REPLACE`), the engine is told for that one statement that a replaced row sets off its triggers (`PRAGMA recursive_triggers`, which the platform allows).
- **Rules for the triggers:** one `INSERT` for each column, never a compound one; no bound value; no unique key in the tables of copies, since the conflict word of the outer statement governs what its trigger adds.
- **The work removes inside the asking,** in the same turn. An asking that only looks how a hold stands is followed by another that removes (`deletes.md`, section 5).
- Values are kept one to a row, as they are: text, number or bytes. So no value is changed or grows too long.
- Tables that can be made again (`derivedFrom`) and full-text indexes are left out. The text read of a document isn't such a one, and is copied.
- With no hold, no trigger exists and nothing is written. No table's shape changes, and a start makes nothing more.

The ten packages of `substrate`, whose followers blank rows by plain statements, aren't touched.

**The ground.** Only what is removed as confidential, or cleared on a schedule, is locked. The ground is that given with the asking and that of each `expunge`; where a commit has two (`slice/plans`), each row has its own. The copies are settled as the commit ends: on another ground they are dropped, after section 5's use of them. With no ground at all they are kept.

| New item of `kernel/store` | What it does |
|---|---|
| `registerLocks(store, judge)` | Registered once, beside `registerHoldCheck`, which a purge goes on asking. `judge(asked)` answers one of five: no hold stands; one does and this goes **for good**, is **locked**, or is **covered** and refused; or it can't be told |
| `askHoldOf(store, asking, work)` | An asking that says more: the `ground`; `about`, the bundles whose holds may refuse it, while the answer reaches rows of no bundle too; `own`, the member who alone sees the thing, with its id; `follows`, the document whose removal it follows |
| `fileGoes(tx, {digest, of, isWhole})` | Said by the package that lets a file go: whose it was, and whether the whole file or a part |
| `isLocked(store, digest)` | Whether a locked copy names a file; with `null`, whether any copy stands |
| `releaseLocked(store, most)` | Drops locked copies, in batches; nothing while a hold stands |
| `destroyLocked(tx, id, ground, by)` | Section 5 |
| `removedWhileHeld(store, after, limit)` | The feed of removals on the ground "unlawful to hold", and of locked ones, while a hold stood: one line a commit that expunged something. What was only cleared on its day is told to nobody |

No existing item changes its shape. **Where `registerLocks` was not called, everything answers as today,** so the packages' own tests stand, and the first landing changes nothing.

Two things the store settles by itself: `askHold` over the whole store from a project's own store is asked as that project's (`Handle.project`), so a held project's words are refused there as they should be (`slice/case-evidence`, `case-checks`, `case-preparation`, `project-journal`). And an asking that `follows` is never refused and waits for nothing.

**What follows a removal does as that did.** Where a locked copy of the document's removal stands, what follows is locked; where the first went for good though a hold stood, the store kept that word under its id, read by nobody, and what follows goes for good too; where neither is known, it is locked.

## 2. What a hold keeps

`slice/litigation-holds`, meaning scope:

| What | Where |
|---|---|
| What it is on, its project, what prompted it, why | `hold`, `words`, as now |
| **The sentence on what the dispute is about**, 1 to 300 characters | `words`, new slot `dispute`; goes for good with the hold's other words |
| **Who is told** | new table `told`: hold, member, act, when; only added to |
| **What a told member answered** | new table `bears`: member, the ids of the thing, each hold asked of and yes or no, when. In no copy, shown to nobody, cleared after a day |

`place_hold` asks for the sentence and the names; "nobody else" is an answer. `tell_of_hold` (new) gives a standing hold a sentence, words it anew, or names more members. Beside the sentence stands: "Everybody you name reads this sentence, with your name. They don't learn what the hold is on. Leave out what they aren't meant to learn." Beside the names: "Think of everybody who may have something about it. Whoever isn't told may remove what only they see."

Whoever sees what the hold is on sees all of it, as now. A told member who doesn't see that reads the sentence, who placed it, since when, and later that it ended. Their To-do says: "You are asked to keep what you have about: [sentence]. When you remove something that only you see, you are asked whether it bears on this. Changing a note keeps nothing of what stood there before." To anyone else the hold isn't there.

## 3. What is covered, and what is locked

**Tied to a hold** is what the table `REACHES` says (`src/reach.ts:36`), worked out at each asking from what stands in the record, the actions and the docket. Its row "a thing of no project is reached by every hold" goes. No machine judges whether a thing bears on the sentence.

| The thing | A confidential removal while any hold stands |
|---|---|
| **covered**: tied to a hold, and everybody who sees the thing may see that hold | refused, as now |
| **its owner's alone** | section 4 |
| **anything else that others see**, in whatever project, action or case, or in none | out of sight at once, locked copy |

**So a tie that was cut frees nothing.** A document taken out of the held action, or moved to another project, is locked like all the rest. No history of ties is needed. The cost is space, and that another project's confidential words stay, locked, for a dispute that isn't theirs.

"Everybody who sees the thing may see that hold" is told without a caller: the hold is on something of no project; or every project of the thing is the hold's own, and for a document `wholeRestriction` of `kernel/record` says besides that it is limited to that project. Anything less is locked, since a refusal would tell of the hold.

If the holds themselves can't be read, a removal is refused as now ("can't be told just now"), hold or none.

## 4. What only its owner sees

**It goes for good, unless its owner was told of a standing hold and says that it bears on it.**

**Which things.** Two ways to know:
- *By the place, for every package at once:* the thing's project is known to exist, **was hidden when it was made and ever since**, was never joined by anybody else, and the thing was made in it and is limited to it. `ownMatterReader` of `kernel/authority` alone isn't enough: it looks at now, and says yes to an id that names no project. Whatever of this can't be told is locked.
- *By the package*, which gives `own`: private notes (`slice/understanding`); a lead never shared (`slice/looks`); a standing question over no project (`slice/standing`); a run of the assistant over no project (`slice/assistant`); an entry on a source that has no reader but its writer (`intake/sources`); a request never handed to anybody (`ui/feed`).

Once somebody else has seen a thing it is no longer its owner's alone, as far as the rows tell; where they don't tell, it counts as seen. 

**How the question comes.** It hangs on the thing, not on the ground or the button, so `delete_note` and `clear_standing` meet it, which have no ground.

1. The act is sent as always. The package asks with `own`. For a member who was told of no standing hold, it goes on: destroyed.
2. For a told member with no answer that fits, the store says "can't be told". The act is refused with `hold_unknown`, and nothing has changed. `delete_note` and `clear_standing` get this code in their contracts.
3. Where the shell meets `hold_unknown` on an act of a member who was told, it asks, in the same form: "You were asked to keep what you have about these. Does what you are removing bear on any of them?" Each sentence stands with Yes and No, none chosen beforehand. For anybody else the shell shows the refusal, which then can only mean that the holds can't be read.
4. **One act, `say_it_bears`, carries the answers for all of them**, with the ids that stand in the act's own arguments. Then the shell sends the act again.
5. An answer fits when it is at most ten minutes old, names the thing, and has a yes or no for every hold of which the member is told now. **Any yes locks.** All no: destroyed. A fresh answer that names no id of the thing locks.

So an old page, a second tab, a lost answer or a hold placed meanwhile leads back to the question, never to a loss. An answer isn't used up: it holds for that one thing alone, which may need several commits to go.

`say_it_bears` from a member who was told of nothing gets the same answer as any other, and keeps nothing.

**On a schedule** (an ended standing question): it goes for good on its day; nobody is there to ask. The told member's To-do says so.

## 5. Unlawful to hold, a court's order, a listed demand

These destroy and never lock, as now. **They reach earlier locked copies too, in the same commit and unasked:** each document whose locked copy has **the whole file that goes now**, as its own file or as a part (an archive with the unlawful picture in it), goes with all that was locked of it: its text, what was read from it, what followed. So do earlier copies of the very rows expunged. **A mere part of what goes takes nothing:** two letters may have one letterhead, and the other is evidence.

**A thing that is gone from sight and only then proves unlawful:** `destroy_locked_copy` (new, `slice/litigation-holds`) takes its id, one of the three grounds, a reason and the password. It takes the id of a document or of the thing itself. The id of anything wider (a project, an action, a case, a question) is refused, before anything is looked up. A removal that was of that document as a whole goes whole; of any other only the rows that name the id in their key, so that what was removed beside it stays. What follows that removal and is still to come goes for good. Whoever may use the package's other removals may use it. Its one answer, copy or none:

> "Whatever was locked under this id is destroyed. If nothing was, nothing was changed. Words elsewhere that repeat it aren't found this way."

**The files.** Each locked removal has its list of digests, **named by whoever lets a file go** (`fileGoes`): `intake/captured-files` as the names of a document go, `slice/import-keeping`, and `intake/inbox` for a file that no document names yet. No text is searched for digests. The first two ask `isLocked` before they delete bytes. A file that stays is marked, and looked at again on a firing that comes anyway: no idle team is woken for it. The day's pass after a release is such a firing. A file destroyed as unlawful in one home is free in the same commit, since its locked rows went. Copies made from a file (page images, clean copies) go at once in every case.

**A document in a published case** can be destroyed as item 772 has it, hold or none. Editions don't change (727, 731). Nothing is built for courts' orders.

**Whoever placed a hold and the administrators are told** of what went as unlawful to hold, as now, from the store's one feed. The some 45 feeds that `app/plane` registers for this aren't read any more. `slice/litigation-holds` judges whose holds reached the thing then. Whoever placed a hold is told too when something it covers went out of sight, locked (section 3).

## 6. The table of cases

| Seen by | No hold | A hold stands |
|---|---|---|
| its owner alone, not told | for good | for good |
| its owner alone, told | – | asked: any yes, out of sight and locked; all no, for good |
| some others or the whole team, in no project or any project | for good | out of sight for everybody, locked |
| only those of the held project | for good | refused; they can open the hold |
| those and others | for good | out of sight, locked; the placer is told |

- **An AI's own words**, and a member's reason for setting its proposal aside, go with the rest, all at once, and are locked with it. Nothing stays behind for some to read.
- **Clearing on a schedule** happens on its day (discarded knocks after seven days, what owners wrote of a cost), locked while a hold stands. What a hold covers isn't cleared, as now (drafts, prepared texts, a run over a held project).
- **`delete_step`**, for a step never begun, asks nothing today. As `slice/steps` changes anyway, it asks too, in one line.
- **A member leaves:** nothing is removed by it. Their answers and what was told to them stand; they are asked no more. Another member who sees what a hold is on can release it.
- **A project ends:** its hold stands. 
- **A purge** is refused as now. No act of Civicsmith reaches one.

## 7. The sentences

At every op that removes for good, word for word, hold or none, joined in one place (`actWords` of `edge/words`), `delete_note` and `clear_standing` among them:

> "It goes out of sight at once, for everyone, and can't be brought back. If a team has to keep things for a legal dispute, a locked copy that nobody can open in Civicsmith may stay until that is over. This is said at every removal, whether or not there is such a dispute."

What contradicts it in the words of single ops goes ("They are destroyed wherever they show").

What is covered: "A litigation hold covers this, so it can't be removed as given in confidence until the hold is released. The hold stands on its action, case or project, where you can open it."

The answer, history, counts and receipt of a removal are otherwise the same in every case.

## 8. Locked copies

- **Tables of the store's own:** the removal (`about`, scope, project, by whom, when), its values, its ids, its digests.
- **The cost:** under a hold, every row that a removing commit changes is copied, its own bookkeeping and a long document's text among them.
- **Nobody opens one in Civicsmith:** no screen, op, search, AI, count or export. It isn't encrypted: whoever holds the hosting account can read the storage, and the page on holds says so.
- **Its end:** a day after the last hold in the team ended, the consumer `left-words` drops them in batches. A new hold within that day keeps them. It also runs whenever copies are left and no hold stands. Nothing tells of it.
- **The tombstone** of a removal that isn't "covered" records "the hold isn't told here", hold or none, and is read out to packages as "none". One that went ahead on another ground over something covered records the hold, as now. The truth of all others stands in the store's feed.
- **Administrators** read who placed a hold they can't see, by name, as now; not that copies exist.
- **A team's copy** carries holds, sentences and who was told, and no locked copy. It says always: "What was removed for good isn't in it, and neither is a locked copy that may stay for a legal dispute." The hold's screen says: "Keep this Civicsmith until the hold ends. A copy of your team doesn't carry what may be locked." When a copy was put back, whoever placed a standing hold, and administrators who see it, get an item: "What may have been locked for this hold stayed in the Civicsmith that the copy was taken from. Don't delete that one before the dispute is over." Whether a complete copy should carry them is asked of Bob (section 13).

## 9. Holds from before

They stand: covered as now, no sentence, nobody told. Whoever placed one gets an item once: "Say what this dispute is about, and who has to be told." No data is brought over. New tables only.

## 10. Leaks looked for

| Where | Answer |
|---|---|
| A refusal (B18) | "covered" is met only by those who can open the hold; the question only by those who were told |
| "Can't be told just now" to somebody not told | only where the holds can't be read, hold or none |
| Something that stays past its day or waits a day | nothing waits |
| Tombstone, "a litigation hold covered it, or may have", "a litigation hold stands in your team" | the package hears "none"; the team-wide lines go from the words |
| Lists, counts, search, exports | live rows are gone; locked tables are not declared ones |
| Time | under a hold a removal makes some triggers and copies more: a little local work in one commit, no waiting. No measurement is proposed |
| Logs and errors | nothing is logged; a failed copy refuses the act as any failed write does |
| Bringing the same file in again | answered "stored" either way |
| The end of a hold | nothing moves for a day, and nothing tells |

## 11. Traps, and the case that tests each

Each case is one, where the thing is made; no package tests the store's part again.

| Trap | Tested by |
|---|---|
| 1. A row cleared by a plain statement, a replacing insert, `expunge`, or a package that joined | one case in `kernel/store`: a commit with each of them, a blob and a long text among the values; the copies hold each row as it was, no trigger is left, and with no hold nothing is written |
| 2. The ground is known late, or not at all | one in `kernel/store`: plain deletion, then `expunge` as unlawful: no copy; the same with none: a copy |
| 3. An earlier copy, the same file in another home, a part that two share | one in `kernel/store`: an archive with the file goes in the same commit; another letter with the same letterhead stays |
| 4. A project's store asked "whole"; an asking that follows, for good, locked and unknown; the tombstone's constant word | one in `kernel/store` |
| 5. Without `registerLocks` all is as today | the store's cases that stand |
| 6. The answers: two holds with yes and no; no answer; one of eleven minutes; another thing; a hold told since | one in `slice/litigation-holds`, as a table |
| 7. A tie cut; a document that others see; a private matter, one hidden later, one that doesn't exist; a hold on a hidden project | one in `slice/litigation-holds`, rows added to its table of what is reached |
| 8. Release, a new hold within the day, another hold standing | the store's fourth case; that of `left-words`, changed |
| 9. The shell asks once, sends again, and shows a plain refusal to a member not told | one in `ui/shell` |
| 10. A note goes, waits for the answer, or is locked | one in `slice/understanding`; the other packages of `own` each change the case they have |
| 11. A locked file keeps its bytes and is let go later, with no wake | one in `intake/captured-files`, one in `slice/import-keeping` |
| 12. The nine: refused by the near hold though an AI's words are involved | each one's case on "a hold elsewhere", rewritten |
| 13. The whole way once: removed under a hold, gone everywhere, released, gone for good | one in `app/plane` |

`left-words` asks `askHold` today whether a hold stands (`left-words.ts:67`) and would always hear "none", so it reads its own table, and `releaseLocked` looks again.

## 12. Three landings

| Landing | Packages (suites due) | What |
|---|---|---|
| **1. Prepared, changes nothing** | `kernel/store`, `kernel/passages`, `intake/captured-files`, `slice/import-keeping`, `slice/understanding`, `slice/looks`, `slice/standing`, `slice/assistant`, `ui/feed` (**9**) | the store's items; what follows a document asks with `follows` and its ground; files are named, and ask `isLocked`; `own` |
| **2. The switch** | `slice/litigation-holds`, `edge/words`, `ui/shell`, `ui/action`, `app/plane`, `intake/inbox`, `intake/sources` (**7**) | the judge, sentence, who is told, answers, new ops and items; the words; the question; placing and telling; `registerLocks`. The inbox and `sources` ask where they follow a document that is gone, and where a sender goes after their last item, which they do without an asking today; `sources` gives `own` |
| **3. The nine, and one** | `slice/citing`, `steps`, `guides`, `review-copies`, `docket-inbox`, `determinations`, `plan-replies`, `counsel-packets`, `contradiction` (**9**); `slice/case-evidence` | the nine ask the whole team where an AI's words are involved and trusted that to include the hold on the thing itself; now `askHoldOf` with `about`, and their branch for a hold elsewhere goes. `docket-inbox` and `case-evidence` say `follows` |

**26 packages, 26 suites, each once;** `kernel/store`'s once, in landing 1. A later landing changes no item that an earlier one's packages use, and new items make no other suite due. `ui/shell`'s runs in `ci` alone.

**Each step is safe by itself.**
- *After 1:* nothing locks, and every asking is answered as today, `own` and `follows` too; `kernel/passages` goes on waiting where it waits now. The inbox can't come here: asked of a document that is gone, it would hear "a hold stands", and the sender's words would stay in sight.
- *After 2:* all rules hold but one. In the nine, something covered that has an AI's words is locked where it should be refused; and what follows an owner's own removal in `case-evidence` and `docket-inbox` is locked. No evidence is lost and nobody learns of a hold. The question comes with the switch, never after it.
- *After 3:* complete.

About +1,650 and −750 lines, by eye.

**Contracts, in bytes now** (`wc -c`; none is to pass 100,000):

| Contract | Now | What is done |
|---|---|---|
| `kernel/store` | 99,601, built | seven items and one rule. No older item's comment was touched, so no other suite is due by it. Whatever comes next there needs room made first |
| `slice/litigation-holds` | 49,151 | +9,000 |
| `slice/understanding` | 92,755 | +100 (a code) |
| `slice/standing` | 32,492 | +100 (a code) |
| `intake/sources` 92,728, `slice/looks` 92,073, `import-keeping` 85,636, `inbox` 73,606, `ui/feed` 66,118, `kernel/passages` 49,855, `captured-files` 28,552 | | a sentence at most; the code is there already where it is needed |
| `slice/assistant` 100,178, `ui/shell` 100,509 | over | **nothing is added**; only `src` changes |
| `slice/citing` 99,995, `contradiction` 99,970, `determinations` 99,635, `steps` 89,796, `review-copies` 80,960 and the other four of the nine | | only shorter: the text on a hold elsewhere goes with its code |
| `edge/words`, `ui/action`, `app/plane` | under 21,000 | nothing |

**Not touched:** some 30 other askers. Their branches for "a hold stands somewhere" can't be reached any more and do no harm; one notice each takes them out with their next change. So for the feeds of `app/plane`, `registerLeftWords` with its takers, and the shared judge of "what goes, what stays" for `kernel/work` (HANDOFF 6.1), which isn't needed for holds any more.

**Closed by it:** B18, `n02grms00`, `nd3fwv4gz`. **Freed**, each a small unit of its own that needs its button: removing one's own account for good, and a source's link to the wrong person.

## 13. Canon, and whose decision

For the architects: `5qbxm3` ("not built yet" goes; what others see is locked in every project; a hold that a reader can't see locks and doesn't refuse; its last paragraph on an AI's words); `zvg7vw`; `84qp3v` (discards go on their day, locked while a hold stands); `6pgw5k`, `7vkb7r`; a new entry on locked copies.

All of it is technical and decided here. **Readings that Bob can overturn:**
1. What a hold covers and others see too goes out of sight, though today it is refused. So somebody outside a dispute can take a thing out of the disputing team's own use; the locked copy stays.
2. Another project's confidential words stay, locked, while any hold stands.
3. Discarded knocks leave on their day, locked.
4. "Its owner's alone" ends once somebody else has seen it.

**Asked of him in the viewer,** and nothing here waits for it: who may take locked copies out for a court or a lawyer, by whose act, and whether a complete copy of the team carries them. It is to be settled before a team's first real hold.
