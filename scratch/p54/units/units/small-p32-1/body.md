Item 1193. The first case of `for-cases` in `slice/success-records` took 35 to 60 s and broke off on busy `ci` machines. Half of that was the test's own work, spent as the program never spends it. Only the test world changes; no code of the product, no contract.

In `caseOf` (`test/workers/given.ts`):

- **The call is passed.** A case asks what it could be brought, what its rules need, and whether something moved, each with the call that it answers, by which what was worked out once in that call is found again. `slice/case-checks` passes it; the test passed none, so every determination and norm was worked out anew for each question asked of it. Now `couldBring`, `settles` and `movedAfter` get it. `read` settles and reads in one call, as a case does.
- **The rules are read once a call.** They were a getter that read every determination anew at each access, and the package reads the list once and more for each determination. The program hands over a plain list, and so does the test now.

Each case shows what it showed. Every `settle`, `read`, `offices` and `moved` has a call of its own, so nothing is carried from one to the next, also where a test changes what the record doesn't hold between two of them. What is worked out in a call is let go at any write. Two settlings that are compared are still worked out apart. `movedAfter` is still asked without a call in one case (`moved`, words removed for good), and `restsOn` always, so those ways stay covered too. No case is dropped or made easier, no expectation changed, no time limit raised; the changes in the case files are the `await`s, and one spread that read the rules twice.

`pnpm check packages/slice/success-records` passes, with the part of the whole case. Of the time it took nothing can be said to be saved yet: the first case printed 63 s, with the package's other files and other work running on the same machine, where the notice has 35 to 60 s, and there is no run before the change under the same load. The notice counted, for `couldBring`, `settles` and `read` of this case, 95,798 statements to the database as the test asked and 18,708 with both mends; that was not counted again here. `ci` takes the pass of that run from the shared record and doesn't run the case, so it prints no time for it here either.

Closes nks0t6wat. The list of questions judged at each reading (nxm6pafvn) is a pull request of its own.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq
