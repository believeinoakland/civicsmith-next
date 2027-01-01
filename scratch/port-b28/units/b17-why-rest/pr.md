# What an AI proposes is told by all that its run had read: the packages of substrate and intake (item 1261, step 3)

Follows pull request 1298, which built the judge and the flags for redaction. Now each package beneath that receives proposals from a run tells the AI's own words only to a call that may see all that the run had read by then, and removes them for good once something it had read is expunged. Left out: `substrate/office-acts` and `substrate/obligations` (other branches were in them); both still owe it. The slice packages, the screens and the lock follow; the flaw notice on `kernel/work` stays open until then.

| Package | The proposal is those words, so nothing is told | They stand beside, and are told as a text of nothing |
|---|---|---|
| `substrate/money` | the label of a fiscal year | an inclusion's reason, a standing's words |
| `substrate/norm-binding` | a norm's citation and issuer's name, a relation's detail | why, and a relation's reason |
| `substrate/ties` | | the note |
| `substrate/analysis-proposals` | recipe, columns, structure, explanation | |
| `substrate/organisations` | a person's name | |
| `intake/review` | | why a capture may bear on a question, and what connects them |
| `intake/interpretation` | a cleaned text; a name's kind, label and facts; what data measures and of whom | |

`substrate/time` has none: its proposals are codes, ids, dates and passages.

Beneath them: `kernel/work` judges a proposal that was taken up by how it was (`proposalsTold`, third argument) and says what is left of one whose words go (`withoutFreeWords`); `kernel/passages` has the one way to remove them (`forgetsWords`) and tells of what went under a hold (`despiteHoldWithWords`). `intake/review` and `intake/interpretation` have a feed of that, wired in `app/plane`. No migration. `intake/review` now depends on `kernel/work` and `kernel/passages`, and `intake/interpretation` on `kernel/passages`: the only lines changed in `pnpm-lock.yaml`.

## Rulings (a session's, none Bob's words)

1. **What a member took as proposed, or left as it was in an edit, is theirs** and is told as any member's; at a place that they changed, the AI's own text is still judged. *Cost:* where an edit's text went with its document, or is kept elsewhere, all of the AI's text counts as changed. Words that a member **wasn't told** don't become theirs when they take the rest as proposed: that is kept as an edit with what they were told (`uptakeKept` of `kernel/work`), so the AI's words go on being judged, and go with what they rest on. *Cost:* the record then says "edited" of one that was taken by the button for as proposed.
2. **A text is the AI's own unless the package itself holds it to the document cited.** So a proposed norm's citation, a person's name, a cleaned text and the like are the proposal, and whoever may not see all the run read isn't told that there is one. *Cost:* outside a project with limited material, most proposals of these kinds vanish.
3. **What stands for a code, a figure, a date or an id is one.** From a machine `substrate/money` now refuses a fact whose figure, axes or period don't read, and `substrate/norm-binding` a body that the call doesn't see, a portion that isn't held and a day that is none, and `substrate/organisations` a match that earns the grade of a member's own word, whose author is any text (`arguments_malformed`): free text there would be told as if it were no word of the AI's. Money says which of them it was. *Cost:* an AI can't propose the force of a portion before a member has recorded that portion; as proposed it couldn't have been taken up either.
4. **Removing words asks the hold of the whole store,** since what went was another document than the one the proposal cites. *Cost:* on the ground of confidentiality they stay stored while any litigation hold stands, hidden all the while, and are tried again each day.
5. **A placement whose note a member wasn't told is placed with none** when they take it up as proposed.
6. **No search finds a proposed placement by a note that the call isn't told.**
7. **Of two suggestions for one capture, the later is left out only where the earlier one's reason is told;** else a member would lose a reason they may see.
8. **Once a suggestion's words went, the same may be suggested again,** since what connected the two is no longer known. *Cost:* members may have to dismiss it twice.
9. **A run may still be refused a suggestion because another run's, dismissed, named the same things,** though it couldn't see all that one read: the refusal spares members, and says no word of the other.
10. **Why a machine suggested a capture goes with what its run had read also where a member took the suggestion up.** Unlike the others, taking one up takes no text of it: the member's act is on the document.

11. **Whoever set a proposal aside is told why they did wherever the proposal is told at all,** though they may not see all that its run had read. Gone, their own words would tell them that something is hidden (item 1234), and they tell them nothing new. *Cost:* where a document is limited later, a reason that quotes it stays with whoever wrote it. The judge of pull request 1298 hid it from them too; no package that asked it then keeps a reason. Where the AI's words are the proposal itself, it goes whole, as all that names something hidden does.
12. **Of every place in a proposal where a text may stand, its package says whether a machine's words there are its own or what holds them, or it doesn't compile.** `freeWordsOf` of `kernel/work` makes each package's `FreeWords` of one row for each place in the proposal's type. The three readings of this branch had found such places one by one. *Cost:* some 90 rows, and one for each field added later; whether a row that says a text is held is true is still for a reader to see. `intake/withholding` keeps its constant as it was.

An extent's texts (`ref`, and others that the record can't hold to the document) are free to a machine as well, in every package that cites. That is older than this branch: flaw notice `n8qqnrppr` on `ExtentBase` of `found/passages`.

## For the canon

The entries that pull request 1298 names (`b386fv`, `3c03sk`, `2tmbhk`, `3b8zze`), and one for ruling 4: `5qbxm3` lists what counts as covered while any hold stands, and an AI's words that rest on more than the document they are about aren't in that list. Rulings 1 and 11 belong in `b386fv`, in its sentences on what was taken up and on what was set aside.

## Tests

New, each in a file of its own that ran first: `words.test.ts` in the seven packages, `kernel/work/test/taken.test.ts`, `kernel/passages/test/forgotten.test.ts`. That a place left out doesn't compile is shown in `taken.test.ts`; `edge/words` lists `TextPlaces` as names. The cases of the words not told are in `kernel/work/test/taken.test.ts` and the `words` files of money, norm-binding and ties. The worlds of `substrate/policies` and `substrate/obligations`, whose cases read a norm that a machine proposed, now say that every call may see what a run had read. One old case changed with its rule: in `norm-binding` a machine may now leave `why` empty, so that case gives a blank one. `tools/world-capture` takes a hold on work for each package of its family (`workOf`, before for withholding alone). The worlds of these packages' own tests say that every call may see all that a run had read, unless a case says otherwise.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
