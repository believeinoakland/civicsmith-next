w12-project-stances: the package whole (parts 1 to 3), pushed on claude/w12-project-stances. No pull request is open.

THE LANDING WAITS FOR claude/w11-reevaluation: it is merged in here at 624cfcc17 (with its start in app/plane and its words) and isn't on main. Nothing is missing on it: `causesOn` and `reevaluationChangedAfter` are bound, and every case runs over them. origin/main is merged in to 831.

DONE
- slice/project-stances: every item of contract.ts is bound, none declared. Part 3: the item `stance_moved` (src/items.ts), the consumers `project-drawings`, `project-cascades`, `project-stances-moved` (src/consumers.ts, needs-look.ts), what slice/projects joins (joined.ts), what is given above and beneath (readers.ts, feed.ts, thinking.ts), readings and rebuild (rebuild.ts). The table `needs_look` has two more columns, `asked` and `checked`; it was never on main.
- tools/world-stances: `stancesOf`, `joiningOf`, `aboveOf`; `./reevaluating`; `./cases` (`concludedFor`). In pnpm-workspace.yaml, biome.json, ci.yml's pattern and tools/template/README.md. It has no test of its own; I ran it once by a case since deleted.
- app/plane: the start, package, readings, rebuild, types and items; `teamDefaultBarReader`; `importReader` to slice/import-lens; `findingsUnderLens` to slice/bias as the kind `finding`; `recordOf(CASE_DRAFTS_PACKAGE)` is gone. `joining` is given to nobody until slice/projects.
- edge/words: 8 acts, 7 refusals, the item, two vocabularies, the fact `act`.
- slice/restore: NOT changed, against the task. Its test lists what never leaves of the packages its own world starts, and that world starts none of the question family; claude/w11-reevaluation did the same. The rebuild is shown in this package's told.cases.ts instead.
- Tests, new: ops.cases (every op at the gate, by 9 callers; absent and hidden equal; the list of ops is read from the contract), told.cases (the drawing, the findings under the lens and the item after each act; paging; a claim expunged; sight and a closed project; a cascade; a copy put back), given.cases (every text, a project begun from another, thinkingOf, the import reader, expunging under a hold). `wrote` moved to support.ts.
- Passed by `pnpm check`: slice/project-stances with edge/words, then app/plane with tools/world-stances. After that only 831 of main was merged in, with typecheck of edge/words and app/plane and biome run again, not the tests.

CONTRACT CHANGES: comments of `ProjectStancesStart` and `openToAll` (part 1); `gate` is listed as changed for its line breaks alone. Users: no other package. Must act: none; `canon merged --dry-run` raises no notice.

NOTICES, all on slice/projects, to close by the pull request's number: ntmdza55t, nw6w06rjn, np0pkbn1t (its part here; the rest is on the contracts of slice/project-journal and slice/projects), and with a glance n4hr82v4d, nabg7kym7, nk35bb00p, nqdsbg4f1, nxkr7k89v, n5h8atqx1. nn956x4st is met for this package alone: leave it open for the other two.

RAISED, both open and neither mended here:
- nhz76abt1, slice/question-keeping `QuestionChanged` (m3nb22, s801ga): citing a document limited to a hidden project flags whatever rests on the question, for everybody. Seen by a run: `readStance` told bo, who sees neither, that the question moved. So `LookAgain`'s promise that a flag tells of nothing the caller may not see does not hold until it is mended there.
- nt8wx8g3m, slice/inquiry `Question` (part 2): nothing says that a package concludes a question itself, so `conclude` never refuses `concluded_elsewhere`, which it promises. One line in `concludeRun` once the field is there.

DECIDED, with tradeoffs (all in docs/engineering/slices/port/owed/w12-project-stances.md, "Decided"). Those of part 3:
- The item is asked only of stances under which something may have moved. Tradeoff: it comes at the next firing, while `readStance` says it at once.
- Until slice/projects fills `registerLife`, only a conclusion that a published case rests on is told of: one in the newest edition of a case of the project's, not withdrawn or deleted.
- The item goes to the member who concluded and to whoever reads it, since `Addressed` has no form for all who have joined; its instances are causes by opaque name; it has no date where a version was expunged.
- Work that waited over an hour goes first: these consumers have no cadence but the next firing.
- Each project replays every cascade in the feed, older ones too. Tradeoff: an empty transaction for each in a new project.
- A withdrawal ends every finding before it for the lens.
- `thinkingOf` gives one mark for a question kept back, not one for each act; `lookAgain` is null there; a purged question is told as limited, there being no third word.
- `bringStances` writes a stance and its version in one transaction, and brings a divided question without its version.

FOR WHOEVER COMES NEXT
- test/workers/reevaluating.ts and tools/world-stances/src/reevaluating.ts say the same, since Turborepo refuses the circle: change both. When claude/wave11-pieces-5b gives slice/reevaluation `signing`, both need it.
- An act that takes a version belongs in `MAY_NEED_LOOK` (src/acts.ts), or no item tells of what moved before it.

QUESTIONS FOR BOB: none.
