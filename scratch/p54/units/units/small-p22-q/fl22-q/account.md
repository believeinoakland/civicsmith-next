fl22-q (kernel/record, nqfe2g4ne): done and committed on claude/sm-22-k as 248504582, over a clean merge of origin/main abfbb7ef9 (41d568b1e). Not pushed; no pull request.
The left.md this task names was not on this machine, so nothing of an earlier worker was used. Its conditions (whenExpunged and 871 on main) hold.

DONE
- src/focus.ts: after the team-wide scopes, focusOf looks in the scope of every project (registerEveryProjectReader) and answers the one that holds the bundle, one removed by a gated deletion too. Projects unreadable or no reader registered: focus_unknown. Purged or held nowhere: bundle_unknown.
- A departure from the notice's words: only a team-wide package's hold looks there. A hold opened on a project finds nothing of another project, as onProject promises. Reason: slice/project-stances (src/seen.ts) asks through such a hold and reads bundle_unknown as "nobody may be told"; otherwise thingsSeen would answer "gone" of a hidden project's bundle, and openToAll "open to all". slice/litigation-holds asks from the meaning scope, so the notice is met whole and that package needs no change.
- Other callers through a team-wide hold, read in their code: slice/network asks only of records of team-wide feeds, so its weekly list names no other project; intake/capture asks of a document; slice/watches only chooses what the hold is asked of (an item of a project is now asked by its id, no longer as any hold in the team), and tells no member.
- Tests: the old case "a project's own bundle answers ... through a hold on that project alone" asserted the flaw (bundle_unknown to team-wide holds), so it is replaced by one case with the new promise, asked by a meaning-scope package, with the deleted bundle and the unreadable projects in it.
- Checked: pnpm check packages/kernel/record passed (8 tasks, 0 failed); biome clean. No dependent was type-checked or tested: focusOf changed in its comment alone, its signature is the same. ci runs those affected; slice/network's test world registers no reader of every project, so an id found nowhere would read focus_unknown there: look there first if ci fails. By reading, a purged record never reaches that call there unless it was deleted first.
- The branch's rest (unit K) was not checked again after the merge, which brought only slice/case-document, tool/case-checker and a page.

CONTRACT CHANGES
- kernel/record focusOf, its comment alone. Users: intake/capture, slice/bias, slice/network, slice/project-stances, slice/question-keeping, slice/register-list, slice/watches, substrate/contracts, substrate/norms: none must act.
- kernel/record-declared must act, and the merge raises its notice (the dry run shows it): the comments of EveryProjectReader ("only to find what cites a bundle"), registerEveryProjectReader ("whatever needs it throws") and FocusUnknown no longer tell all once this lands. Not mended here, since the task lets no other item or package change. Whoever lands may prefer to mend the three comments in this branch, and then takes the line out of the page.

PAGE
docs/engineering/slices/port/owed/fl22-q-focus.md. Not fl22-q.md: that is an earlier unit's page (slice/answer-check, linked from ruling 878), left as it was.

NOTICE to close at the merge: nqfe2g4ne (besides K's nk29qkpb8, n6x6sw42v, nmk948zbq, ng4zddcz1). K's pr.md lists nqfe2g4ne under "Left open": take it out there. K's canon fold (ja743p) is still owed before the merge.

TECHNICAL DECISIONS (session's)
1. Only team-wide holds look in every project. Tradeoff: a hold check living in the projects' scope would have to ask through a team-wide hold; there is none.
2. One statement by primary keys for each project, stopping at the first that holds it; ids are unique in an instance (bj5zn3), so there is no second. Tradeoff: an id held nowhere, or purged, asks every project. Not measured.
3. Unreadable projects are focus_unknown, not a throw: a hold's check then takes the thing for covered.

QUESTIONS FOR BOB: none.
