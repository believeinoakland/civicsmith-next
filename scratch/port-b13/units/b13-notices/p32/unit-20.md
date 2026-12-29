# Unit 20: two dear readings

**B, small.** Opens `slice/norm-answers` (src/list.ts) and a test world of `slice/success-records` (test/workers/given.ts). No contract, no case package. Beside anything but a unit that opens slice/success-records (11, 6c, act-named). Some 120,000.

- `nxm6pafvn` slice/norm-answers, `lay`: `listRead` (src/list.ts:180-189) keeps what it read under `holds`, which is a new copy at each call, so nothing is ever found again. Keep it by `place.view` and the list's `sha256`. No answer changes
- `nks0t6wat` slice/success-records, second half: `caseOf` of the test world asks without the call, and reads the rules anew at each look. The program does neither. The first half stays open for `act-named`.

The suites of the packages above run again, since what they rest on changed: land it apart from others.
