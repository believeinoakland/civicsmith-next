Takes the requirement notice `nwa6p886w` in `slice/renditions`: `vkn739` as harvest map §6 item 881 changed it (Bob, "As recommended." on `qa6bjj7rd`). Closes `nwa6p886w`.

**What it does.** `printedDetails` dropped much of what `contactFinder` of `found/jurisdictions` finds, by a judgment of its own of what a telephone number looks like. So "Phone: 5105550139", "tel. 612 345 678" and "06 12 34 56 78" stayed readable in the copy a case publishes. That judgment is gone: every number the finder finds is told to the member, and is covered as their case decides.
- A number written just as a figure is, "612 345 678" with no word beside it, isn't found, and stays readable until a member covers it.
- In a table, a word in another cell of the row now tells a number too ("Phone | 612 345 678"). Figures in cells beside each other still make none.
- `tellsCovered` knows a number without the country's code that stood parted from it, and "1 510 5550138" without its 1.
- A copy made before stands, for the places it was made of, and tells what it told. What a member said of a number holds: the keys of details are as they were. A document looked through again may show numbers nobody has judged yet.

**How it was checked.** `pnpm check packages/slice/renditions` passed. The case on numbers holds those now found and Bob's own examples, which stay readable; one case is new, on words in a table's row. Two things the old tests held as readable are now found, by the finder's shapes: "510 5550138" and "5105550139", and in another fixture "100 2500", which "612 345 678" replaces there. "122.2711" is found now too, and is no longer in the test.

**Contract changes.** The comments of `PrintedDetail` and `tellsCovered` alone; no signature. Nobody must act: more numbers are found, by items their users ask already. The dry run of the merge raises no notice.

**For harvest map §6** (technical, decided by the session under Bob's delegation, items 208 and 243; readings, and none of it Bob's words):
> **A covered copy goes by the finder's own answer of what a telephone number is.** In `slice/renditions`, for `vkn739` and item 881. (1) *Reading:* the numbers that look just like figures are those that `contactFinder` of `found/jurisdictions` doesn't find, as its contract lists them; whatever it finds has a telephone's shape, code or word, and nothing here judges it again. *Tradeoff:* figures of a telephone's shape, "345 2500" or an account's "5105550139", are found until a member says that they are no telephone's, so a budget written without commas gives a longer list. The finder doesn't say by what it knew a number, so these can't be shown apart. (2) *Reading:* a word in another cell of a table's row is beside the number. *Tradeoff:* the figure of a budget's line "Telephone" is found too, and a file in which a row tells of one is looked through twice. (3) What is found must stand in one cell. *Tradeoff:* a number divided among cells is missed, but where one cell holds enough of it. (4) A number whose country's code is parted from it is known in a case's words without the code, with a 0 before it or none.

Nothing to fold.

**Left open: a flaw of `found/redaction`, there before this change.** Whoever looks at a table's cell isn't told its column's heading, so "612 345 678" under the heading "Phone" isn't found and stays readable unless a member notices it. It can't be met in this package. Its notice is `n7x9hdwj5`, and the comment of `PrintedDetail` says it.

**Open notices that this lands past** (item 533), none of which it touches:
- `n45k6r0ge` (`ContainerCarried`, this package): an archive that travels doesn't name its documents. It is a change of its own that `slice/case-checks` must take too.
- `n7x9hdwj5` (`found/redaction`): the one above.
- `n5bvm445r` (`vkn739`, `slice/case-facts`): the same changed entry, for that package's own job.
- `nnnrew9xp` (`get`, `found/jurisdictions`): the closed days of offices, which nothing here reads.

No question for Bob.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
