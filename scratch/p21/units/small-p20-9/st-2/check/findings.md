# Findings on d4dc9d6e8 (claude/st-2)

No behaviour that breaks a promise was found. Probed in workerd (check/workers/probe.cases.ts): one look over two documents, purged one after the other; another id; another member; a day later; expunged since; a closed project; the question purged; a document expunged and then purged; a leg on a question that is purged; the record's list of purged ids emptied, as in a copy put back.

V1 standard, packages/slice/project-stances/src/words.ts:122-125. The comment of `named` says the words on something purged are asked for "by that thing alone", now naming those of a look. The code also takes such a look by its act: `isWithheldLook` is true only for `withheld`, so a `nobody` look named by act is returned, as the comment inside the function says. Breaks 253mer (a comment says how the code meets its entry).

V2 standard, packages/slice/project-stances/contract.ts:1219-1223. The comment of `flagLookPurged` says "an event it settled was of that question, or of an act on that thing", but no question was named before: the parameter is "the id of a thing". A user reading the item alone must guess that the thing may itself be the question. Breaks xh1y8s (the comment stands on its own).

V3 standard, packages/slice/project-stances/test/workers/look-again.cases.ts:313-314 and packages/slice/question-keeping/test/workers/writing.cases.ts:209-237. The proof that a purged document finds the words is added to cases whose names say nothing of it; the second has no citation of arfayn, which `movesOn` cites. Breaks c5whws.

## From the account

A1 gap, packages/slice/project-stances/contract.ts:1315-1318 (`WordsNamed`). The account accepts that once the question was purged too, only the question's id finds the words of a look. `WordsNamed` still promises without exception that words withheld since something they are on was purged are found "by that thing's id"; only `flagLookPurged` states the exception. Probe: document purged, its id finds the look; question purged after, the document's id answers held [] and gone []. `expungeFromProject` answers `not_said` either way, so a member who names the document is not told that the words stand. The rows that would tell are rightly purged with the question, so the mend is to say it at `WordsNamed`. Breaks the contract's `WordsNamed`, arfayn.
