# What pull request 935's description must say of `flb2-q1`

Beside what small-k/flb2-k/pr.md says. It replaces, for these five packages, that text's "state `files: false`" and its known fault: `substrate/entities`, `ties`, `money`, `organisations` and `people` are done here. The five of `flb2-q2` are told in its own text.

## What entities, ties, money, organisations and people read in a letter's old file is hidden at once and goes (`flb2-q1`)

- Each of the five states `files: true`. Once a letter's file gave way, no read answers or counts what was read in the old file, from that commit on, though a hold may keep the rows. The consumer then removes it; what is read in the copy is held anew.
- Where something is missing, the answer says that something read in this letter was removed, and the day (`removedNotes` of `kernel/passages`), to whoever could see it and to nobody else.
- `app/plane` gives on the feeds of what `substrate/entities` and `substrate/money` expunged under a hold, and registers two rebuilds, `organisationsRebuild` and `peopleRebuild`: as a team's copy is put back, nobody is told of what was read in a document that the copy brought expunged, since nothing says any more whether it had been limited.
- `standingsPlaced`, which came with `main`, leaves out what was said of a standing in the old file too.
- Four migrations of one step: `line.events_within`, `fact.table_document`, and a table `brought` in `substrate/organisations` and in `substrate/people`.

## How it was checked

- `pnpm check` passed for the five packages with `app/plane` and `edge/words` (193 tasks), and, after `main` was merged in at 3d75da316, for `substrate/money`, `organisations`, `norms`, `norm-binding`, `time`, `slice/case-evidence`, `app/plane` and `edge/words`, which both sides changed (194 tasks). Only two pages under `docs` changed after it. The merge had one conflict in code, in `substrate/money`; the whole repository type-checked after it.
- A blind reading made 14 findings; all were real and all are mended. **Nobody has read the mends, nor the merge** (every commit after 1997ba9a4). One mend, of the canon line of `resolutionsFor`, needs no test and has none; the others have a case or are asserted in a walk that stood.
- Not run: the tests of the packages that use these five; `ci` does that.
- Not tried: a line bounded by an event that `substrate/time` itself removes. `time` doesn't follow files on this branch, so the test deletes its rows by hand.

## Contract changes, and who must act

In full in `docs/engineering/slices/port/owed/flb2-q1.md`, under "Must act".

- `substrate/entities` (`Entity`, `DeclaredRelation`, `concerns`, `namingDocuments`): must act: `ui/subjects`, show `removed`. `referencesRemoved` and `entitiesExpungedUnderHold` are new.
- `substrate/ties` (`connectionsOf`, `readTheme`): must act: `ui/document`, `ui/subjects`, show `removed`; `slice/question-reading`, hand it on. (`EndMentions`): must act: `ui/document`, `slice/content`, `slice/case-evidence`, say where a mention that a member chose went.
- `substrate/money` (`AdoptedBinding`, `expungeTableFacts`): must act: `substrate/datasets`, give `standingRemoved`, and let go of a binding's facts for each file. (`MoneyFact`, `FigureState`): must act: `substrate/money-sums`, `analysis`, `interest-checks`, `slice/determinations`, `contradiction`, `contradiction-acts`, `projects`, hand `standingRemoved` on and never keep it. (`StatesHeld`): must act: `substrate/money-sums`, `analysis`, `slice/contradiction-acts`, `slice/determinations`, the same of `removed`. (These with `FactRead`, `moneyOf`, `MoneySet`, `FundTypeRead`): must act: `ui/subjects`, `ui/find`, show them.
- `substrate/organisations` (`LinesConcerning`, `HolderAt`, `linesOf`): must act: `slice/escalation`, `action`, `action-keeping`, `follow-readings`, `substrate/interest-checks`, `obligations`, hand `removed` on; the last two ask `sectorRemoved`, or `sectorRemovedFor`, where a sector is a premise. (`ProceedingParties`): must act: `substrate/judgments`, `contracts`. (These with `Structure`, `Staffing`, `careerOf`, `proceedingLinks`): must act: `ui/subjects`, `ui/settings`, `ui/entry`, show `removed`.
- `substrate/people` (`IdentityCluster`, `PersonAt`): must act: `ui/subjects`, show `removed` and `linesRemoved`.
- All else in the five is a comment or new: must act: nobody. `app/plane` is changed here.
- `slice/case-evidence` (`readyEvidence`, of `flb2-k`): must act: nobody. That unit's page hadn't said so; it does now.

