# Kernel contract changes the substrate needs

Harvest map §6 item 272, decided by the coordinating session under Bob's delegation (items 208 and 243) on the substrate survey (`../../substrate/SURVEY.md`; `survey/a-entities-ties-time-traverse.md` question 4, `survey/c-norms.md` T4). Branch `claude/kernel-substrate-changes`. Every change is additive: no existing item's meaning changed, and no package's contract uses an item that changed shape (see "Users" under each).

## `kernel/dimension`

### 1. A kind's class: a declared hop apart from a hunch (survey question 4(a))

`RelationshipKind.graded: false` could not tell a declared hop, shown at D (`em9qzk`, `tehk02`), from a hunch, ungraded and walked only in its inquiry (`66ts9h`).

- **Added:** `KindClass` (`evidenced`, `derived`, `declared`, `hunch`; the old `connection-grammar` CLASSES); `RelationshipKind.class?`; `RegisteredKind.class`; refusal `KindClassMalformed` (`kind_class_malformed`, naming the kind) on `registerDimension`.
- **Kept meaning:** a kind declared without a class is `evidenced` when graded and `hunch` when not, as `graded: false` meant before. Evidenced and derived kinds are graded; declared and hunch kinds are not, and a class that disagrees is refused.
- **Judged by `neighbours`:** a declared or hunch relationship carries no grade (as before for any ungraded kind) and no ends' grades.
- **Not done:** an inquiry scope on the neighbours read for hunch kinds (question 4(e)) waits for `slice/inquiry`, as item 272 says. How a declared hop is presented at D, and a path through either labelled a lead, is traversal's and presentation's; the kind's class is what they read.
- **Users:** `RelationshipKind`, `RegisteredKind` and `registerDimension` are used by no other package's contract (`grep packages/*/*/contract.ts`); the substrate's dimensions and `substrate/traverse` will.

### 2. Ends' grades beside the weaker letter (question 4(b))

A connection through an entity is presented with the weaker end's letter and each end's grade beside it (`fxhp1g`, `nyrrff`); a relation carries its assertion's grade and its ends', never combined (`9ybv8j`, `xw2sj3`).

- **Added:** `EndGrades` (`from`, `to`, `weaker`); `Grounds.ends?`.
- **Reading:** `Grounds.grade` stays the first part, who asserts; `ends` is the second part, and its `weaker` is the connection's one letter, shown first (`nyrrff`). `neighbours` refuses ends on a relationship with no grade, an end graded on capture or with a letter its scale lacks or a testimony naming no actor, and a `weaker` that is not one of the two ends or not of the lower rank (on a tie either end's).
- **Users:** `Grounds` is used by no other package's contract.

### 3. A derived relationship's method, re-derived on request (question 4(c))

A derived connection has a deterministic id from its kind, ends, as-of date and method, so a leg can cite it and the checker derive it again (`2ydqg7`).

