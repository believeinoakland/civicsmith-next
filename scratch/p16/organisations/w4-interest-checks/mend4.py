R='/home/user/w4-interest-checks/'
def sub(p,pairs):
    s=open(R+p).read()
    for a,b in pairs:
        assert s.count(a)==1,(p,s.count(a),a[:90])
        s=s.replace(a,b)
    open(R+p,'w').write(s)
sub('packages/substrate/interest-checks/CLAUDE.md',[
('one check version over one person is a unit, and a unit is one transaction. A pass goes over many firings.','one check version over one person is a unit, worked in segments, each one transaction and each taking whole first facts, in the order of their ids; `run` keeps the last unit done and how far the one under way got (`within`). A pass goes over many firings, each bounded by its budget and by a number of segments, since the platform\'s clock stands still while a run works.'),
('- **What a result rests on**','- **It reads whole** (`Held` in `src/checks.ts`): every line, event and money fact of each entity a check leads to, page after page. A bound on what is read would let rows that a reader may not see leave unread what they may, and no word of it could be given them. So a bound may only divide the work, never end it.\n- **What a result rests on**'),
("the statuses it had in turn are kept beside, and a reader who reads that it gives no day is not told the match.","what tells each reader whether the event gave its day at each run (`substrate/time`'s `eventOffs`, read whole) is kept beside, in turn, and a reader who reads that it gives none is not told the match."),
])
sub('docs/engineering/slices/port/owed/w4-interest-checks.md',[
('''- `substrate/money`: the comment on `factsOfParty` names `substrate/interest-checks`' run as its reader.
''','''- `substrate/money`: `factsOfParty` takes, where it is given, the fact to read after, and its comment names `substrate/interest-checks`' run as its reader.
- `substrate/time`: `eventOffs` can be read whole, for a package that judges by who may see each attestation later.
- `substrate/interest-checks`, against `w4-organisations-contracts.md`: `CheckCut` and `cut` of `checkResults` are gone, with the table `check_cut`, so the checks hold six tables. The run stopped at 500 rows of one entity, so rows that a reader may not see could leave theirs unchecked, and no reader could be told so without being told of what is hidden. It now reads whole, over as many firings as that takes.
- `substrate/interest-checks`: `found` is right where an event was canceled and held again between runs: what told each reader whether it gave its day is kept for each run.
'''),
('''## Owes
''','''## Owes

- The canon: `b62mnn`'s text says that this package holds "where a run did not read everything". It reads whole now, so that clause goes with the next fold.
'''),
("- `substrate/money` `factsOfParty` -> none: its comment alone, which names who reads it.","- `substrate/money` `factsOfParty` -> none: a last argument that may be left out, for reading on; without it the read answers as it did.\n- `substrate/time` `eventOffs` -> none: a last argument that may be left out; without it the read answers as it did.\n- `substrate/time` `EventOffs` -> none: its comment alone, on what it holds where it was read whole."),
])
s=open(R+'docs/engineering/slices/port/owed/w4-interest-checks.md').read()
s=s.replace("goes with the next fold.\n\n- `substrate/organisations`","goes with the next fold.\n- `substrate/organisations`")
open(R+'docs/engineering/slices/port/owed/w4-interest-checks.md','w').write(s)
