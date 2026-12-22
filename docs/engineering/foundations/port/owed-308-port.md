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

`data-src` or `data-original` on an element that is not an `<img>` or `<source>` (some jQuery loaders fill a background from it), lozad's comma-separated `data-background-image`, and a video's `<source data-src>` are not shown. A lazy background has no `noscript` fallback.

## Questions

1. `vvhtje`, technical: should a held preview be shown, marked, where its lazy picture was not captured (decision 4)? Recommend keeping the mark: a preview shown alone reads as the picture. Followed meanwhile.
