# `w8-inquiry`: `slice/inquiry`, written from its contract

## Met

- `slice/question-keeping`: `subjectsOf`, asked for in [`w8-question-pieces.md`](w8-question-pieces.md), is an item of its contract. It judges the bound too, against what the question is about already, so `tieSubjects` of `slice/inquiry` judges nothing of a subject itself, and `openHeld` asks the same item.
- `slice/question-keeping`: each item that takes an open transaction joins it, as its contract says. Until now each wrote through the transaction it was given, so that `writeHeld`, `openHeld`, `expungeHeld` and `settleHeldFlag` failed for every package but itself (`kind_undeclared`). Its tests opened the transaction on its own store; they open it on another package's now, as every caller does.
- `slice/inquiry`, `nc31fb0qs` (C6): a requirement whose question was divided can be asked about again.
- `slice/inquiry`, its share of `nwn652cc4` and `nwzbapbnm` (C1): `takeUpForTeam` asks as it opens, and `makeTeamQuestion` is for one that was asked.
- `slice/inquiry`, `nwcd1neqz`, `nvcm13v45`: a rejected account keeps no private question shut, which `writeHeld` judges; and a question in an earlier form refuses each act as that, whatever else would refuse it.

## Owed by others

- `slice/citing`, `slice/question-reading`: both started before the mend above, and meet the fault at their first write. They merge `claude/w8-inquiry`, or take its commit on `slice/question-keeping` alone.
- `slice/citing`: an alarm for `inquiry-ageing` is set by `slice/inquiry` as the assistant surfaces a question. Where `openFor` surfaces one, no alarm is set for it, and the next firing or start asks its wake afresh. *Recommendation:* nothing more; 30 days hold many of either.
- `edge/words`, in the landing: why the system deferred a question is a code, `no_member_acted`, in `aside.reason` and in the history's line, both with `by` as `null`. A screen that shows a reason shows a member's words as they stand and this one by its words. Proposed: "Nobody acted on it for 30 days."

## For `claude/w8-question-family`

- `startInquiry` takes what `InquiryStart` names, after `startQuestionKeeping`. `whole` is first called at the scheduler's start, by the wake of `inquiry-ageing`, and never as inquiry starts.
- `last` is the one table that leaves; `INQUIRY_READINGS` names it.

## Must act

- `slice/question-keeping` `subjectsOf` -> none: it is new.
- `slice/question-keeping` * -> none: no other item changed, and each that joins a transaction now does what it said.
- `slice/inquiry` `INQUIRY_READINGS` -> none: only its comment changed, which says that one row leaves.