`canon merged --dry-run` raises no notice whose "who must act" isn't stated.

## Technical decisions, for harvest map §6

> **What five packages read out of a letter's old file is hidden at once, goes, and is told** (`flb2-q1`; `xr88q9`, `tnxf4b`, `3d7khy`, `2fvj3r`). (1) A row is old by when it was read, against when the present file took its place, and each read asks this. *Tradeoff:* a member confirms, places or withdraws again what they had said of the old file. (2) *Reading* of `3d7khy`: a fact that names or concerns an entity or a line is about a party, so what went as confidential is told only to whoever could see the document that was removed. *Tradeoff:* others aren't told that a figure's standing fell back. (3) A caller that is no member is told nothing of the connections and documents of an entity that went, since the words may have been kept inside the team; the answer says always that some may be. (4) A list read by pages tells on its first page, and a bare list has a read of its own beside it. *Tradeoff:* a page asks twice. (5) A derived connection goes by when it was derived. *Tradeoff:* it is missing until the next derivation. (6) A fact gone withholds no sum from anybody. *Tradeoff:* a sum withheld before comes up. (7) In a copy put back, nobody is told of what was read in a document that came expunged. *Tradeoff:* those who could have been told aren't. (8) An office tells that a line went whatever date is asked, until a line that covers the date is recorded after. *Tradeoff:* it may be told of a date the line never bore on.

The smaller ones stand in the unit's page, under "Decided".

## Known faults, until others act

Each lets a promise fail while it stands, and none is mended by this unit:

- `substrate/interest-checks`: a kept result still counts a sector act read in a letter's old file, until its next pass (`xr88q9`). It must ask `readBefore`.
- `substrate/datasets` lets go of a table's facts by the file on claude/sm-b4-q2, and not on this branch; without that branch those facts keep their words, though hidden. Whether both meet, where the table is adopted again over the copy, no test shows until the two are merged together. What else `flb2-q2` still owes of this stands in its page, under "Owed by others".
- No page (`ui/*`) shows a note yet, so a member finds a field empty and isn't told why (`tnxf4b`).

## Left open

- `slice/projects` (`amountsFeed`): whether a condition on an amount is looked at again soon enough once a fact went. Read, not tried.
- `slice/determinations` (`FigurePin`): a pin keeps the word said of a figure's standing, with the document's id, after what it was read in went, by an expunging too. So on `main` already. Read, not tried.
- The contracts of `substrate/organisations` (99,995 bytes) and `substrate/money` (99,988) hold nothing more.
- For Bob: nothing.

## Notices

- Met by this unit, to close once 935 is merged: `nak4cnqct` (`substrate/organisations`), `n3svbmjgc` (`substrate/people`), and `nyvvgkc2t` (`kernel/passages`) for these five.
- Open on a package this unit changes, and not met: `n59dfs6yy` (`substrate/ties`, `readTheme`: a theme doesn't answer what was taken out of it), raised on 26 December 2026 at 22:53; and `n7wwzdh0k` (`app/plane`: the page's policy lets no form be sent, so no key can be given), at 23:44. Neither is of this unit. By the rule of landing, 935 can't merge while they are open.
- Open on items these packages use (`canon notices --below`): `nfrv3a7h8`, `nydta7erw`, `ndtz921bd`, `nzyzy66w2`, `n0djzesdy`, `nr5373ct1`, `nz0rwrx20`, `n36ptdmte`, `n4v1a2xx0`; and `nxxtarr6c` and `ndy655zg6`, which `flb2-k` meets, and `nedtcxjvg`, a unit after 935.
