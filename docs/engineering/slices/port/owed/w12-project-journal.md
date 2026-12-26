# `w12-project-journal`: `slice/project-journal` with its code

In two parts. The first, here: the ground, the selection, milestones and their reminders, status reports, and the flags. It rests on `slice/project-stances` with its code.

## Met

- `slice/project-journal`, of [`w12-projects-contracts.md`](w12-projects-contracts.md), "Owes": a step's place is kept beside it. An act of the selection and of the milestones is no file of its own: a file is read with the whole document, so a long history of a large selection would be slow to read. The acts stand one to a line, up to 32 KB to a file, which is far below what one file may hold (`INLINE_MAX`), the reason for a file each.
- `slice/project-journal`, of [`w12-project-stances.md`](w12-project-stances.md): `journalFlags` answers `sourceWithheld`.
- `slice/answer-check`, of [`w12-names.md`](w12-names.md): it takes `InterviewQuestion` from here already.

## Decided

- `ProjectJournalStart` takes `whole`, the scheduler's own context, as `ProjectStancesStart` does. The gate lets in a member whom a published case opened the project to, whose sight doesn't hold it, and the feeds, the lane of the timeline and `remindersLeft` are given no call at all; without it neither could be answered from the bundles.
- `Milestone.stands` has `taken_off`. `milestones` answers those taken off after those that stand, and nothing in the answer told the one from the other: one that waits only for what is withheld looks the same.
- A milestone's last thing that the member sees is not taken off but with the milestone, though something withheld is still waited for: any other refusal would say whether it is.
- What a milestone waited for already, and is shown to the member, stays when they give it back, though the project has left the question or the step is gone since. So a day is moved without taking a stuck thing off.
- Something that was taken off a milestone and is waited for again is no longer said to be off it.
- A selection has an edge to what is in it, and none to what was taken out: what a member took out bears on the work no longer, and its history says that it was there. *Tradeoff:* when such a thing is removed, the project isn't told.
- The bound of a selection counts what is withheld from the caller too, since it is of what is held. *Tradeoff:* whoever is refused at it, and sees less than 5,000 things, learns that the rest are there. They are told already that something is.
- A change of the selection of which the caller may see nothing is left out whole, with its reason, which may name what is withheld.
- Taking out names what the caller doesn't see as unknown, whether it is there or not.
- A passage in a set that find holds, which can't be cited any more, makes the set another than the member saw (`set_moved`); it is left out where they said to go on. One named by its address is refused as unknown.
- A report rests on 500 things at most, and says so in the refusal: the contract gives no number.
- The skeleton has the questions the project set aside too, since it draws on them, and says nothing of how they stand; of what was selected, only documents that were captured, and the document of a passage.
- A reminder stays when its milestone is taken off, and then can be let go of and not set: the contract says what ends one, and that isn't among it.
- A day is the team's, in the zone of the profiles in force, and in UTC while none names one.
- A position that `journalFlags` never gave is read as the end, there being no code to refuse it by.

## Owed by others

- `kernel/authority`, `JoinedSinceReader`: it tells when a member who is back joined, and nothing of one who left twice. Any act in the project removes the reminders of whoever left and is back. Where nobody did anything here before they left again, `remindersLeft` would tell of the same ones a second time. *Recommended:* the reader's owner answers too when one who is out last joined, and `remindersLeft` tells of the reminders set since then alone.

## Must act

- `slice/project-journal` `ProjectJournalStart` -> none: `app/plane`, which starts it, is brought into step by this unit's second part.
- `slice/project-journal` `Milestone` -> none: `slice/projects`, which will draft a report from it, has no code yet.
- `slice/project-journal` * -> none: bound to their code, with their words as they were.
