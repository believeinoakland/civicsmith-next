Weight 2, of a hidden project. Read in the code of origin/main (f123c615a0), not run. Seen in part on the third walk (A-13, `nfg7q9qvh` on ui/subjects, which asks only that the form says who reads a trail).

A member who isn't in a hidden project reads a money trail begun for it, and can tell by it that there is a project they can't see.

What the code does (packages/substrate/money/src/sets.ts):
- `readSetRun` (:229 to :245) finds the row by its id (`setRow`, :47) and refuses only an id that names nothing. Nothing asks for the project. `setView` (:212 to :224) then gives the label, who began it, when and why, and each act with its reason on a figure that the caller sees. Only `focus` is withheld (:217).
- The ids are sequential (`MSR-2026-0001`, declare.ts:55), so no link is needed.
- That it exists shows by comparing: the trail reads `focus: null` and `concerns: null`, yet `setsOf` with neither leaves it out, since it goes by the stored focus (:270). So it has a project that the caller doesn't see. Today that may also be an open project they haven't joined; once every member sees those (item 1425), it is a hidden one. The project's name and id aren't given, unless a member wrote the name in the label or a reason.
- `actInSetRun` (:182) has no such test either, so they can add to the trail or leave a figure out.
- A model that may not see a project kept from AI gets the same words by `read_money_set`.
test/workers/sets.cases.ts:166 and :167 hold that only the focus is withheld.

Against: yw3b6b (a read that concerns a hidden project answers as an id that names nothing) and 8vc2p7. 7gkfw3 says that a trail is the team's and may name a project, and not that what was begun for a hidden project is open. A calculation made for one is kept to that project (j5jjrt), so a total is hidden and the trail it was worked out from isn't.

Recommended, a technical reading of a session and none of it Bob's words: a trail begun for a project is told to whom that project may be shown, as analysis does it.
- `MoneyStart` takes `fence` (`ProjectFence` of kernel/authority; app/plane gives it to analysis already). Not `seesProject`: that would also hide the trails of open projects from who hasn't joined, against item 1425.
- One function says whether a set is told to a call: no focus, or its project is open to it. `readSet`, `actInSet` and a proposed inclusion (proposals.ts:129) answer `set_unknown` else; `setsOf` by what sets concern, and `setsIncluding`, leave it out.
- To settle while building: an attribution may name a hidden project too, and what it counts toward a contract is counted for everybody (`factsAttributed`, together.ts:106). Either none may name a project, or it counts only for whom it is told to.
- With it: `createSet` (:123) takes a project that the caller sees, where item 1425 asks that they have joined it to act in it.
- The contract has 968 bytes free, 97 once claude/sm-b34-figure is in: shorten comments first. Some 40 lines and 70 of cases; the case at :167 turns round.
- 7gkfw3 then says so in a sentence, and the words that `nfg7q9qvh` asks for on the form change with it.

Until then the form should say that every member can read the trail.
