# br-undo: "filed" (1 January 2027, for Port #43; item 1385, `gfac3f`); newest, over all below where they differ
Two commits on a30445fe4d, pushed (head f8564628cf). No test has run. Types of substrate/time, edge/words, ui/find, ui/subjects, ui/projects, ui/matter, slice/breach-effects, slice/contradiction, intake/interpretation; biome; parse.mjs; key lists: clean. time's contract 99,501 bytes.

**Built:** `filed` in `DatedFactKind` and `DATED_FACT_KINDS` (the parser of what is given, of proposals, the search's field and the assistant's shape all read that list); its word "Filed"; the choice in ui/find's form for a date a document states (src/recording.ts, a list of its own that the type check doesn't hold to time's). No table checks the kind, so no migration.
**Not taken for the day a paper was made:** `MADE` in time's dated-facts.ts (`statedOrder`, `ownDaysOf`) and in slice/breach-effects' undoing.ts are lists of what counts, and leave it out, as `received` is; the contract of `statedOrder` names the kinds that count, so it stays true.
**Left as it was, by choice:** substrate/people's `DOCUMENT_DATES` (identity.ts:209), which takes `received` for a document's date where there is no better, doesn't take `filed`: a paper that states only that has no date there. slice/contradiction takes whatever one date a document states, and names its kind. intake/interpretation: no reader gives a filing day.
**ui/subjects:** nothing changed; it reads the word by the kind.
**Case:** time test/filed.test.ts (workers/filed.cases.ts). No older case holds a whole list of the kinds.
**Only its writer has read:** both commits (some 50 lines, the case among them).
**Suites it adds:** intake/interpretation, slice/breach-effects, slice/contradiction (they name `DatedFactKind`; by `canon merged --dry-run`). The rest that name it were due already, ui/find among them, whose src is now changed too. ui/matter and ui/projects: due already.
**Notices:** `njtpakgw0` is NOT met whole: of its point 1 only "filed"; its points 2 to 7 and the one place for day and passage are Port B's. Put into ids-final.txt: `ny1av408t` (time, `gfac3f`). `nx56nczkc` (intake/interpretation, `gfac3f`) asks nothing of its code: the coordinator may close it with this.
**Owed before the pull request:** the branch has no unit page with `## Must act` (docs/engineering/slices/port/owed/), so the merge would raise "who must act is not stated" on substrate/time and on substrate/judgments, for the whole unit and not only this. Its line for this part: "- `substrate/time` `DatedFactKind` -> none: `filed` is one kind more, and no reader takes it for the day a paper was made." ui/subjects' line (section 8 of design.md) is for whoever lands it to word.

# br-undo: fourth reading (1 January 2027, for Port #43); governs over all below
Commits d14be406bd and the one after it ("a correction whose cascade was kept without its cause") on 07df4bd0ab, pushed. No test has run. Types, biome, parse.mjs clean.

**Read:** the three commits that only their writer had read, whole, and restoring from an export.
**Found on paper, and mended (substrate/time alone):**
1. B and D open, both joined into A, which Bo sees nothing of: Bo was told of B's joining, its author and reason, because he saw D. Now a joining is told, and may be undone, only by who sees something of both sides as they then were (`isOfOther`, pieces.ts).
2. An event split from another and joined to it again, each with its own status by one source row: the row's next status, while joined, deleted the other's. Now only the row's own event's statement gives way (`statedByRow` import.ts, `notOwnOf` and `statedByOthers` pieces.ts, which `partStated` uses too).
3. `forget` left an attestation listed for an event split off from the joined one, which could later take it from its owner. It now asks of every event but those joined into the parted one.
4. A correction kept by main's code has no cause; asked by the cause it was withheld. It is told as main tells it (moves-seen.ts).
**Restore:** `joined_piece`, `event_stated` and the log travel with their own numbers, and the order is read from those; whens and passages are made again for each standing event, a parted one too. An older export without `joined_piece` reads `events_not_joined`. Nothing to mend.
**Cases:** two new ones in parted.cases.ts, for 1 and 2; 3 and 4 have none. New cases' arguments held against the parsers: right. Older cases of time, calendar, judgments, determinations, success-records that compare whole answers: no answer gained a field (`Event`, `ProceedingRead`, `ProceedingFacet`, `CascadeReach` are as on main); the two expectations of events.cases.ts stand changed already.
**Only its writer has read:** the two commits above, some 120 lines in pieces.ts, import.ts, parting.ts, moves-seen.ts, and the two new cases.
**Left, small:** while A and B are joined, a source's row of B that newly names somebody whom A already has in that role isn't held for B; the next import after the parting brings them. The points of the third reading stand, and so do its suites due.

# br-undo: third reading (1 January 2027, for Port #43)
Commits b1ed77a185, 3e36dbb229, 07df4bd0ab on 5abe424530, pushed. No test has run. Types, biome, parse.mjs clean; time's contract 99,489 bytes.

**Done of the points below:** links.ts, `forget` and the case read; point 3 built (`cause`); the small one (`eventPutRight.parted`) closed; nxcq6f9rx closes as met.

**Found on paper in the joinings upon joinings, and mended:**
1. C split into C and B; B joined to A, then A and C joined; B parted: C's own statements (kind, status) that rest on B's attestation went to B. `partStated` now leaves what another joining listed.
2. While B is joined to A, a source's row says something lies within B, or that B lies within something: after the parting that was A's. `keepNamed` (import.ts) and `ownerOf` (links.ts) keep it as B's.
3. With the cause asked, one who never saw B would have been told that B's day moved (from A's to none). `among` (`Readers`) keeps that from whoever sees nothing of B; the like at a joining for who came to be read in the kept one.

