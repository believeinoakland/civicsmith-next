# `slice/export`: notes on its contract

`packages/slice/export/contract.ts`, level 0, no implementation. Written 22 December 2026 on `r8305x` and `z5v5c4` (`cvdzrd`, `pg8wrt`, `ztvy8h`, `hv0erp`, `j69h1r`, `p3qz7g`, `pz0s2d`, `wj58gn`, `4e3p4d`), survey E §2.10, §3 C1, §4, and the old `corpus-export`.

## How an export goes

1. The holder of the root of trust begins one with a reason. The log's entry is written then, before anything leaves, so an export broken off half way is still known to every administrator.
2. They take each table's pages, then the markers of removed rows, then the files the rows name. Any of these can be asked again after a break.
3. They have the manifest made and check the copy against it with `verifyExport`. A table the check finds torn, because work went on, is taken again alone, and the manifest made again.
4. They complete it. That seals the manifest they checked, whose fingerprint and counts go in the log.
5. The receiver runs the same check, with its own readers, its own list of tables and the log's fingerprint. An answer says what was not checked where it was not given one of these.

`rpzs7r` (anyone rebuilds the published record) needs nothing here: it is `slice/public-read`'s files. `1ecd6s` (notices beyond the app) is open in the canon and stays so. `a9xshw`'s honest limit (whoever captures the root of trust takes the unpublished thinking from the rest) is a sentence shown to teams, so it is the edge's and not this package's: no package is named for it yet (T6).

## Refusals and limits the canon does not state

For Bob, in plain words. No ordinary member meets one, since only the root of trust exports.

- **An administrator can't export from the app.** The canon says so of the full export; here it holds of every page, file and rendering too. It takes the bearer token from the hosting account.
- **A reason is asked,** up to 1,000 characters, and administrators read it.
- **An export stays open 14 days.** After that, or after the team's whole record is purged, a new one must be begun, and administrators are told again.
- **The log says "the operator", never which person,** because the token doesn't tell.
- **Work goes on during an export.** What is added behind the reading isn't in the copy. If that leaves a gap, the check finds it before the export is sealed, and only the tables it names are taken again.
- **If something is expunged while an export is being taken,** or one bundle is purged, the affected table must be taken again and the earlier pages destroyed, with any file only the removed row named. Civicsmith says which; it can't make it happen.
- **Once an export is completed, nothing in it can be mended.** A page or file lost afterwards can be asked again only while the record still holds exactly the same; otherwise a new export is needed.
- **The manifest can be fetched for 14 days after completion,** even if the export's own 14 days are over. After that, or after the whole record is purged, a holder who didn't keep it needs a new export.
- **No export begins, and none is completed, while any package hasn't said what its tables name.** This is a fault in the program, found by its own test, and no one's to put right by hand.
- **A row the program can't read** still travels, and the manifest counts it; but the copy then checks as "not verified", since what the row names isn't known.
- **An export can't be completed until every page and file has been taken.** A file the record names and doesn't hold doesn't block it: the manifest says it was absent.
- **A file named only by records that never leave** doesn't travel, and asking for it by its digest answers as for a file nobody has.
- **A rendering leaves out more than home addresses and phone numbers:** every place or party held only in a document's words, and every parcel, since any may be a home. Members' testimony is cited without naming the member. The full export still carries all of these but what is never exported.
- **A rendering leaves out withdrawn records and everything marked for administrators only.** Where it leaves out a place, a party or a parcel, it says so by the record, never the value.
- **Members can't take a rendering of what they see.** The old program let any member. It is part of an export here.
- **A non-administrator who asks for the log** is told only that administrators may read it, the same whether or not an export was ever taken.

## What other packages must change

| Package | Change | Why |
|---|---|---|
| `kernel/record` | Its `OwnerReadings` as a contract item: `versions` (files, history by its `seq` and base), `texts`, `bundles` (the version it stands at), and what a marker accounts for. | `hv0erp`: every file's hash and every item's history chain |
| `kernel/provenance` | Its readings: `register` (a captured file), `parts`. Givers and the directing act in tables of their own, so receipts can travel (already in `integration-below.md`). | `hv0erp`, `k0cnxx` |
| every package with a table | Its readings: each table whose rows travel, stating what they say (`says`), empty where no row names a file, text or history. Until all are stated no export begins. `intake/*` and the slices state theirs in their contracts. | `j69h1r` |
| `substrate/organisations` | Declared ties, addresses and contacts in tables of their own (already listed). Then two reads for renderings: lines and person facts, in id order. | `k0cnxx`, `wj58gn` |
| `substrate/entities`, `time`, `money` | One read each for renderings: every entity, event and fact in id order, after a position, up to a limit, under the call's sight. None lists its records today. | `wj58gn` |
| `kernel/store` | A read for the exporter of the tables each purge cleared rows of, and when. A purge leaves no marker and tells no one, so without it a purge of one bundle during an export can't be noticed. Before `slice/export` is built. | `0c6kn6` |
| `kernel/store` | Something in an export that stops an id being issued again in a copy put back. Not the ledger itself: it would tell the ids and number of rows that never leave. The ids of carried rows can be recorded from the rows; what remains must be stated without saying what it stands for. Only needed for B1. | `bj5zn3`, `xvmk0h`, `j69h1r` |
| `kernel/notice`, when made | A feed item for an export; until then whoever draws an administrator's queue calls `exportNotices`. | `pg8wrt` |
| the composition root | `nameExporter` for this package, both file stores, `teamReader`, every package's readings; a test that `readingsUnready` is empty. For a receiver, the list of tables its own Civicsmith declares, as `verifyExport` expects them. | |

