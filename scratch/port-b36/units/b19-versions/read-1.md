# First reading of claude/sm-b19-versions (785a3f04ec), mended to 1610588452

## Verdict
norms, norm-binding and norm-answers are sound after the mend, but for finding 2, which is the coordinator's. The branch as a whole isn't to be merged: slice/case-checks is undone (finding 3) and 1304 isn't on main.

## Findings
1. **Firm falsely by one hidden paper. Mended.** `endTakenBack` (norms/src/taken-back.ts) asked every version, those left out too. L ended at vote E; E also enacted H (hidden); J reversed E and enacted V; K reversed J. By the project's papers L's end isn't known. The code gave "not in force": the hidden H linked L to V, and K was never asked. The same line met a hidden version found first beside a visible one of the same vote. Versions left out are now passed over there. So that a hidden K isn't a sign then, `mayEndBy` names what took back a vote behind each other version, those by key alone too. One new case in norms, one assertion in norm-binding.
2. **Firm falsely, rare. Not mended: paper-read.md 2.2a decides it the other way.** `mayEndBy` gives a relation the documents of its letter AND of the whole text of the norm that makes it. `writeRelation` takes only a letter that lies in that text, so the two differ only where the text stands in several documents: the one that says "section 4 is repealed" counts, another doesn't. The repeal is then as none and the project reads "binds", against its own paper. Before this branch `endHere` of norm-answers went by the letter alone, and `factsOf` still does. Mend, if wanted: `add(one.id, [one.cites.document])` in `actedOn` of may-end.ts, and the words "with the documents of the norm that does" in the contract. I built it first on the wrong belief that a letter may be any paper, and took it back. An override has the same (`by` hidden), as before this branch.
3. **case-checks, on this branch, is firm falsely until left.md's item 1 is done.** `restingElse` still names a visible version whose first day alone is hidden (`isUntold ? [next]`), and norms now passes over it (W1). left.md told only of the leak; corrected. The rest of item 1 is right: the argument, the filter (`isLost(null)` is true), the norms asked, once before the two calls, no `silent`, `normOf` goes with `ofStart`.

## By what a project still learns of a hidden paper (none new)
- A law's own first day or known-through record: "not_recorded" in place of the plain reason. And a codifier's current-through date: `pastCurrentThrough` names the very day, and `aloneCounts` lets it through, since the reason names no document. notice-7.md has the rest, not that the day itself is told.
- An event that one visible and one hidden paper attest is as undated (`eventDocuments`, every one must count). Everywhere so before this branch.
- `removed` of an in-force answer is gathered of all versions and relations, whatever is `uncounted` (`bearingOn`, `bearing`). As before. Not followed to who is shown it.
- The day alone of a visible version or event: accepted (row 5).

## W1 to W7: each built
- W1 norm-answers/src/list.ts `uncountedOf` (text alone); taken-back.ts `startedBy` with `asked`; the day by itself in may-end.ts `dated`, `started`. Undone in case-checks (3).
- W2 inforce.ts `correctionsOf`: `isNext`, one key not null, surely not later.
- W3 adoption-ends.ts `stillHolds` (`isSilent`), `isOther` by `without` alone; binding.ts hands both sets to `bindingRemoved`; recorded.ts `boundHeld` has `silent` in its key; list.ts `boundOn` splits them.
- W4 inforce.ts `readBound`, `captureDays`, used by `boundedAt` and `startDays`; list.ts `aloneOn` returns `endHere` as it is.
- W5 inforce.ts `laterThan`, the end by `readBound`.
- W6 may-end.ts `undone` of what supersedes (now in `beside`).
- W7 inforce.ts `revisionRows` and `inForceOf`: `countedOf` before `competingOf`.

## The six changed assertions, walked by hand, not run
All six are right by the code, and right for a member.
- between, three (a repeal, a stated end, a later version of Order 4, dated by a hidden paper): the owner's own answer is now "undetermined" too, by the override; `saysAlike` holds and it names nothing hidden, so `forceOn` gives it. "overriddenBy" names the order and its section, both the project's own, in place of the order alone. The hidden event isn't named.
- between, § 23: `aloneOn` gave null; now "may have ended" from `endHere`. With the next version in force: `noVersionDecides`, naming the two that the project sees. "Not recorded" was untrue.
- provisions, two (the repealed section; the later version): `ended` is "not_known", so the law isn't doubted and stays in; the imposition is unsure: `in_force_undetermined`. "It can't be told whether it was in force" is what the project's papers say; "nothing recorded puts it in force" was untrue.
Read too, and standing: taken-back, imposed, part-taken, the override part of moved.

## Beyond the plan
- `mayEndBy` naming what took back a vote behind an overriding norm: right and needed. `boundedAt` of that norm goes by it, and `takenBack` of the target gives only what ends the override. No case of its own.
- `covered` naming no bound whose document doesn't count: right and needed. It is reached where the stated end is hidden and a visible relation ends the norm later; the period would name the hidden paper. No case of its own.

## Asked of too
- `mayGo`: the documents it is asked of are nearly all in `rests` already (`timeDocuments`, `overrideDocuments`), of which every caller asks. New are the text and the first day's paper of a norm that acts on another. Not measured.
- Other callers: nothing outside norms, norm-binding, norm-answers and case-checks hands on `uncounted` or calls `bindsWithout`. With none left out each changed function answers as before, by reading. Their suites are in left.md, not run.
- Keys: every read with `uncounted` has it, sorted, in its key; `boundHeld` both sets. `mayEndHeld` holds the whole record's list, the same for every project; what is filtered of it isn't held.

## Runs
norms uncounted-versions: once, passed. norm-binding uncounted-ends: one run was killed from outside with no result; one failed by my own case (a letter outside the repealer's text, `relation_uncited`): **needless**; one passed after the mend was taken back. Types of norms and norm-binding pass. No whole suite. origin/main has only documents since, so it wasn't taken in.
