Two flaws of `intake/attestations` on `main` are mended.

## What it does

- **A save goes to the address that was truly asked for** (`nbexbw9tf`). Why an archive save was owed was kept once for a document, so an address that only the team's setting, now off, had asked for could be made public in place of the one a member asked for. Now `wanted` has a row for each arrival that could be saved, with what its own act answered. The consumer, `retryAttestations` and a member's own asking choose the address from those rows. An arrival that the setting alone asked for is sent only while the setting is on.
- **What is told covers every home the caller may see** (`njc1dvgqy`). `owed`, `noArchiveSave` and `archiveSaveEnded` were read from one of a capture's homes alone. They are now read over every arrival the caller may see, and tell nothing of one they may not.
- `src/saves.ts` holds the table of an arrival's states and all reading and writing of them. The table `unsaved` is gone. Timestamps stay one a document.

Like faults mended with them:

- Two arrivals at one document in one instant are told apart.
- A save spared by a held copy ends when the setting is turned off, so it isn't owed again should that copy go.
- A capture whose setting save had ended, and whose address was then cut back, says `address_cut`.
- A member's own asking marks a save `later` where its act had not asked, or where the setting had ended it.
- A retry that finds the archive paced revives neither a save ended while it asked, nor one of the setting alone while the setting is off.
- An arrival whose address was cut back keeps its row, so `declined` and `team_off` are told only where no act asked.

**Look at this first.** Three assertions on `main` (from 8411cb19) are changed, in "a save whose copy went with an address cut back is owed for another arrival's address". They expected `declined` where another act had asked and its address was then cut back. `NoArchiveSave` says `declined` is for a capture whose member "declined at every act that captured it", so they contradicted the contract. They now expect `null`.

## How it was checked

- `pnpm check packages/intake/attestations` passed on the branch before `main` was merged in, biome among it. The merge had no conflicts and brought no change to this package, so it was not run again; `ci` runs the rest.
- Four test cases are new. The mends found in review were each shown failing without their fix.
- No assertion of their own: `team_off` where an address was cut back (it takes the path tested for `declined`), and `address_cut` after a save the setting ended.
- The package's key list is what the canon says, checked again after the merge.

## Contract changes

None. Must act: nobody.

## Technical decisions, as the text of a §6 item

**Each act that asks for an archive save is judged by itself** (a session, 25 December 2026, under Bob's delegation; notices `nbexbw9tf` and `njc1dvgqy`). What an act answered of an archive save is kept for its arrival, not for the document. (1) Arrivals from the same address share one asking and its tries; different addresses each have their own, the latest first, and where one fails the other is asked too. (2) Turning the setting off also ends a save it alone asked for that was left after its last try, and one that a held copy spares. (3) Where the setting ended one save and another, asked for before that, had failed, the capture says `team_turned_off`; asked for since, it says nothing, for the later asking stands. Where the only later asking had its address cut back, `team_turned_off` stands. (4) A save that a member's retry finds paced is owed as `later` if it wasn't owed before. (5) Where one act declined and another's address was cut back, no reason is told: `declined` is not true of every act, and `address_cut` is for a capture that can have no save. *Read by the session from the contract:* (3) and (5), from `NoArchiveSave`. *Tradeoff:* more requests may go to an archive for one capture, each asked for by a member or by the setting now on.

## Left open

Nothing. Questions for Bob: none. Known faults: none.

## Notices

Met, to be closed by this pull request: `nbexbw9tf`, `njc1dvgqy`.

Open below the package, and not touched by this branch:

- `nt24c0r7d` (`kernel/provenance`, `recordReceipt`): two arrivals recorded with one instant, so a cut reaches both. The branch changes neither the recording nor the cutting of receipts. It is mended in wave 3, in the piece `fetch`.
- `nc81j0dzq`, `nzc2vycb5` (`kernel/provenance`) and `nth26ce81` (`kernel/store`): the two kinds of a team's copy (item 556). The branch changes nothing of how a copy is made or put back.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emDHMLoJeBT5yxNYfq
