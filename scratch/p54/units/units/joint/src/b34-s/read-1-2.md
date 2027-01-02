# First reading of S, parts 1 and 2 (head read: 8be174633f; after my mends: 4d69df1287)

**SOUND with one mend (W), pushed.** Read: the whole diff of the kernel, capture and withholding, the thirteen declarations, and the callers named below. Nothing of parts 3 and up was judged, only looked at where 1 and 2 lean on them.

## My table, from the code (limited to one open project P, unless said)
| Who | paper, policy, account | P's own work | kind unknown | gone |
|---|---|---|---|---|
| member in P | seen, as before | seen, as before | seen | history seen, as before |
| member not in P | not there, as before | not there, as before | not there | not there |
| administrator or founder, joined P | seen, as before | seen | seen | history seen |
| administrator or founder, not joined | **was seen, now not there** | seen, as before | **now not there** | **paper: now not there**; own work: as before |
| the same, also invited to P | as not joined | seen | not there | as not joined |
| member invited only | not there, as before | not there, as before | not there | not there |
| assistant | the one project of its run, joined; nothing of a kept-away one: as before | same | same | same |
| scheduler | all | all | all | all |
- Limited to P and Q: seen by whoever joined either; an administrator in Q alone sees it, and is shown both names where P is open. Limited to a hidden project: as before for everybody, since an administrator's sight never held it.
- The same answer one by one (`readBundle`, `heldAndVisible`, `bundleHistory`), in lists and pages (`changesAfter`, `auditPage`, `agedFlags`, `dependentsOf`), in counts (`auditPage`'s total; no count of its own elsewhere), in names a write answers (`cascade`, `restriction_cited`) and by an act (`liveOf`, `expungeable`): `bundle_unknown`. Search, network, feed and the by-hand judges go by parts 3 and 4.
- `inSight` without `readsOnly`: the same text and the same values in the same order, by hand through `joined` of rows.ts. With `null` too.

## Findings
1. **W, mended (cbca657856). An administrator was refused what any member of the project may do.** A policy taken from a paper limited to P and Q, by an administrator who joined Q and only reads P. The record shows them both names (`shownTo`, rows.ts:220), `restrictionCovers` (norms declare-norm.ts:362) demands both, and `projectsAsked` then refused P: `restriction_refused`, whatever they name. Now a project seen may be named where what the bundle was captured from is limited to it; it would be limited so in any case (`sourcesLimits`). Nothing opens: who sees that source has joined another of its projects. Case: two lines in record's reads-only.cases.ts.
2. Small, mended: the contract of `widenRestriction` said that whoever *sees* an added project sees the bundle; `RestrictionUnseen` and `Creation` say the mend of 1.
3. Mended: part 1 had no owed page; written. `merged --dry-run` names no "not stated" of S; the two left (substrate/datasets, substrate/obligation-forms) are 1418's.
4. pr-2 didn't say what administering loses in acts (covering, expunging, deciding an authority), nor that holds and the team's whole copy stay as they are (so such a copy still gives an administrator these papers, as on main). Said now. Nobody tells them: Arch's answer 2, no fault of the build.

**For part 4 (ui/feed), not a fault of 1 and 2:** once `maySee` (state.ts:97) goes by joining, the task for an undetermined authority of a paper limited to an open project goes to no administrator who hasn't joined, and, where no project cites it, to nobody (`route`, tasks.ts:258). It stays unassigned and open to whoever sees the paper, so it isn't lost, but the project's owners could be named from the limit, as `holdersOf` does (`ownersOf`).

## Looked at and right
- No limit in confidence opens to who only reads: every call of `visible`, `seesAt`, `inSight`, `letsIn` followed; the scope-only calls each judge the bundle after. Provenance's `seenBy` falls back on the record, so a released paper stays told.
- The thirteen are own work: every writer of `restrictedTo` is one of them, or capture, content and norms, which confide.
- F6, acts that could now throw: a write by somebody who doesn't see a paper that the bundle cites already passes, since a held edge isn't judged anew (own-checks.ts:315). content's account asks the position first. Redacted copies, cut files and what gives way take the source's limit (`as_source`), which asks no joining. `handOver` and `shareWithProjects` go by `joined` and the fence, as before.
- Own work's words and edges may still name a limited paper to an administrator: as on main, Arch's answer 4, T.

## Notices
`nbazc03t2`, `nms45spe3`: close. `nbdjf6v51` (kernel/authority): not by parts 1 and 2 alone; see pr-2. `kernel/record` and `kernel/ops` have none open.

## Runs
Types of kernel/record, record-forms, record-declared: green. packages/kernel/record/test/reads-only.test.ts once by `pnpm once`: green, 3 cases. biome ci and package-keys green. Needless runs: none.
**To run at the joint:** as in left-1 and left-2; kernel/record's suite takes in my mend (its restriction.cases.ts by reading: the order of refusals is unchanged).
