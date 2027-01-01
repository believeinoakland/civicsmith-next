What waits leads to where it is settled, and what can't be told says so, in the assistant's panel, a question, a plan and an action

## What changes, by screen
- **Assistant, "What it proposed".** Over all stands "What becomes of each is for a member to decide." Dates and events, duties and powers, people and offices, things to follow, things to watch, public registers and guides are named by what they are, lead nowhere, and say "No page shows these yet, so nobody can take them up. They stay held." Figures, what an office said, and steps keep the way to what the work was over, and say which part of them has a page and which has none.
- **Question, the times of a duty to choose from.** After "Undetermined" stands why. Beside "Overdue" and "Met late" stands that it isn't known whether what the duty rests on was in force on the day that counts, with why, where that is so; what was removed of that answer is told too.
- **Plan, a phase that waits for a duty.** The same in its list of times, and, where the reason doesn't say so, "A day that it goes by wasn't found in the words cited for it, as they were read".
- **Plan, the dates of an option, "Where it stands" and the line of time; an escalation's dates.** A day that wasn't found in the words cited for it is told as that, and no longer as the law's, a body's or a contract's.
- **Action, a date and "How this was worked out".** The same in both. The working said "The body itself said when this is due." of a day that the passage doesn't give (F20 of the second walk).
- **Action, whom it speaks to.** Whoever began to hold the office, with no end stated, is named with since when: "Recorded as holding it: … since …", always followed by "Undetermined, because no end is stated, so it isn't known whether they still hold it".
- **Home.** An item that a claim on two records was withdrawn leads to the person's page, beside the person's name, which led there already.
- **Cells of a file of one table** are told by themselves, "Cells A1:C3", in ui/question, ui/projects, ui/matter and ui/action.

## Contracts
- `slice/plans`: `OptionDate` and each of `WhereItStands.waits` gain `isDueUnfound?: true`, with their comments; `PlanCheck`'s comment is shortened and keeps its duty. 99,814 bytes, of 100,000. Nothing stored changes, and no migration: the field is worked out at each read and goes into no kept copy.
- `ui/ai`: "with the way to where it is held" gains ", or that no page takes it up yet"; rule 18 of its CLAUDE.md likewise.

## Decided, as rulings (sessions, under Bob's delegation of technical questions; none of it his words)
1. **The sentence over what was proposed claims nothing of what it does meanwhile**, since a sentence pointed out in a letter holds back its approval, and a judged pair counts, before anybody acts on them. *Tradeoff:* it says less than before.
2. **What no page takes up stands in one table of `ui/ai`, by the proposing act** (`PAGELESS` in conversation.ts), and no type or test guards it. *Tradeoff:* whoever builds such a page has to take its entry off by hand; its comment says so. A guard in types would have changed two contracts on which every screen rests, for a list that one page reads.
3. **No row says what the member could do instead**, since it gives only how many were proposed and never which.
4. **A kind with a page for a part keeps its link**, though this one of it may not be shown there; the sentence says so.
5. **The doubt about being in force is told only beside "Overdue" and "Met late"**, as the due date's page does, and what was removed of that answer only where it is told. The plan's list tells of no removal, as before.
6. **The short sentence of why it isn't known whether something was in force stands in `ui/question` and in `ui/matter`**, as in `ui/subjects`. *Tradeoff:* three copies of some fifteen lines, whose words are written once; a screen package can't take it from another.
7. **A date of a plan carries `isDueUnfound` by the same finding as the action's clock**, for who is told the day; to who may not see the passage or the event the day is `null`, with no such field, and the two are answered alike. Beside an older day that a closed plan kept, the field speaks of the basis as it is read now.
8. **A day that wasn't found is nobody's wherever a page says whose it is**, also where a rule counts from an event whose day wasn't found: "A law or an order sets this deadline." goes there too, by the contract of `Occurrence` ("told as no law's, order's or paper's") and `s9p9w3`. On an action the rule's citation stays, so that the basis is still named (`3x3dej`). "It has to come before something else. It is no deadline the law sets." stays, since it says whose the day is of nobody. A day that the team set itself is never so marked. *Tradeoff:* a plan's page, which shows no citation, then names no basis for such a date; the action's page does.
9. **Whoever began to hold an office is never named as holding it**: one function draws the name and the "Undetermined" that follows, so neither can stand alone. The letter goes to the office, and nobody is chosen.
10. **Cells told without "csv":** the function stands in each screen package, since `ui/shell` has no room in its contract. *Tradeoff:* a workbook's sheet that is itself named "csv" is told without its name.

New words: four in a list of their own, `assistant-screens.ts`; `screen.due-date.day-not-found` in `subject-screens.ts`, which the unit on late decisions uses too.

## Canon texts asked of Arch
- b386fv, "Not built yet": in place of "no page takes up those other kinds once they were set aside, though the packages beneath do": "no page shows those other kinds, open or set aside, or takes them up, though the packages beneath do, and the assistant says so of what it proposed. Steps for a project or the whole team are among them."

## Notices met
nc9n1wz34, nefa6r4ma, n8dcah9sm, nhxerzkbg, ndv3ngsqk. Of ngzzwgsts: whoever began to hold an office, and F20; it stays open for F21, which is drawn apart.

## Old cases changed
- ui/question test/evidence.test.ts, the list of a duty's times: its made-up time lacked `reason`, which the contract always gives.
- slice/plans test/workers/day-unfound.cases.ts: both cases hold the new field too, at the option, where the plan stands, and for a passage and an event.
