# The kernel's rows the intake contracts asked for

Branch `claude/s-b5-kernel`. Every row still "To do" under "From the intake contracts" in `BELOW.md`, then the three intake contracts fitted to them and to pull request 146. Nothing pushed, no fold.

## Made
- **`kernel/store`:** a third kind of file store, `derived`. `askHold` serves `sources-clear`: asked of the whole store, the clearing runs in the turn of its answer, so no hold slips between.
- **`kernel/provenance`, T1:** the same bytes have one home open to the team and, limited, one for each set of projects and each member who brought them. A second home of one sight is refused; nothing tells of a home the caller may not see. Homes opened later stand side by side. A file cut from an archive takes the hops and giver of the one document it was cut from. Expunging one home leaves another's rows, parts and bytes. Two new routes: `with_page` (the fetch is read from the page's own receipt) and `redacted` (the original's digest, who made it, and each class and reason, nothing else).
- **`kernel/record`:** `registerReleaseJudge`: a type's owner says who may release. "Newer" goes by when the source last served a document, which is the reader's promise: no code changed. `cascadesSetOff` with `replayCascade` already served findings in a project's scope.
- **`kernel/credentials`:** the security tally, the screen's read (`securityPeriod`), the log tools' figures (`attemptFigures`) and the one Noticed item (`SECURITY_ITEMS`).
- **`kernel/ops`, not in my list but needed:** the door carries the country the platform reports, for a caller with no credential only.
- **`kernel/notice`:** no change. Each package declares its own kinds, so they are in the three contracts: `CAPTURE_ITEMS`, `SOURCES_ITEMS`, `FILE_SAFETY_ITEMS`.

## Tests
Final counts, all passing: provenance 109, record 184, credentials 127, ops 72, store 157.
- The whole tree type-checks; Biome is clean on the changed folders. `ci` runs the dependents' tests.
- Store: one old case used "derived" as an unknown kind and failed. I corrected it and reran that file alone; the package's other 154 had passed. Credentials' last case was added after its full run, and only its file was rerun.
- Old tests (the tally's 13): kept 10, in 9 cases; dropped 3 (coarser steps, which are gone; a count lost inside a sign-in, which is now one transaction; `securityLevel`, now the item).
- Added: provenance 13, credentials 3 more, record 2, ops 1; store 2 extended. Replaced: provenance's case that a restricted home refuses every second one, which T1 reverses. No other assertion was weakened.

## Contract changes and their users
| Item | Change | Users |
|---|---|---|
| store `FileKind`, `DerivedFiles`; `NamedBytes`; `deleteFile`, `askHold` (words) | `derived` added; an exported row never names one | `slice/export` (its types now admit `derived`; no such row reaches it), capture, file-safety |
| provenance `homeOf` | is `homesOf`; `Homed` lists `documents` and counts `unresolved` | tests only |
| provenance `registerBytes` | optional `broughtBy`; `HomeHeld` is for one sight | capture; tests of norms, law, policies, standards (no change needed) |
| provenance `Unpacked` | gains `containerDocument` | capture |
| provenance `ServedWithPage`, `Redacted`, `ParentUnregistered`, `ParentRestricted`; `ChainIntegrity.document` | new | capture |
| provenance `captureUnstated`, `weightOf`, `partsHeld` | what they answer where there are several homes | `slice/case-preparation`, capture |
| record `registerReleaseJudge` and its types; `CheckSubject.limited` | new | capture; every check's owner (no change needed) |
| record `ReleaseEntry.ownerOf` | `null` where a judge let the member release | none reads it |
| record `NewerDocumentsReader` | order by last served | capture |
| ops `CallContext.country`, `DoorRequest.country`, `parseCountry` | new | the edge; credentials |
| credentials `securityPeriod`, `attemptCounter`, `attemptFigures`, `SECURITY_ITEMS`, `registerSecurityItems` | new; it now depends on `kernel/notice` | composition root; file-safety's `figures` slot |
| capture, sources: `registerHoldCheck`, `expungedStillHeld`; capture `requestsPaused`; file-safety `dangersFound`, `toolTroubles` | gone; the items replace the feeds | none |
| the three `…Start` types | gain `items` | composition root |

## Notices taken
`nktmwwaww`, `nncsh1rgt`, `nx1qq10sy` (capture), `nm86erm5v`, `nchqxcs5b` (sources), `n1508wp8t` (file-safety; nothing to change). **`nx4sf54qt` is not open on any package that `canon notices` lists,** so I could not read it.

## Decisions, each with its cost
1. **The gate judges only what is open to the team;** `registerBytes` judges limited homes. *Cost:* a package that never registers could hold limited bytes twice, unsaid.
2. **`registerBytes` throws** for a limited document in a call that is no member's and names none. Merging them would show one giver to another's readers.
3. **A second home undoes no determination:** the last determined authority among the homes counts.
4. **Publication reads the homes registered open, if any.** *Cost:* one opened later is not read beside one open from the start.
5. **`expungedUnderHold` stays** in both contracts: only the package that keeps holds knows who placed one, and it cannot read the corpus' tombstones.
6. **Bytes that stay elsewhere are a To-do** that leaves by the general "resolve", since the other document may rightly stay.
7. **No country for anything done in a session,** a wrong password given again included.
8. **Counts are kept 118 days,** so that an hour 90 days back still has a true usual. The old 90 made it read low.
9. **A high level is told for a week after it ends,** or a night's attempts would be missed. *Cost:* the item outlives the level, and says until when.
10. **A period is at most 31 days,** always by the hour. The canon offers 30 days or "set dates" and gives no limit. *Cost:* a longer stretch is read in parts.
11. **`credential` and `handover` read as uncounted** until the root takes `attemptCounter`, never as zero. The root must count them at the door.
12. **`releases.owner_of` changed in its first step,** as nothing is installed; the other tables changed by a new step.

## Questions
- **Technical, `jar177`, `ep3cxn`:** the code is as T1 decides; the fold is another worker's. `aax7vk` ("the one home") and `tm1shf` ("a home is fixed by the first registration") need the same words.
- **Technical, `a48ekq`:** the thresholds (ten attempts, five times the usual, the median of 28 days) are the old program's, which the canon doesn't state. *Recommend:* fold them. They stand in `credentials/src/security.ts`, and `SecurityLevel` states them.
- **For Bob to know, not to answer:** decisions 9 and 10 change what administrators see.
- **Waiting on Bob:** nothing here rests on his open questions. If he answers question 1 with B or C, `kernel/record` must be able to limit an open document, which it still can't.

## Fixes
After the blind check (`b5-kernel-verify.md`). Eleven fixed, one rejected (V9), one left for a decision (V7). This section replaces decisions 4 and 12 above, and the counts: provenance 115, credentials 130, record 184, all passing.

- **V1, fixed.** `captureUnstated` and the published check read the homes open to the team now, opened ones included. Where none is open, each limited home must state everything. `captureUnstated` takes the call's context, so it reads only limited homes the call may see. *Cost:* the published check knows no caller, so there it still reads every limited home, and a refusal can tell a publisher that the bytes are held elsewhere. Letting them out unstated is the worse error.
- **V2, fixed.** A page's part names its arrival: the member the fetch presented as and the instant of its receipt, the pair capture's `Arrived` already gives. If two receipts fit and differ, it is refused, not guessed.
- **V3, fixed.** The item counts an hour as high as the screen does: that hour or the one before it is unusual. The old case's first stretch was laid anew, since its end is now an hour later.
- **V4, fixed.** A password given again in a session takes the country from the waiting counts and leaves the pause waiting.
- **V5, fixed.** No acceptance removes another attempt's place, so each takes its own count back.
- **V6, fixed.** `attemptsWaiting` says when the oldest waiting country has had its hour, and clears it. The composition root must run it from the alarm; the comments say so.
- **V7, left for a decision:** see the questions below. Neither contract's words were changed.
- **V8, fixed.** Sight is applied before a register row is judged readable.
- **V9, rejected.** `jar177` says "within one circle of readers a capture has one home", and two sets of projects are two circles, so the code keeps the rule. Its next sentence, "one more for each member", is the narrower one and needs the words.
- **V10, fixed.** Each of the four has a case.
- **V11, fixed.** `releases.owner_of` is `NOT NULL` again, and holds the empty text where a judge let the member release: the store lets no migration drop or rename a column of an append-only table. For the same reason provenance's older rows cannot be filled in, so they are read from their receipts: who brought a limited home in, and what a file was cut from. A new case (`migrations`) binds the earlier tables, writes rows, and opens the store under this release.
- **V12, fixed.** Stale titles rewritten in provenance and credentials, and in the capture and sources contracts, which this branch also changes. `y1p6hn` changed what is answered: a sweep that may not be seen is said to be standing intent, and the acts that directed fetches leave in an export for administrators only. That table also holds runs, requests and follows.
- **V13, fixed.**

Notices taken here: `nf80vgy30`, `nj4srk0e2`, `n1g2g7y5a` (provenance), `navgbwebr`, `nk8p12p0h` (credentials). Still open: `nwv1k69w1` and `n97hnwsrq` (record), and those of 22 December on the intake contracts.

### Contract changes
| Item | Change | Why | Users |
|---|---|---|---|
| provenance `captureUnstated` | takes the call's context; what it reads | V1 | no contract yet; `slice/case-preparation` will |
| provenance `ServedWithPage` | gains `pageArrival`; words of `ParentUnregistered`, `ObservationMalformed` | V2 | no contract names it; capture will build it |
| provenance `ActWithheld` | gains `under` (`StandingIntent`, new) | V12 | no contract names it |
| provenance `PROVENANCE_READINGS` | names `directions` too | V12 | composition root |
| credentials `attemptsWaiting`, `AttemptsWaiting` | new | V6 | composition root |

Every package that depends on provenance or credentials still type-checks.

### Questions
- **V7: what may an item say of bytes removed elsewhere?** `jar177` says no home tells of another to a caller who may not see it; `25dvvb` and `etn4a5` ask for word where material may not be held. *Recommend:* on the confidential ground, tell only who could see the removed document; on the other three, say the ground and when, and nothing else. `documentsGone` would then have to say what the removed document was limited to, for sources. It changes what members see.
- **V9: the words of `jar177`.** *Recommend:* "and one more for each member and each set of named projects they limited them to".
