# bn-1: account

Branch claude/bn-1, worktree /home/user/bn-1, one commit on origin/main (4cefa663a). Not pushed, no pull request, no notice closed. Page: /home/user/bn-1/docs/engineering/slices/port/owed/bn-1.md.

**Notices mended:** nap95d25e, nn00bfx1t (substrate/entities), n26mb0d3c (kernel/authority), ntfsvcyv1 (slice/inquiry; the mend is in slice/question-keeping). Whoever lands closes them (`canon notices-done ... --by <pr>`).

**Not mine and still open on a package changed here:** nt8wx8g3m (slice/inquiry `Question`, that nothing says who concludes a question). Not touched.

**Done**
- substrate/entities: new `registerEntityRows(entities, record)` registers ENT as a row kind. `relationsOf` admits the scheduler. New dependency: kernel/record.
- kernel/authority: new `lastJoinedReader` / `LastJoinedReader`. The history's entry of a removal or a leaving keeps `joined_at` (new nullable column, migration step 3), since the participant's row is deleted. `JoinedSinceReader` is unchanged.
- slice/question-keeping: before anything is written, `writeHeld` refuses `rested_on` for whatever bundle the caller sees that cites the question by a live edge, projects' scopes included, and names it (`citersOf` of src/effects.ts, by `dependentsOf` and `citedOutside`). The same place judges a division, which threw alike.
- slice/inquiry: the comment of `setQuestionAside`. edge/words: the words of `rested_on`, which spoke of questions alone.
- app/plane: calls `registerEntityRows`; `ENT: apart` in `standsOutside` (without it an entity can't be told, and no document tied to one could be limited); a question raised from an entity shows its label.
- Six packages are changed, not four: app/plane and edge/words are the joins that these mends force.

**Contract changes and users:** as under "Must act" of the page: none must act. `canon merged --dry-run`: the merge would raise no contract notice.

**Tests:** one case for each notice, in the files that were there; the migration's in the case of put-back.cases.ts that upgrades old tables. The question-keeping world got `select` (a document in a project's scope that cites a question).
`pnpm check` of the six: all passed, but not in one run. In the first run two cases (app/plane "while a copy is written...", question-keeping's walk of the tables) and in the second the walk alone failed with "Durable Object storage operation exceeded timeout", at a load of 13 to 20 on four processors. app/plane passed in the second run; question-keeping passed whole in a run of its own, the walk taking 22 s. I did not measure how long that walk takes on main, so I can't say from a figure that this change doesn't lengthen it; it adds two reads to an act that dismisses or divides, and none to any other. If `ci` fails there, look at that first. Biome is clean.

**Decided (technical)**
1. An item of its own and not a parameter of `startEntities`, which some 45 tests' worlds call. *Tradeoff:* a composition root could forget it, and no test would say so, as with every other slot; there is one root, and it calls it.
2. The resolver is `entitySeen`, NOT "every member sees every entry" as nap95d25e recommended. slice/looks and slice/steps ask `heldAndVisible` of an id that a look found before they ask `entitySeen`, so the recommended answer would have shown members the looks into an entity that only hidden documents name (jkjtqp). understanding, aspirations and watches judge an entity they name in the same way.
3. Relations (REL) are not registered: no package promises that the record names one.
4. tools/world does not register entities: `standsOutside` in several worlds built on it has no reader for ENT, and would answer that it can't be told. A world that needs it calls `registerEntityRows(entitiesOf(w), w.holds(ENTITIES_PACKAGE).record())`; this call was read from the code, not run.
5. `rested_on` widened, and no new code: the member does the same thing about either.
6. Who left before the new column was there is answered `null`.

**Possible question for Bob** (built by the recommendation)
- Entry emc1p6. *Context:* the registry shows every member every entity. One that only documents hidden from a member name can be read there by them, but not selected for a project: it is refused as unknown, and is withheld from them where somebody else selected it. *Options:* (a) as built: whoever sees a selection learns nothing of what a hidden document led to; cost: the member meets "unknown" for something they can read. (b) every member may select and see every entity; cost: a selection tells that somebody looked into it, and slice/looks and slice/steps must be changed first, or their logs tell it too. *Chosen and recommended:* (a). Do you agree, Bob?

**For slice/project-journal as it lands** (whole list on the page): call `registerEntityRows` in its world; take `lastJoined` in `ProjectJournalStart` and filter `remindersLeft` by it; drop the three rows under "Owed by others" and what its page and contract say of an entity that no edge can name.
