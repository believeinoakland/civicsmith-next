flb2-find: done, committed on claude/sm-b3-find (worktree /home/user/sm-b3-find, one commit over origin/main 0e94cd49e). Not pushed, no pull request.

WHAT WAS DONE
- The list of places made before the code: /tmp/claude-0/s/033419828868/scratchpad/p19/small-find/flb2-find/design.md. The unit's page: /home/user/sm-b3-find/docs/engineering/slices/port/owed/flb2-find.md.
- slice/find: `DocumentFacts.references` (src/facts.ts) is the one place that asks `keptIn` of each reference. To a caller that is no member, a document holding a kept text is undetermined in `about` unless the rest of it names the entity; so for `-about:`, every lane that asks a document, the counts, the tally's scope. `countValues` by `about` counts it under `undetermined` beside the open names. "Find in this" takes its people from the same place (it was right already).
- slice/contradiction: `Eyes.concerned` (src/sight.ts) is the one place. Mended by it: candidates and pairs about an entity; the fact `entities`; and the joining that a `same_entity` candidate was raised with, which is kept in its row and had been told without being asked again (`seesThrough`, `joiningSeen`).
- slice/contradiction-acts: every pair is asked of `pairsStanding` before it is judged or counted, and that now answers null for one that only a kept text joins. So `pairsToCompare`, its counts, `pairsToJudge` and `proposeJudgment` (`pair_unformed`) say nothing of it. No code of its own changed but a comment and what the model is told; no change of its start or of app/plane.
- "~" before the digits of an approximate amount whose print isn't given (`digitsOf` in contradiction's src/sight.ts, as money's). slice/find and slice/contradiction-acts print no figure themselves, so neither had the fault.
- No word in edge/words was needed: no new code or type of codes.

TESTS
- One case each: find sight.cases.ts, contradiction holding.cases.ts, contradiction-acts pairing.cases.ts (its world got `here.kept`, as contradiction's has).
- `pnpm check` of the three packages passed whole (12 ran, 0 failed), and biome. Only this page was added after it.
- Typecheck of ui/document, ui/find, edge/words, slice/case-checks, slice/reevaluation and app/plane: no error.

CONTRACT CHANGES (find 96,680 bytes, contradiction 95,063; contradiction-acts unchanged)
- slice/contradiction `RespectFact`: `membersOnly?: true`, new, on `entities` alone. Needed, since a list of open names alone would read as whole. Users: edge/words, ui/document, slice/contradiction-acts.
- Comments alone: slice/contradiction `AboutAsked`, `SideShown` ("~"), `pairsStanding`; slice/find `DocumentField`, `countValues`.
- "Must act": none for all. `canon merged --dry-run`: the merge would raise no notice.

NOTICES
- No notice stood for this fault. Three requirement notices are open on the packages and ask nothing of their code; whoever lands closes them with `canon notices-done <id> --by <pr>`:
  - neay7gyvc (slice/find, vkn739): cited by one test alone, whose number is written as a telephone's, which the change leaves as it was.
  - n175gtpax (slice/contradiction, nh6ewp): cited nowhere there.
  - nbtqrtpws (slice/contradiction-acts, nh6ewp): cited at `contradictionOf`, which hands over the two sides as before; the published form is made elsewhere.
- `canon notices --below` also names ten on packages beneath, none mine to mend: nnnrew9xp, n990hegzh, nzyzy66w2, nnkv475yw, nmsnp2n9k, np0cg8nfd, nbpt7z43f, nxh1d8dm8, npgyc4c6c, n9451g4j7. nmsnp2n9k is claude/sm-b2-x's; this unit needs nothing of that branch.
- I found no package beneath that answers the same question without asking, beyond what nmsnp2n9k covers.

TECHNICAL DECISIONS, EACH WITH ITS TRADEOFF
1. find: undetermined, not left out in silence. The assistant is given every document with a kept text on any search by `about`, marked and counted apart; silence would make `-about:` say something that may be false.
2. That something may be left out is said by the document alone, never by what was: the assistant hears it where the kept text names nobody too.
3. A stale reference is kept wherever any text of its document is, as substrate/entities has it: an open one that a later reading dropped goes too.
4. contradiction-acts rests on `pairsStanding` and doesn't ask `keptFrom` itself. The task's words were "in one place in each package"; asking twice would have changed its start, app/plane and tools/world-contradiction and kept nothing more. A checker who reads the task strictly should look here first.
5. The assistant's recommendation on a candidate that only a kept text joined is measured as one with no key, since the key would tell of the joining.
6. "~" goes before the digits for any caller that gets no print, not only for one it is kept from; a member's fact with a print is told as before.
7. Lists about an entity don't say that one was left out; the texts the assistant is given of `candidates` and `pairs_to_compare` say it always.

QUESTIONS FOR BOB: none. TO REMEMBER: nothing new.
