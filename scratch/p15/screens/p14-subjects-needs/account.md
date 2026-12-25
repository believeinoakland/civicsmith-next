# p14-subjects-needs: account

Done, committed (ae8d87a1) and pushed on claude/p14-subjects-needs; no pull request opened.

**What was added.** `substrate/entities` has a new look, `entityDirectory` (`entity_directory`): kinds (or null for all), order `newest` or `name`, position, limit 1 to 200; it answers `Page<Entity>`. Admitted to members and the assistant, as every look of the package is. Code in `src/reads.ts` (`entityDirectoryRun`), declared in `src/declare.ts`, told to models in `src/model-uses.ts`. The entity table has a migration, step 2, with two indexes: (kind, made_at, id) and (kind, label_fold, id).

**Contract changes, with users.** An addition only. `ContactInText` changed by a citation's title alone (canon vkn739 was retitled; the package's three stale titles are rewritten; `canon stale` still lists them, I take it because it reads main's index). `canon merged --dry-run`: no notice raised. "Must act": none.

**edge/words.** Not changed: the look brings no new code (its refusals and kinds have words already).

**Notices.** None open on `substrate/entities`, so none taken; `canon notices --below substrate/entities` finds none in the way. As edge/words isn't changed, the notices beneath it don't bear on this unit.

**Tests.** `pnpm check packages/substrate/entities`: 76 pass, 0 fail. `pnpm check packages/edge/words`: 39 pass, 0 fail. Biome clean. Three cases added in `test/workers/reads.cases.ts`: both orders by pages with sight applied; the refusals; the migration against the table's earlier shape (h6t7f0). No old test was ported: the old directory's tests sat on counts, projects and offices held, which other packages own. After the entities check only its CLAUDE.md and the owed page changed.

**Technical decisions, each with its tradeoff.**
- One query a kind, then one that orders what they found. Cost: up to 12 small statements a page. Gain: a page doesn't read the whole registry.
- "Newest" is the registration's instant, then the id as text, last first. Within one millisecond, and only where ids pass from four digits to five, that isn't the order registered; the contract states the rule.
- "By name" goes by the label folded, by code point: "Ángel" comes after "Zoe", and a person sorts by the first word of the label. Stated in the contract. An alphabet's own order would need a sort key held for each entity, which SQL can't fill for rows already held.
- A position names its order and the last entity's id. It is refused in the other order, and after a purge of the whole record. The kinds aren't in it, so the caller repeats them.
- An unknown `order` is refused `arguments_malformed`, with no code of its own.
- No total is answered: nobody asked for one here.

**For whoever comes next** (also in `docs/engineering/slices/port/owed/p14-subjects-needs.md`).
- The directory gives each entity, not who holds an office or where it came from: both are `substrate/organisations`'. `seededOffice` there is on its handle and by no op, already a row in OWED.md, so setup can't yet mark each office with its source (4wkwsy, spk1pb).
- What else People's rows need (3j471j: documents, questions and projects naming each, the filters by office and project, the member's own projects first) isn't in this read. "Newest" here is newest registered, not newest document added.

**Possible question for Bob.** On 3j471j, one that changes what members see: should names with accents be listed among the plain letters, and people by family name? Recommendation: accents yes, when a sort key is worth its table; family name no, since a label doesn't say which word it is. Built meanwhile as the contract says, in `entityDirectoryRun` alone.
