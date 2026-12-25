p15-saves: done. Commit 3cdc018c on claude/p15-saves, in /home/user/p15-saves. Not pushed; no pull request.

START CONDITION, read by its purpose and not its letter
- The task said to return WAITS if docs/engineering/slices/splits/contracts/intake-attestations.ts is not on origin/main. It is not there. It merged (430b7d20) and was removed when the package's own code landed (553c4791), so the contracts have merged. I went on. 8411cb19 is in the base.

NOTICES (both open; close them once the pull request has a number)
- nbexbw9tf, flaw, on `setArchiveSaving`: fault 1.
- njc1dvgqy, flaw, on `Attestations`: fault 2.
- No other notice was open on the package.

WHAT WAS DONE (packages/intake/attestations)
- New src/saves.ts holds the table of an arrival's states (unasked, owed, held, left, and what moves each on) and all reading and writing of them.
- `wanted` has an `arrival` column in its key. An archive save has a row for each arrival that could be saved: what its act answered (asked, setting, declined, setting_off), its own state, due and tries, and when the setting ended it. The table `unsaved` is gone. Timestamps stay one a document.
- Fault 1: the consumer, `retryAttestations` and the member's own asking pick the address from those rows. An arrival that the setting alone asked for is sent only while the setting is on.
- Fault 2: `owed`, `noArchiveSave` and `archiveSaveEnded` are read over every arrival the caller may see, at all homes, and from no other row.

LIKE FAULTS FOUND AND MENDED IN THE SAME CODE (rule 10)
- Two arrivals at one document in one instant shared one mark, so a declining undid the other's asking. Each is now told apart by its place in that instant.
- A save spared by a held copy was owed again after the setting had been turned off and on and the copy then cut. It now ends when the setting is turned off.
- A capture whose setting save had ended and whose address was then cut said `team_turned_off`, while `requestArchiveSave` refused it as `not_archivable`, whose comment says `NoArchiveSave` gives that reason. It now says `address_cut`. No test covers this one.
- The timestamps were looked at for the same mistake: none found.

CONTRACT: no item changed. Must act: none (`canon merged --dry-run`: no notice).

TESTS
- Two added: each arrival's save by its own act (run, retry, cut, both failing, spared, one instant), and two homes. test/declared.test.ts lists one table fewer. No other assertion changed.
- `pnpm check packages/intake/attestations` passed (2 ran, 0 failed), biome is clean, the key list is current. The new tests were not run on the old code, so I have not shown them failing there.

TECHNICAL DECISIONS
- Each arrival has its own tries; arrivals from the same address share one asking and its tries. Tradeoff: where two addresses were both asked for and the archive fails, the second is now asked too, in the same run (latest first). Before, only the latest was ever tried. Every address sent was asked for by a member or by the setting now on, but it means more requests.
- Turning the setting off also ends a setting save already left after its last try, since `NoArchiveSave` says "tried and failed". Tradeoff: such a capture now says `team_turned_off` where it said null.
- With one arrival ended by the setting and another, asked by a member, left as failed, the capture says `team_turned_off`. Tradeoff: the failed one shows in `attempts` alone.
- A save that a member's retry finds paced is owed as `later` if it wasn't owed before, as `requestArchiveSave` already did.

QUESTIONS FOR BOB: none.

LEFT for whoever lands it: a blind check if wanted, push, pull request, and closing the two notices by its number. The unit's page is docs/engineering/slices/port/owed/p15-saves.md.
