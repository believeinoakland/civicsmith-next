# `w8-inquiry`: `slice/inquiry`, written from its contract

## Met

- `slice/question-keeping`: `subjectsOf`, asked for in [`w8-question-pieces.md`](w8-question-pieces.md), is an item of its contract. It judges the bound too, against what the question is about already, so `tieSubjects` of `slice/inquiry` judges nothing of a subject itself, and `openHeld` asks the same item.
- `slice/question-keeping`: each item that takes an open transaction joins it, as its contract says. Until now each wrote through the transaction it was given, so that `writeHeld`, `openHeld`, `expungeHeld` and `settleHeldFlag` failed for every package but itself (`kind_undeclared`). Its tests opened the transaction on its own store; they open it on another package's now, as every caller does.
- `slice/inquiry`, `nc31fb0qs` (C6): a requirement whose question was divided can be asked about again.
- `slice/inquiry`, its share of `nwn652cc4` and `nwzbapbnm` (C1): `takeUpForTeam` asks as it opens, and `makeTeamQuestion` is for one that was asked.
- `slice/inquiry`, `nwcd1neqz`, `nvcm13v45`: a rejected account keeps no private question shut, which `writeHeld` judges; and a question in an earlier form refuses each act as that, whatever else would refuse it.

- `slice/inquiry`, `nb2csc3hn` (C8): `inquiryRebuild`. The last position the feed of drawings gave leaves with a copy, so the feed goes on above it; and where a package tells drawings, nothing is set aside until all are told anew.
- `slice/inquiry`, `nafkzvvdn` (item 751): a question that another rests on is deferred, and not dismissed.

## Owed by others

- `slice/citing`, `slice/question-reading`: both started before the mend above, and meet the fault at their first write. They merge `claude/w8-inquiry`, or take its commit on `slice/question-keeping` alone.
- `slice/citing`: an alarm for `inquiry-ageing` is set by `slice/inquiry` as the assistant surfaces a question. Where `openFor` surfaces one, no alarm is set for it, and the next firing or start asks its wake afresh. *Recommendation:* nothing more; 30 days hold many of either.
- `edge/words`, in the landing: why the system deferred a question is a code, `no_member_acted`, in `aside.reason` and in the history's line, both with `by` as `null`. A screen that shows a reason shows a member's words as they stand and this one by its words. Proposed: "Nobody acted on it for 30 days."

- `slice/inquiry`, whoever next opens its contract: `kernel/notice` has an item give the title of each instance, `null` saying that it has none. Nothing given to `startInquiry` reads the title of what a question was raised from, so the item of a surfaced question gives each instance by its id, as a `question` or a `record`, with `null`. Without the instances a project that set the item aside wouldn't get it back when another one is found alike. *Recommendation:* `InquiryStart` takes a reader of a record's kind and title, which the root has already for `ui/feed` (`named`).
- `slice/inquiry`, the same: the table of a wait says that a new day makes it wait again, and `WaitState` that one looked at on its day or since is `looked`. Where a member answers with today as the new day, both can't hold. It reads `looked`, and nothing is told again that day. *Recommendation:* one clause in the table: "or looked, where the new day is today".
- `slice/inquiry`, the same: no comment says how long what is awaited, or from whom, may be. Each is held to 500 characters, as a note is. *Recommendation:* the comment on `setWait` says so.

## For `claude/w8-question-family`

- `startInquiry` takes what `InquiryStart` names, after `startQuestionKeeping`. `whole` is first called at the scheduler's start, by the wake of `inquiry-ageing`, and never as inquiry starts.
- `items` is bound with `INQUIRY_ITEMS`. The catalog ids are `inquiry-1` and `inquiry-3`; `inquiry-2` is left for the kind of a cited passage that moved, which is `slice/citing`'s. The three follow the order in which `edge/words` lists the kinds, since nobody read the earlier ids. Whether a copy that is installed holds items under other ids was not checked.
- `inquiryRebuild(inquiries)` goes to the restore, after `questionKeepingRebuild`. `registerWorkOrder` and `drawingsWillBeTold` have nobody to call them yet: until then no work serves anything, and no question is refused as `drawings_untold`.
- `questionBegun(inquiries, question)` is what publication gets as `begun`. It asks `whole`, so it is not called before that is filled.
- A To-do of a wait names the wait as its subject and the question as its case: a screen that sends `answer_wait` or `remind_me_of_wait` takes the two from there.
- `edge/words`, the refusals that a member can meet and that have no words yet: `drawings_untold`. Proposed: "Your team's record was put back a short time ago, and the projects haven't all said yet which questions they use." and "Try again in a little while."
- `edge/words`, what `text_malformed` tells of a wait as `field`, with `slice/inquiry` as the owner: `awaited`, "What is awaited"; `awaited_from`, "Who it is awaited from". The note is `slice/question-keeping`'s `note`.
- `edge/words`: every other refusal, each act but the assistant's own, both kinds of item with their codes and values, and `WaitState` have the words they had.
- Codes nobody meets: `registration_refused` and `work_order_registered`, as it starts; `not_the_scheduler`, between packages.
- `last` is the one table that leaves; `INQUIRY_READINGS` names it.

## Must act

- `slice/question-keeping` `subjectsOf` -> none: it is new.
- `slice/question-keeping` * -> none: no other item changed, and each that joins a transaction now does what it said.
- `slice/inquiry` `INQUIRY_READINGS` -> none: only its comment changed, which says that one row leaves.
