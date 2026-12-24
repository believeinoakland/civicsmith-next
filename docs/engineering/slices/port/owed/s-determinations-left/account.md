# The account of `slice/determinations` as first built and mended

For whoever lands it; the pull request's description draws on it.

**`slice/determinations`: built, bound, worded and started in `app/plane`; the blind check's findings are mended.** It is on `claude/s-determinations`, pushed (732e9dcf), and still merges clean with `origin/main`. No pull request is open. `slice/case-preparation` had not merged, so its slot stands empty and `owed/s-determinations.md` says so.

**Done**
- Every contract item is bound: 23 ops, the handle's reads and feeds, both slots, the consumer, the To-do and the search texts. Words are in `edge/words`.
- Tests: 28 cases in workerd (4 new, 6 extended), 2 on declarations, and the shapes suite. After this round `pnpm check` passed on this package and `edge/words`. `app/plane` type-checks. Biome is clean.
- Not tested: a copy put back, and purges.

**Findings**
- **V1, fixed.** `judgeForce` asks `isMeasure` first, for every outcome, in `determine`, `supersede` and `reevaluate`. There is a new code `norm_not_a_measure`, worded and tested. A norm held by citation alone was already refused as noncompliant (its binding is undetermined) but was accepted as compliant. Comparisons don't ask it: they judge nothing, and each row needs a passage.
- **V2, fixed.** The 60-character bound is on what is typed alone. Tested.
- **V3, fixed, with a remainder.** The two ends of an uncertain date must agree in version, reason and basis too, else undetermined. Tested with a law amended within the month. **Not caught:** an overriding or imposing law that both begins and ends within the band, since `substrate/norms` offers other packages no read over a span of days.
- **V4, fixed.** The event, office, actors, affected entities, a success's matter and a cure's two determinations are put to `tellsOfSource`. So are what stirred, and lists by event, office, norm or finding. The event, its actors, the norm and lists by event or norm are tested; the rest are not.
- **V5, fixed.** A consequence's norm, the event, the office and a withheld body are `null`. `disagrees` is worked out from the rows shown, and is `null` where those don't decide it. A norm's answers are `null` where the act is withheld.
- **V6, fixed.** The consumer now asks each held case at every firing, notes an unread check, tells `unsettled` and the To-do, and keeps it until a member looks. Tested. A spell that comes and goes between two firings is not noted, and the contract says so.
- **V7, fixed.** An event the member can't read counts as undated, so noncompliant is refused `norm_binding_undetermined`. Tested.
- **V8, fixed, all three parts.** Notes and the reason for setting aside are kept trimmed, a named comparison's own words are sought in the determinations, and reasons are looked through. Tested.
- **V9, fixed.** No day is made up. The act's own day is given where it is known, else the day the member linked the two; the new `OutcomeCarried.onWhenSaid` says which. Tested.
- **V10, fixed.** A look tells `republished` itself where the consumer had not. Tested.
- **V11, fixed but for one kind.** A body is an office, an institution, a body or a movement; a parcel, an ordinance, a source and the rest are refused `entity_unknown` (tested with a parcel). **Movement is rejected as a fault:** `substrate/organisations` counts it an organization. Naming a person now reads all of a document's references, not the first 500 (not tested).
- **V12, fixed.** All three comments are now true.

**Notices:** none was open, on these packages or below them. The merge would raise two on `slice/filings` and one on `slice/action`, as "Must act" states.

**Contract changes**

| Item | Change | Users |
|---|---|---|
| `FindingAsked` (accepted) | takes `edition`, since an acceptance is found only by both | `slice/filings` |
| `determinationOf`, `RestsOn` | comment: `work` is `null` there; `readDetermination` gives it | `slice/action`, `slice/filings` |
| `DeterminationsStart` | `whole` added | the root, done |
| `openComparisons`, `ComparisonShown` | new answer type, for `below_benchmark` | screens |
| `TooMany`, `EditionNotStanding`, `NotACure` | items name which; three code types | screens |
| `NormRefused`, `NormNotAMeasure` | new code (V1) | screens |
| `ActShown`, `DeterminationListed`, `NormShown`, `ConsequenceShown` | `null` where withheld (V4, V5) | screens |
| `OutcomeCarried` | `onWhenSaid` (V9) | `slice/case-preparation`, in the owed page |
| `DeterminationsConsumer`, `AffectedAsked`, `expungeFromDeterminations` | comments | none |

Three dependencies were added: `found/calc`, `found/civil-time`, `slice/basis` (a type).

**Technical decisions, each with its tradeoff**
1. An accepted finding's moves are known by `slice/import`'s feed position, not by the clock. *Against:* a table of its own.
2. A new edition announced and then taken back still leaves the determination undetermined until a look. *Against:* one needless look.
3. **Changed:** `check_unread` lasts until a look once noted, by asking each held case at each firing. *Against:* a passing fault asks for a look, and it costs one question per held case.
4. What stirred is told only where the caller reads the same as the whole record does. *Against:* a member with narrower sight may miss one.
5. **Changed:** an uncertain date is judged at both ends in every part of the answer. *Against:* the remainder under V3.
6. Lists filter by the outcome the member found. *Against:* a listed one may read undetermined, which its row says.
7. Evidence that is a question with no standing answer shows nothing. *Against:* "unshown" is said although something was named.
8. An open question left by an unclear outcome is a severed edge. *Against:* the determination may name a question set aside.
9. Linking a cure needs the member to have joined both projects. *Against:* an old edge may lead to the superseded one.
10. Superseding, or coming to read undetermined, sets off the record's cascade as `source_status`. *Against:* the determination that cured it is flagged too.
11. Expunging also takes the same words elsewhere in the project. *Against:* more goes than was named.
12. Each record's hold is asked separately. *Against:* a hold placed midway stops the rest.
13. "Lies ahead" is judged by the furthest zone. *Against:* up to 14 hours lenient.
14. There is no `registerRestingReader` (documents are named by edges) and no `OwnerRebuild` (no table is made from others). *Against:* it departs from the task's wording.
15. Comparisons are read only by those who see the project's thinking, even once it is opened to the team. *Against:* others see none.

**What waits** (all in the owed page)
- `slice/case-preparation`: replaces `NO_CASE_HELD` in `compose.ts`, calls `outcomesPublished`, and shows `outcomesCarried` with `onWhenSaid`.
- `slice/action`: `registerOwnActs`, and reading `determinationsExpungedUnderHold`.
- Whoever signs cases: `registerOpened`.
- The root gives the handle a name once a package takes it.

**Possible questions for Bob:** none.
