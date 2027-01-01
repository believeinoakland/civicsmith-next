# Reading parts 1 and 2 of substrate/time (items 1400, 1418)
Read at 5758b77ee9 against cd66d4802c; mended in 43782efd69 on claude/sm-b32-read2. By reading, except where a test is named. Bo withdrew all he saw of A, or it went; Ann joined A with B.

**SOUND with the mends below, for what was read. Findings of weight 4 and more were made, so somebody else reads once more.**

## Mended (43782efd69)
1. **Weight 5, a step back from main.** Asked for the id that stands, with what was withdrawn counting (`state.asBefore()`), `seenStanding` left out A's withdrawn papers. Two things broke where Bo doesn't see B:
   - The row reader (src/start.ts) said that B isn't held for him. Packages ask by B (`eventNow`, determinations eyes.ts `seesEvent`), so his determination of A went from "withdrawn" to "withheld". The old case slice/determinations event-withdrawn-joined (the second) would have failed.
   - `largerSeen` lost the larger event, so "it was within A" became nothing. The old case time named-then (the last) would have failed.
   *Mend:* by the id that stands it goes by all that the event has, as on main; by A's id by A's side alone. Both old cases hold again by my walk; neither was run.
2. **Weight 4. An act of Bo's on B named A** in `cascade.unreached`, and answered the findings that rest on A (`setOff`). Ids of an event apart are left out.
3. **Weight 4. A later change of B was told to Bo by A's id** (`eventMovesSeen`; determinations flags.ts asks by the kept id): his judgment of A read as "its day moved". Withheld now for what came after the joining.
4. Weight 1. `eventsUndone`'s comment said "by the ids that it knew them by"; it is the id that each stood under then.

New: test/apart-told.test.ts, two cases (2 and 3; and a file that gave way before the joining). It passed at its first run, by `pnpm once`. After that run only comments changed: contract.ts and the owed page.

## Weighed
- **Ruling 11 is right.** Where Bo never read B, a paper added later is, to him, one added to A; to withhold what he kept would tell of the joining. If a paper of B is opened to him, the sight of now counts B as read, and ruling 10 takes over by itself. So no fact of B that he can read stands under his A.
- **Ruling 10's rest.** In the kept half, B's page tells A's withdrawal. Left: `eventWithdrawn(.., beside)` can't leave it out without taking from success-records the sign that he may be told. `teamTime` by A's id reads B as well, so a stage that holds A counts by B's day (calendar lateness.ts): weight 3, not mended.
- **`ownIdsOf`.** With two events joined nothing differs from before. With three the id named may be another: in obligations force-joined ("three votes") Ann is told the second and no more the one that stands; what it asserts holds. Read against it: the parting cases of norm-answers, analysis, calendar, money, obligations and organisations. None found untrue. Where a joining follows a withdrawal: obligations opened, norm-answers was-told, determinations event-withdrawn-joined, and time's undone, withdrawn-around, withdrawn-joined, named-then, known-by. Only the two under 1 were broken.
- **Joinings within joinings:** by reading `sidesOf` and the old case known-by ("a call knows an event").
- **`eventKnownAs` by a smaller sight:** the callers in office-acts, money, obligations, norms, organisations, analysis and calendar ask after they judged that the call sees the event, or that it knew it. The one found otherwise is determinations `eventTold`, for an A that is gone: known (gone-act.md).
- **By A's id, `timeline` and `neighboursOf` no longer give a letter that concerns A;** B's do. It is ruling 9's tradeoff; pr-2.md says it now. `eventsRemoved` by A's id: as before the joining (tested for a file that gave way).
- **`eventsUndone`, `eventsMoved`:** nobody learns anything new by them.

## Not mended, outside time; nobody reaches them before a screen joins events
1. **Weight 5. What was kept by A before the joining is told to Bo on B's page**, where a package gathers by all of B's `aliases` and asks `knownBy(A, at)`, which is rightly yes to him. Found in office-acts (`idsOf` in src/there.ts with `knew` in src/reading.ts) and money (`factsNamedTo`, src/facts.ts:336). `slice/norm-answers` `knewPair` (Port) has the same form; not walked. Obligations and analysis are right: they go by `eventIdsSeen(B)`.
   *Mend, proposed:* `knownBy` takes, optionally, the event that it is told as, and `knownThrough` looks the id up in `idsSeenBy` of that one. That function is the other builder's now, so I left it.
2. **Weight 5, Port, for a notice. The kept half in success-records** (`eventIs`, src/withdrawn.ts:25): it asks `eventOf(A)`, which answers B, so an act that a whole project had withdrawn reads "counts" again. It should ask `knownBy` too. I didn't look whether a caller asks that already.
3. Weight 2. `was.within` of another withdrawn event names B and no more A, once Bo sees B (`namedIn`).

## Not come to
- **My own list came late.** The sixteen pairs, both ways round, were thought through only in part, and after I had read the papers; they were not written out row by row. Parted, brought back and joined once more: read in `part` and `forget`, not walked as a whole.
- "The day before" in lists and figures of the packages above: only where named here.
- office-acts, datasets and app/plane as a whole: only the places that ask time. searched.ts, import.ts, proposals.ts, resting.ts and expunged.ts of time: only where they ask for an event.
- The old cases in the suites of ui/subjects, norms, datasets and people that join events.
- `knownByEach` and the order by days (7df2c208da, 32a04e6820): the other builder's, not read beyond part of the diff.

## For the merge
Against 32a04e6820 git finds one conflict: docs/engineering/slices/port/owed/sm-b32-known.md, where both added lines at the end; keep both. The joined code was not type-checked.

## Runs
One test file, once, passed. Types of substrate/time by folder: no error shown. Wide types above time, and every suite: not run. No needless run.
