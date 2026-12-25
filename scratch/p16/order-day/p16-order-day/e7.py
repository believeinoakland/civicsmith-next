def sub(path, pairs):
    s=open(path).read()
    for a,b in pairs:
        assert s.count(a)==1,(path,s.count(a),a[:90])
        s=s.replace(a,b)
    open(path,'w').write(s)
sub('packages/substrate/obligations/CLAUDE.md',[
("What an act newly cites is asked of the record (`src/citations.ts`)","""**What sets a due date** is `found/civil-time`'s `setBy` alone: its kind, whether law sets it, and whose a stated day is. A day is held as law's only under a held law or order, and as a report's only under a recommendation (`misstated` in `src/fields.ts`), and `Derivation` copies what the due date says. A form of `DueBasis` is told by the parts it has (`rule`, `cites`, `date`), never by `basis` alone: the kind `rule` is counted by a rule's key or stated.

What an act newly cites is asked of the record (`src/citations.ts`)"""),
])
sub('packages/substrate/calendar/CLAUDE.md',[
("**The calendar as members corrected it.**","""**A day that a law or an order states** has the kind `rule` and no rule's key: it is told by its `cites` (`DueAsk`), and no rule, office or calendar is read for it, in a count or in the reads over live deadlines. Its day is its `anchor`, so that whoever takes the anchor of an ask of that kind finds one in both forms. What sets a date is `found/civil-time`'s `setBy`, here too.

**The calendar as members corrected it.**"""),
])
