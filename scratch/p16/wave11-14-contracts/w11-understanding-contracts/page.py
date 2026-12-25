f="docs/engineering/slices/port/owed/w11-understanding-contracts.md"
t=open(f).read()
P="docs/engineering/slices/splits/contracts/slice-understanding.ts"
b=open(P).read(); k=b.index("// ---- what the system noticed and nobody asked for"); print(len(b[:k].encode()),len(b[k:].encode()))
for a,c in [
("| 80,245 | 82,465 |","| 82,108 | 84,328 |"),
("| 39,018 | 39,753 |","| 40,851 | 41,586 |"),
("| 39,094 | 40,409 |","| 39,285 | 40,600 |"),
("(49 KB and 31 KB)","(%d KB and %d KB)"%(round(len(b[:k].encode())/1000),round(len(b[k:].encode())/1000))),
("contract 82, measured","contract 84, measured"),
("`understanding` 80 (82 bound, two checkers), `reevaluation` 39 (40 bound), `aspirations` 39 (40 bound)","`understanding` 82 (84 bound, two checkers), `reevaluation` 41 (42 bound), `aspirations` 39 (41 bound)"),
("  - `deleteNote` asks for the password,","""  - What a hidden project proposed, once it is opened to the team, is read by whoever sees the question; a call that may not learn of the project is given `null` for the one the member proposed it from (`HypothesisProposed`, `yw3b6b`). The contract gave its id.
  - `hypothesisWords` leaves out why something was judged to bear that the call may not see, as the contract's `wordsKept` did.
  - `deleteNote` asks for the password,"""),
("Causes that lower no strength hold no news back, else its silence would tell of a conflict the reader may not see.","`rests_on_weaker` names the causes that hold it back: those by which a strength may fall. One under which the leg counts as it did, as `calculation_stale`, which never has a date, would else hide the fall for as long as nobody closed it; and a conflict's silence would tell of one the reader may not see."),
("Which feed tells of each cause stands","`reachedFrom` asks `restingOn` of `slice/question-reading` at each reading, and never the consumer's index, so its empty answer needs no such word. Which feed tells of each cause stands"),
("asks for the password, and is `terminal`.","asks for the password, and is `terminal`.\n- What names a purged thing is withheld from every member, so its words can be named by nobody. By `arfayn` they can still be expunged: `expungeFromHypotheses` and `expungeFromReevaluations` take the id of something purged in place of the acts, and answer `not_said` whatever they did, as `expungeWords` of `slice/looks` does. `slice/aspirations` withholds nothing for a purge but what its consumer removes, and needs none."),
("and the facts `act`,","`not_said` as an answer of the two expungings that take something purged; and the facts `act`,"),
("  - `takeUpHypothesisForTeam` and `setHypothesisAside` say","  - An expunging by something purged asks the hold of the whole team, whatever project the words were written in, so its line in `understandingExpungedUnderHold` has `over` `null`. Neither a hold nor an empty finding is a refusal of it; a ground or a reason that is malformed is, whatever the id.\n  - `takeUpHypothesisForTeam` and `setHypothesisAside` say"),
]:
    assert t.count(a)==1,(t.count(a),a); t=t.replace(a,c)
open(f,"w").write(t)
