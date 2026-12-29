# Port report: `found/html-capture`

Mode LIFT, from the old `bio-plane/src/subresources.mjs` (harvest map §4 row `subresources`: pure over fetched bytes; §6 items 207, 271, 303, 306); branch `claude/found-html-capture`. A new package: contract first, then code. Pure; tests in plain Node.

## What was done

- Scaffolded `packages/found/html-capture` (package.json, tsconfig referencing `found/recognisers` and `found/runtime-limits`, test tsconfig, `CLAUDE.md` with keys from `canon package-keys`: `hcyygp`, `9ya2x2`); added to the root `tsconfig.json`; `pnpm install`.
- Wrote `contract.ts`. The old `captureSubresources` fetched, hashed and stored as it planned; here it is a step machine the caller drives: `beginCapture` (reads the page with `scanPage`, orders its references), `nextFetch` (takes them up, recording every refused, skipped, capped, over-budget and held-back one), `settleFetch` (the caller's outcome: fetched, reused, failed, platform limit), `resumeCapture`, `finishCapture` (records, links, counts, completeness, the render companion), `manifestOf`, `planJson`/`readPlan` (the stored plan, read back as data from outside). Pure helpers kept as items: `srcsetCandidates`, `classifyReference`, `normalizeAddress`, `normalizeCitation`, `fragmentOf`, `originOf`, `fetchPolicy`, `fetchPriority`, `reusableKinds`, `reuseDecision`, `partFetchSpread`, `linkTypes`, `linkWrapper`, `readLinkWrapper`, `captureLimits`, `pageBounds`.
- Checks: `pnpm turbo run typecheck test --filter=...@civicsmith/found-html-capture` (7 tasks, 47 tests pass); `biome check` clean; `canon stale --local` none.

## Not brought, and where it belongs

- The fetch itself, digests, the store, the host governor, the work meter, the platform-limit message match, `siteLookup`/`readBack`, renditions and site observations: the caller's (`intake/acquisition`). Each record now carries `addressNorm` beside `url` (`1aq6vs`), from which the site observations are read.
- Every English word: the banner and `detail` texts are gone; the companion's label is a machine label (`civicsmith:derived render-companion of=… at=…`), every reason a code.

## Tests

Old tests: 42 in `test/m/subresources/subresources.test.mjs`, all shown passing on the old code (`node --test test/m/subresources/subresources.test.mjs`: 42 pass, 0 fail). Acquisition's `subresources-walk.test.mjs` tests acquisition, not this module.
- Kept 41, ported through the contract (a driver in `test/support.ts` plays the caller): R1-R15, R17-R26, R27 with R35, R28-R34, R36, the quoted-`>` test and the three linear-time tests. R16 is kept for buckets, completeness and the spread.
- Dropped 1 whole and parts of 3: "Errors" (missing callbacks: there are none now; the defect of settling with no step is tested); R16's old output keys, renditions and site observations, and R12's site-observation count (the caller's); R18's `normalizeAddress(null)` (the compiler forbids it).
- Adapted, not weakened: codes are lower case; the banner assertion reads the machine label; the many-references test uses 9,000 images, under the new references bound (a page over it is refused, tested).
- Added 12 cases: `srcsetCandidates`, `scanPage`'s furniture links, the three page refusals, `limit_invalid` and `base_invalid`, the pending step and its defect, the stored plan and `plan_unreadable`, `srcset` narrowing, `classifyReference`, `readLinkWrapper`, `fetchPolicy`/`fetchPriority`, `reuseDecision`'s six reasons, `partFetchSpread`.
- Defect found and fixed: a `style` attribute's rewritten `url("…")` ended the attribute early (the old code too); the placeholder now takes the other quote (asserted).

## Contract changes

None to an existing contract. Nothing imports `found/html-capture` yet (`grep` of `packages/*/*/contract.ts` and `src`: no users).

## Notices taken

None open (`canon notices`: none for any package).

## Decisions (technical)

- **A step machine, not callbacks**: purity by construction (`6dcx6m`, `kr2j97`); the plan is plain data stored by `planJson`. *Tradeoff:* the caller writes the fetch loop (about 30 lines).
- **`NotFetched` imported from `found/recognisers`** so `fidelity` reads exactly the codes written here. *Tradeoff:* a sibling dependency for one type; the owner of the codes is arguably this package.
- **Bounds**: page bytes by `limit.scan.html_normalize` (UTF-8), references and links each by `limit.archive.members` (10,000), one part by `limit.acquisition.large_fetch_bytes` (the old 8 MiB). A stylesheet's references past the bound are counted (`referencesOverBound`) and make the capture incomplete. *Tradeoff:* borrowed rows; see question 1.
- **Fetch count 400, budget 64 MiB, CSS depth 2** kept as the package's frozen `captureLimits`; a caller may lower, never raise them.
- **Cap per invocation**, as the old: `attempted` restarts on resume.
- **`truncated`/`budgetExhausted` read from the records**, so they survive a resume (the old reset them).

## Questions (none raised; followed as recommended meanwhile)

1. Technical, `63h1kb`: runtime-limits has no rows for a capture's parts. Recommend rows `capture.part_count` (400), `capture.part_budget_bytes` (64 MiB), `capture.page_references` (10,000) in `found/runtime-limits`, then a notice here.
2. Technical, `9ya2x2`/`dm07e0`: reuse of furniture bytes (24-hour window, two distinct pages, never evidence kinds) is the old code's product choice with no canon entry. Recommend an entry keeping it, with the old rule that a capture ratified as evidence re-fetches reused parts.
3. Technical, `61jach`: the canon names completeness but not its conditions. Recommend the old reading kept here: no cap, budget, deferral, outstanding part or uncounted reference.
4. Technical, `6zw72x`: furniture by landmark element or role, body winning, is a mechanical proxy for the presentational region. Recommend the canon state it as the default where no stack handler names a boundary.

## Fixes

From the blind verification (`html-capture-verify.md`). Markup is now read by one tokenizer that follows HTML's (`markup.ts` `tokens`), and the companion is written out again from its tokens, so it parses one way in any viewer.

- **V1** fixed: the region stack is constant work per step (per-name stacks, the body's entries in order, closed entries dropped lazily); `<nav>`×80k + `<div>`×80k went from 36 s to 0.14 s.
- **V2** fixed: the label follows only a `<head>` start tag that comes before anything but the doctype, comments, space and `<html>`; comments are dropped and every `<` in a value or text is escaped, so no `<head` can hide in one.
- **V3** fixed: attribute values are decoded before `http-equiv` is compared, and `<meta>` is matched by the tokenizer, not by the first `>`.
- **V4** fixed: an SVG `set`/`animate*` whose `attributeName` is one the companion rewrites is removed.
- **V5** fixed: `action`, `formaction`, `cite`, `longdesc` and a `<link>` that names a place are wrapped and recorded as links; `background`, `ping`, `lowsrc`, `manifest` and the other part attributes become placeholders; `url()` in any other attribute (SVG paint) is rewritten; a bare `#fragment` is kept. `background` is also read as an image part.
- **V6** fixed: one pass over a stylesheet's `@import`s, `url()`s and `image-set` strings, without overlap.
- **V7** fixed: the scheme is read from the parsed address and only `http:` and `https:` are carried (contract doc of `RefusedScheme`).
- **V8** fixed: attribute values are decoded from character references (numeric, the legacy names, and a table of the names addresses use); written back escaped.
- **V9** fixed: the first `<base href>` outside a template that resolves to a web address is the base for parts and links (anchors stay the page's); stored in the plan (`docBase`).
- **V10** fixed: a quote opens a value only where a value starts.
- **V11** fixed: escapes that stand for letters are unescaped before a stylesheet is read or rewritten; `image-set` strings are parts.
- **V12** fixed: title, text area and `noscript` are raw text and a template's content names no part. `noscript` is read as HTML reads it with scripting on, and removed from the companion with its content, since markup in it parses two ways.
- **V13** fixed (contract wording): the old module and this one keep one record per address; `nextFetch`'s doc now says a second reference resolves to the first's record.
- **V14** fixed: the address is looked up before the policy; a record that says only that the capture chose not to fetch (boundary, count, budget) is taken up again, in its place, by a reference that would be fetched.
- **V15** fixed: an IP address is a site of its own, and an address with no host is `unknown` (contract doc of `Origin`).
- **V16** fixed: the page's own `data-link`/`data-href` are dropped and ours are written first; only the first of a repeated attribute is kept, as HTML keeps it.
- **V17** fixed: see V5.
- **V18** fixed: linearity is asserted as a count of steps (`Work`, passed in by the test) at two sizes, never as a time; nesting shapes added.
- **V19** fixed: tests for `resumeCapture`'s `limit_invalid`, `referencesOverBound` and `complete`, `keep` for reused and oversized parts, `@import` in `<style>`, hostile companion markup (`test/hostile.test.ts`) and `cssDepth` 0 and 1.
- **V20** fixed: the tests cite `mqs8ht`, `pnfpzw`, `gh4hs4`, `ydwpgt` and `kgrsqt` where they prove them.

Contract changes (doc comments only; no type changed; no other package's contract uses `found/html-capture`): `Reference.ref` and `ChromeLink.href` are the decoded value; `scanPage` names the raw-text elements and templates; `RefusedScheme` is any scheme but `http:`/`https:`; `Origin` for IP addresses and hostless addresses; `beginCapture` resolves against `<base href>`; `nextFetch`'s second-reference promise (V13, V14); `finishCapture`'s list of what the companion removes and wraps.

## Coordinator's follow-ups

Decided by the coordinator (technical, under Bob's delegation, §6 items 208 and 243), against `ydwpgt` (the companion runs no scripts), `vvhtje` (it shows the page as it looked) and `08b9zg` (no address is lost). The old module read neither; these are additions, not port.

1. **Lazy-loaded images.** One documented constant, `lazyImageAttributes` (contract item; `src/scan.ts`): `data-src`, `data-lazy-src`, `data-original`, `data-lazy`, `data-lazyload`, `data-echo`, `data-defer-src`, `data-actualsrc` (form `src`) and `data-srcset`, `data-lazy-srcset`, `data-original-srcset`, `data-lazyload-srcset` (form `srcset`), from the common loaders (lazysizes, WP Rocket, jQuery Lazy Load, echo.js); native `loading="lazy"` needs nothing. On `<img>` and `<source>` each is read as `src`/`srcset` is: a `srcset`-form value is a family of its own (largest kept, the rest collapsed), every reference counted against the references bound. In the companion, an `<img>`/`<source>` marked lazy (a lazy attribute, or a class naming `lazy`) whose `src` (and `srcset` where written) is absent, empty or a `data:` placeholder has those slots pointed at its first held lazy address; the lazy attributes are rewritten as `src`/`srcset` are, so none stays live.
2. **`noscript`.** Still raw text and still removed from the companion. Its text is now tokenized once more as markup with scripting off (`tokens(…, scripting = false)`, so a nested `noscript` is a plain tag and the reading stays linear): every part it names is a reference of the page (`via` begins `noscript `), under the same references and links bounds; it opens no region and sets no base; a template inside it names no part. In the companion each of its tags is rewritten and the copy dropped, so every link in it is recorded. Its first image, where held, fills an adjacent lazy placeholder (nothing but space and comments between, either side) that no held lazy address filled.
3. **Never a silent blank.** A lazy placeholder no held address fills becomes `about:capture#unavailable`, and the record of each address says why it is not held.

Contract: `lazyImageAttributes` added (no users of this package yet); the docs of `scanPage` and `finishCapture` state both. Tests: `test/lazy.test.ts` (6, each failing on the code before), a linear-work case for nested `noscript`, `noscript` images, lazy placeholders and an unclosed lazy `noscript`; the old "noscript names no part" assertion now covers a `noscript` inside a template only. Checks: `pnpm turbo run typecheck test --filter=...@civicsmith/found-html-capture` (7 tasks; 72 tests pass); `biome check` clean.

Not settled here: a lazy loader that fills a background (`data-bg`, `data-bgset`) or a video's `<source data-src>` as media is read only as far as the list goes; a page whose placeholder is a real web address (a `/blank.gif`) is not recognised as a placeholder.
