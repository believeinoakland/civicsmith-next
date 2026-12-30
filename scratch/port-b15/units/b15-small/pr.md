# A leg on a duty with limits takes in the amounts it was judged by, and an amount from a table is as limited as the table's document

**What a member gets.** Where "over $50,000" sets a duty running, a finding that rests on that duty's deadline is now graded by the amounts too, and names their papers. And a member of a project who may see the table that an amount was read from is told in the duty's recorded changes what its own page says, and is noticed when it comes overdue.

**What changed**
- `substrate/money`: `documentUnder` answers the document that a fact rests on in the end, a table's too, to whoever sees the fact. The contract was at 99,971 of 100,000 bytes; it says the same in fewer words (99,875 with the new function).
- `substrate/obligations`: every place that asked for the document of an amount asks that. `OccurrenceRead.amounts` tells each amount and limit by which an event was judged: the fact, the grade of its reading, its document.
- `slice/question-reading`: the bound `trigger` of a leg on an occurrence is the weakest of the event's record, of each such reading and of the capture of its document; the documents are among those the leg rests on.

**Decided, as rulings**
1. The amounts count in the bound "what sets the duty running", and are no bound of their own. *Why:* they are part of that, and a new kind would change the published form of a case. *Cost:* a reader isn't told which of them is the weakest.
2. `occurrenceAt` tells the amounts with their grades; a leg doesn't go by `standsOn`, as the note of merge 9afd600587a0 had it. *Why:* `standsOn` names documents, events and norms alike and grades none, and two packages would have to know what a condition is.
3. A leg goes only by amounts that everybody sees who may read it, by its question and by what it names. With none left, or a limit left out or held no more, its letter can't be told. *Why:* a leg tells everybody the same, so a letter by a hidden amount would tell of it. *Cost:* on an open question, a duty whose one amount is limited to a project earns nothing until the paper is open or the question is limited too.
4. In what an answer rests on (`standsOn`) an amount from a table stays named by its own id. *Why:* it takes the table to see it, and not its document alone.

**Closes** `nxx50srhd`, `ny1hrh6fv`.

**Must act:** `slice/case-evidence` (`npghdpn5m`) and `slice/filings` (`n7ytkpc6q`), both Port's: take `OccurrenceRead.amounts[].document` into the papers behind an occurrence, and say so where one is `null`. Nobody else.
