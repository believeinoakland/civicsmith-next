# The slow case of slice/success-records

Three causes, none of them brought by growth. Times are from a machine with load 5 to 8; counts of statements don't turn on that. All timing was done before the coordinator's word that no more be run; after it only the one file, once, and the check of kernel/store.

1. The program, kernel/store (ours, mended): `judgeText` read each statement's text sign by sign at every run, some 625,000 runs in the case; 6.0 of 40 s in the profile. Case 43.4/35.9 s before, 34.0/28.9 s after.
2. The program, slice/norm-answers (Port #31's, notice on `lay`): `listRead` keeps under an object that `ruleListFor` copies at each call, so every list is judged whole each time, 3-4 times a `lay`, 9-12 a `settles`. Some 3.3 of 23.8 s in the profile. With the mend tried: 26.9/25.7 s.
3. The test's own (Port #31's, notice on `determinationsForCases`): `given.ts` settles without the call, so nothing is found again, and its `rules` getter reads every determination at each access. With both put as the program does, and 1 and 2 mended: 19.0/16.0 s.

By call, before (ms / statements): settles 5 times, 1300-2200 / 30-35,000; couldBring 5 times, about 1100 / 20-27,000; read 3 times, 1250-1600 / 32-33,000; offices twice, 800-1100 / 20,000; lay 12 times, 200-500 / 4-10,000; begin_determination 5 times, 250-500 / 5-10,000.
Asked the same within one call: begin_determination runs 9,950 statements of which at most 725 differ. Beneath it, the record's `bundleSeen` is asked 725 times about 26 things and `restrictionOf` 1,280 times about 12. It is spread over many readers (record about a tenth of the time, content, capture, review, time and norms each some 5 to 13%, overlapping), with no single one to mend small, so it is left as it is.

Growth, with 2, 4, 7 and 10 determinations chosen, asked as the program does: couldBring, settles and read grow evenly, some 1,700 to 2,000 statements for each determination, offices and movedAfter 2,700 to 2,900. `lay` (4-10,000) and `begin_determination` (about 8,000) don't grow with the determinations held beside. So nothing like 1201.

The one file after the mend of 1 alone: 9 of 9 passed, 133 s in all, the first case 30.6 s (it was some 60, and the file some 4 minutes, as the task has it, on another day's load). It stays the longest, and is safe from ci's limit only once notice 3 is taken.
