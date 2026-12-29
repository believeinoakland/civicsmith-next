# Blind check: what harvest map §6 item 308 left owed

Commit cf8598f, packages `found/runtime-limits`, `found/formats-pdf`, `found/html-capture`. The packages' tests were not run; every example below comes from a new probe or from reading the code.

## V1 (defect)

- **Where:** `packages/found/html-capture/src/companion.ts:318-321`
- **What:** A page's own inline `background-image` or `background` marked `!important` beats the lazy background, so the held picture (or the not-captured mark) is never shown. The background is written first and the page's style after it; between two important declarations in one style, the later wins. The comment above the code says being first and important is enough.
- **Evidence:** `<div style="background-image:none!important" data-bg="/a.png">` gives `style="background-image:url('…a')!important;background-image:none!important"`: a silent blank with the picture held.
- **Breaks:** contract `finishCapture` ("given that background in its `style`, over what the page's styles leave there"); vvhtje; task item 2 (never a silent blank)

## V2 (defect)

- **Where:** `packages/found/html-capture/src/companion.ts:113-124 (used at 217)`
- **What:** `isImageValue` checks only brackets, quotes and declaration-ending characters, so a value that is not a `background-image` value is written as one and the browser drops the declaration. The fallback that would show the pictures alone is not reached. A picture that was not captured then carries no visible mark either.
- **Evidence:** Each held `/a.png` but gave an invalid declaration: `data-bg="url(/a.png) no-repeat center"`, `"url('/a b.png') center/cover"`, `"background-image: url('/a.png')"`, `"url(/a.png),"`, `"@import url(/x.css)"`. With `url(/miss.png) no-repeat` the 404 mark is dropped the same way.
- **Breaks:** contract `finishCapture` (the first held picture, else `about:capture#unavailable`); vvhtje; task item 2

## V3 (defect)

- **Where:** `packages/found/html-capture/src/scan.ts:162-166`
- **What:** `namesAddress` takes any value holding a `/`, or a dot and 2-5 letters or digits, as an address. Numbers and theme class words pass, so the capture fetches an address the page never named and writes it `!important` over the background the page did show.
- **Evidence:** `<div style="background:url(/real.png)" data-bg="0.55">` fetches `/docs/0.55` and covers the held `/real.png`; the same for `data-bg="bg-black/50"` and `data-background="n/a"`.
- **Breaks:** contract `lazyBackgroundAttributes` ("a value that is a word … names no picture"); vvhtje

## V4 (defect)

- **Where:** `packages/found/html-capture/src/scan.ts:124,132`
- **What:** A lazy image attribute whose value names no picture replaces the held true picture. Only a fixed list of switch words is excluded; backgrounds have an address test, images have none. Before this change a real `src` was kept, so this is new.
- **Evidence:** With `src="/photo.png"` held: `data-src="#"` gives `about:capture#unavailable` and no record says why; `data-src="javascript:void(0)"` gives the mark; `data-original="Council photo"`, `data-lazy="progressive"`, `data-lazy="100"` and `data-src="{{image}}"` are fetched as `/docs/…`, and the photo gives way to whatever they answer, or to the mark.
- **Breaks:** contract `finishCapture` ("shown as the page showed it"; "the record of each address says why it is not held"); vvhtje

## V5 (gap)

- **Where:** `packages/found/html-capture/src/companion.ts:194`
- **What:** A held real `src` is hidden by the not-captured mark when the lazy address is one the capture chose not to fetch, or an inline `data:` picture. The port report records the general tradeoff as decision 4 and asks about it, but does not mention these cases: policy, not a failed fetch, takes away a first-party photo that is in the record.
- **Evidence:** `<img src="/photo.png" data-original="https://cdn.other.net/p.png">`: record `third_party`, `/photo.png` held, companion `src="about:capture#unavailable"`. The same with `data-src="data:image/gif;base64,AAAA"` (`refused_scheme`).
- **Breaks:** vvhtje (displays as it looked); task probe "placeholders that are themselves the true picture"

## V6 (gap)

- **Where:** `packages/found/html-capture/src/scan.ts:161,209`
- **What:** The `srcset` form does not read an image-set's quoted strings, though the contract says it takes "an `image-set`'s" list. The quotes are read as part of the address, so a false address is fetched and the true one is never recorded. `data-bg='image-set("/a.png" 1x)'` yields no part, no record and no mark, while the same text in a `style` attribute is read.
- **Evidence:** `data-background-image-set='"/a.png" 1x, "/b.png" 2x'` fetches `/docs/%22/b.png%22`; `/b.png` has no record.
- **Breaks:** contract `lazyBackgroundAttributes`; 08b9zg (no address is lost)

## V7 (gap)