No row of a read that lists for renderings may come from a table that is not `exported`: that is the owner's promise, since this package cannot see which table a record came from.

## Decisions (technical, under item 208)

- **D1. The manifest is made from what was handed over,** not surveyed first as the old one was, and is made before it is sealed, so that a copy is checked while it can be mended. *Tradeoff:* the package keeps working tables, against a manifest that a live record would falsify before the last page was fetched, and one call that reads the whole record.
- **D2. The manifest is in parts of 1,000 entries,** each fingerprinted, so it stays small however large the record is. *Tradeoff:* one more level to check.
- **D3. A page's body is text and its fingerprint is over that text,** naming its export, scope, table and number, so a page moved or swapped fails. Bytes, large integers and infinities are written so they read back exactly; the old form lost the difference between a large integer and text.
- **D4. The owner says what its rows name,** through a slot, table by table, and both sides use it; the order tables are best taken in follows from it. *Tradeoff:* every package makes a statement, against this package knowing others' tables. A missing one refuses, at the first export; the root's test finds it at build.
- **D5. Nothing hints at what never leaves:** the store's count of withheld markers is not passed on, and no count of unnamed files is given.
- **D6. Three verdicts.** The record may name bytes that exist nowhere (`ftnt87`), so an honest export of such a record is "verified with remarks", never plain "verified" and never "not verified". Each verdict also says what it was not given to check.
- **D7. Renderings read the four dimensions' own reads,** not raw exported rows. *Tradeoff:* four substrate dependencies, against a second reading of their tables here. They show the record as it stands, not the pages taken.
- **D8. All seven of the old formats are kept.** Beginning is a reasoned act, as `bw2r6f` has it; the ops that hand over are machinery.
- **D9. Files travel through ops in ranges of 4 MiB, in base64,** a third larger on the wire, so that they pass the same admission and are written down.

## Questions

*Settled on 22 December 2026 (harvest map §6 item 315; `FOR-BOB-level0-sorted.md`): B1 is built, as a package of its own with a writer in `kernel/store`, and needs the id ledger's part in an export; T1 to T6 as recommended, and folded. The contract did not change. Whether leads travel is Bob's, and stands in `slice/looks`.*

### For Bob

- **B1. How does a team put its copy back?** The canon says a team that must move "makes a new copy by export and import" (`r1vgyv`), but no entry says what that import does, and no package owns it: `slice/import` takes in published cases, not a team's record. The old program never built it. Without it a team leaves with a copy that can be checked and read, not worked in. *Recommend* building it, as a package of its own: the root of trust only, into an empty new copy only, after the whole copy checks. *Cost:* one contract, a writer in `kernel/store` for every declared table, the id ledger, and how rows of an older version are brought forward. What never leaves (sources' details, members' declared ties, passwords and keys) would be entered again.

### Technical, for the coordinator

- **T1. What does the root of trust run to take an export?** The app can't: it holds a session, not the token. No package has the program. *Recommend* a small `tool/` package that takes the pages and files, resumes and runs `verifyExport`.
- **T2. Formats for people and structure** (`7bexns`, open). *Recommend* Popolo and FollowTheMoney, as built before, and closing the entry. The contract holds both meanwhile. Obligations (`y4f0ra`, open) are not among the three subjects of `wj58gn`, so have none.
- **T3. `cvdzrd` says "a full export"; may a rendering be taken without the root of trust?** *Recommend* no: it takes the same record out.
- **T4. The rung of an export** is assigned nowhere. *Recommend* reasoned, with the full dialog's weight for its effect outside, as declared.
- **T5. Two canon entries pull against `cvdzrd`.** `ecaq42` says no operator bearer token delivers an authored act, and `hsk2aa`'s list of what that token may still do leaves out an export, which `cvdzrd` gives to it alone. The contract follows `cvdzrd` and `xtkpkf`. *Recommend* adding a full export to `hsk2aa`'s list.
- **T6. Which package tells teams what a captured root of trust costs** (`a9xshw`)? *Recommend* the edge, where a team is shown its root of trust when it sets up, and beside the export log.

## Not touched

Of the four matters Bob has not ruled on, none is decided here. What the root of trust is (`afyh3b`, `q0yd3r`) is open too: the contract takes whoever arrives in the operator's class.

## For whoever builds it

- `takeMarkers` fills a page past withheld markers, so a short page tells nothing.
- An expunging is noticed by reading the store's tombstones after the position held when a table's first page was taken, or a scope's last page of markers.
- Which table named which file is kept while an export is open, so that a file no row names any more is told. A row of it holds a digest and no content; it goes when the export ends, and a sealed manifest's parts when `MANIFEST_DAYS` are over.
- Versions are keyed as text (`#10` before `#2`), so a version added during the reading can be missed behind it; the check then finds a gap, rightly, and the table is taken again before sealing.
- Fingerprinting the manifest's parts should not all fall in one call for a very large record.
