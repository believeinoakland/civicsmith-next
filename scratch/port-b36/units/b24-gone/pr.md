# Nobody is late by a day whose paper is gone

A date of an action goes by a day that a member entered, with the passage that gives it. Since 1437 a date whose day isn't in that passage reads "Undetermined" once it passes, and nobody is told that it passed. That was asked anew at each read, so once the paper was expunged nothing could be found of it, the date read "overdue" again, and everybody on the action was told. A team that removed a paper thereby had its own pages say that an office is late, by a day that nobody can look up.

Now a day whose paper the record holds no more is treated as one that wasn't found, whatever was found before. The date keeps its day, as it was entered, and is marked; once the day has passed it reads "Undetermined", and nobody is told that it passed. The same holds for the dates of a plan's options. No migration, no new contract item.

## What members read

- **On the page of an action, the dates of an action on a matter's page, and the line of time of a plan's actions:** "A day that it goes by can't be found in the words cited for it: they don't give it, as they were read, or they were removed. So this date isn't called overdue. If another paper gives the day, the date can be added again from that paper."
- **In the calendar file:** the first sentence of it alone, since nobody acts there.

Before, both said: "A day that it goes by wasn't found in the words cited for it, as they were read." That is untrue of a day that was found before its paper went.

## Decided, as rulings, each with its tradeoff (sessions, under Bob's delegation of technical questions; none of it his words)

1. **A day that a date cites a passage for counts as not found where the text was found not to give it, or where that can't be told and the record holds the paper no more.** It is one answer for a day that was found before, found missing or never checked, and for a paper expunged, deleted or purged. *Tradeoff:* a lateness that the paper did show is told no more once the team removes that paper. The date stays with its day, reads "Undetermined" and says why; a member can state it anew from another paper; a reminder that a member asked for still comes.
2. **That isn't so of a duty.** One adopted from a law's own text stays as adopted once the team's copy of that text goes (`te0cnm`), and goes on reading "overdue": it rests on the norm, which is in the record with its citation, and the date on one passage alone. Where the date and the duty are the same, the duty tells it itself. *Tradeoff:* a date of the same law that nobody adopted as a duty falls silent.
3. **Nothing is kept of what a passage gave**, since that was read out of the paper and goes with it. So a paper that went before this lands is judged right at the next read. *Tradeoff:* nobody can be told afterwards that the day had once been found there.
4. **While the paper is held nothing changes.** Where it can't be told whether the text gives the day, the date goes by it, as before. *Tradeoff:* a day found missing can read "overdue" again after the page is read anew by a machine or a later scan takes the paper out of use. Anybody can still open such a paper, so "nobody can look" would be untrue of it. That wants the last plain answer kept; it is a flaw of its own, with a notice of its own (written, and to be raised with this; see left.md).
5. **Who could not see the paper is told of its date what they are of one by an event that they may not see:** no day, "undetermined", that something is withheld, no mark and no item. So nothing tells them that the paper went, or what it said. *Tradeoff:* a day that they read while the paper was held and gave it goes from their page. After a purge that is so for everybody, the member who entered the day too.
6. **Who could see the paper still reads the day on the plan**, as they do on the action. Its basis isn't shown there, and the plan says that something is withheld, as it did already of any basis whose paper is gone; the action shows the basis still. `slice/plans` took a paper that is gone as withheld from everybody; then the plan would have kept the day from the member who entered it, and the option's date would have been no longer the same one as the action's, so that a second reminder could be asked for.
7. **What was told stays told.** The item goes at the next read; the line "a date passed" stays in the action's history, once; a date that was met reads "met" and no longer "met late".
8. **Every text of the action that was approved and not yet sent reads as moved**, whether or not it names the day, since each rests on all the dates of its action; not so where the day had been found missing already, unless the paper was purged. A text approved from then on can't ask for an answer by that day. One approved before keeps its words and the line "answer by", its approval stands, and that it was sent can still be recorded: that it moved is told, and refuses nothing. After a purge nobody can open the approved file that has that line, its approver too, since its day is withheld from everybody. *Tradeoff:* the texts are to be looked at once more. That is right, since the team couldn't show the day if it were asked.
9. **An event goes by its own papers, as before.** Where its paper lacks the day and a member testified the same day, the testimony governs once the paper is gone; the day then has a basis that anybody can read, named as testimony, and the date goes by it. So a date by such an event may read "overdue" after the removal. Everybody on the action is told then. *Tradeoff:* a member's word then stands where a paper stood; it is so of every event that a member testifies to.
10. **A day that the other side stated in a reply isn't touched.** Such a date names the reply that a member recorded, and cites no passage, so its day was never held against a text. It reads "overdue" as before, also once the document of that reply is gone; it goes only as the reply is taken back. *Tradeoff:* there a lateness is still told by a day that only the member's record of the reply gives.

## Canon texts asked of Arch

- `s9p9w3`, in its last paragraph, after "with that reason.": "**Of a date of an action or of a plan's option the same holds once the record holds the cited paper no more, whatever the text gave while it was held, since nobody can look it up.**" The sentence "Of a date of an action or of a plan's option it isn't kept, but asked anew each time the date is read." stays true.
- `te0cnm`, at its end: "**A date of an action or of a plan that cites such a text, and that nobody adopted as an obligation, rests on that passage alone: once the copy is gone, it reads as undetermined when its day has passed.**"

It builds `8ghvb1`, `4vgeqc`, `8vc2p7`, `tnxf4b`, `d5kpaf`, `arfayn` and `xenz0n` as they stand.

## Notices met

- `nvjre4zx7` (flaw on `s9p9w3`): met.

## Old cases changed

- `slice/action-dates`, `day-unfound`: the pattern by which it counts the sentence in the calendar file follows the new words. Its helpers moved, unchanged, into `test/workers/passages.ts`, which the new cases use too.

## Tests

Two new small files, `day-gone` in `slice/action-dates` (3 cases) and in `slice/plans` (1), with the real expunging. In both the made-up day reader can't tell once the paper is gone, as the true one. They hold: three papers, found, missing and never checked, gone before the day; one gone after it was told, with a date met and a date whose paper is still held beside it, which stays "overdue"; whoever could not see the paper beside a date by a hidden event, in every field; a plan read by two members, its check, its reminder, and that it is still one date with the action's.

## What else to know

- `slice/action-dates` is changed with Port's word.
- A plan's date gets the mark `isDueUnfound` by its own notice; once both are in, it stands there too where the paper is gone.