- **Where:** `packages/found/html-capture/src/scan.ts:201-206`
- **What:** Lozad's documented comma-separated `data-background-image` is read as one address, so a false address is fetched and neither picture is recorded. Only the port report states this limit; the contract, which is what a caller reads, does not.
- **Evidence:** `data-background-image="/a.png,/b.png"` gives one record, `/a.png,/b.png`.
- **Breaks:** task item 2 ("its documented kin"); 08b9zg; xh1y8s

## V8 (gap)

- **Where:** `packages/found/html-capture/src/scan.ts:164`
- **What:** A relative file name with a bracket after letters is taken for a CSS function and ignored: no part, no record, no mark, and the address stays unwrapped in the attribute.
- **Evidence:** `data-bg="photo(1).png"`: no records, companion unchanged; `/a(1).png` works.
- **Breaks:** contract `lazyBackgroundAttributes` (an address "ends in a file extension"); task item 2 (never a silent blank)

## V9 (gap)

- **Where:** `packages/found/html-capture/src/scan.ts:365-383`
- **What:** A lazy background on a raw-text element is not read, because the walk returns before it, yet the companion marks it as not captured. The address then has no record and is gone from the copy. Rare. An inline `style` there already had this fault.
- **Evidence:** `<textarea data-bg="/a.png">`: no records; companion `data-bg="about:capture#unavailable"`.
- **Breaks:** contract ("on any element"; "the record of each address says why"); 08b9zg

## V10 (gap)

- **Where:** `packages/found/html-capture/src/companion.ts:194-195`
- **What:** A real-address placeholder still shows as a silent blank in two cases that leave the true picture held. First, `class="lazy"` with no known lazy attribute and a held `noscript` image beside it: a `data:` placeholder there is filled, a real address is not. Second, a `srcset` whose only candidate is the same blank as `src`, beside `data-src`. The contract words exclude both, so this is for the owner of the contract to settle.
- **Evidence:** `<img class="lazy" src="/blank.gif"><noscript><img src="/real.png"></noscript>` shows `/blank.gif`. `<img src="/blank.gif" srcset="/blank.gif 1x" data-src="/a.png">` keeps the blank `srcset`, which browsers prefer.
- **Breaks:** vvhtje; task item 2 (never a silent blank)

## V11 (gap)

- **Where:** `packages/found/html-capture/src/plan.ts:133-134; packages/found/html-capture/src/policy.ts:64`
- **What:** Three figures are still named in code: the platform margin (5), the requests already spent (1) and the reuse floor (2 documents). The task asked for "any other figure named in its src" to become a row. The port report (decision 7) leaves them as caller-set defaults, but `freshWindowMs` is also a caller-set default and was made a row.
- **Evidence:** `o.platformMargin ?? 5`, `o.alreadySpent ?? 1`, `minDocuments = 2`.
- **Breaks:** task item 1; harvest map §6 item 308 (every ceiling is a row)

## V12 (gap)

- **Where:** `packages/found/formats-pdf/src/links.ts:55; packages/found/runtime-limits/src/read-bounds.ts:92-98`
- **What:** The new row says a named destination is followed through 8 hops; the reader follows 9, since it tests `depth > DEST_HOPS_MAX` from 0. The reference row is exact (64 resolve, 65 do not). The comparison predates the change; the row now states the figure.
- **Evidence:** Chains of 8 and 9 names both resolve to the page; 10 gives `named-dest-unresolved`.
- **Breaks:** row `limit.pdf.destination_hops`; formats-pdf/src/bounds.ts:28 ("how many named-destination hops a link follows")

## V13 (gap)

- **Where:** `packages/found/html-capture/test/lazy.test.ts:140`
- **What:** The twelve promised attribute names are not tested. The test loops over the exported list itself, so a name dropped from the list or given the wrong form still passes. Seven of the twelve have no literal test of their own.
- **Evidence:** `for (const [name, form] of Object.entries(lazyBackgroundAttributes))`; no test file names `data-bg-src`, `data-lazy-bg`, `data-lazy-background`, `data-bg-multi-hidpi`, `data-background-image` or `data-background-image-set`, and `data-background` appears only with values that name no picture.
- **Breaks:** contract `lazyBackgroundAttributes`; 2nzkzj (a test proves a promise the contract makes)

## Checked, nothing found

- No probe made the companion name an uncaptured address in anything a browser loads: `javascript:`, `data:`, localhost, duplicate attributes, quotes in addresses, comments and escaped CSS.
- Ceilings one under, at and one over the figure: part count (399, 400, 401), byte budget, reuse age and reference hops all hold. The other rows were compared by reading only: same figures, read by name.
- Workers safety: no state between requests, no clock, no randomness, no unawaited promise in the changed code.
- No old ids, old comments, TODOs or SQL in the changed code. Citations have the standard form.
