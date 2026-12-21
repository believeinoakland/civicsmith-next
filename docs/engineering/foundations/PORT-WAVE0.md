# The foundations' wave 0: port report

21 December 2026 (harvest map §6 item 207). Five old modules ported in LIFT mode by dependency level, each by a porter, a blind verifier and a fixer. Level 0: `jurisdictions`, `runtime-limits`, `signatures`. Level 1, started once level 0's tests passed: `civil-time` (uses `found/jurisdictions`), `formats-container` (old `ooxml`, uses `found/runtime-limits`).

| Package | Tests | Verifier findings | Fixed | Rejected with reason |
|---|---:|---:|---:|---:|
| `found/jurisdictions` | 185 | 9 | 8 | 3 |
| `found/runtime-limits` | 24 | 8 | 8 | 0 |
| `found/signatures` | 80 | 4 | 4 | 0 |
| `found/civil-time` | 69 | 8 | 8 | 2 |
| `found/formats-container` | 93 | 10 | 6 | 3 |

Every kept old test was first shown to pass on the old code where it could run. Words the old modules returned became codes; imports of kernel modules and the old word list were dropped; module-level caches were dropped under `kr2j97`.

## Left out of the port, on purpose

- `runtime-limits`: the old `tokens.mjs` (credential hygiene: reads bindings, uses `crypto.subtle`) and `store-place.mjs` (storage placement) are not pure, so they were not ported here. Question `qwewxrk2m` recommends `kernel/credentials` and `kernel/store`.
- `signatures`: a statement's id is checked only for its shape; the full id grammar is `kernel/grammar`'s, which a foundation cannot import (question `qtn9r3765`).

## Known costs

- Without the dropped memo, `civil-time`'s offset-heavy work runs about twice as slowly as the old module (question `q7x7ndywz` asks whether a foundation may memoize a pure function of frozen data).
- `found/jurisdictions` types each profile section as JSON; per-section types are owed, and will be a contract change with notices.
- `found/formats-container`'s contract is about 800 lines, mostly result and refusal types, each code with its own doc comment.

## Requirements questions raised in the canon (open)

| Question | Entry | In short | Recommended |
|---|---|---|---|
| `qv4kfrxmm` | `twx33c` | What a profile fact's basis names, now the old ids point nowhere | a dated reading of the source; rulings as canon keys |
| `qpmvxwxh3` | `1613vb` | How several active profiles combine | the old behaviour: lists unioned, disagreeing single values withheld and reported |
| `q7x7ndywz` | `kr2j97` | May a foundation memoize a pure function of frozen data | no, for now |
| `qphgb75bf` | `xxheea` | What a time rule's confirmation horizon is | a required confirm-by date; past it, still given but shown as due for confirmation |
| `qwewxrk2m` | `w8ehv1` | Where `tokens.mjs` and `store-place.mjs` go; unentered platform figures | `kernel/credentials`, `kernel/store`; enter the figures as Platform entries |
| `qqjh633se` | `63h1kb` | Whether JSON and XML count as text for the size limit | see the question |
| `qfbrqcwd6` | `63h1kb` | Binary or decimal megabytes | binary, stated in the same unit on screen |
| `qz520yb0j` | `w8ehv1` | The frozen Workers clock and CPU-limit death as Platform entries | yes |
| `qtn9r3765` | `5m423h` | Must statements refuse ids the record's grammar refuses | the foundation checks the shape; the caller judges the id |
| `qxr25rwq8` | `5m423h` | Does the release signer belong in a shipped foundation, and in which form | see the question; ported in its old form meanwhile |
| `qq3hdtt26` | `cye777` | Does an installed copy trust the recovery key beside the release key | yes; "a second key" means a second release key |
| `qagsmpk2y` | `f1g411` | Should `due` answer the other side's stated deadline | no; an action's clocks hold it |
| `qnrdbjh6h` | `84kats` | How wide EDTF seasons are read | the old northern reading until a southern profile exists |
| `qejcpqef8` | `z3v9ry` | Does an extension count from the original or the rolled due date | keep both as an uncertain due until a source settles it |
| `qpmznwasr` | `h2szh7` | Must value operations carry a trace | no; only answers that count on a rule or read a profile fact |
| `q86v92gpq` | `pkj8qz` | May a VBA project be read for its names | yes, as data, never run |
| `q4jdtx583` | `w55c14` | Are ZIP archives opened on capture | yes |
| `qkc2cwwag` | `cbrvsx` | Two OpenDocument and ZIP recognition rules the old code followed | keep both |
| `qjyv6yetz` | `qna2sa` | May reading assume an encoding when none is named | keep the old behaviour, recorded as assumed |

The code follows the recommended or old behaviour meanwhile, so each answer is at most a small change raised to the package as a notice.
