# Leads in a full export: blind verification

22 December 2026, commit `b150f56d` on `claude/s-export-leads`. Judged against the canon, the contracts and the standards. The builder's report was printed with the diff, so its decisions and open points were seen; every finding below was established from the code or a probe. The packages' tests were not run; each probe was new. Paths are from the repository's root.

3 defects, 6 gaps, 0 on the standards. V1 and V2 matter most.

Found sound: a private lead, its words, its looks and their markers stand in no table that travels; an expunging reaches both keepings of a shared lead; the manifest says the same whether or not any lead was private, and names no author, project or count; the notice is asked for the caller alone, through a member's own session, and gives neither the operator's reason nor another member; a completed or ended export's notice stays as it was; a manifest standing without `leftOut` is made again before it is sealed; the clock is passed in, no state is kept between requests and nothing is awaited loose; citation titles are current; no old ids, open-work marks or foreign SQL.

## V1 (defect) `packages/slice/export/src/take.ts:248`

An author whose lead was left out is told nothing, once the first page of a long table is taken again. `settleLeftOut` moves `settled` to now whenever page 0 of `shared_lead` is asked for. When that page is as it was, `handPage` keeps the later pages, so the copy still ends where it did. A lead shared in between is then counted as carried, and is not in the copy. `tool/team-copy` takes page 0 alone again when that file is missing from the folder (`packages/tool/team-copy/src/take.ts:134`).

*Evidence.* Probe: 1005 rows; take all; the member shares their one private lead and its row is written; take page 0 again; make the manifest and complete. Before: `count: 1`. After: `notices: []`, and no page of the copy holds the row.

*The reverse.* The last page taken again reads on and carries the new row, while `settled` stays. The probe then gives `count: 1` for a lead that is in the sealed copy. The contract allows this only for what is shared just as the table is taken.

*Breaks.* `awqq55` (each author of a private lead is told); contract `LeftOutNotice` (when what it carries was settled).

## V2 (defect) `packages/slice/export/src/shapes.ts:106`

An export made before this change can no longer be read. `leftOut` is required, and `EXPORT_FORM` stays 1. A sound earlier manifest is answered `manifest_malformed`, as though it were damaged, by `readManifest`, and so by `verifyExport`, `readCopy`, `beginRestoration` and the program's `check` and `put-back`. An export sealed before the change is also answered by `makeManifest` without the field its type promises. The same will happen at the next code: `LeftOutCode` is matched exactly, so a newer copy reads as malformed too, and `Session.tell`'s fallback for a code with no word is never reached for this list.

*Evidence.* Probe: a manifest just made, without `leftOut`: `{"ok":false,"code":"manifest_malformed"}`. `packages/slice/export/test/verify.test.ts:79` asserts it.

*Breaks.* `k0cnxx`; contract `FormUnknown` (a form not read here is told as that) and `EXPORT_FORM`; `NotCarried` in `slice/restore`, which promises that a copy an earlier release took is read. Either the form becomes 2 and form 1 is still read, or a manifest without the field is read as one that does not say.

## V3 (defect) `packages/slice/looks/src/start.ts:46`

The leads an export carries cannot be put back where looks runs. `startLooks` writes a row in `opening`, a table that travels. `looksRebuild` needs the handle `startLooks` gives, so looks has always started, and `isNewCopy` is then false: `beginRestoration` refuses `copy_not_empty`. The row was written before this change, but the rebuild added here depends on it. The case hides it by putting the rows back before looks starts (`packages/slice/looks/test/workers/leaving.cases.ts`, `putBack`), an order no composition root can follow.

*Evidence.* Probe: a store in which nothing but `startLooks` has run; `isNewCopy` over looks' travelling tables answers `false`.

*Breaks.* `v0y95w`; contract `looksRebuild`.

## V4 (gap) `packages/slice/looks/src/tables.ts:166`

The copy tells that private leads are held, and how many looks on them were answered. `feed_place` and the positions of `answered` number the answers on private leads with the rest, and both travel. The contract of `LOOKS_PACKAGE` admits it; the canon does not.

*Evidence.* Probe: a team holding one private lead, with three looks that found nothing and one that found something. The copy holds no lead and no answered look, and `feed_place` is `{"feed":"answered","position":3}`.

*Breaks.* `1ddnn4`, `nyx5qk`; `awqq55` (left out with the looks made on it).

## V5 (gap) `packages/slice/looks/src/tables.ts:229`

A lead shared while the export is being taken, after `shared_lead` and before the tables behind it, is told to its author as left out while its words, its reason and its looks leave. The copy holds them with no lead; the check says nothing of it, and nothing here reads them once the copy is put back. The comment above `TABLES` calls them passed over, and the contract of `LeftOutNotice` speaks only of what is shared just as the settling table is taken.

*Evidence.* Probe: read `shared_lead` (0 rows); share a lead; read the tables behind it. `shared_lead_words` holds its words, `shared_lead_look` its look, and `leadsLeftOut` as of the first read still counts it.

*Breaks.* Contract `LeftOutNotice`; `awqq55` (what is left out is left out with its looks). At least the notice's promise should say that words may have left.

## V6 (gap) `packages/slice/restore/src/fit.ts:29`

`readCopy` lists `lead`, `lead_words`, `lead_look`, `lead_look_words` and `lead_answered` as `never_leaves`, and `put-back` prints each so, though the shared leads in them come back. `never_leaves` is the word for what is to be entered again. The contract now adds an exception in prose; the answer still cannot tell a table that comes back in part from one that is lost.

*Evidence.* Read: `fitOf` answers by export class alone, and `OwnerRebuild.tables` cannot name such a table.

*Breaks.* `v0y95w` (what no export carries is named as to be entered again; shared leads are in the copy, and it says so).

## V7 (gap) `packages/slice/export/contract.ts:176`

Where the composition root registers nothing, every manifest says `leftOut: []`, the private leads still stay behind, and neither the copy nor any author is told. Unlike a missing reading, which stops an export, nothing notices, and `verifyExport` has no remark for a copy that says nothing of it. The contract names this and leaves it to another package's test.

*Evidence.* Read, and `left-out.cases.ts` shows `[]` for a world with none registered.

*Breaks.* `awqq55` (the copy says that private leads were left out); `j69h1r` (never omitted silently).

## V8 (gap) `packages/slice/export/CLAUDE.md:12`

The package now lists `razm7v` and `p454x5` among the keys it implements, and no code, contract item or test does either. An export takes every row of a table that travels, so a federal donor list held in one would leave.

*Evidence.* The two keys stand nowhere in the package but in `CLAUDE.md`; `slice/registers` is a contract without code today, so no such row exists yet.

*Breaks.* `p454x5` (no donor list is exported), `razm7v`; `rgtx4a`.

## V9 (gap) `packages/slice/export/test/workers/left-out.cases.ts:63`

What these cases leave unproved: a settling table of more than one page, where V1 stands (`BULK` holds nothing in them); a manifest dropped because what is registered as left out has changed (`packages/slice/export/src/manifest.ts:224`). In looks, `carry` is never run past its batch of 100 rows (`packages/slice/looks/src/shared.ts:53`), and the leads carried as looks starts are tried with words alone, never with looks or answers made before.

*Breaks.* `gjgwft`; the promise of `LOOKS_PACKAGE` that every look of a shared lead leaves.
