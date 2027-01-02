# Tables of what offices did: why, how it ended, for whom, and how a duty stood to each act (item 1221)

Unit 3 of like cases, on units 1, 2, 7, 9a and the cut of item 1220 (pull request 1253).

**What a member gets.** A frozen table of an office's uses of its powers now says of each act the reason, the decision, the class of whom it concerned and the relationship, each with whether the words are the office's own or reported. A second table holds the acts that one duty covers, with how the duty stood to each. Both tell beside their rows what is no row: canceled, undated, outside the duty's limits, linked to no power. A table can be asked whether it would read otherwise now.

**What changed**
- `substrate/datasets`: `freezeUses` takes powers and a class; new: `freezeOccurrences`, `frozenStands`, `actsOfTable`, `Table.frozen`, `subject_class_refused`, `duty_without_acts`, `occurrences_unread`.
- `substrate/dataset-forms`: the columns of such a table and what each means. `substrate/people`: `localitiesFor`. `substrate/obligations`: `standsOn` answers how the source stood on those days too (`sourceInForce`), and of an event that sets nothing running what tells that, the day it would have been due among it.
- `edge/words`: the words of the new codes. `app/plane`: the four handles. `tools/world-analysis` starts `substrate/office-acts` too.

**Decided, as rulings** (docs/engineering/slices/contracts/like-cases-units-3-4.md, unit 3, 1 to 39). Those made while it was built:
- 26: what a table was asked for is part of its key. Else two duties whose acts read alike were one table.
- 27: a class table declared in a project alone gives a class only to a table frozen there. *Tradeoff:* the member freezes there.
- 28: the refusal is `subject_class_refused`, since `class_refused` is what `kernel/ops` answers a caller.
- 29: every locality held for the day is told. *Tradeoff:* groups by locality are finer than by town.
- 31: a table is hidden from whoever can't see that an act names the one whose act sets the duty running. *Tradeoff:* where no participant states it, all that the member saw of the event must be seen, so a table may be hidden from somebody who could have been told the act by another document.
- 32: what a state stands by is asked in the turn that answers it, and the table is worked out anew where any of it went before the last wait was over, three times at the most, then refused.
- 33: an act from after the duty was withdrawn is in no number.
- 34: a table whose state a calculation or a table's money fact gave goes with that, and that one's package tells it.
- 36: how a source stood on an act's day is told by `standsOn` of `substrate/obligations`, once for each act. Else a power's uses were counted anew for each day, and all that sets a duty running gone through for each act that it asked nothing of.
- 37: the events of the days asked are read in parts, up to the 5,000 that one table takes. *Tradeoff:* where one day alone has 500 and more follow, or over 500 acts have no known day, the table is refused.
- 38: an act is unlinked by the days of its own zone, as a use is asked for by them.
- 39: an office that was corrected to another is that one, for a relationship and for what nobody linked.
- 35: a decision read in a text kept inside the team keeps the table whole.

All are the session's, on technical questions; none is in Bob's words.

**Contract changes and who must act:** docs/engineering/slices/port/owed/b13-tables.md. Nobody: whoever must follow does so here.

**Canon:** no text is asked for.

**Notices closed,** with proof (acts.cases.ts and sets.cases.ts of `substrate/datasets`)
- `n33c4cax9`: the columns are filled ("a reason and a decision are the office's own before a reported one ..."). What is left, the recipes and the screens (units 4 and 5), is notice `nk11dd1v5`.
- `nr12shgm7` (`2pb6vf`): "a duty's table has every dated act with how the duty stood to it, and tells the others beside, each once"; the same act is never in both kinds of column (`columnsOf`).
- `nwz9d3t5s` (`4x1he7`): the grades with and without a reason, a class and a decision are held equal in the first case named.
- The notice that 1253 raises on `substrate/datasets` (`Occurrences`, `occurrenceAt`, `heldUses`, `standsOn`): taken in here.

**Checks:** after the second reader's mends, on main with 1248 and 1250, `pnpm check` of `substrate/obligations` and `substrate/datasets` passed. Before the first reader's mends, `pnpm check` of `substrate/analysis` and `substrate/people` and the plane's own cases passed; `edge/words`' `bound.test.ts` after its one mend, and `slice/question-reading`'s `strength.test.ts`. What rests on the later mends runs in ci. `canon package-keys --check` and `canon merged --dry-run` name nothing of this unit.
