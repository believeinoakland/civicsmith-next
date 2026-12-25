import re
B='/home/user/p16-records-2/docs/engineering/slices/'
def ed(f,rs):
  p=B+f; t=open(p).read()
  for a,b in rs:
    assert t.count(a)==1,(f,t.count(a),a[:80]); t=t.replace(a,b)
  open(p,'w').write(t)
ed('splits/contracts/slice-standing-acts.ts',[
(""" *  - `forget`: takes out of the owner's tables, and of what the packages beneath it keep under the act, the reasons a
 *    member wrote (`reasons`), or all that is kept of the act, its addresses among it (`whole`), in the transaction of
 *    the expunging, with the hold's answer as it was asked of the act; or answers the refusal, and all is undone. Of
 *    an address it may keep a digest, by which its owner knows it again. Once the transaction has committed this
 *    package calls `armCapture` of `intake/capture`, for the files that go with the requests let go, and then
 *    `armActs`.
""",""" *  - `forget`: takes out of the owner's tables, and out of the requests that `intake/gathering` keeps under the act,
 *    the reasons a member wrote (`reasons`), or all that is kept there of the act, its addresses among it (`whole`), in
 *    the transaction of the expunging, with the hold's answer as it was asked of the act; or answers the refusal, and
 *    all is undone. Of an address it may keep a digest, by which its owner knows it again. The log of looks it leaves
 *    as it is. Once the transaction has committed this package calls `armCapture` of `intake/capture`, for the files
 *    that go with the requests let go, and then `armActs`.
"""),
(""" *  Of the whole of an act all that goes too, with what it says now and every address in its looks, runs and requests,
 *  in `slice/looks` and `intake/gathering` as well. Each row of the log stays, in its place, and says when a look was
 *  made and what came of it; only its addresses go out of it. That the project's members ended a watch of the address
 *  is still known, by a digest (`StoppedByMember` of `slice/operations`). The act ends there, for everybody, and is
 *  never set going again: it is in no list, count, item or search, and every act and read answers `act_unknown` of it
 *  but `actHistory`, which still says who did what to it and when, this act last. Nobody is sent a notice. The
 *  documents it brought in are the team's and stay, each with the address it was captured at, until it is expunged
 *  itself; so a screen shows them before the act, since nothing here names them after it.
""",""" *  Of the whole of an act all that goes too, with what it says now and every address in the looks, runs and requests
 *  that its kind and `intake/gathering` keep of it. The log of looks (`slice/looks`) stays as it is, each row with the
 *  address that was asked. That the project's members ended a watch of the address is still known here, by a digest
 *  (`StoppedByMember` of `slice/operations`). The act ends there, for everybody, and is never set going again: it is in
 *  no list, count, item or search, and every act and read answers `act_unknown` of it but `actHistory`, which still
 *  says who did what to it and when, this act last. Nobody is sent a notice. The documents it brought in are the team's
 *  and stay, each with the address it was captured at, until it is expunged itself; so a screen shows them before the
 *  act, since nothing here names them after it.
""")])
ed('splits/contracts/slice-operations.ts',[
(""" *  too where they expunged all of a watch of that address (`expungeStandingWords` of `slice/standing-acts`): for this
 *  the address is kept, for the project, as a digest alone, until one of them has it watched. */""",
""" *  too where they expunged all of a watch of that address (`expungeStandingWords` of `slice/standing-acts`): for this
 *  this package keeps the address, for the project, as a digest alone, until one of them has it watched. */""")])
w='port/owed/w7-operations-contracts.md'
hold="waits for Bob's answers to `qnasf4bwr` and `qny0exanm`"
ed(w,[
("- `n5ae0wmy8`: an act can't be expunged whole: its address or a term stays in its looks, its runs and the log, though a court order may ask for it (`2tmbhk`, `9vk4q9`), as `n115fsra4` says of a follow. `StandingWordsItem` gets `{ whole }`, decided as `qny0exanm` was for a follow (item 521): any contributing member who sees the act, and nobody is sent a notice.",
 "- `n5ae0wmy8`: an act can't be expunged whole: its address or a term stays in its looks, its runs and the log, though a court order may ask for it (`2tmbhk`, `9vk4q9`), as `n115fsra4` says of a follow. `StandingWordsItem` gets `{ whole }`, decided as `qny0exanm` was for a follow (item 521): any contributing member who sees the act, and nobody is sent a notice. **The log of looks isn't reached:** see \"Held\" below."),
("- `slice/looks`: `forgetLookWords`, which removes what the log keeps under an act in the caller's transaction, as `following-build.md` (A) has it: `main` doesn't have it; it comes with 403. Without it `{ whole }` can't be built, so 403 lands before `slice/standing-acts`' code.\n",
 "- `slice/looks`: nothing for now. That the addresses an act's looks asked go out of the log too, where all of the act is expunged, is held (\"Held\" below), so the code of `slice/standing-acts` rests on nothing that 403 brings.\n"),
("by one slot, unused","") if False else
("- `intake/gathering`: `forgetRequestsUnder`, on paper, for the same.","- `intake/gathering`: `forgetRequestsUnder`, on paper, for `{ whole }`."),
('under "Contract first" beside `registerActKind`, "after 403". ','"Contract first" stays `registerActKind`. '),
("of `whole`, all its rows, `forgetRequestsUnder` and `forgetLookWords`.","of `whole`, all its rows, and `forgetRequestsUnder`; the log of looks stays as it is."),
(", which changes the same worlds and the start of `slice/operations`), and after 403."," , which changes the same worlds and the start of `slice/operations`).".replace(" ,",",")),
("- **Asked of Bob:** `qnasf4bwr`","""- **Held: the log of looks.** These papers first had the addresses that an act's looks asked taken out of the rows of `slice/looks` too, where all of the act is expunged, and a sentence for it on `5d3t3q`. That goes further than what Bob approved in item 558 (c): when a document is expunged, the address the team visited to capture it stays in the log. So it is out of the papers and isn't built, and the sentence wasn't folded (item 624). It waits for his answers to `qnasf4bwr` (a watch, a request, a sweep) and `qny0exanm` (a follow). Until then an address a member typed stays in the log after its act is expunged whole. If he wants it gone, `slice/looks` first keeps such an address apart from its row, under its act, by `forgetLookWords` of 403; then `forget` of the `whole` calls it.
- **Asked of Bob:** `qnasf4bwr`"""),
("""- `5d3t3q`, body, after the sentence on expunging: "Where all of a standing act is expunged, the addresses its looks asked are among those words, since a member typed them there: they are taken out of its rows, which otherwise stay as they were, in their place." Without it the rule names a paid result's address as the only one that leaves a row. It holds for a follow too (`qny0exanm`).
""","- `5d3t3q` stays as it is: see \"Held\" under \"Owes\".\n"),
])
