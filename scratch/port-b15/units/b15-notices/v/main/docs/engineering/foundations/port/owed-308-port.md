# Port report: what harvest map §6 item 308 left owed

Branch `claude/found-owed-308`; packages `found/runtime-limits`, `found/formats-pdf`, `found/html-capture`.

## What was done

- **Ceilings are rows.** Ten rows added to `found/runtime-limits`, figures unchanged, each read by name. The packages' own exported limits hold the same values.
  - `pdf`: `xref_links` 64, `form_depth` 8, `destination_hops` 8, `reference_hops` 64, `cmap_ranges` 64, `image_placements` 65,536 (`formats-pdf/src/bounds.ts`).
  - `capture`: `part_count` 400, `part_budget_bytes` 64 MiB, `stylesheet_depth` 2 (`html-capture/src/limits.ts`), `reuse_age_ms` 24 hours (`src/policy.ts`).
- **Lazy backgrounds.** One frozen list, `lazyBackgroundAttributes` (twelve names). Each names css-assets of the page, and the companion writes the captured picture into the element's `style`, or `about:capture#unavailable` where none is held.
- **A lazy placeholder that is a real address** (`/blank.gif`) gives way to the captured lazy picture where the element carries a lazy attribute, or to the held `noscript` image beside it, or to `about:capture#unavailable`. The placeholder's address stays a reference with its own record.
- Two defects fixed on the way: a lazy attribute used as a switch (`data-lazy="true"`) was read as an address; an `<img src data-src=…>` whose `src` has no value was left blank.

## Tests

The old module handles none of this (no `data-bg`, lazy or `/blank.gif` in `bio-plane/src/subresources*`), so no old test was ported or dropped.

- Added 3 tests (`html-capture/test/lazy.test.ts`: real-address placeholders, backgrounds as parts, backgrounds in the companion), ten linear-work cases in `linear.test.ts`, and ten rows in `runtime-limits/test/read-bounds.test.ts`.
- Changed 1 assertion: "a real src is kept" beside a `data-src` asserted the behaviour this work was asked to replace. The new test asserts the replacement.
- Run once: runtime-limits 25, html-capture 75, formats-pdf 191, all pass. `biome check` clean. Dependents of `found/runtime-limits` type-checked only (its contract changed); clean. After that run one comment in `companion.ts` was re-wrapped; tests were not run again.

## Contract changes (all additive)

- `found/runtime-limits` `BoundNames` (so `BoundKey`, `BoundRef`, `readBounds`): ten names. Contracts using its items: `found/formats`, `found/formats-container`, `found/formats-pdf`, `found/html-capture`, `found/images`, `found/readers-civic`, `kernel/provenance`; code only: `substrate/analysis`. None needs a change.
- `found/html-capture`: new `lazyBackgroundAttributes`; docs of `PartKind`, `scanPage` and `finishCapture`. No package uses this contract yet.
- `found/formats-pdf`: none.

## Notices taken

None open for `w8ehv1`, `mhmxys` or `hcyygp`.

## Decisions (technical)

1. **A lazy background is a `css-asset`**, as an address in a `style` attribute is, so it is fetched in furniture and from another party too. *Tradeoff:* a few more fetches, against a page whose banner is missing.
2. **Outside `url( … )`, a value is an address only with a `/` or a file extension**, since themes use the same names for words and colours (`data-bg="dark"`). *Tradeoff:* a bare name with no extension is missed.
3. **The background is written first in `style`, and `!important`**: page styles hold it blank until the loader runs, often with `!important`. *Tradeoff:* a rule meant to hide the background for good is overridden.
4. **Any real `src` beside a lazy attribute gives way, held or not**: a blank cannot be told from a preview by its address. *Tradeoff:* where the lazy picture was not captured, a real preview that was held is shown as not captured; its record remains.
5. **A real `srcset` gives way only to a `srcset`-form attribute**: a loader that sets `src` leaves it, and browsers prefer it.
6. **Of ` | ` alternatives, all are captured and the one with no condition is shown**, as a `<picture>`'s sources are captured.
7. **Left in code, as they are not ceilings:** the reuse floor of two pages, the platform margin (5) and the page's own request (1), all defaults a caller may set; and the PDF reader's cache and slice sizes, which change speed, not what is read. The references and links bounds keep the `archive.members` row they already read.

## Limits that remain

`data-src` or `data-original` on an element that is not an `<img>` or `<source>` (some jQuery loaders fill a background from it), and a video's `<source data-src>` are not shown. A lazy background has no `noscript` fallback.

## Questions

1. `vvhtje`, technical: should a held preview be shown, marked, where its lazy picture was not captured (decision 4)? Recommend keeping the mark: a preview shown alone reads as the picture. Followed meanwhile.

## Fixes

From the blind check (`owed-308-verify.md`): 11 fixed, 2 rejected. Where these differ from the sections above, these hold.

- **V1 fixed.** The background is written after the page's last important `background`, `background-image` or `all`, and ahead of the rest of its style.
- **V2 fixed.** A value is kept only where each layer is one image function whole; otherwise the pictures alone are written. A value with a gradient or an `image-set` has the pictures alone before it, for a browser that cannot read the function. One existing assertion changed to that exact output.
- **V3 fixed.** Outside `url( … )`, a background's address starts at a scheme, `/`, `./` or `../`, ends in a file extension that starts with a letter, or carries a query. *Tradeoff:* a relative path with none of these (`banners/12`) is left as written, not fetched.
- **V4 fixed.** Images take the same test, and a relative path (`photos/12`) as well. A value naming no address leaves a real `src` in place; a blank `data:` placeholder is still marked.
- **V5 rejected.** The mark stays, and a test now holds it. A picture on another host behind a local `/blank.gif` is the common case, and showing the `src` would be the silent blank `vvhtje` and this work rule out; the address's record gives the reason (`third_party`, `refused_scheme`). The contract now says the reason may be the fetch policy. Goes with question 1.
- **V6 fixed.** An `image-set`'s quoted addresses are read in both forms, bare or inside `image-set( … )`.
- **V7 fixed.** `data-background-image` is parted at commas where each part can stand as an address; an address holding a comma stays whole. Stated in the contract.
- **V8 fixed.** A value is no longer ignored for looking like a CSS function, so `photo(1).png` is read.
- **V9 fixed.** A raw-text element's own `style`, `background` and lazy backgrounds are read.
- **V10 fixed, by a contract change.** An `<img>` with only a class naming `lazy` gives way to a held `noscript` image beside it, and a `srcset` naming only the address in `src` gives way with it. *Tradeoff:* an unrelated held image in a `noscript` directly beside such an image would be shown in its place.
- **V11 rejected.** §6 item 308 owes rows for ceilings, and the table's contract is "one reading ceiling" a row. The margin, the request already spent and the floor of two pages are not ceilings, and the contract states each as a default a caller may set; the reuse age is a ceiling, so it is a row.
- **V12 fixed.** The reader follows 8 names, as the row says; a chain of 9 is `named-dest-unresolved`. It followed 9 before, as the old reader did.
- **V13 fixed.** The test names the twelve attributes and their forms itself.

Contract changes, all in `found/html-capture`, docs only, no type changed: `scanPage`, `lazyImageAttributes`, `lazyBackgroundAttributes`, `finishCapture`. No package uses this contract.

Tests: html-capture 80, formats-pdf 192, all pass, run once each. `found/runtime-limits` did not change, so its tests were not run again. Comments were re-wrapped after the run.
