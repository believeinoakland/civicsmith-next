A published list of questions was judged whole each time a norm was read (nxm6pafvn), though `slice/norm-answers` meant to do it once: 9 to 12 times in one `settles` of a case, 3 or 4 in each `lay`, always the same list. That holds in the program too, not only in tests.

What `readList` answered was kept under the objects it had read, the list's data and its place's view. Whoever asks for either is given a copy of their own, so nothing kept was ever found. `listRead` in `src/list.ts` now keeps it under the digests of the two.

The answers are the same: `readList` is pure, and turns on the list's data and the place alone. Both are data of the release that no team changes; the list's digest is of that data and the place's is of the profile it is read by, whole, so another list, version or place has another key. No more is kept than the lists a release ships.

One departure from the notice: it proposed the place's `view` as half of the key, taking it to be the same object each time. In the tests it is. In the program it isn't: `combine` of `found/jurisdictions` gives a copy of what its memo holds, so by the view the program would have judged the list anew still. Hence the place's digest, which `shipped` answers beside it.

No contract and no test changed. `pnpm check packages/slice/norm-answers` passes. No time saved is claimed: nothing was measured beside it.

Closes nxm6pafvn.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq
