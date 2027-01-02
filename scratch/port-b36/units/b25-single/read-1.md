# b25-single, first reader: SOUND after these mends. Head 0b8c877b89 (origin/claude/sm-b24-joint at afc5387621 is in it)

## Mended, weighs
1. Person: "Since" was gone from a birth and a death, and the day was read of the fact's own words, which the form asks to copy as written. A death written "20 September 2026" was so kept with no day, and `personAt` never counted it. Now a field takes that day as a date (needed only where the words aren't one); the row shows it, or says that no date is given.
2. ui/projects/test/projects.test.ts, an old case, lists the ops one by one and lacked `lines_of`: it would have failed at the joint.

## Mended, small
- Queue: the walked item (F29) leads to a document and a watched address; the second was still "See to it on its page". Now "See the watched address".
- Find told two apart by their label alone; now by another name of theirs too, as Person and Objective do.
- Objective: posts held whose names weren't read were told as none; now as unread. "Held now or before" wasn't borne out (a post may begin later): "of any time".
- "Whether the member took this back isn't read yet" also stood where it was refused or couldn't be read: "hasn't been read".
- Money recorded: "who paid, who received or what it is about" left out a fund and an account; now "there is money in the record that names this".
- A sum refused where each figure is taken for its own period spoke of "the kind chosen"; reworded.
- People: "City Clerk, When this held: ..." in one line; now parted by a dot.

## Looked at and right
- Withheld: money that the reader may not see is not hinted at; an account that they may not read says only that it hasn't been read; the days offered for a sum are the member's own From and To; posts leave out members' declared ties; the withdrawal is always its author's (`withdrawObservation`), so the name is right.
- The vote: the one concerned alone is told that it is about them, by the item's own `who`; no vote can be taken back, and not voting counts against, as the contracts say.
- find.test.ts is mended right. slice/content is below ui/find, as ten other ui packages have it; app/plane depends on it and starts it already.
- The merge had no conflict; both sides' words in edge/words stand.

## Left, told
- Where money on somebody went with a letter and none is left, connections says that nothing is joined; the Money trail says what went.
- Claims on more than ten other records: those past the tenth aren't told apart.
- Two pages of one kind in one queue item would still read alike; no item read here has two.
- What left.md lists stands.

## Run
Types of the five packages, of all that stands on the four ui packages, and of app/plane: passed. biome 0, package-keys right. The four new test files: each once after the mends and the merge, passed. No suite.
