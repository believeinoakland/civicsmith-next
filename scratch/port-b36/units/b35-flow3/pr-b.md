# Piece 3, builder B: the menus and the drawing (claude/sm-b36-menus)
An answer made of the papers' own sentences can be changed by its member where it stands: a sentence, a label beneath it, an open part or a contract's heading is pressed and opens a small menu. What was changed stands beside the answer on the member's device, and the next question goes by it.

## Rulings
1. **A button for two or three contracts reads "Show every number again", not "Show both".** There may be three headings, and it also stands in the line of a number that was left out, where "the others" would be the wrong ones. Tradeoff: two words more.
2. **A number's heading has its own look: bold, without a triangle** (`note` > `small` > `fold`, a third rule in `screens.css`). As a label it would be small print, and two contracts would run together; as a plain fold it would look as if it hid its sentences. Tradeoff: one rule more than the paper has.
3. **Every button has its explanation,** since the shell's `press` asks for one. Hence more sentences than the paper counts, and one of them of its own for a sentence that may change what another says: that one still goes along, behind the other (finding 9), so "doesn't go along" would be untrue of it.
4. **What an estimate holds is put away by any pick,** also one over another thing: the keeper doesn't know which answers it went by. Tradeoff: a member who had one open elsewhere asks for it once more. One of work that waits stays. A pick made in another tab puts it away too, once this tab hears of it.
5. **Beside headings, a sentence that the member put in goes to an AI as "Named at first, ...",** and not as an answer. Nobody said under which contract it stands, and among the others it would be told as standing under none. Tradeoff: there an AI takes it for less than the member does.
6. **Of a set that differs, nothing is told on to an AI once one line is left of it,** or once the member said that it doesn't differ.
7. **What is left beneath a line that was left out, since another still needs it, stays there** under "Read this with sentence 4:". Under a number that the member didn't choose it stands behind the line "Left out by you: ...", and not in it: it still guards a sentence that stands.
8. **A line that went with one left out keeps its number in the fold,** where another sentence speaks of it.
9. **"The other is in sentence {number}" names the first sentence still standing** that gives the other amount.
10. **A pick made while the device was writing the answer isn't lost:** it is written behind it.
11. **Where a part was emptied by the member alone, the AI's "no whole answer to a part" isn't said,** only "As you left it, no sentence answers this:". It would be untrue of the AI.
12. **An answer that came as "none" keeps that sentence** after a line was put in: it says what the AI found.
13. **Picks aren't merged between tabs at the first taking:** where another tab already kept the answer with picks, those stand and the ones made here before go, which the answer then says ("This device couldn't keep that change, ..."). Tradeoff: only where one tab could write and the other couldn't.

14. **A press leaves its fold where it stands in the page, open.** The shell names a button by its words too, so each new button is a new one; the keyboard goes to it since the row that holds it stays. So each menu is two parts that always stand (what is told, and the buttons), and a sentence with menus is wrapped alike with and without lines beneath. Exceptions: "Put it with the answer" and "Take it out again" move the sentence, and a part that the member emptied moves as they call it answered.
15. **A part that the AI left open and the member calls answered stays at its place under the AI's line,** and doesn't move to the end.
16. **Sentences that the member put in stand under "Put with the answer by you:".** Without it they would read as standing under the last contract's number, and nothing in sight would say whose they are.
17. **"As you left it, there is a sentence for each part. The AI may have missed one."** The second sentence is the AI's own caution, which a pick must not take away. Where the only change is a sentence put in, the line stays as it came.

## Where the code showed the paper different
- `leftAs` stands in `src/left-as.ts`, not in `conversation.ts` (1,075 lines already). `asRead` was changed by piece 2, not here.
- `said-none` also stands where a member may no longer see all that was read and no sentence is left: with an empty list of quotes the next question goes to the papers.
- The words stand in a file of their own, `picked-screens.ts`. The dot is part of piece 2's sentence, so it also stands where there is no menu yet.
- Older answers without `parts` have no "It's answered here", as the pick would do nothing.

## For the folds (item 1408)
- **`3sjajj`:** as drafted in for-arch.md, with "how far the rest answers is worked out anew and told as the member left it; a count of days goes where one of its two days was left out or a sentence was put in". Add: "of two or three contracts one can be let stand alone". NOT done: right click, long touch; tables, editions, the other jobs; telling whoever relies on a result; a history of earlier picks. Who owes: `ui/shell` (right click, long touch, with tables), `ui/subjects` (tables), `substrate/analysis` and `slice/reevaluation` ("in place of", telling who relies on it).
- **`7z23py`:** after its first sentence, "What a member changed in an answer is kept with it, and goes with it." Owes: none.
- **`b7szx9`:** nothing of its own beside that. Owes: none.
- **`vm8xj2`:** "Was this right?" is gone from under answers of the papers' own sentences; it stays under those that an AI wrote. Arch looks at the entry.

## Old cases changed (none run)
- `which-differ.test.ts`: the three `some-differ` sentences carry their numbers as a value.
- `ai.test.ts`, `panel-says`, `web-looked`, `quotes-along`, `drawn.ts`: the keeper's state has `picks` and `notPicked`.
- `ai.test.ts` at "judging it is offered": read, still true (that answer has no `searched`). Other old cases draw without a keeper, so no menu stands in them.

## Sentences a member reads
New, `screen.assistant.*`:
- Above: "Press a sentence, or a line beneath it, to change it." / "You changed this answer. Your next question goes by it." / "This device couldn't keep that change, so nothing was changed."
- Whose word: "Picked by AI" / "Picked by you" / "Counted by Civicsmith" / "The AI didn't mark them. Civicsmith sees only some mistakes."
- "Leave it out": "It stays in its place as one line, left out by you, and doesn't go along with your next question."
  Of one that may change what another says: "It stays in its place as one line, left out by you. It still goes along with your next question, behind the sentence that it may change."
- "Put it back": "It stands again as it came."
- "Put it with the answer": "It stands last among the sentences that answer, and goes along with your next question."
- "Take it out again": "It goes back to where it stood before you put it with the answer."
- "They don't differ", "They do differ": "It is then told here as what you said. The sentences stay as they are."
- "It's answered here": "It is then told here as what you said, and this part no longer counts as open."
- "Only this one": "The sentences under any other number are then left out by you. You can show them again."
- "Show every number again": "The sentences under each number stand again as they did before you chose one."
- In place of what was pressed: "Left out by you" / "Left out by you: {number}" / "Put with the answer by you:" (above those) / "You said that these don't differ." / "You said that these differ." / "You said that this is answered: “{words}”" / "You said that the part which the AI didn't name in your words is answered."
- How far: "As you left it, there is a sentence for each part. The AI may have missed one." / "You left out a sentence, so Civicsmith can't tell whether the others answer all of it." / "As you left it, no sentence answers this:" / "As you left it, no sentence answers a part of what you asked. The AI didn't say in your words which part." / "You left out every sentence of the answer."
- To an AI: "No sentence of the papers stands as an answer."

Changed: "• Two amounts stand here for this. ..." (the dot); "... gives this differently: {numbers}.", "... gives another amount: {numbers}.", "... gives another day: {numbers}."
