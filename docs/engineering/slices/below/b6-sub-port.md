# Who sees a date, a postponed meeting, a grade for every fact, and an unnamed source's receipt: report

22 December 2026, branch `claude/s-b6-sub`. Packages changed: `substrate/time`, `organisations`, `contracts`; `slice/case-document`. `substrate/norms` was not changed: its row in the table was done by `claude/s-b6-kernel`. No new dependency.

## What was done

1. **A date is seen by whoever sees its document** (`f49wsh`, K1489), in every read and act of time's: its document's dates, events held from it, a search, "find in this", the measure of lateness, marking it stale. This turns back `claude/below4-substrate`. What it was drawn for is told as `DatedFact.drawnFor`, each only to a call that may see that finding or request. An empty list says that the call may see none of it.
2. **A postponed meeting** (`0sqc31`, as now worded). Stages, due dates and lateness already followed it. What was left: the feed of what came overdue still showed what was raised before a meeting was canceled or put off, or on the old day of one since rescheduled. It leaves these out; a status corrected brings them back.
3. **Grades** (`3h8fv8`). A person fact, and a contract's record, state C on the capture scale: a single reading. A contract with no text held, or none the call may see, is undetermined. A search by grade now finds both.
4. **An unnamed source** (`bas156`). A published case states each receipt's fingerprint and the day it came in, by UTC. The custody of such a document is stated by the day throughout, so that no hop tells the time. The shape refuses a time in either place.
5. **Found on the way:** `contracts`' `setKind` answered the whole record, parts of the text the caller may not see included. It now answers what `readContract` would (`src/sight.ts`).

## Tests

Final runs, all passing: time 160, organisations 115, contracts 77, case-document 143. Type check of these and of every user of the changed contracts, 62 of 62. Biome clean. All 425 citations carry the canon's present titles.

- **Added:** time 1 (`scan`), case-document 1 (`sentences`). Cases extended in each of the four.
- **Changed on purpose:** in time, the case that hid a date drawn for a hidden finding now shows the date and hides the finding; in lateness, such a date counts. In organisations and contracts, the expected grade.
- **Old tests:** none ported; the old code has none of this.

## Contract changes

| Item | Change and reason | Users |
|---|---|---|
| time `DatedFact` | gains `drawnFor` (`f49wsh`) | `intake/acquisition` (in its text only; it has no code); organisations calls `datedFactsFor` and needs nothing |
| time `DrawnFor` | new | none |
| time `datedFactsFor`, `markDatedFactsStale`, `LateStageMeasure`, `overdueRaised`, `StageUndetermined`, `dueDate` | wording; the first four with their behaviour | organisations (`datedFactsFor`); obligations (`dueDate`, wording only); `slice/bias` will register the measure |
| organisations `PersonFact` | gains `grade` | none names it; `slice/export`'s rendering will read it |
| organisations `ORGANISATIONS_FIND_FIELDS` | wording | none |
| contracts `ContractRecord` | gains `grade` | none |
| contracts `CONTRACTS_FIND_FIELDS` | gains `grade` | none |
| contracts `setKind` | answers the record as the call may see it | none |
| case-document `Material` | `source` is `UnnamedSource` where withheld, with `receipts`; its `custody` is `CustodyHopByDay` | `tool/case-checker`, `slice/publication`, `slice/public-read` (all type-check) |
| case-document `UnnamedSource`, `CustodyHopByDay`; `FixedLabel` `receipt`, `hop_day` | new | the same |

## Notices, ready to close

- Time: `nd6qt65zh`, `n7pptdpn3`; needing no change, `n015hcaty`, `n49dj218t`, `n9ab7mysy`, `nne1q87vq`, `nphy2jkaz`.
- Organisations: `nbr1azhsp`; needing no change, `n7ectf8g3`, `nb5dyeskj`, `nfks11zcd`, `ngey4kp6a`, `nm39pgdsm`, `nwptvhzqw`, `nwxsxbyfj`, `ny6pzp2wy`.
- Contracts, needing no change: `n5kf2gv28`, `n9j1ehmsv`, `n9rehhw5r`, `ntmmz69z2`, `nzvj8aanh`.
- Norms' twelve are in `b6-kernel-port.md`. Case-document has none.

## Decisions (technical)

1. **An empty `drawnFor` is not marked as hiding something.** The date's presence already tells that somebody asked (item 325 (e)). *Tradeoff:* whoever shows it must not word it as "for nothing".
2. **Who drew a date is still shown in a search** (`by`), as for every record. *Tradeoff:* where a member drew it for a hidden finding, their name stands on the date.
3. **"Its new date is known" is the status `rescheduled`,** never a guess from a later date. *Tradeoff:* a member who records only the new date leaves the meeting undetermined until they set the status.
4. **What is left out of the overdue feed is read past.** *Tradeoff:* a reader already past it isn't told if the status is corrected; the instance itself still reads overdue.
5. **One grade for a contract's record,** not one for each clause and bound, since each is a single reading. *Tradeoff:* a second reading would need grades of their own. A subcontract's join keeps B, as an explicit reference (`fdx1z9`).
6. **The whole custody of a withheld source's document is by the day,** whoever made the hop. *Tradeoff:* a reader can't order two hops of one day. The attestations keep their times: they say when somebody vouched, and a timestamp's token holds its time in any case.
7. **The format stays version 1,** since no case has been published in it.

## For others

- **`tool/case-checker`** (not edited): `src/specification.ts` must state that where the source is withheld, `source` has `receipts` (`{fingerprint, day}`) and `custody` is a list of `{who, did, day}`. Until then the published specification is wrong.
- **`slice/case-preparation`:** fills `receipts` from `intake/sources`' `SourceTold`, and cuts custody to the day by UTC. An attestation that a document is held in the project's record, where it was handed straight to a member, may stand close to when it came in; it should weigh that.
- **`intake/acquisition`:** nothing; its contract already says who sees a date.
- **`substrate/norms`' opaque id** (`dcw5xt`, `integration-below6.md`, "In no unit yet", 1) is not in this table and is still in no unit.

