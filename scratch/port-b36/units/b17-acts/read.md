# Read of the joining (b17-acts, 27eb1dda7)

Nothing is wrong in the code through the joining. One thing in words, mended.

1. **Joined by hand:** right in all four files. ui/subjects/CLAUDE.md holds every rule and row of the three sides, 1 to 49 without a gap; nothing refers to an old number. like-cases-screens.md tells the gate as built and keeps both lists of who must act. tools.ts and the comment in run-kinds hold both sides.
2. **Merged by itself:**
   - Tables read in the code: ASKED/UNASKED, SEES, WORK_TAKEN, PROPOSALS, `handOverJudge`, AskedSays with both its words, SAME_CONDITION. Every key of screen.power and screen.calculation used in ui/subjects is worded, none twice. ui/interface and dist/bundler need nothing. pnpm-lock differs by one link. `canon package-keys --check`: right.
   - Gate: the three places ask `ofActs`, so sets of events and samples are stopped there too. No test of slice/ counts over a set of events or a sample where the gate is asked (searched for freezeSet and recordDraw; slice/case-evidence alone has a set, and doesn't ask the gate).
   - **Mended (edge/words):** `calculation_for_team` and `acts_table` told of "a table of what an office did" and said "yet". Untrue of picked events, and against ruling 6 of 1252. `acts_table` now also says that it may not be tellable, as the code does.
   - 1261: `free` may be left out, so nothing breaks. `why` is still told by what the proposal names; b16-why.md owes it. When it comes, `whole` in power-proposed.ts needs "No explanation is shown." for an empty reason; today office-acts refuses one.
   - Tests' worlds: main changed no file under test/ of office-acts, like-cases or app/plane; ui/subjects' joined cleanly. The arguments of the worlds are for the type check that is running: I haven't seen its result.
3. **pr.md:** true; two sentences added (the mended words; what 1261 leaves as it is until then).

Left, not ours to change: the comment over `CalculationForTeam` in slice/determinations' contract, and two in case-checks and filings, say "a frozen table of acts" alone. They point to `ofActs`, whose own comment is right.

To run: edge/words (its words changed), beside what was listed. The mend came while the type check ran, so edge/words may need its types again. I ran no test.
