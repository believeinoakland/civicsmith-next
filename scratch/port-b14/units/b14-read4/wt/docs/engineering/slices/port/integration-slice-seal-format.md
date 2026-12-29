# Integration: `slice/seal-format`, the implementation

22 December 2026, branch `claude/slice-seal-format`. One branch, so nothing was merged but `origin/main` (pull request 151), without a conflict. `pnpm install` changed nothing.

## How it was checked

- The whole tree type-checks (62 tasks), with the contracts that use `found/signatures` and `slice/seal-format` among them. Biome is clean on both packages.
- No test was run here: no package was changed by two branches or at integration. The branch reports its 37 tests passing. `ci` runs the rest.

## The files of `claude/below3`

`found/signatures` is taken from `claude/below3` (pull request 146) as it stands at `aa26642`; there is still no difference between the two. That pull request is open and conflicts with `main` in `packages/slice/looks/contract.ts`, which is not touched here. This one merges first: the tree type-checks without the rest of `below3`, and a trial merge of `below3` onto this branch conflicts only in that same file.

## Left for other packages

| Package | Change |
|---|---|
| `slice/network` | Keeps no token over `SEAL_TOKEN_BYTES`, and none that states an instant before the week's end. `states` is the token's instant as `timestampInstant` gives it. An opening over `OPENING_BYTES` is split into more parts |
| `slice/public-read` | Says what an opening does not prove |
| `tool/case-checker` | The same, and words for `timestamp_before_week_ended` |

None was made here: all three hold only a contract so far.
