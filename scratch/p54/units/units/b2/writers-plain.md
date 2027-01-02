# The plain rule of who wrote a letter (b80bc291dd on claude/br-b2-headings, pushed; read by nobody else)
No test was run. Type checks of slice/filings, edge/words and ui/action pass; biome passes on the changed files.

**The rule.** `writersOf` (packages/slice/filings/src/lists.ts) is one set: whoever gave any version up to and including the one approved, its words standing, changed, taken out or expunged. One in it may say "Anybody can get it" only where everybody else who may approve (`othersWhoAct`) is in it too; where that can't be told, they may not.

**Taken out:** `partsOf`, `plain`, `OWN`, "surely"/"perhaps", the export of `VIEW`, six imports. `othersWhoAct` (75e1deb80d) stays: the rule needs who the others are. Contract: 99,790 bytes (was 99,874).

**How a version comes to be.** Only `keepVersion` writes one, called only from `versionWritten` (prepare.ts), by `prepareText` and `reviseText`; `by` is `ctx.caller`.
- Both ops ask `actOnAction`/`actOnText` first, which refuse whoever is in no member's own session. So neither the program nor an assistant gives one; words that an AI drafted are their giver's.
- An approval writes none. `quotedEarlier` refills blanks of older versions, and makes none and changes no giver.
- Whoever keeps a version with the same words, or only answers a sentence pointed out, counts. They did act, but may have written no word. So the screens say "began this letter or kept a version of it", after the buttons "Begin this letter" and "Keep this as the next version"; "wrote or changed" would be untrue of a version kept unchanged.
- It follows that, where ann wrote and bo may approve, bo keeping it once unchanged lets ann say the word. 0263969b04 had stopped that; the plain rule accepts it. Bo's version stands in the letter's history.

**A letter begun from another text: not counted.** The one way is a template, which can be made from an approved letter. Its writers aren't counted, because:
- a template takes the words alone, no cites and no marks (`writeTemplate`), so it chooses no exhibit of this letter; an exhibit comes from a cite, which a version of this letter gives, or from the action;
- whoever begins the letter from it gives version 1, and is a writer;
- counting them would also work the other way: where the only other approver wrote the template, this letter's own writer could say the word alone.
What it costs: who wrote the template's words may say it of a letter begun from them without `wrote` being told. Counting them would need a new function in slice/filing-templates' contract. Who adds something to the action isn't counted either.

**Sentences put right:** the contract's rule and `ListRead`; comments in lists.ts, held.ts and ui/action text-asked.ts; slice/filings CLAUDE.md; SUMMARY.md; `screen.send.list-another`, `screen.send.list-wrote-too`, the remedy of `exhibit_lists_people`.

**Cases.** lists-public: bo keeps version 2 with a sentence more, ann keeps version 3 without it; both are writers, either may say it, and ann's approval is of version 3 with `wrote`. lists-nobody, table-of-figures, exhibit-list and ui/action details-asked read through: nothing in them changes (ann began it, bo may approve, so `maySayPublic: false`).
The acts of lists-public against the refusals:
- `revise` by bo, then ann: `actOnText` passes (both have joined TIPS, and bo contributes again); `asRead` (prepare.ts:248): not sent, and `seen` is read just before; `mayPrepare` is as at version 1; the mark is version 1's, of a sentence that stands in both, with the same finding, which each had cited or approved before; no blank, so nothing of `givenSeen`.
- `approve` by ann of version 3: the words and exhibit of version 1, which bo approved; `staying` answers what is asked; the list is no photo and ann's `maySayPublic` is true, as bo alone is the other and is a writer; the place is another document that ann brought and sees, not the exhibit (`placeJudged`).
- `said()` gives the approvals of the version read, the latest, so version 3's alone.

# For the folds
- A writer of a letter is whoever gave any version of it, up to and including the one that is approved.
- An owner or an administrator can reach the exception (a writer saying that anybody can get it) by removing others from the project or deactivating them, so that nobody but writers may approve. That stands in the project's or the members' history, and not on the letter. (From the coordinator, with Arch's agreement to the rule; not traced in the code here.)
