ps-2: `nmvd3eyt2` is mended. Commit c5061e74c on claude/ps-2 (worktree /home/user/ps-2), not pushed, no pull request opened.

DONE (found/jurisdictions alone)
- src/profiles/every-place.ts (new): the federal limit `federal_campaign_finance`, with its citation, words, hosts, headings and basis as the profile of Oakland and Alameda County had them. That profile no longer has the limit; its words of file names stay. The test place's empty `limits` is gone too.
- src/registers.ts: `publicRegisters` answers that limit first for every view, also one with no such section or a malformed one. Where profiles state it by its key, the two are joined as two profiles' are, with no citation or wording told twice.
- src/combine.ts is unchanged; so are every other limit, the words and the codes.

CONTRACT (comments alone, no type changed)
- `publicRegisters`: says so in place of "so a team whose profiles don't state a limit is told none". User: app/plane.
- `RegisterUseLimit`: "its key, by which a profile states it", in place of "its key in the profiles". No user outside the package.
- Must act: none (docs/engineering/slices/port/owed/ps-2.md). `canon merged --dry-run`: "The merge would raise no contract notice."

CHECKS
- `pnpm check packages/found/jurisdictions`: 2 tasks ran, 0 failed. `biome check` on the package: clean. Dependents not typechecked, since no type changed.
- test/public-registers.test.ts: no case added; four changed.
  - "a place under another law, and profiles that say nothing of registers" now expects the federal limit and no other.
  - The case on the first profile now also holds a profile that states the limit by its key, in the order "another citation; the law's own".
  - The two cases on a test limit look at the limits the profiles state.
  - ONE ASSERTION WENT: that the limit's basis names its sources (uscode, 11 CFR 104.15, openFEC). It read the view's entry; the limit is in no view now, and no contract item answers its basis. The basis stands in the data unchanged, but no test holds it.

NOTICES
- Closed by this pull request: `nmvd3eyt2`, the package's only open one. Name it in the pull request.

TECHNICAL DECISIONS
1. The limit is joined in `publicRegisters`, not put into the view by `combine`, since it must be told of a view given by hand or malformed too. Tradeoff: `view.public_registers` alone doesn't show it; `publicRegisters` does.
2. A view has already joined its profiles' citations and wordings, so the law's own are taken out of those first: citations one by one (split at "; "), the wording only where it stands whole. Tradeoff: a profile that gives only part of the law's own words, or words them differently, is told beside them, as between two profiles today.
3. Which limit it is goes by the key alone. Tradeoff: a profile that states the same law under another key has it told as a second limit, after the package's.

FOR WHOEVER COMES AFTER
- packages/app/plane/src/compose.ts, line 1484, a comment: "under the limits its profiles state" is now short of the truth, though the code there is right. This task changes no other package. sp-5.md says that line goes in the landing of the registers family; its writer should not carry the words along.
- Harvest map section 6 item 796, tradeoff (1), no longer holds; the coordinator records that.

QUESTIONS FOR BOB: none. `twx33c` ("No jurisdiction is in product code") isn't crossed as read here: the limit is data with its citation, of a register that `p454x5` names.
