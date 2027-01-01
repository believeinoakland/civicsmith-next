# low: found, kernel, intake, substrate, tool, tools/world*, and what rests on them in fleet and dist
Branch claude/sm-b27-old-low, with claude/sm-b26-joint d631a9a4a (b26-match) merged in. By reading alone: no test ran. Types of kernel/authority and intake/sources passed.

## What weighs
1. **Two old cases were untrue and would have failed; both are mended here (TEST cases only):**
   - packages/kernel/authority/test/workers/put-back.cases.ts:48 (package NOT in changed.txt): it lists the tables that differ in a copy put back, and holds the roster equal to the old one. kernel/members now keeps covers in `covers`, which leaves locked. The list now has `head/kernel-members/covers`, and the roster is the old one with no cover but the founder's. **So kernel/authority has to be among the suites that run.**
   - packages/intake/sources/test/workers/through-inbox.cases.ts:21: the whole answer of `sourcesOf` lacked `document`, `office` and `wrote` (`null` for a pulled knock: its receipt names an unnamed sender and nothing a member wrote).
2. **For others, left alone:** packages/slice/determinations/contract.ts is 100,088 bytes, over the 100,000 of BUILDERS.md rule 1 (99,737 on main). No tool found that fails on it. (slice/find stands at 101,118 on main already.)
3. packages/intake/inbox/test/workers/refusals.cases.ts:14 says "Every op a member's session alone reaches", and lacks the new `messagesNaming`. Nothing fails by it; no case was added.

## b26-match (nzt0a6de7), against the old cases
- time ids-seen.cases.ts, both cases walked line by line: every value right (`added` 18:01:59.999, `said` 18:03:59.999; once the file gave way the attestation's row and `fact_from` stay, so `own` holds).
- obligations transitions.cases.ts `opened`: right. Bo sees only the testimony of 4 March, so what was matched on 1 March isn't his: `po live 1`. `dated`, `overSeen`, `overTakenBack`, `backAfter` and the pass with the stale day stay as they were.
- obligations joined (whole), event-goes, event-withdrawn, matched, ahead, resting (from 800), condition (from 285), events, day-unfound: nothing untrue. Every event there has its first paper in the second in which it was made, and the clocks stand still. seen, slots: read where they match.
- Other users of a match with a paper added later: slice/plans (deeds, replies), case-evidence (reach, connection-hidden), question-reading (flag-hidden, underived-hidden), reevaluation (met-duty, underived-hidden), case-checks (matched-duty, day-unfound), success-records (cause-undone), understanding (noticed), substrate/datasets (acts): the first source is a testimony or an open paper, but in noticed, where the letter is limited after the match and Bo still reads nothing. Nothing untrue.
- No test holds the changed sentence of the overdue page by its words.

## By package
| Package | Searched |
|---|---|
| found/jurisdictions | nothing: each new pattern held by eye to what document-words.test.ts asks (both flags, no group named, takes a character, `UNMEASURED` after `other_numbers`) |
| found/rule-questions | nothing: old cases with two certificates (questions.test.ts:650, `says_nothing`) keep their value; no old case holds `gave` with a certificate of fewer days |
| found, the rest | nothing rests on what changed |
| kernel/members | nothing beyond what the unit changed |
| kernel/authority | put-back.cases.ts:48, mended |
| kernel/credentials, instance | nothing: covers are only given, never read back |
| kernel/provenance, record, record-declared | nothing: `gave` may be left out; no list of causes |
| intake/capture | nothing: `stated` and `name` are in no whole `Arrived` that a case writes out |
| intake/gathering, source-parts | nothing |
| intake/inbox | nothing (see 3 above); `names` may be lacking in a part's row |
| intake/sources | through-inbox.cases.ts:21, mended; told, arrivals, parts, refusals, declared held against the new answers |
| intake/review, text, withholding, attestations, fetch, file-safety, member-sign-ins | nothing; where `arrivalsOf` is compared before and after, no name is changed between |
| substrate/time, obligations, obligation-forms | see b26-match; the feeds, migrations, readings and `eventPutRight` cases: nothing |
| substrate/calendar | sight.cases.ts:283 walked through the new rows (three, days as held): right. No case reads a row's `observed` but day-by-sight. For the rest the unit's reader was relied on (b26-scan/read.md, 6) |
| substrate/people | nothing: each reader named in a link is a member of the cases' world, since 2000 |
| substrate/analysis, datasets, money, money-sums, norms, norm-binding, organisations, contracts | nothing: what changed shows only where an event was withdrawn. Their sources were read in the diff; old cases searched by name, not read whole |
| tool/team-copy | nothing: lists, order and keys are in step with slice/export |
| tool/case-checker | nothing: no old case holds a changed sentence, and none a certificate |
| tools/world* (18) | nothing: the casts looked at one by one against the changed starts and contracts; no made-up text accuses |
| fleet, dist | nothing: no test holds a changed text; ai-list, bundler and the fleet suites run in ci alone |

## Not reached
- substrate/calendar scan.cases.ts and the old cases of analysis and norms weren't walked line by line.
- b26-cure's packages are not in this part.