**Only its writer has read:** the three commits above: links.ts (`ownerOf`, `keepNamed`), parting.ts (`partStated`, `seen_by`), took-part.ts (`among`), moves-seen.ts, and in parted.cases.ts `toldOf` and three new cases.

**Left, small:**
- A source's row that says, while A and B are joined, that one of the two lies within the other is passed over (an event never lies within itself); the next unmarked import after the parting sets it.
- The comments of kernel/record-declared and slice/reevaluation on `participant_corrected`: not widened, as it would make their suites due.
- Arch: point 5 below.

**Older cases:** those of determinations and success-records that join events or correct a participant were read: none sets off both causes over one event at one instant, so no expectation changes. time's sight and gave-way ask without the cause, as before.
**Places (1397):** the unit's new cases send no made-up `ref`; nothing to mend. The older cases were on main when 1397 passed `ci`.

**Suites due:** substrate/time, substrate/calendar, substrate/judgments, edge/words, substrate/analysis, slice/determinations, slice/success-records, and by the record as reckoned before: ui/action, ui/ai, ui/case, ui/document, ui/find, ui/matter, ui/projects, ui/subjects (not reckoned anew). First the files of once.txt.

# br-undo: read through by a second reader (1 January 2027; mended in 5abe424530)

**Newest, over all below.** The whole diff is read. Mended: `src/links.ts` is new and takes the place of `partLinks` in parting.ts; `src/pieces.ts`, `forget` in parting.ts, one more case in parted.cases.ts ("what an event states of another is its own again, in its order ..."). **Only its writer has read links.ts, `forget` and that case: read them once before the runs.** Still no test run. Points 1 is done; 2 to 6 stand, with these answers:
- **Analysis (2):** it names the whole contract of time by `import type * as Time` (src/limits.ts:17, 60), on purpose: a new id kind beneath must not compile there unsaid. So every new item of time's contract makes it due; no behavior of it changed. It can't be spared simply: to change it makes it due as well.
- **Point 3, sharper:** it also tells less than main does. On main a joining told everybody for whom a day moved; now, where somebody who took part is known only by a limited paper, whoever can't see that paper isn't told of the moved day either (the record's flag stands, unseen). Built now: an optional `cause` in time's contract.ts and moves-seen.ts (some 10 lines), one word each in determinations src/flags.ts:75 and src/changed.ts:248 (always `date_moved` there) and success-records src/successes.ts:177, and two expectations turned in parted.cases.ts: some 20 lines. Suites added: slice/determinations and slice/success-records.
- **nxcq6f9rx:** met, in the reader's view: nothing false is said any more, and the refusal says "What a column holds, given to two columns" with the column. A code of its own would say that twice.
- **Small, left:** `eventPutRight.parted` names a parting, with its reason, to one who saw nothing of the other side then, if that side was since joined to an event he sees.

# As its builder left it (pushed, fa48781920 on claude/br-undo; origin/main 397e985cb9 and claude/sm-b23-reads are in)

Built whole: time, judgments, words, contracts, both CLAUDE.md. Types and biome clean, key lists right, avoided words none. **No test has run, none of this has a second reader.**

1. **A reader** of the whole diff, above all src/pieces.ts, src/parting.ts (`partLinks`), import.ts's guard, moves-seen.ts.
2. **Runs, in this order, by `pnpm -w once`:** time test/put-right.test.ts; judgments test/entered-twice.test.ts; then one `pnpm check` each of substrate/time, substrate/judgments, edge/words (calendar: Port B's suites were green). Changed old cases: time events.cases.ts (the cascades of a merge and a split), judgments start.cases.ts (tables).
   Due above them by the record, reckoned before main 397e985cb9 came in: edge/words, substrate/analysis, ui/action, ui/ai, ui/case, ui/document, ui/find, ui/matter, ui/projects, ui/subjects. Why analysis is due wasn't traced.
3. **A reader told too little:** where a parting or joining also moves a day by a paper hidden from somebody, they aren't told of the other change either, since `eventMovesSeen` is asked without the cause. To mend: an optional `cause` in what it is asked, given by slice/determinations (flags.ts, changed.ts) and slice/success-records (successes.ts); it makes their suites due, so do it when they are opened anyway.
4. **Comments in kernel/record-declared and slice/reevaluation** still say of `participant_corrected` only "resolved again to a different entity"; it now also means somebody withdrawn and events joined, split or parted. True in part; to widen when opened.
5. **Arch:** section 11 of design.md (aef3q8, rxzg3q, vydbpq, p3dmzw, the screens).
6. **The pull request** isn't opened (body.md).

## For Port B, ui/subjects (design.md, section 8)
- Event's page: `mergeEvents` may now be offered, with "They are two events after all" (`partEvents`) where `eventPutRight.joined` has an entry; `since` listed with a tick "Belongs to the other one". The form says beforehand that whoever sees something of both reads the reason.
- "They took no part" (`withdrawParticipant`), and a fold "What was put right" (`eventPutRight`).
- Case's page: "This case was entered twice" (`withdrawProceeding`), links both ways (`proceedingPutRight`; names and numbers from each case's own read).
- Refusal codes: `events_not_joined` (the paper says `not_joined`, a name that words has for projects), `proceeding_withdrawn`.

## Ids
Met by the code, once the runs are green: nrsnf3mcc, ntzdaa84m, nk57g0z00. **nxcq6f9rx is met in part:** the untrue sentence is gone, but the notice asks for a code of its own for a role given twice, naming the column, which the paper declines; the refusal's detail already names both. The coordinator settles whether it closes.
