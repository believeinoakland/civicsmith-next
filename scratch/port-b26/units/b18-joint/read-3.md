# Third reading of claude/sm-b18-joint, at the merge of joint 40 (b1b78fc7f): ONE MEND, else sound
By reading alone; nothing run, nothing edited in the worktree.

## Must be mended before anything runs
`packages/app/plane/src/holds.ts` imports the name `proposedWordsExpungedUnderHold` twice: line 42 from `slice-plans` (ours), line 56 from `slice-sweeps` (joint 40's). Git joined it with no conflict. It is a duplicate identifier: app/plane neither compiles nor bundles. Rename the one of sweeps, at three lines:
- 56: `import { proposedWordsExpungedUnderHold as standingProposalsExpungedUnderHold } from "@civicsmith/slice-sweeps";`
- 227: `  readonly sweeping: First<typeof standingProposalsExpungedUnderHold>;`
- 300: `  "slice/sweeps": source(standingProposalsExpungedUnderHold, given.sweeping),`
Lines 42 and 337 (`slice-plans`) stay. No contract changes. Then app/plane's types again: the running typecheck should fail there on exactly this.

## 1. Is the joining whole? Yes, but for that name
- Merge base 6722acc5b; ours 0b4817e33 (171 files), joint 40 19ead4608 (232). Both changed only five: b16-why.md, app/plane src/holds.ts and src/tools.ts, edge/words test/unmet-types.ts, slice/assistant src/read.ts. compose.ts, the lock file, ui/subjects, plans, determinations and case-checks have no file that both changed (joint 40 alone changed compose.ts, we alone the lock file); norm-answers is ours alone.
- In the four code files, the difference from each side to the merge is exactly the other side's own difference, line for line: nothing lost, nothing twice. Every file that one side alone changed is that side's as it was.
- No other name is imported twice in app/plane/src.
- b16-why.md was reworded by hand; it names every package that either side named as done, each with its page.

## 2. Do they agree in substance? Yes
- `thingsSeen` answering `withheld`: every caller of ours takes only `seen` as seen (assistant expunging, asking, standing; determinations; norm-answers), and counsel-packets' `Eyes.sees` has read `withheld` so already. Its `wasOf` gets `untold` for a question in an AI's words by `openToAll`: it errs toward telling nothing.
- assistant: our `restsFor` asks by `seeing`, which joint 40 changed to judge a question by the record alone, so there is no endless asking; what the question's own run had read stands among the find's rows, copied from the uses that told of it (`carried.ts`, `keepFinds`).
- Holds (5qbxm3): the same way on both sides. An AI's words by the answer for the whole team; a member's by the project or plan; told to the holds' feed with nothing named; whoever isn't told the words is refused as of none, but for their own reason. `kernel/work`, `kernel/passages` and `kernel/store` are changed by neither.
- plans' reader of work asks the matter table, which we don't change; every world that starts plans gives it the real `inquiries`.
- Obligations and calendar: they use `substrate/time` by calls whose answers we don't change; ours is a feed beside them. Nobody of ours reads the new cause or notes but ui/subjects, where joint 40 handles them.

## 3. Old cases made untrue: none found
- `tools/world` now registers who sees what runs had read, "nobody" by default. The kernel said the same with none registered. Our four `runs.ts` and the worlds of office-acts and money make kernels of their own, so nothing is registered twice.
- A question that an AI raised is hidden unless `w.here.seesRuns` says otherwise: in our packages only plans' `kept.cases.ts` raises one for real, and it says so; in the assistant's worlds `surface_question` is a stand-in. case-checks' two files with AI suggestions were brought up by joint 40. The other uses of `aiIn` in ours read, or propose by a kernel of their own.
- Joint 40's: its `determinations` cases touch comparisons, ours changed what falls when a vote is reversed; `plans/kept.cases.ts` calls `opened`, `reads` and `world`, which we left alone.
- Lines `part_of` in our packages' cases (case-checks against, legs; determinations standing; norm-answers moved, reading) say which norm binds whom, by `norm-binding`; none of those cases counts a due date by an office's lines.
- calendar's and obligations' own suites: not walked, only searched for what both sides changed, which is nothing. The rest of 3 was searched by name and by what it touches, not each case walked to its end.