## Questions

None.

## Fixes

22 December 2026, from `b6-sub-verify.md`. Nine findings fixed; V9 is another worker's package and is handed on. None is rejected, save one part of V7. What this section says replaces decisions 2, 3 and 6 above. Two more packages changed: `kernel/dimension` and `substrate/obligations`.

- **V1, fixed.** `Event.putOff` is the one answer that instances, `dueDate`, the measure, the feed and `obligations` read: `postponed`, or `rescheduled` until the event holds a day its dates settle to be another than the one it was put off from. Each such status now keeps what gave that day, never a copy of a dated fact's date. A row of a source keeps it however often it is imported. `obligations` judged the status by itself, so it had the same fault, in its own window dates too.
- **V2, V3, fixed.** The feed shows only what was counted from the very when the call now reads of the event, whatever its status.
- **V4, fixed.** What was raised is unique by the item, its when and the due day. Table step 2, tested on rows of the shape before.
- **V5, fixed.** `by` and `recorded` of a dated fact, in a search and in "find in this", are of the first drawing the call may see, and undetermined where it sees none.
- **V6, fixed.** Everything the document of a withheld source states of when is a day: attestations of every kind, and also when its author was found undetermined, which was an instant too. The shape refuses an instant.
- **V7, fixed in `drawnFor`.** A proposal is told where it answers no request, or one the call may see, and to the member who took it up. **Rejected for `openTimeProposals`:** `kernel/work`'s contract (`OpenProposal`) has every receiving package tell the request to whoever sees all the proposal names; the id is random and names no project, and `f49wsh` is about dated facts.
- **V8, fixed.** The source line itself says "an unnamed source. Withheld: {reason}".
- **V9, not edited:** see "For others" below.
- **V10, fixed.** Each case named is now tested. The case in `due.cases.ts` that held a rescheduled meeting due on its old day is turned round. In `scan.cases.ts` the status now cites the notice of the new day, since one that cites another testimony leaves the event put off, which is asserted too.

**Tests.** All passing: time 165, obligations 104, `kernel/dimension` 60, case-document 143. Biome clean. Every user of a changed contract type-checks but `tool/case-checker`, and `slice/public-read` through it alone.

### Contract changes

| Item | Change and reason | Contracts that use it |
|---|---|---|
| time `Event` | gains `putOff` (V1) | `obligations` reads it; none other builds or names an `Event` |
| time `DrawnFor`, `TimeField`, `StageUndetermined`, `dueDate`, `overdueRaised` | words, with their behavior (V1 to V5, V7) | `obligations` (`dueDate`) |
| obligations `UndeterminedReason` | words of `trigger_postponed` (V1) | none |
| `kernel/dimension` `RecordedAt.recordedBy` | may be `null`, where the call may not see who (V5) | none; the other owners always give an actor |
| case-document `Material`, withheld source | `attestations` is `AttestationByDay[]`, `author` is `ContentAuthorByDay`, both new (V6) | `tool/case-checker` (breaks), `slice/publication`, `slice/public-read` |
| case-document `FixedWordKey`, `FixedLabel` | `source.unnamed`; `attested_member_day`, `attested_timestamp_day` (V6, V8) | the same |

### Decisions (technical)

1. **An event first held as `rescheduled` is put off from the day it is held with,** which may be the old one. *Tradeoff:* a source that lists only the new day leaves it undetermined until a member sets `scheduled`, or cites the notice of the new day.
2. **A new day made to govern before the status is set counts as known only where the status cites the attestation that states it.** Otherwise it can't be told from a corrected old day. *Tradeoff:* one more thing for the member to cite; the screen that sets the status should offer that attestation.
3. **An event put off before this release** is taken as put off from the day it holds when the tables are brought up. *Tradeoff:* one already moved reads undetermined until its status is stated again; it is never said to be overdue.
4. **A timestamp and an archive's copy stay possible for a withheld source,** by the day, since `pzvs1j` has the material travel with its co-attestations. But a token file tells its own time, and the contract tells whoever prepares the case to leave out one that could tell when the material came in.

### For others

- **`tool/case-checker`** must merge with this, or `ci` fails:
  - `src/check.ts:80` reads `one.at` of a timestamp. Where it has `day`, the token's time is to fall on that day, by UTC.
  - `src/specification.ts:154-157`: where the source is withheld, `source` is `{withheld, reason, receipts}`, `receipts` a list of `{fingerprint, day}`; `custody` is a list of `{who, did, day}`; each attestation has `day` for `at`; and an undetermined `author` has `day` for `asOf` (V9).
  - `test/support.ts:326-336`: its `material` helper must no longer spread attestations by the instant into the withheld form.
- **`slice/case-preparation`:** cuts attestations and the author's `asOf` to the day by UTC, and weighs which tokens to leave out.
- **`slice/find`,** when built: "find in this" may say that who recorded a date is not told.

### Notices, ready to close

- `kernel/dimension`: `nekfdvcy1` (title brought up); needing no change, `nnxhm3anp`.
- Obligations: `nqs0d924s` (title brought up); needing no change, `n1vrfaygz`, `naxds309a`, `nv5v0xwzc`, `nzeb05ggc`, `nzw9meyh4`.

### Question for the coordinator

May a case carry a timestamp token on a withheld source's document at all? `bas156` says "never the time", and the token tells it; `pzvs1j` says that co-attestations travel. Built: allowed, with the day alone in the document and the duty above on whoever prepares it.
