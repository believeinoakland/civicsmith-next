# `found/recognisers`: port report

LIFT of the old `site-profiles`, `docprofile` and `doctypes` into one new package (harvest map §4; §6 items 207, 271). Package key `gey2jj`, implementing groups `dwprqp`, `npj4vz`, `mt8r1v`. No contract existed, so the contract was written first, then the code. Dependencies: `found/jurisdictions`, `found/civil-time`, `found/formats-container`, used only through their contracts.

## What was done

- **Contract** (`contract.ts`): the confidence ladder and the one registry shape (`makeRegistry`); the stack axis (`stackRegistry` with its four handlers, `digests`, `compare`, `fidelity`, `profileRecord`, `unescapeHtml`); the catalog of change kinds; the content axis (`contentRegistry` with `classify`, `classifyYielding`, `alsoFor`; the eight `contentTypes`; `registerContentTypes`; `counted`; `heldView`); the helpers a content type is written with (the ones `readers-civic`'s old modules imported); `readText`, `flattenText`, `makeLocator`, `glyphs`, `classificationView`, `classifyLimits`; and `assessChange`, the layered judgment.
- **Code**: lifted nearly line for line and recommented; every English sentence became a code declared in the contract.

## Tests

- Old tests shown passing on the old code: `site-profiles` 46/46, `docprofile` 75/75, `doctypes` 78/80 (the two others fetch from a host this environment refuses, and could not run).
- **Kept and ported** (about 110 old tests, merged into 93 new ones): the stack axis, the registry, digests, compare, fidelity, the catalog, reading text and positions, the layered assessment, the classification view, the work budget and yielding, the eight types' requirements, the regulation's sections against the codifier's markup (55 documents, every boundary), the policy readings, and the policy measurements (46 of 50 headers wholly right, 45 of 50 section outlines, 24 of 24 out of sample).
- **Dropped** (about 90): tests of English sentences (`words` suites, and `why` text in others: words are now codes); heap and timing tests (they depend on load; the work-count tests carry their point); snapshot answers recorded with English in them (replaced by the oracle below); tests of the old seam's internals (a module-level registry, the `WeakSet` of registrations, an accessor `text`).
- **Added** (4): the oracle tests (every reading of 168 corpus texts, and all 85 assessments with their connections, equal to what the old module answered, words aside: recorded from the old code by `test/oracle/record.mjs` with the same views passed to both); the reference and entry bounds stated on a reading.
- 97 tests pass; `biome check` is clean (the captured JSON corpus is excluded in the package's `biome.json`, as `court-citations` excludes its vendored data).

## Contract changes

None to another package: no package's contract or code uses this one yet. `found/readers-civic`, now being ported, will register its types through `contentRegistry` and the helpers here.

## Notices

None open for `gey2jj`.

## Decisions (technical, under Bob's delegation)

1. **Words to codes.** Signals are `{code, count?, text?}`; every `why` is a code; an event's `why` is dropped (its type and detail say it); a recognizer's member-readable label is bound at the edge to its `key`. Labels the old code composed in English (`Ordinance No. 13000`, `legislation 26-0910`) are now `null`; the facts carry the parts. *Tradeoff:* the edge must word more codes; no English enters a package.
2. **Registries are the caller's** (`stackRegistry()`, `contentRegistry()`), never module state; the old module-level registry, the `WeakSet` of registrations and three module caches are gone (`kr2j97`). *Tradeoff:* a caller builds and holds its registries; a compiled pattern is compiled again per call.
3. **The view is resolved once at each entry point**; a content type is always handed one. With none, the held non-test profiles (`rzcxsc`). *Tradeoff:* a type called directly must be given a view.
4. **The clock is passed in**: `profileRecord(id, at)`, `assessChange(..., { now })`, and a type's `connections` take `now`; the old wall-clock fallbacks are gone.
5. **SHA-256 is computed by the package, synchronously** (the old `sections` digest, now used for all three page digests), so `digests` and `compare` are synchronous and need no hash from the caller. *Tradeoff:* slower than WebCrypto on very large pages, measured in CPU, not in a lost promise.
6. **The work count and the once-flattened text** a type's detect or parse uses stay module variables set and restored around the one synchronous call (`counted`), as the old code did. *Tradeoff:* threading them through every helper would have rewritten the types; they never outlive the call.
7. **Stack facts are read once per identification** and handed to every handler (`Page`), replacing the old per-context `WeakMap`.
8. **`diffEntities` compares object facts by value** (the old `String()` comparison read every vote object as `[object Object]`, so a changed vote could not move). No pair in the corpus differed.
9. **`bySeverity` returns a new list**; the old sorted in place.

## Questions (none raised in the canon)

- `0sz3k9` (technical): a recognizer "carries a label a member can read", against `19f91f`'s codes. Recommendation: the key is the code the edge binds the label to (decision 1); fold the reading into `0sz3k9`.
- `waf0fn`, `pvnzgn`, `nj0an9` stay open rules; nothing here settles them.

## Fixes

From the blind verifier's report (`recognisers-verify.md`). No package outside `found/recognisers` uses its contract (`grep packages/*/*/contract.ts`), so no contract change below reaches another package.

- **V1 fixed.** Every built-in rule pattern is linear: runs inside a tag stop at `<`/`>` and 1,024 characters, an element's inside never crosses another opening of it and is written as runs between `<`s, and a boundary is found by one forward scan; a pattern that throws normalizes nothing; each pass is added to `ctx.work`. 480 KB hostile shapes take 15-200 ms (were up to 107 s); test `untrusted.test.ts` compares each with an ordinary page of the same size. *Contract:* `StackHandler.boundary` returns the element name (`"main"`, `"article"`), not a RegExp; `NormalisingRule` states the linearity a pattern owes.
- **V2 fixed.** `compare` settles identical bytes and a stack short of certain on the raw bytes' hashes before decoding or normalizing. *Contract:* `Comparison.identities` added; `Comparison.digests` is null when settled that way.
- **V3 fixed.** A path marker counts only in an attribute value or CSS `url(` that begins with it (root-relative) or with this page's own host (`www.` and subdomains alike); prose and hotlinked parts are ignored, and the reads back never overlap.
- **V4 fixed.** The generator counts only when its content begins `WordPress`; a WordPress generator alone stays certain, as WordPress's own emission (`yrvfxq`).
- **V5 fixed.** `assessChange` decodes both captures as `digests` does (declared charset, BOM, the document's own declaration); an undecodable capture has no text.
- **V6 fixed.** A stated or marker count is taken only as a safe integer at least zero; otherwise the markers' sum (a marker without a valid count counts one).
- **V7 fixed.** *Contract:* `Significance` `"event"` is `"significant"`; `EventType`, `ChangeEvent`, `EventDetail`, `eventCatalogue`, `event()` and every `events` field are `ChangeKind`, `Change`, `ChangeDetail`, `changeCatalogue`, `change()` and `changes` (`w40nt5`'s latest change). The recorded oracle is read in these terms.
- **V8 fixed in part.** `intactCount` uses a set, so judging is linear in the meetings (test: eight times the meetings, at most 24 times the time). No count limit on a calendar's meetings: the reading is linear in the text, and a cap would turn every meeting past it into a false delisting (`t5wfrr`: the safe direction).
- **V9 fixed in part.** Tests now name every `ChangeWhy`, every built-in type's `*_unread`/`*_unchanged`, `report_changes_and_recommendation`, `substance_changed_undescribed`, `no_series_line`, `no_series_or_labels`, `no_block`, `nothing_beside`, `no_date_beside`, `no_series_named`, `table_no_action`, `meeting_upcoming` and `addresses_at_one_domain_cut`, plus the misrecognition, digests-work and non-UTF-8 cases. Still unnamed: `no_block_in_scan`, `no_code_heading`, `no_code_forms`, `action_unbounded`. The oracle keeps dropping `why` keys: the old module returned words there, not codes.
- **V10 rejected for now, raised.** It is real against `kgbb6h`, but moving the document words (Agenda, Minutes, Roll Call, Subject:/From:, SECTION) needs new vocabulary keys in `found/jurisdictions`' profiles, which is outside this package; a question for the coordinator.
- **V11 fixed in part.** `classifyLimits` is bound from `src/content/registry.ts`'s `CLASSIFY_LIMITS`, built from the constants the code reads. The length is not changed: `pg6v0z` makes `contract.ts` the one export, and it is the whole interface of three axes.
- **V12 fixed.** Each code listed now has its own doc comment (`PageMark`, `detect_threw`, every `*_changes`/`*_unchanged`, `no_key`/`no_detect`, `ResponsibilityUnread`'s whys, `no_reader`/`reader_threw`, `Layer`, `TrailNote`).
- **V13 fixed.** *Contract:* `Subresource.reason`'s deliberate codes are lower-case `NotFetched` (`third_party`, `outside_the_document`, `collapsed_srcset_family`); `SourceRef.ref` is `string | null`, the producer's own name or null, never `p.N`/`¶N` made here.
- **V14 fixed in part.** `FW18`/`FW20` and the case ids are `PUBLISHED`/`DIRECTORIES` and `published:`/`directories:`; the fixture files and notes carry no old ids, process, paths or dates; test headers drop the port history; `test/oracle/record.mjs` is removed (the oracle stands recorded). The `BIO-NORMALISED` placeholder is kept: it enters every rendition and evidentiary digest, so renaming it is a recorded decision; raised to the coordinator.
- **V15 fixed.** The glyph and size-refusal test cites `dr9exe`; the work-counting test cites `56px7a`.