- **Added:** `Derivation` (`method`, `asOf`, a calendar date); `Relationship.derivation?`; `derivedRelationshipId` (the SHA-256 of the canonical JSON of `kind`, `from`, `to`, `as_of`, `method`: the old `derivedId`'s form, so a leg written under it names the same relationship); `RederiveAsk`; `RederiveRead`; `DimensionDeclaration.rederive?`; `rederive` on the reader.
- **Changed doc comments:** `ReadMismatch` (a derived kind without a re-derivation, or one without a derived kind); `OwnerUnknown` and `AskMalformed` (their reading for `rederive`); `AnswerNonconforming` (the new breaks: ends, derivation, and a re-derived relationship other than the one asked).
- **Judged:** a derived kind's relationship carries a derivation whose method is lower-case words joined by underscores and whose as-of date is a real day, under the id made from it; any other kind's carries none. `rederive` checks the ask before the owner is called (the kind one of the owner's derived kinds, the ends strings, the derivation well formed), then the answer: `null` (the method derives nothing now), or the relationship asked, with its kind, owner, ends and derivation, its id made from them, its grounds as its kind is graded, unmarked. A re-derivation, like a first read, closes registration.
- **Users:** no other package's contract.

### 4. One grade order (question 4(d))

The old `gradeRank`, `weakerGrade` and `isEstablished` (`bio-plane/src/entities/index.mjs` R33-R34, `connections/index.mjs` R34) had 6, 2 and 2 importing modules.

- **Added:** `GradeRank` (0 to 4); `gradeRank` (A 4, B 3, C 2, D 1 whatever the scale, testimony's D included; undetermined 0, below every letter); `weakerGrade` (the lower ranked, itself; on a tie the first; undetermined governs, `nvqmnn`); `isEstablished` (A or B, which rest on an identifier, `8wq9qp`; not C, D, testimony or undetermined).
- **Reading:** a hunch has no grade and so no rank (`knbze0`): `null` or any value that is not a grade is a defect and throws.
- **Users:** none yet.

### 5. The closed list of search levels (question 4, map; `j89whz`, `3aaev4`, `fhgtbq`)

- **Added:** `SearchLevel` (`meaning`, `content`, `documents`, `internet`, the canon's words in `xv7by1`); `SEARCH_LEVELS` (frozen, in that order); `SearchLevelUnknown`; `parseSearchLevel`.
- **Reading:** the old `observation-log` stored `document`; the canon names the level "documents", and the code follows the canon. An importer of old rows reads `document` as `documents`.
- **Users:** none yet.

### Tests

`test/substrate.test.ts`, 14 tests in Node (no storage is involved): the grade order, each scale and undetermined, ties, defects; the search levels and what is not one; classes listed with their defaults; every class and mismatch refusal registering nothing; a page carrying each new shape accepted; 21 ways the new promises break, each refused whole; the derived id's form and its change with each field; `rederive` passed through, `null`, the owner's code; `owner_unknown` and seven malformed asks before the owner is read; ten wrong answers and five wrong shapes refused; registration closed by a re-derivation. One existing assertion now also states the listed kinds' classes (`registry.test.ts`, the listing test: strengthened, not weakened). Mutation check: each of 24 checks in the new code, removed or altered, fails a test.

## `kernel/record`

### 6. A team-wide bundle restricted to named projects (`c-norms.md` T4)

Team-wide bundles are recorded under no project and seen by every caller with that scope's sight (item 266(5)), so a confidential policy's norm bundle in the meaning scope would show through `readBundle`, history and the change feed; the meaning-scope norms core cannot write into the source's project scope (item 211).

- **Added:** `Creation.restrictedTo?` and `Replaying.restrictedTo?` (the projects' ids); `BundleView.restrictedTo`; `Change.restrictedTo`; `AuditFinding.restrictedTo`; an optional fourth parameter `ctx` on `changesAfter`; refusals `RestrictionMisplaced` (`restriction_misplaced`: asked on a project's hold) and `RestrictionMalformed` (`restriction_malformed`: not a list of at least one non-empty id without surrounding space, each once) on `promote`.
- **Changed doc comments:** `onProject`, `BundleView`, `BundleUnknown`, `bundleHistory`, `dependentsOf`, `RetirementCited`, `Deleted`, `cascade`, `agedFlags`, `Change`, `changesAfter`, `AuditFinding`.
- **Mechanism:** a new append-only table `restrictions` (bundle, project, projects as JSON) in the record's one set of tables, written in the creation's commit and never changed. Sight is applied where it already was: a caller sees a restricted bundle when its sight is every project or holds one of the named projects; a skeleton of one does not count. It holds in `readBundle`, `readFile`, `annotationsOf`, `bundleHistory` (after a gated deletion too), `dependentsOf`, `classifyDivergence`, `judge` and every write to an existing bundle (all through the live read, which now applies the restriction; a caller who may not see it gets `bundle_unknown`), in the citations `retirement_cited` names, in the bundles a cascade, a gated deletion or a substantive answer names as flagged or unreached (each restricted dependent is flagged all the same), in `agedFlags`, in the change feed (each row carries the restriction; read under a context, rows it may not see are passed over and the position moves past them), and in the audit (each finding carries the restriction, so that the Noticed item reaches only those who may see the bundle).
- **Limits, stated in the contract:** the restriction is fixed at creation and never widened or narrowed; a change of sight later needs a new item. It limits who sees the bundle, not what cites it: a bundle seen more widely may hold an edge naming a restricted one, and that edge's target id is seen with its holder. `changesAfter` without a context and `auditPage` read no caller's sight, as before; they carry the restriction for whoever projects or surfaces their rows to apply. The check reader the gate gives a check is not filtered: checks are the record's, not a caller's.
- **Users:** `kernel/provenance`'s contract uses `Edge` and `RecordHold`, neither changed; its code reads `readBundle`, whose `BundleView` gained a field. No other package's contract uses a changed item. The norms core (`substrate/norms`) will create a confidential policy's norm bundle with `restrictedTo` naming the source's projects.

### Tests

`test/workers/restriction.cases.ts`, 8 cases in workerd through `tools/workers-test`: reads by callers who do and do not see the projects (a skeleton does not count; two projects named); a revision keeping the restriction, a replayed creation carrying one, history after a gated deletion; every write and `judge`/`classifyDivergence` refused to a caller who may not see the bundle, writing nothing; dependents, `retirement_cited`, cascade's flagged, `agedFlags` and a deletion's unreached naming a restricted dependent only to those who may see it, while it is flagged regardless; a gated deletion naming one in another scope to a caller who may; the change feed's restriction, its filtering under a context and its position; the audit's findings; `restriction_misplaced`, seven malformed restrictions, `judge` passing over them, and no id spent by a refusal. One existing assertion now also states a change's `restrictedTo: null` (`reads.cases.ts`, the feed test: strengthened). Mutation check: each of 21 changes in the new code, removed or altered, fails a case.

## Checks

`pnpm turbo run typecheck test` (34 tasks) and `npx biome check packages` pass. The package `CLAUDE.md` contract summaries are updated; their key lists are generated from the canon's links and no link changed.

## Questions left open

- `isEstablished` follows the old code (A or B, entities R34); the canon says which letters an identifier earns (`8wq9qp`) and that an explicit reference earns A or B (`fdx1z9`), but no entry names "established". Technical; recommend the architecture role add the reading to `8wq9qp`'s group.
- The search level is `documents`, the canon's word, where the old code stored `document`.

## Fixes

The blind verifier's findings (`substrate-changes-verify.md`), fixed under canon `jppjc8` (a policy captured from confidential material keeps that material's sight; "to any other viewer it is answered exactly as an absent norm, and is counted nowhere"; an owner of that project may release it to the team, with a reason; a release is never undone), `hkb7fs` and `ckmj2n`, with the coordinating session's decisions under Bob's delegation (items 208, 243).

| Id | Outcome | Why |
|---|---|---|
| V1 | Fixed | The gate's reader, `resolves` and every check read the record as the writer's sight allows: an edge to a restricted bundle the writer may not see, live, retired or deleted, is `edge_target_unresolved`, as an id not held, in `promote` and `judge` alike; a check's reader returns `null` for it. |
| V2 | Fixed | A retirement counts only citers the caller sees. When every live citer is out of its sight, the retirement lands and those citers held in the same scope are flagged in its commit (cause `source_status`, source the retired bundle), through `changeState` and a `promote` revision alike. Chosen because `jppjc8` is settled ("counted nowhere") and any refusal would tell the caller the citer exists, while the flag keeps what `gse9ge` protects: the citer does not go on resting silently on retired material, and those who see it re-evaluate. Limit, stated in the contract: a citer held in another team-wide scope is not flagged by that commit, as a cascade's dependents in another scope are not. |
| V3 | Fixed, with a stated limit | `releaseRestriction`: a member, in its own session, who owns one of the named projects (read through the new project reader) releases a live restricted bundle with a one-sentence reason; recorded in the append-only `releases` table, in the feed (`released`) and in `bundleHistory`'s `release`; nothing undoes it. A source's material: the canon gives a confidential source "its own rules" (`1kjdx3`) and no sight the record can name (it is not a project), so the restriction names projects only; stated in `Creation`'s doc. |
| V4 | Fixed | A replay is refused (`replay_unsighted`) to any caller whose sight is not every project, held id or not, in `promote` and `judge`; so a caller who sees none of the projects gets exactly what an unknown id gets. Replays are imports, the operator's or the scheduler's. |
| V5 | Fixed, with a stated limit | Sight is applied in the statement (`inSight`, joining `restrictions` and `releases`) for the feed, `agedFlags`, dependents (`edgesTo`), the audit's count and page; history and the cascade's lists are per bundle. `changesAfter`'s positions are opaque: the feed's order through an 8-round keyed Feistel permutation, its key drawn from the randomness `createRecord` is now given and kept per scope (`feed_keys`), so no two positions tell how many changes lie between them. Limit, stated in `Creation`: a sequential id kind counts restricted creations; a type that must not show this takes an opaque kind. |
| V6 | Fixed | `changesAfter` requires the context; `changesForProjection` is the one named internal read without one, documented as for consumers that apply sight themselves; `auditPage` takes the context and reads only what it may see. |
| V7 | Fixed | New codes: `restriction_unseen` (an id the creator's sight does not hold as a project, which a narrower sight does not tell from a non-project) and `restriction_not_project` (for a caller who sees every project, an id the project reader names no project); `projects_unreadable` until the reader is registered. |
| V8 | Fixed | `BundleView.restrictedTo`, `Change.restrictedTo`, `AuditFinding.restrictedTo` and `ReleaseEntry.restrictedTo` show a reader only the projects it sees (all to one that sees every project). |
| V9 | Fixed | A derivation's method is any text, not blank, at most 512 characters, kept verbatim; its as-of is a calendar date or an instant, verbatim (the old contradiction connections derive as of the instant proposed). The old `derivedId` hashed none of `inputs` (`connection-grammar/shape.mjs:80`), so none is kept. A test reproduces two ids computed by the old code, a duties method sentence and a contradiction instant, and both pass `neighbours` and `rederive`. |
| V10 | Fixed | Undetermined ranks below D, so an unknown never strengthens a chain: decided by the coordinating session under item 208, cited as harvest map §6 item 276 in `grades.ts` and `GradeRank`. |
| V11 | Fixed | `judge` refuses a malformed, misplaced, unseen or non-project restriction, and a replay, as `promote` does; its type lists the codes. |
| V12 | Fixed | `jppjc8` and `hkb7fs` are cited where the restriction is declared and judged (`Creation`, the restriction codes, `RESTRICTIONS`, `restrictionAsked`, `restrictionOf`, the sight condition); `ckmj2n` stays where sight is applied in SQL. The package's key list is generated from the canon's links; linking `jppjc8` and `hkb7fs` to `kernel/record` is the architecture role's. |
| V13 | Fixed | The two commas in `kernel/dimension/CLAUDE.md`. |

Tests: each fix has a case that fails without it. Mutation check: each of 15 reversions in the record's new code (the reader's and `resolves`' sight, both citer counts, both unseen-citer flags, the release's lift and its owner check, the replay rule, opaque positions, the SQL sight, both restriction refusals, the shown projects, `judge`'s refusal) fails at least one restriction case; `changesAfter` with an optional context fails the type check (an unused `@ts-expect-error`); reverting V9's check fails three dimension tests. Existing assertions changed only with a rule: `restrictedTo` shown to bo is now `[PROJECT_B]` (V8), the `judge` that passed an empty restriction now refuses it (V11), bo's retirement now lands (V2), the replays in `promote.cases.ts` run as the operator (V4), the feed's no-context reads use `changesForProjection` (V6), and the dimension's "Common Officer" method and instant as-of cases became blank, over-long and unreadable cases (V9).

`kernel/record` 102 tests (16 restriction cases), `kernel/dimension` 43; `pnpm turbo run typecheck test` 34 of 34 tasks from a cold cache; `npx biome check packages` clean.

### Contract items added or changed, and their users

`kernel/record`:
- Added: `ProjectReader`, `ProjectReaderRegistered`, `registerProjectReader`; `RestrictionUnseen`, `RestrictionNotProject`, `ProjectsUnreadable`, `ReplayUnsighted`; `Release`, `ReleaseEntry`, `ReleaseUnrestricted`, `ReleaseNotOwner`, `Released`, `releaseRestriction`; `changesForProjection`; `ChangeKind` gains `released`.
- Changed: `createRecord` takes `Randomness`; `RECORD_PACKAGE` adds the tables `releases` and `feed_keys`; `changesAfter` requires the context and its positions are opaque (`FeedPosition`'s doc); `auditPage` takes the context; `bundleHistory` answers `release`; `promote` and `judge` list the new codes; `BundleView`, `Change` and `AuditFinding`'s `restrictedTo` show only the projects seen; doc comments of `onProject`, `BundleUnknown`, `dependentsOf`, `Creation`, `Replaying`, `RestrictionMisplaced`, `RestrictionMalformed`, `RetirementCited`, `changeState`, `agedFlags`.
- Users: no other package's contract uses any of these (`provenance` uses `Edge` and `RecordHold`; `found/signatures` names no record item). `kernel/provenance`'s code reads `readBundle` only; its test support and audit case were updated in this change for `createRecord`'s randomness and `auditPage`'s context. The composition root, when built, passes randomness to `createRecord` and registers a project reader; `kernel/authority`, which keeps the projects and their owners, offers no such reader yet: a contract item there is needed (technical, the coordinator's under item 208).

`kernel/dimension`:
- Changed: `Derivation` (free-text method, date or instant as-of; no `inputs`), `AskMalformed`'s doc, `GradeRank`'s doc; `neighbours` and `rederive` judge derivations so.
- Users: none outside the package.
