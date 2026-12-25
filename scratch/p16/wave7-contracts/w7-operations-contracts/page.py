import re
f='docs/engineering/slices/port/owed/w7-operations-contracts.md'
t=open(f).read()
def r(a,b):
    global t
    assert t.count(a)==1,(a,t.count(a)); t=t.replace(a,b)
r("75,146 | 78,068","78,139 | 81,061"); r("71,852 | 74,345","72,113 | 74,606"); r("36,669 | 38,343","37,098 | 38,772")
r("131 of them read","127 of them read")
a=t.index("a look then says `indeterminate`, `text_missing`."); b=t.index("\n",a)
t=t[:a]+"a look then says `changed`, `undetermined`, as `main` does. So it is never a confirmation, and what cites the document is flagged once for each such version and not at every look: when uncertain, be noisy (`vv9nz7`, `5etp4n`). `FoundChanged` says so, and that such a version is compared anew when it is met again."+t[b:]
r("Four flaws of this family were met","Six flaws of this family were met")
r("`standAsked` writes a line.\n","""`standAsked` writes a line.
- A proposal made to the whole team may be taken up with an edit that names another project, a hidden one too; it then leaves everybody's list, and how it was taken up stands only where they can't see it, as `npsqh258p` says of a follow. `acceptStanding` takes a proposal up only for the project it was made for, or for none as it was, as `following-build.md` (K) has it.
- A turn's outcome is noted on the act though it was stopped and set going again, or taken over, while the look went on: the new standing's first turn is then put off by a whole interval, or its member's browser said to be unread. `noteTurn` takes whose turn it was (`TurnOf`).
""")
a=t.index("- `intake/interpretation`: `ChangeShown.why`"); b=t.index("\n",a)+1; t=t[:a]+t[b:]
r("`read_named_request` and `read_sweep`; `text_missing`; the acts","`read_named_request` and `read_sweep`; the acts")
r("`operationsWatched` and `actsResting` stay.","`operationsWatched` and `actsResting` stay. Of `OPERATIONS_TEAM_TEXTS` it registers with search each one whose kind's package it starts, so that an act no package supplies is in no search.")
r("`standing-acts` 75 (78 bound), `operations` 72 (74), `sweeps` 37 (38)","`standing-acts` 78 (81 bound), `operations` 72 (75), `sweeps` 37 (39)")
r("then `armCapture` and `armActs`. The row stays, `expunged`, with its project and the id of the document it was judged against, by which `actHistory` tells who could see it.","then `armCapture` and `armActs`, by this package, which opened the transaction. The row stays, `expunged`, with its project and the id of the document it was judged against, asked by `over` just before `forget`: by it `actHistory` tells who could see it. Where `documentFacts` knows that document no longer, it keeps nobody from the history.")
r("- `slice/standing-acts`: one test walks the table","- `slice/standing-acts`: `act` gets a column that counts its standings (`StandingAct.standing`): `makeAct` of a watch or a request writes 1, of a sweep 0, and each `setGoing` adds one. An owner's change of a sweep in force ratifies it and adds none, so a run cut by it counts as the turn it was.\n- `slice/standing-acts`: one test walks the table")
a=t.index("- `slice/operations`: `judgedBefore` doesn't take up"); b=t.index("\n",a)
t=t[:a]+"""- `slice/operations`, setting a stopped watch going: it finds the watch by its address and project with no sight, judges the document now given, writes the last day and the document judged against, and only then calls `setGoing`, which judges sight by that document. Else a member who may not see the document the watch was judged against while stopped is refused `act_unknown`, for which `watchDocument` has no word.
- `slice/operations`, `slice/sweeps`: `resumeRequest` and `ratifySweep` call `setGoing` with `fields: null`; the second hands on the caller's `version`.
- `slice/operations`, `slice/sweeps`: a look or a run that goes on in a later call keeps whose turn it was (`TurnOf`) beside it. A look begun in an earlier standing, settled later, doesn't count in `quiet`.
- `slice/operations`: `forget` of the `whole` of a project's watch keeps the project and a digest of the address, in a table that travels as `closed` does; `watchInvestigation` answers `stopped_by_member` by it, and `standUp` for a member's own asking removes it.
- `slice/operations`: `judgedBefore` doesn't take up a look that said `undetermined`: the two are compared anew, since a text may have been read again since."""+t[b:]
r("`readNamedRequest`, `text_missing`, and what `served` tells","`readNamedRequest`, `undetermined` compared anew, and what `served` tells")
r("and then `noteOn` for the day.","and then `noteOn` for the day and `noteTurn`, `anew`.")
r("Today only the older words can be removed; the address stays in the list of what was looked at.","Today only the older words can be removed; the address stays in the list of what was looked at. Removed for good, the address goes from that list too, and each line of it stays, with when a look was made and what came of it. A coded trace that can't be read back is kept for the project, so that watching its investigation doesn't set the same address going again; a member may still ask for it.")
r("- `m7q03v` holds:","- `5d3t3q`, body, after the sentence on expunging: \"Where all of a standing act is expunged, the addresses its looks asked are among those words, since a member typed them there: they are taken out of its rows, which otherwise stay as they were, in their place.\" Without it the rule names a paid result's address as the only one that leaves a row. It holds for a follow too (`qny0exanm`).\n- `m7q03v` holds:")
open(f,'w').write(t)
