# The walk of the case: how each walker starts

Branch `claude/walk-case`, worktree `/home/user/walk-case`, never merged. Read `plan.md` beside this, and `packages/e2e/journeys/here/README.md` of the worktree, "The walk of the case".

## Once, before anybody walks (4 to 5 minutes, one session)

**Not before the program starts again.** On claude/br-case-holds (at 1d91eaa886) it refuses at start: `packages/app/plane/src/compose.ts:2900` calls `holds(LITIGATION_HOLDS_PACKAGE)` a second time (first at 2679), and `holds` binds the package each time: `package_bound`. `storeOf(LITIGATION_HOLDS_PACKAGE)` there, already at hand in line 991, is enough. Then merge the commit to walk into this branch, and:

    cd /home/user/walk-case && pnpm install --frozen-lockfile
    cd packages/e2e/journeys
    export HERE=/home/user/walk-case-data          # in every command of every walker
    node --no-warnings here/release.ts             # 20 s
    node --no-warnings here/papers.ts              # 8 s; stands already, and may be made again
    node --no-warnings here/seed.ts > $HERE/seed.log 2>&1   # 3 min 40 s, in the background

The seed is whole when it ends with exit 0, no line `NOT IN THE SEED`, and near its end: `the signing: in_force, binds, undetermined; over_limit: yes, approved_first: not_known, named_in_order: not_known, with_public_body: no`. Nothing of the trial's release or seed was kept, since that release had the line above mended by hand.

## Each walker's copy

From `/home/user/walk-case/packages/e2e/journeys`, with `HERE` as above:

| Walk | Start | End |
|---|---|---|
| 1 | `node --no-warnings here/copy.ts case up` | `... case down` once edition 1 is public: this is the snapshot. Nobody starts it again before walks 2 and 3 have copied it |
| 4 | `node --no-warnings here/copy.ts hold up` (beside walk 1) | `... hold down` |
| 2 | `node --no-warnings here/copy.ts undo up --from case` | `... undo down` |
| 3 | `node --no-warnings here/copy.ts docket up --from case` | `... docket down` |

`--from` refuses a copy that runs. 7 to 9 seconds each. The keys made in walk 1's browsers go along (`browsers` in the copy's folder), as does all that was signed. End a copy by `down` only, never by a signal.

Scripts: `S/p19/units/walk-case/<1|2|3|4>/scripts/`, importing `/home/user/walk-case/packages/e2e/journeys/here/hands.ts`; `await hands("case")`, `await browser.as("ann")`, `browser.somebody()` for one with no account. Pictures in `$HERE/shots/<copy>`. Findings and steps as `../walk/brief.md` says.

## Addresses

The program `https://team.example.org`, its keyholder `https://keys.example.org`, both for `hands.ts`'s browser alone. On the machine: `https://127.0.0.1:<port>`, the port in `$HERE/copies/<name>/port.txt`.
Ids: `$HERE/copies/<name>/documents.json` (each paper by its name; `act` has the project "The decking contract", the event of the signing, the office and the rule) and `subjects.json` (`case`, `publish`, `review-copy`: project and draft; `matter`: the determination; `hold`: the project). Use them to find your way, and press what the pages offer.

## Members

One password for all: `PASSWORD` in `packages/e2e/journeys/here/places.ts`.

| | |
|---|---|
| fay | founder, administrator: approves the keys |
| sol | second administrator, second owner of "The decking contract" |
| ann | owner of "The decking contract" and of Pier 7 |
| ben | takes part in both |
| gil | in neither; his hidden project "Harbour hearsay" holds `heard-at-the-harbour.docx` (signed on 16 September 2026), tied to the same signing |
| cleo | in none; three private notes |
| dan | in none; knows accounting |

Nobody has a signing key yet.

## What lies where

- Brought in and released: `contract-2026-14-signed.docx` (cut from `clerks-contract-file.zip`; lines 2, 5 and 6 are its day, price and "private company"), laid before both its questions; `clerks-certificate.pdf` ("From 1 May 2017 to 1 September 2026 no vote was taken.", and so of an emergency order) and `certificate-2026-09-02.docx`, laid before nothing; `register-of-bylaws.docx`, which shows § 21 in force and the Harbour Master under it.
- Brought in by Ben for "The decking contract", not released: `letter-wilf-dray.docx`, `house.jpg`, `letter-of-a-lawyer.docx`; `told-of-the-decking.docx`, limited to that project (walk 4, step 5).
- Only in `$HERE/papers`: `response-harbour-master.docx`, for somebody to send (walk 3, step 1).
- Walk 2, step 1: before bringing `https://www.port-ellery.example/harbour/contract-2026-14` in, `echo www.port-ellery.example/harbour/contract-2026-14 >> $HERE/copies/undo/website-turned`; else the page says nothing of a cancellation.
- Walk 1, step 17: the checker is `$HERE/release/main/interface/release/check-case.mjs`.

## Tried once, by the ops, in a copy since thrown away

With the Word certificate laid before both questions, Ann's word (the Town Clerk's office, 3 September 2026) and Ben's agreement, the signing reads `not_followed`; without the one or the other, `undetermined`. A copy begun from that one by `--from` read the same. So steps 2 to 4 of walk 1 can be reached. The PDF certificate was not laid. Nothing beyond was tried: no edition, no key, no docket, no hold.

An archive is opened only once the program is through with the papers before it: 1 to 3 minutes after the seed's upload, so a ZIP that a walker adds may wait too, if much was added just before.
