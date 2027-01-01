# A day found missing from its paper stays so while the paper can't be read

A date of an action goes by a day that a member entered, with the passage that gives it. Where that passage was read and lacks the day, the date reads "Undetermined" once the day passes, and nobody is told that it passed. That was asked anew at each read and kept nowhere. So once it couldn't be told any more, of a paper still held, the date read "overdue" again and everybody on the action was told that an office is late, by a day that the paper doesn't give. A weekly scan that puts the file on hold is enough for that.

Now it is asked as the date is stated too, and "the day isn't there" is kept with the date. It holds for as long as the paper is held and nothing can be told. The dates of a plan's options keep the same. What members read is as it was; no words change.

## When an answer is lost while the paper is held

- a scan's finding or warning, an encryption or altered bytes put the file on hold. This comes unasked;
- a picture is read, for a passage without a page;
- the whole is read anew and less of it counts as read, or the cited place is no longer in it;
- a new release, or other words of the place's language, finds a doubtful date where there was none.

The notice names as its first way that a page is read again by a machine. That is narrower than it says: a page that has the file's own words can't be given to a machine to read, so it happens only to a passage without a page, by a picture.

## Decided, as rulings, each with its tradeoff (sessions, under Bob's delegation of technical questions; none of it his words)

1. **That a cited passage doesn't give the day is kept with the date, as found when the date was stated, and holds where it can't be told now.** It is a column on the date's row (`clock.day_missing`), written in the same commit, and a field in the option's own JSON. No table, no daily round. *Tradeoff, the gap that is accepted:* "overdue" can still be told of a day that the paper lacks, where three things come together: the text could not tell as the date was stated, a later reading told that the day isn't there, and after that it can't be told again. It is rare, since a member chooses the passage from what a search of the text found, so the text was read by then. It can come about by a program that reads better and then a scan; by a date stated in the minutes while a long document is still being read; or by a date put on the action's clock by hand from a plan's option, or by taking up what was proposed for it, while a scan holds the paper. The same passage and day stated again on the same action, as a date is corrected, keep what was found of them. The page may have said meanwhile that the day wasn't found. Closing it wants each cited passage read every day, or a feed of readings, and neither closes it wholly.
2. **What the text says now always goes first.** Once it gives the day, the date reads "overdue" and is told. *Tradeoff, the hush:* where a day was missing as the date was stated, a later reading finds it, and then it can't be told, the date reads "Undetermined" for as long as that lasts. An item already told goes meanwhile and comes back, the same one. That is never untrue of an office.
3. **Nothing else changes where it can't be told.** A day that was never checked, or that the paper gave, goes on being told as passed while a scan holds the paper. To count such a paper as lacking the day would hush a lateness that the record shows, under a scanner's false alarm. *Tradeoff:* dates stated before this have nothing kept, and go as before; nothing is filled in afterwards.
4. **What is kept isn't words of the paper.** The row had the document, the place and the day already, and the day is the member's; added is only that this day is not there. So an expunging leaves it (`d5kpaf`), and the row, which is only added to, isn't rewritten. *Tradeoff:* after an expunging a complete copy of the team's data still tells that the day wasn't in that paper. On the pages it changes nothing, since a paper that is gone counts as lacking the day anyway.
5. **Who may not see the paper is told nothing by it.** They read no day, "undetermined" and that something is withheld, as they did while the paper could be read. Before, the day appeared to them once a scan held the file.
6. **An option written again keeps what was found for each date left as it is; a date given a basis is asked anew.** Where that can't be told now, the same basis sent again keeps what was found. *Tradeoff:* the same passage with any other basis, or another day, has nothing kept, and goes as one never checked.

## Canon text asked of Arch

- `s9p9w3`, first paragraph. "Of a date of an action or of a plan's option it isn't kept, but asked anew each time the date is read." becomes untrue. In its place: "**Of a date of an action or of a plan's option it is asked anew each time the date is read; that the passage didn't give the day as the date was stated is kept with it, and holds while the paper is held and it can't be told.**"
- The change before this one (sm-b24-gone) asks for a sentence in the last paragraph of the same entry, and says there that this sentence stays true. With this in, it doesn't: both are to be folded together.

It builds `8ghvb1`, `4vgeqc`, `8vc2p7` and `d5kpaf` as they stand.

## Notices met

- `nfaek133w` (flaw on `slice/action-dates` `isDateUnfound`): met, but for the gap of ruling 1.

## Old cases changed

- `slice/action-dates`, `day-unfound`: it had the answer go from "missing" to "can't be told" and waited for "overdue", which is the fault mended here. The answer now goes to "it is there"; all that follows stands.

## Tests

Two small new files, `day-anew`: in `slice/action-dates` (3 cases) a date found missing beside one never checked, both unreadable before the day comes; one met after its day, which isn't late; the text that gives the day later; one stated again while the paper can't be read; and who may not see the paper, in every field. In `slice/plans` (1 case) the check and the reminder, through a writing that leaves the date, one that sends the same basis again, and one that gives it another day.

## What else to know

- One migration, a column that may be empty, on `clock` of `slice/action-dates`.
- `isDateUnfound` takes one more argument, `was`, that may be left out. Nothing in the contract of `slice/plans` changes.
- For the joint description with sm-b24-gone: its ruling 3 ("Nothing is kept of what a passage gave") stays true of a day that was given; its ruling 4 ("a day found missing can read 'overdue' again") becomes true only in the gap of ruling 1.
