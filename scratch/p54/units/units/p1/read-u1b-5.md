# U1b, a fifth reading (2e7ac121f9 on claude/br-p1-u1, pushed)
**No test was run.** Types of breach-effects and success-records (src and tests) and of filing-facts (src), Node's parse and biome on the changed files: clean. origin/main isn't merged in, so `package-keys --check` wasn't run.
BE, SR, DET, FF as in read-u1b-4. L: an event that bo lost, held still by ann's hidden paper. O: one that all see.

**Faults found: one of weight 2, three of weight 3, none of weight 1. All mended in 2e7ac121f9.**

## 1. The places, by type
Drawn from the code, before read-u1b-4.md was opened. The notes n-*.md (lost-kept-id, was-told-joined, known-until, carried-silent) were open while it was drawn. I read the four packages' places by search for every call of substrate/time, and the functions around them; not every file whole.

| Kind | Place | Id asked by | For whom | Through | One way? |
|---|---|---|---|---|---|
| is this act known | DET `actToCall`, `isActKnown`, `isActOfAll`, `isActSeenAs`; changed.ts `knew`; comparisons.ts; above.ts | the act's id as kept, with its instant; `as` where two things are compared | call, project | `knewEvent` | yes |
| | BE eyes.ts, SR withdrawn.ts, over.ts, FF rests.ts, blanks.ts (the act's day) | the determination | call, project | `determinationSight().act` | yes, DET's |
| | SR successes.ts (a success of an event) | the id kept, with its instant | call | `knownBy` | no act; the same rule |
| | FF `keptEvent` (lines, dates) | the id kept, with its instant where there is one | call | `knownBy`, `eventOf` | the same rule |
| named by which id | DET `eventTold`, `judgeAct`; SR `eventKnown`, `aboutJudged` | withdrawn: the id then; else `eventKnownAs` | call | substrate/time | yes |
| whose is this letter | BE `undoneNot`, `ownBy` over `ownTold`, `isUntold`, `cameBy` | each id of the event | asker, by the whole record | the attestation itself | yes |
| | SR, by `isOwnStill` and `because` | the cure | project, call | BE | **no: see 2.2** |
| withdrawn, since when: an act | DET `withdrawnAt`, `knewUntil`, `actUntil` | the act's id as kept | call | `eventWithdrawn`, `knownByEach` | yes, asked only once the act is known |
| the same: a letter's event | BE `isWithdrawn`, `isLinkedSince`; SR `eventIs` with `isOtherSince`, `withdrawnSince`, `isCarriedSince` | `shownIn` | call, project | `eventWithdrawn`, in **five places and three ways** | **no** |
| the same: any other event | FF `isWithdrawn` (lines, dates, duties) | the id that the line, date or duty gives | call | `eventWithdrawn` | one; left, see 4 |

**`isActSeen` (the coordinator's point, read-joint.md §5.1).** For L withdrawn and absorbed into O it is true after the joining, as said; but I read it as true before too: DET listed-withdrawn and event-withdrawn-joined 1 want the act's id shown to who withdrew it, which needs it. So the joining turns nothing. Where L's own id is kept it turns false, which is the settled `unknown`. Its uses alone:

| Use | What keeps it right |
|---|---|
| beneath.ts `seesAct` | its one asker, SR cures-beside, has left out a later act that was withdrawn before it asks (`isGone`) |
| beneath.ts `mayTell` | `isWithdrawnFor` stands before it |
| listing.ts, both; reading.ts `actShown` | `isActTold` beside it, and `withdrawn` is told with the id |
| reading.ts `answersShown`, `readTold`; stating.ts | the norm's reading goes by the event's own id, and is withheld there |
Nothing to mend.

## 2. What the table showed
Acts are judged in one place, and so is whose a letter is. **Since when a letter's event is withdrawn was not.** It is one function now: `withdrawnAt` (BE line.ts), exported as `eventWithdrawnAt`. BE asks it in two places, SR in three; `isOtherSince` is gone into it. BE is the lowest of the four with room in its contract (now 40321 bytes). DET can't hold it (19 bytes left) and needs no change: untouched.

| | Weight | Fault | Now |
|---|---|---|---|
| 1 | 2 | L's own id kept as O was joined into it: BE told the letter to be the office's own again, by the hidden paper alone, while SR called the same event withdrawn. So the cure stood again for bo, and beside a breach outside a case | as before the joining, in both |
| 2 | 3 | A letter read anew where all see it: BE told it, but SR `cureEventIs` still called it withdrawn. A cure linked since was set apart (`curesBeside`), and it didn't count as another cure that stands (`holdingBack`) | it counts |
| 3 | 3 | bo's withdrawn paper of the letter's event is removed later: `eventWithdrawn` names it no more, so the hidden paper told the letter again. A cure linked meanwhile came into sight | the withdrawal's instant stays |
| 4 | 3 | SR `withdrawnSince`, L's id kept: what was withdrawn of O since could give the instant | L's own only |

**Is 1 among the settled?** You named the lost ACT's id; read-u1b-4 §5.1 left the letter with it. I mended it, since SR judged the same thing otherwise already, and by facts that are there. Once substrate/time answers nw8en5kxb, `withdrawnAt` is the one place to shorten. If you hold it settled, the part after `knownBy` in `withdrawnAt` is what to take out, but SR withdrawn-joined 2 rests on it.

**1fd8f96eb0 and 78268855ef: right,** but for 1 and 2, which they left.

## 3. Cases by hand against the new form
| Case | Holds, since |
|---|---|
| BE joined-own, O's id kept | `knownBy(bo, L)` has L's paper, `eventWithdrawn` its instant: `not_the_office`; linked since: not shown; read anew: `attestationSeen` |
| **BE joined-own, L's id kept (new, never run)** | `knownBy(bo, L)` is empty; L's paper and instant match the whole record's; O isn't withdrawn. Same answers. Its acts are those of the first, with `keep` and `absorb` changed about: `mergeEvents` asks a member, both events seen, two ids, a reason (event-acts.ts:717-725), and no kind |
| SR withdrawn-joined 1 and 2 | 1 goes by `ActToCall`; 2 by the match, which moved unchanged |
| SR listed-joined; DET lost-since 1, 2; FF joined-letter | none asks what changed |
| SR withdrawn-since, withdrawn-holds, edition-says (letter) | nothing joined: `eventWithdrawn` as before; brought back: `null` |
| SR outcome-removed (purged, joined, O withdrawn) | the act is `gone` for bo, so no event is asked |
| BE event-withdrawn, its letter, held or not | as before |
| SR joined-cure, joined-case, joined-unknown, rules-over | nothing is withdrawn: `null` |
Not traced: older cases of BE and DET that remove or withdraw without a letter's event, beyond a search that none of BE's joins and withdraws but joined-own. The inside of the shared helpers.

## 4. Against read-u1b-4.md
Its findings 1 to 3 stand. Its table row "told again (left)" is fault 1 here. Its 4 and 5 are left as they were (weight 4).
Left by me, weight 4: FF `isWithdrawn` with L's id kept answers as who never knew L (withheld), as settled for acts; DET items.ts `addressed` may take a withdrawal of O for one of L, and then asks the owners. Instants compared as text (read-joint §5.2) are right here: time and these packages all write milliseconds.
No case for faults 2 to 4.

## 5. Left
First runs by `pnpm -w once`, at your word: BE joined-own (two cases now), SR withdrawn-joined and listed-joined, DET lost-since, FF joined-letter. No notice was raised or closed.

## 6. Commits that nobody but me has read
**2e7ac121f9** alone. 1fd8f96eb0 and 78268855ef have now been read by two.
