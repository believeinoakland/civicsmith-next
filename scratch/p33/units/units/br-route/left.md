# br-route: what is left

**Where it stands.** Part 1 is read blind, mended and checked whole (one `pnpm check` of the four packages, all passed); its pull request (number in the coordinator's report, branch claude/br-route) is open and ready, item 1189, not merged: the coordinator merges once ci passes. findings.md says what was mended.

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

For part 3: no screen has a button for `expunge_asked_words`; it fits beside what was asked.
For part 2: comments in ui/matter making.ts and ui/subjects calculation-asking.ts already speak of starting the assistant.
PLAN_WORK's row: a plan has a page, so give it a title (`titled` of a row).
Found, no notice raised: wizard_script stands in no row of WORK_TAKEN; nine asking ops have no button (paper §11).
