The page on an act says which days an outcome goes by, which papers of a search weren't read whole, and, where a duty is cited, that its law ended.

**What changes**

- **The days that an outcome goes by** (`ui/matter`). An outcome goes by every document that counts and gives the day, in the time of the place whose list it is. So its days can be others than the page shows for the event: two papers give two days, or an evening in Oakland was recorded in the time of London. Nothing on the page said so. Now it stands under Civicsmith's statement: "This outcome goes by another day of the act than its event gives: March 11, 2024. An outcome goes by the documents that give the day, in the time of America/Los_Angeles." The same stands in the form for a new act, where it says how a rule reads already.
- **An act whose day no document settles.** The page said this only where no document gave a day at all. It now says it too where one gives a day that doesn't settle it, as one that a machine alone read. The outcome then goes by no day, though the event shows one. While another rule of the same act does go by a day, it isn't said. Of an act that the record holds as canceled the page says that instead: its documents may settle the day, but no question about it can be answered.
- **A time held in UTC** (`ui/matter`). An event at seven in the evening in Oakland, held as two in the morning UTC, was shown as of the next day. It tells no place, and so not on which day it was there: it now stands with its time, as `ui/ai` shows it, and the day that the outcome goes by stands beside it.
- **The papers of a search that weren't read whole** (`slice/norm-answers`, `ui/matter`). Trying a search before it is brought now answers with `notReadWhole`: each paper given, as a list of the record's days or for one of them, whose text wasn't read whole. The form names them, each with its day, so that a member can tell which to have read again. Until now it told of the day alone. It also names those whose words a machine read and nobody checked against the page (`notChecked`): these leave a search open too, and the form gave the reason without the paper.
- **A time that a duty falls due** (`ui/question`). Where a member cites one, the list of times says beside "Nothing is owed any more" that what the duty rests on has ended, with its last day in force, in the words of pull request 1192.
- **Old titles** of three canon entries are brought up to date where code or tests cite them: `dwfzth` in `ui/matter`, `q7x94s` in a test of `ui/document`, `n8e337` in `slice/contradiction-acts`.

**Decisions, for whoever records them**

1. The days are compared with those that the page shows for the event, and not with the event's days in the time of the list's place (`daysGiven`). The reader sees the first, so it is the difference they need told. *Tradeoff:* a line more where only the time zones differ.
2. The days stand with the statement: also in the layer that folds while a finding fell, and not where the statement can't be read or something of the rule is withheld from the reader, since no outcome is given there.
3. Where the event gives no day, one with an open end, or a time held in UTC, the page says "goes by this day" and not "another day".
4. `notReadWhole` names a paper only where its own text wasn't read whole. A paper can leave a search open for another reason: a name that runs over two of its parts, hidden text that holds what is looked for, or a day that it doesn't name. It isn't named for these, since saying that it wasn't read whole would be untrue; the day is still told.
5. `notChecked` is added by `g7b99s`, by which Civicsmith says what is missing, and by `0xnnfv`, by which machine work is labeled wherever it is shown. The words state only that nobody checked them. A paper that the list passes over anyway, as one that didn't come from the body, is named too, and leaves nothing open.
6. A document that a search takes only a name from isn't named, and nor is the document of a passage: what would be read there says itself that it was read in part.

**Texts for the canon:** none is needed. `k1g17w`, `exh7c2`, `g7b99s` and `xpbt1b` stand as they are.

Nobody has to act on the changed contract: `ui/matter` alone reads the answer of `readBeforeLaying` (`docs/engineering/slices/port/owed/br-matter-days.md`).

Closes `n40fb714k`, `ng2cn4z21`, `ng37yd101` and `nqm1bkcbw`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq
