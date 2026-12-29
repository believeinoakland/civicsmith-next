# Unit 9b: the count in a project, `slice/policy-use` (b13-like/common.md; builders.md binds)
**Waits for** unit 3 (`actsOfTable`, the table of a duty's acts), 8b (else a department's acts all read `undetermined`, and a count says that nothing can be told), the package's key, and one read each of `slice/determinations` and `slice/norm-answers`, Port #33's.

**Contract:** `git apply docs/engineering/slices/contracts/held-to/policy-use.diff`: the package (26,601 bytes), `UseWorded` in `slice/use-counts` (27,519), `determinationsOfActs` in `slice/determinations` (93,954) and `eventsCount` in `slice/norm-answers`. Type-checked together: the compiler names only these two reads, unwritten in the src/for-above.ts of each.

## What the reading found, and mended
1. **The outcome is asked of `slice/norm-answers`** (`normsHeld`), which has one for an act, whoever determined it. `slice/determinations` is asked only whether the act was set beside the policy and stands. An act whose determination has fallen is `not_told`: else a count says "followed" where the case says undetermined.
2. **So the read is another than was asked for:** no outcome, but each determination's `standing`; the project stands in each act (`ActAndNorm`).
3. **`people_twice` and "one count alone by race" are gone.** They were the rule "once in public", which Bob's item 1109 overtook; inside the team every number is told whole (973). What a case may give is judged where it is made (`besideEarlier`), and no page of 9b foretells it.
4. **Each value has its person,** and each act the event as it is read today, as `countUse` takes them. Several subjects: nobody, as `substrate/like-cases` has it.
5. **`notCountedBy` for a case names no column of people,** counted by or not: one missing there would show it.
6. **The part of the policy** goes with the count (1114). Lists that ask about different parts: `parts_differ`, no count. A period with no act: `no_acts`, since there is no list to name a part by.
7. **`useSays` asked for a whole statement of a case,** which a page hasn't: `UseWorded`.
8. An act whose source ended before what it asks was due is counted as any other: what was asked of it the evidence says.

## Files
- src/duty.ts: by which duty, its limits' figures in the policy's own text; some 140
- src/acts.ts: `occurrencesFor` with `outside`, `undated`, `notOwed`, then the events that gave none (`eventsConcerning`); each event once; what counts in the project (as `slice/norm-answers` has it: `eventsCount`: no second rule); `otherDays`; some 240
- src/read.ts: outcomes, `countsAs`, columns and persons, `countUse` with `earlier: []` and `outside: false`, `withheld` before any refusal that has a number; some 230
- src/set-out.ts (three acts, `count_held`), src/for-case.ts (`usesForCase`, `useStands`, `eventsDetermined`), src/mark.ts; tables.ts, declare.ts, start.ts, model-uses.ts; some 480
- slice/norm-answers src/for-above.ts: `eventsCount`, some 15 lines, by `allCount`
- slice/determinations src/for-above.ts: `determinationsOfActs`, some 30, by `sameAct`, `sameNorm`, `supersededBy`, `standingOf`
- ui/question: the count beneath a question, with the acts nobody set beside the policy; edge/words; app/plane

**What counts in a project** is a function of norm-answers' own (src/counts.ts) and not in its contract: from `normsHeld` an act whose event doesn't count can't be told from one with nothing laid. So the diff adds `eventsCount` there (72,850 bytes).
**Must not touch:** slice/case-*, slice/publication (10a), substrate/*.
**Canon:** `xq8p37`, `g8fs3a`, `mc3h9x`, `d738cc`, `gswtca`, `k1g17w`, `8vc2p7`, `yw3b6b`, `1q03pn`, `wg6dga`, `8g2s0y`, `4v8k5m`, `8ghvb1`.

**Cases (upper bound 14):** each reason of `duty_not_counted`; an act met, overdue, not in force, ended, amount unknown, outside, undated, canceled; set beside and fallen; another project's paper; withheld before too many; the period over the version's days; two counts that share a day, at once; a table with one act more is outdated; a person's column refused; two subjects; the mark after an act is added, moved, removed; an event merged.
**Size:** some 1,250 lines, 650 of tests. **Risk:** high in `withheld` and the mark: one reader for these.

**Who agrees to what:** *Port #33:* the two reads above, by a notice on `slice/determinations` and one on `slice/norm-answers`, or their word that Port B adds them; both are additions, no caller changes. *Arch:* a key for `slice/policy-use`: "What a member set out to have counted of an office's use of a policy, and which acts these are. It keeps no number." *10b* takes `UseForCase` as here: `acts[].act`, `values[].person`, `part`; its diff of case-checks is redrawn with it.
**For Bob:** nothing.
