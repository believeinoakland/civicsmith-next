# br-route: what is left

**Where it stands (stopped as Port #31 closed; Port #32 goes on).** claude/br-route is pushed at 764a6c215, nothing uncommitted, main merged in at 9cc20b5a1.
- Built: all of part 1 (ui/feed, app/plane, ui/home, edge/words), the paper mended, docs/engineering/slices/port/owed/br-route.md.
- Compiles: ui/feed, app/plane and edge/words with their tests, and ui/home, by tsc before that merge of main. Not compiled again since.
- Tested, each as it was written: ui/feed test/asked.test.ts (all pass); the new case of app/plane, "with no AI connected, ..." (passes); app/plane's other cases of program.test.ts passed in one run. edge/words: bound.test.ts passed; say.test.ts failed on one word ("conflict"), mended since to "disagree" and not run again.
- Not run: the other test files of ui/feed (its world.ts changed), ui/home's, app/plane's other files. One `pnpm check packages/ui/feed packages/edge/words packages/ui/home packages/app/plane` was begun and stopped by order after some minutes, with no result.
- Done: biome on the four folders; package-keys --check --since origin/main.
- Left of part 1: that one `pnpm check`, a blind reader, the pull request with body.md.

Branch claude/br-route. No pull request (a blind reader reads first, then opens it with body.md). It will be item 1189.
Bob answered qvs1ad53m on 29 December 2026 ("As recommended."): the project's joined members see a request and the first who takes it has it. Part 4 waits for part 1 alone.

Next, each a pull request (paper §11): part 2 (the assistant started on a request; closes np97jx0rb, whose text asks for the hand-over too), part 4 (shared with the project), part 3 (beside the button).
Part 4 needs: a holder (a table or lines), take/let go/forward/take back, a Status item for the others, `maySee` of all a request names for whoever is reached (`AskedReader` answers for a call alone, so the root must give that too), and that mark_items_done then asks whose it is. Three kinds stay the asker's alone (§11). The buttons' words change with it ("It goes to your queue, for you to do.").

PLAN_WORK, for whoever lands second of this and Port B's slice/plan-replies:
 1. `packages/app/plane/src/asked.ts`: import PLAN_WORK, and add to the map ASKED
      row(PLAN_WORK, { says: "plan_options", names: ({ plan }) => [as("record")(plan)] }),
    (`as("record")` only if the record answers a plan's id through a row kind; else a line in SEES that asks the reader of slice/plans, as `determination` does; and `about: { kind: "plan" }` with it, so that the item leads to the plan.) Where a reply is named, its action is named too: `...maybe("action", reply?.action)`.
    `over`: the plan is closed. It needs a code of its own in `AskedOver` of ui/feed (contract, `ASKED_OVER` of src/asked.ts) and a sentence in `work_asked` of edge/words items.ts.
 2. The sentence "You asked for options for this plan." and the code `plan_options` stand already.
 3. Without the row the program doesn't start: "no row in src/asked.ts for the work <its kind's name>"; app/plane's tests show it.
 4. Its button's words in edge/words: "It goes to your queue, for you to do."

For the reader to doubt first:
 - Rows of src/asked.ts that no test has run, typed and read only: comparison, the three of analysis, respects, judgments, responses, an action's look, a text's sentences, registers (refused before it asks).
 - `analysisWorkStands` answers no for more than one reason; the item then says "This waits: something it rests on can't be used now."
 - A document's file that gave way takes no request with it (paper §7: only places are held of it).
Found, no notice raised: wizard_script stands in no row of WORK_TAKEN; nine asking ops have no button (paper §11).
