# Norms: the days on which a rule's force may turn, and a law that moves goes on

Three steps toward judging a rule rightly on the day of an act. The notices `n98e54kzd` and `nh6e832yy` stay open for their other halves.

**The days.** Of an act known only to several days, the packages above ask whether a rule was in force on the first day and the last. A rule overridden from April to June then reads firmly in force "in 2024". `inForceTurns` of `substrate/norms` gives each day on which that may turn, so that they can ask on the days between. This is the lower half of `n98e54kzd`; the notice stays open until the packages above use it. It changes no answer, and nobody uses the read yet.

**A law that is renumbered or recodified.** Until now it read "not in force" from that day, and a member can record that from the rule's page. A public records act moved to new sections in 2023 then asked nothing of an act of 2024. Now it is firmly in force to the day before, and from that day undetermined, with the reason `movedBy`: the relation, whose `from` is the new place. Only a stated end, an amendment or a repeal at another time ends it (item 1266).

**What one portion is to another.** `portionRelation` of `found/passages` tells from two paths whether one portion is the same as another, within it, around it, apart from it, or whether the numbering doesn't settle that. Nobody uses it yet.

## Rulings (a session's; none is in Bob's words)

- **The read gives days and no verdict.** `slice/norm-answers` judges by what counts in a project, and takes single overrides, versions and records out of each day's answer; an answer for the span made beneath couldn't be taken apart so. Cost: each user asks once for each day.
- **It answers `{ days }`, not a bare list,** so that it goes into `daysToAsk` as it is and nobody takes it for all the days to ask on, which the first and last belong to as well.
- **A day is never kept or shown,** since it may tell of a document that others may not see. The contract says so; nothing enforces it.
- **Every known-through record gives its day, not the latest alone,** since whoever leaves the latest out falls back on an earlier one. The search of norms by days works by the same function and so asks on a few days more; its answers are the same.
- **It goes over every version of the instrument, one that no longer competes included.** A needless day costs one more question and changes no answer; one left out would be the flaw again.
- **Nine comments of the contract are shorter,** and promise the same, to make room. Cost: the next item needs a further cut, or the package split.
- **A move is no end, but gives the last firm day.** The days before it need no record that the law was still in force, as before. Cost: a day after it is undetermined until the member cites the new place.
- **An end that may come with the move ends nothing.** California moved its public records act by repealing the old sections and adding the new ones on one day; whoever records both, or enters the old text as in force until that day, would otherwise read "not in force". So a repeal, an amendment or a stated end whose days may be those of the move counts as part of it (a stated end also where it names the day of the move itself as its last). One at another time ends the law as before. Cost: a law that was truly repealed on the very day another relation says it moved reads undetermined until that relation is withdrawn.
- **`movedBy` names the relation, and the pages name the place.** The rule's page links the new place from the relations it reads. The page of a determination, which reads none, links the rule's own page; the page of a duty says that the rule's page tells it. Cost: one step more there.
- **Where a moved law is the only version in doubt and none is in force, its own reason is given to whoever asks of it,** also with older versions held; else nobody would learn where it went. Asked of an older version, or of the instrument by its key, the answer names the moved version (`noVersionDecides`), since what rests on it is found by the versions an answer names, and a relation alone names none. Where a new text stands at the old number, both are named, as `9zvv73` has it, and the words say what settles it.
- **The words say "was, or may have been",** since a move may be known to a month alone, and "where it went", since a law may have moved on again, or the relation may be recorded from the ordinance that moves it.
- **The words give the ways out that work today, and no more:** cite the new place; or add the text of the day and record that the later text amends the earlier one whole, since one alone settles nothing. Of a provision they say that no page can add one yet, and of a duty that no page can rest it on the new place yet.
- **The path decides, and the passage never:** two sections on one page have one passage. A path that can't be read firmly is unsettled. Cost: "Part 3" and "12", or "5(a)" and "5(1)", stay unsettled.
- **"5.1" and "5A" are other sections in a statute, a regulation or an ordinance alone.** In a standard, a policy, a commitment, and in court and agency texts, they are unsettled, since clause 4.4 lies in chapter 4 and task 5.1 in task 5. Cost: more is undetermined there.
- **More that is unsettled in a law too:** an item, a table, an exhibit or the like numbered "5.1" against "5"; "2.20.030A", often written for "2.20.030(A)"; "5 A", which may be section 5A; "2.20.30" for "2.20.030"; ranges such as "832.5-832.8", or "5-7" against "6-8".
- **Lists, and a larger part named after a smaller one, are unsettled,** as are a chapter and a part named together, since which holds the other differs from code to code.
- **A path is taken as it is written:** a bare "(a)" of one section and "(a)(1)" of another in one norm read as one within the other. Its contract says so.
- **The contract gave up two comments more:** in `startNorms`, what `norm.json` names one by one; and in `overridesAt`, whom it is for. It has 99,989 of 100,000 bytes, so the next change needs a cut or a split.
- **The new cases stand in test files of their own,** by the rule for new cases.

## Tests

New, each passed by itself (the first ran again with its package, since the code under it changed):
- `packages/substrate/norms/test/turns.test.ts`: over every day of fourteen months, no answer of the three reads turns on a day that isn't told; the exact days of bands; and that what the call may not see gives none.
- `packages/substrate/norms/test/parts.test.ts`: a law moved whole, to the day before, from the day on, and with a repeal or a stated end after it, or on the same day; an older version asked of; a move known to a month.
- `packages/found/passages/test/portion-relation.test.ts`: one table of pairs of paths, asked both ways.
- `packages/ui/subjects/test/moved.test.ts`: the page links the new place, or says where it is told.

`pnpm check` once of `found/passages`, `substrate/norms`, `edge/words`, `ui/subjects` and `ui/matter`: passed; and again of the first three after the reading, whose mends changed them. The types of everything that uses the two contracts pass. The suites of the other packages that use them run in `ci`.

## Who must act

`docs/engineering/slices/port/owed/b16-norm-days.md` says who and how. For the days: `substrate/obligations`, `substrate/norm-binding` (not before `slice/determinations` leaves days out of what it pins), `slice/norm-answers`, `slice/success-records` and `slice/determinations`. For a law that moves: `slice/counsel-packets`. For portions: `slice/success-records`, before `substrate/norms` uses `portionRelation`, and `slice/determinations`.

Raised with this, as flaws found by reading: on `inForce` of `substrate/norms` (a rule asked whole with one portion repealed; first raised on `readNormAnswers` of `slice/norm-answers`, where it does not belong), `standing` of `substrate/judgments`, `readProvision` and `addressesOf` of `substrate/law`, and `standard` of `ui/subjects`.

## For Arch, at `pegwa2`

> An adopted amendment or repeal bounds the period of the version it acts on, at its effective date. An adopted renumbering or recodification ends nothing: the law goes on at its new place. From its effective date the version is undetermined at the old place, naming the new one, and is never "not in force" by that, nor by an end that may come with it.

Title: "An adopted amendment or repeal bounds the version it acts on at its effective date; a renumbering or recodification moves it and ends nothing". The citations in the code carry the title as it stands now, until the fold.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
