# Last reading of b: 52a62ac191, by `git show` alone, 1 January 2027
**Nothing new of weight 1 to 3 that has to be mended in the branch.** No line to change.
## What each does to the locked text, and what that rests on
- **A hold's release** (`clearReleased`): nothing quoted was removed: cleared, unless another hold covers project or case. Something was: looked at by the consumer's next firing (`looked` = 1970, so `is_kept` is false and it is due), and goes as that went. A text locked already is left to the last hold.
- **A removal in confidence:** a document or a thing locks it with that; the project's own words lock it by the project's id (`follows: project`; the store finds the id among its copies). It stays on the consumer's list as long as any copy stands.
- **A destruction:** told by the feed, by `removedWhileHeld` (unlawful) or, of the project's words, by a tombstone: the text goes, or its locked copy by the preparation's id.
## The open point of left.md (weight 2, waits for main) is wider than it is written there
Not only `destroyLockedCopy`: a QUESTION or an IMPORT destroyed outright on a court's order or a listed demand, after the text was locked for something else, is told by nobody either (`whatWent` gives `by: null`, `settleGoing` tells of unlawful alone). So if kernel/store is opened, both places change:
- kernel/store src/locks.ts, `settleGoing`, in place of `if (asked.isHeld && grounds.has("unlawful_to_hold") && by !== null) tell("unlawful_to_hold", false);`:
  `const on = grounds.has("unlawful_to_hold") ? "unlawful_to_hold" : [...grounds].find((one) => one !== "confidential");`
  `if (asked.isHeld && on !== undefined && by !== null) tell(on, false);`
- and `destroyLocked` and `destroyedOf` as left.md, "Task g", has them. Not typechecked. Contract and "Must act" as there.
## Weight 4, to be known
- `destroyLocked` by the preparation's id takes also locked copies of what owners wrote of that preparation (why its hold was ended, objections), removed in confidence before.
- Where what moved can't be asked at all (a read that throws) and no hold covers the project, the consumer clears the text though a document it quotes may have been locked for another hold.
- Where a question or an import went as well, `words` is false, so that the project's own words destroyed beside it aren't told of.
