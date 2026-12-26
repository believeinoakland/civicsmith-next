# Second blind check of claude/sm-22-u (8a0aa6db2, 3cc10417c; head 75498a274)

F1 defect (run) — packages/slice/docket-signing/src/unsure.ts:230-233 (`takenBackBy`, `#listedOnce` as the floor `after`), src/owed.ts:233-243 (`last.by`), src/owed.ts lateOf (`mayAnswer(untoldBy, answered)`), src/conflicts.ts undisclosedPage (`later(answered, raised)`); contract.ts rule "what a copy put back can't tell" ("to what is known of from no later entry") and `Owed` `late` ("but where one that did was taken back after that").
Input: 1 lists response f, 2 discloses conflict c; 3 takes 1 back, 4 takes 2 back; 5 lists f anew, 6 discloses c anew. A copy lacks 3-6. Numbers compared, last 6. The To-do `taken_back_unsure` says: "If an entry that this copy shows was taken back, take it back here too." The owner does: entries 7 and 8 take back 1 and 2.
Result: f owed with mayBeListedAs [], notAllNamed false (To-do `response_owed`); c owed with mayBeDisclosed false (`contradiction_found`); prepareEntry tells mayBeListedAs []; `taken_back` is gone from untold. In truth both are public, by 5 and 6. So it is told as surely not done, and is signed twice in public.
Why: the floor is the number (or instant) of the held entry that takes back, 7. But where the entry was taken back in public already by one that is lacking, those lacking after that may have done it again. Only what comes before the entry taken back (and the first lacking one after it, which can only be its taking back) is ruled out.
Mend: floor = number of the entry taken back, not of that which took it back; the same for an edition (`quoted.by`), and for conflicts and `late` (the instant/number of the entry that answered). To stay exact: leave out the first lacking entry after it. Contract's two sentences with it, and one row in the test. By reading it is so of new_edition and of what is `late`; run for a filing and a conflict.

F2 minor (reading) — src/prepare.ts:573 (`lacksTarget`), contract.ts `EntryTold`.
Input: taking back entry 7 of the test, lacking, of which `placed` says that it lists a filing (or one that `answered` or a filing's own standing names).
Result: lacksTarget true, "nothing here can tell that this one may be taken back", though it is known here to be a listing. "Can't be told" where it can.
Mend: false where `placed`, `answered` or a filing that stands by it names it.

## The first check's findings
V1 met (To-do of its own, general "resolve"; contract says so). V2 met (`filingsStanding`). V3, A1 met by 3cc10417c (`takenBackBy` by the number). V4 met (contract, and `numbers_unsure`). V5 met (`lacksTarget`), but for F2. V6 met: `isLacking` reads nothing more than the entry it needs where no copy was put back.

## Tried and sound
nq3q1vx5b's like in slice/docket: held.ts, fitting.ts, placing.ts (waitsSince), withdrawal.ts go by `takenBackBy`; none left. Taking back: beyond what was found `entry_unknown`, twice `entry_final`, known final `entry_final`, before comparing `numbers_unsure`. A reader sees a taking back of a number with a gap; a watcher (slice/import-arrivals) that has the whole docket refuses the second taking back of the same entry as `takes_back_nothing`, and the entry stays taken back there, so nothing it holds is wrong. Runs over two copies, a mistyped number, a filing public again. No new act or screen (874).

# Second read (d835a7ae0, c4cd8bfad)

F1 met for a filing, an edition, a conflict and a late disclosure (code read; the mender's test has my case with all four, 1-4 / 5-8 / 9-12). F2 met (`names`).

The first lacking entry after the one taken back, kept in doubt: the reason holds. Entry 1 lists f; copy A, taken before 1, is put back, f waits there and 2 lists it; copy B, taken before A was put back, has 1 and lacks 2. The count of put-backs is in the copy itself, so B can't know of A. My "leave out the first" was wrong.

S1 defect (run) — src/unsure.ts `listing`, `fitting` (and its early return where nothing is lacking).
Input: 1 is a receipt held here that nothing names, which may be of ada or reyes; numbers compared `sure`; the owner, told [1], lists ada by 3; 3 is taken back.
Result: ada is told mayBeListedAs [1] again (docketOwes and prepareEntry). A conflict and a late disclosure in the same run (unnamed disclosure 2, then 4 and 5 placed and taken back) are told false. The contract's rule: "but for what a later entry is known to have done: whoever signed that one was told of those before it". So "may be" where the rule says it is known, and one kind of the table goes otherwise than the rest.
Mend: `fitting` keeps only entries after max(taken, ...naming), with `taken` worked out before the early return.

S2 minor (reading) — src/unsure.ts `namedByRows`; src/removed.ts `tellDeletion`, src/tables.ts TOLD_PUBLISHED.
Input: a lacking deletion of unlawful material, of which the copy has only a `told_published` row, whose `removal` is `<case>#<entry>` (written where a published place still carries the file; no `told_held` row where no document of the record holds it).
Result: take_back of it is accepted, with lacksTarget true, though it is known here to be final; and `lastNamed` misses it.
Mend: a fourth SELECT in `namedByRows`, by `removal` beginning with `<case>#` (the row's own `case_id` is the place's case, not the deletion's).

Sound: one disclosure that answered several unseen conflicts sets no floor (counted by its placing), one that answered one does. `let_in` rows are only ever of deletions, so `entry_final` by them is right; `told_held` too. No new act for owners.
