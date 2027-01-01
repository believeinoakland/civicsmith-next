# What each unit leaves for others

One file a unit, `<unit>.md`, by its short name in the workflow's arguments. A unit writes here and never in [`../OWED.md`](../OWED.md): when every unit edited that page, each merge put the other pull requests in conflict and sent them through `ci` again (harvest map §6 items 416, 421).

A unit's file says, in this order, and leaves out a heading that has nothing under it. Each point is one line that names its package, since a unit reads only the lines that name its own (`OWED.md`, its head):

1. **Met:** the rows of `OWED.md` this unit has met, each by its package and first words.
2. **Owed by others:** what it needs of another package or of nobody's: what, what it blocks, and what `main` has of it.
3. **Owes:** what it left undone of its own.
4. **For the canon:** what is to be folded, with the words.
5. **Must act**, headed so exactly, where the unit changes a contract item that another package uses: who must still act on it once this pull request has merged, and how. One line for each thing to do, or for what asks nothing:

   ```
   ## Must act

   - `kernel/ops` `OpSpec`, `serve` -> `slice/find`, `slice/steps`: say `asksPassword` in each act that can't be undone.
   - `kernel/ops` * -> none: the other items' comments are clearer, and promise the same.
   ```

   `*` stands for every changed item of that contract, `none` for nobody. A package that this pull request already brings into step is left out. `canon merged --dry-run`, once the change is committed, prints the changed items with who uses each, and the notices the merge would raise. The merge raises a contract notice to the packages named and to no other; an item that others use and no line covers is told to the contract's own package (`tools/canon/README.md`, "Who must act on a contract change"). Only the lines a merge brings count for it, so a page's older lines are taken out when it says something new.

The records worker, and nobody else, takes these files into `OWED.md` from time to time, checks each line against `main` (but for "Must act", which the merge has already told), and removes the file it has taken in. What is owed is `OWED.md` and what stands here.
