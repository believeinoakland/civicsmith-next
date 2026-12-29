# found/html-capture: blind verification

Verified at `bd14e11` on `claude/found-html-capture`, against canon entries hcyygp, 9ya2x2 (vvhtje, dm07e0, mqs8ht,
ydwpgt, 61jach), the keys cited in `contract.ts` (07z5wt, 08b9zg, 1aq6vs, 2c79mb, 63h1kb, 6ptqqv, 6zw72x, gh4hs4, kgrsqt,
pnfpzw), the contracts of `found/recognisers` (`NotFetched`) and `found/runtime-limits` (`readBounds`), and the standards
groups 8d8r8x, t0er24, sb2bzx and emxdxn.

Checks: `pnpm turbo run typecheck test --filter=...@civicsmith/found-html-capture` passes (47 tests); `pnpm exec biome
check packages/found/html-capture` is clean. `canon stale` reports no stale citations, and `canon notices` reports no open
notices. There are no TODOs, no old ids, no process text and no SQL.

The probes are in `/tmp/claude-0/s/637556212764/scratchpad/html-capture/p1.ts` … `p4.ts` (run with `node --no-warnings`).

Severity: **defect** means behaviour breaks a canon entry or a contract promise. **gap** means something is untested or
missing. **standard** means a departure from a coding, commenting or test standard.

## Findings

### V1: defect: the region walk is quadratic in nesting depth, so "Work is linear in the page" is false
- Where: `src/scan.ts:95-131`. `here()` runs `region.find` over the whole stack (line 99). `open()` scans the stack from
  the top for a same-named entry (lines 123-129). `close()` scans the same way (lines 104-111).
- Evidence: `scanPage("<nav>".repeat(n) + "<div>".repeat(n))` took 2.0 s at n=20,000, 9.0 s at n=40,000 and 35.9 s at
  n=80,000, on a page of about 0.8 MB. The page bound is 40 MiB. Furniture opened by a role
  (`<span role=navigation>` × n, then `</div>` × n) behaves the same way: 30 s at n=80,000. `<nav>` × n followed by
  links grows the same way.
- Breaks: contract.ts:129 ("Work is linear in the page"); kr2j97 (an adversary's page can exhaust an invocation's CPU).
  `test/linear.test.ts` covers unclosed tags and quotes, but not deep nesting.

### V2: defect: a `<head` inside an attribute value puts the label and the content security policy inside that value
- Where: `src/companion.ts:423-425`. The regex `/<head\b/i` searches the raw text, and the label is inserted after the
  next `>`.
- Evidence: `<html data-x="<head>"><head>…` produces `<html data-x="<head>\n<!-- civicsmith:derived … -->\n<meta
  http-equiv="Content-Security-Policy" …>\n">`. The label and the policy become attribute text, so the companion is
  neither labeled nor confined. The same happens with a `<head` inside `<title>`, `<textarea>` or a comment that comes
  before the real head.
- Breaks: ydwpgt (derived and labeled), pnfpzw (every derived file says it is derived), and the finishCapture promise
  (contract.ts:621-627) of a label and a policy that let the companion reach nothing.

### V3: defect: a refreshing `<meta>` written with a character reference survives in the companion
- Where: `src/companion.ts:327`. `/http-equiv\s*=\s*["']?\s*refresh/i` reads the raw attribute text, not its decoded
  value.
- Evidence: `<meta http-equiv="&#x72;efresh" content="0;url=https://evil.example/">` is kept unchanged (p1.ts). A browser
  decodes the value to `refresh` and navigates away. The content security policy does not govern a meta refresh.
- Breaks: 08b9zg (no live link survives); contract.ts:622-623 ("a refreshing `<meta>` … removed").

### V4: defect: SVG animation can make a live link in the companion
- Where: `src/companion.ts:362-416`. Only `href`, `src`, `poster`, `xlink:href` and `data` are rewritten
  (`URL_ATTRS`, line 345). Every other attribute is kept raw (line 414).
- Evidence: `<svg><a><animate attributeName="href" values="https://evil.example/"/>…</a></svg>` and `<set
  attributeName="href" to="https://evil.example/s"/>` pass through unchanged (p1.ts, p4.ts). The animation sets the
  `<a>`'s target to a live address when the page renders. The content security policy does not restrict top-level
  navigation.
- Breaks: 08b9zg; gh4hs4 (never left live).

### V5: defect: other address-carrying attributes stay live: `action`, `formaction`, `background`, `ping`, `cite`, `longdesc`
- Where: `src/companion.ts:345` (`URL_ATTRS`), with raw attributes kept at line 414.
- Evidence: `<body background="https://evil.example/bg.png"><form action="https://evil.example/f"><button
  formaction="https://evil.example/g">` and `<a ping="https://evil.example/p">` survive unchanged (p1.ts). Only the
  meta content security policy stands between them and the network, and V2 shows that policy can be defeated.
- Breaks: 08b9zg ("No live link survives in a render companion"); ydwpgt ("Every byte shown is verified against the
  record": a `background` image is not a captured part at all).

### V6: defect: a held `@import url(...)` inside a `<style>` element is rewritten to "unavailable"
- Where: `src/companion.ts:331-343`. The `cssUrls` pass first replaces `@import url("/a.css")` with
  `url("about:capture#<sha>")`. The `cssImports` pass then resolves `about:capture#<sha>`, which classifies as a refused
  scheme, so it becomes `about:capture#unavailable`.
- Evidence: `<style>@import url("/a.css"); @import "/b.css";</style>`. Both parts are fetched and held (records ok, with
  digests), but the companion reads `@import url("about:capture#unavailable"); @import
  url("about:capture#2222…")` (p3.ts).
- Breaks: contract.ts:623-624 ("every part reference replaced by `about:capture#<sha256>` of its held bytes"). No test
  covers an `@import` in a `<style>` element.

### V7: defect: the refused-scheme check is evaded by tabs, newlines, leading controls and unlisted schemes
- Where: `src/address.ts:24-27`. The check is `ref.toLowerCase().startsWith(s)` against a deny list, run before the URL
  parser strips tab, newline and leading C0 controls or spaces.
- Evidence: `classifyReference("java\tscript:alert(1)", …)`, `"java\nscript:…"`, `"\x01javascript:…"` and
  `"  data:x"` each return `{ ok: true, url: "javascript:alert(1)" | "data:x" }`. So do `gopher:`, `vbscript:`,
  `intent:` and `jar:` (p1.ts). Only the caller's fence stops these. A link classified this way becomes a `deferred`
  wrapper whose `readLinkWrapper` reads back `javascript:alert(1)`.
- Breaks: contract.ts:143 (`RefusedScheme`: "A scheme this package never fetches, such as `javascript:` or `data:`");
  kgrsqt. The fix is to classify the scheme of the parsed URL, ideally with an allow-list of `http:` and `https:`.

### V8: defect: attribute values are never decoded from character references, so the plan fetches addresses the page never named
- Where: `src/markup.ts:281-302` (`attrsOf`), used by `src/scan.ts:191` onward and by `src/plan.ts:516` (`classifyLink`).
- Evidence: `<img src="/a.png?x=1&amp;y=2">` asks the caller to fetch `https://example.org/a.png?x=1&amp;y=2` (p1.ts).
  The browser fetches `…?x=1&y=2`. Writing `&amp;` in a query is the normal, valid way to write HTML. Links are affected
  in the same way: `href="&#104;ttps://…"` is recorded as a relative address under the page.
- Breaks: dm07e0 (the captured supporting file is not the one the page used); 08b9zg ("no address is lost": the recorded
  address is not the one the page pointed at); the code's own rule (`src/scan.ts:20-21`) that an invented address is a
  fetch the page never named.

### V9: defect: a `<base href>` is ignored when references are resolved
- Where: `src/plan.ts:170-182` resolves every page reference `against: page.base`. `src/scan.ts:136-266` never reads
  `<base>`.
- Evidence: `<base href="https://cdn.example.net/"><img src="a.png">` fetches `https://example.org/docs/a.png`, but a
  browser shows `https://cdn.example.net/a.png` (p1.ts). Links are resolved against the wrong base in the same way. The
  companion drops `<base>` only to stop repointing (companion.ts:326), but the reading should still honor it.
- Breaks: dm07e0; 08b9zg (link addresses are recorded wrongly); contract.ts:329 ("each relative to the page's address
  `base`"), which is true to the code but not to the page.

### V10: defect: a quote inside an unquoted attribute value loses the tag, and its reference stays live
- Where: `src/markup.ts:62-92` (`tagScanner.walk`) treats every `"` or `'` as opening a quoted value, even in the middle
  of an unquoted value. HTML ends such a tag at the first `>`.
- Evidence: `<img src=a"b><a href="https://evil.example/">…<p title="x">`. The `<img>` is never seen as a tag: no
  reference is planned, and the companion keeps `<img src=a"b>` with its live relative address (p1.ts).
- Breaks: 08b9zg (a live address survives); dm07e0 (a part the page names is never considered or recorded).

### V11: gap: CSS references that are not a literal `url(` or `@import` are missed, both for capture and for rewriting
- Where: `src/markup.ts:209-246` (`cssUrls`, `cssImports`).
- Evidence: `background:\75 rl(https://example.org/bg.png)` (a CSS escape, which the CSS tokenizer reads as `url(`)
  and `image-set("https://example.org/i.png" 1x)` (bare strings) produce no step. The companion keeps both raw (p1.ts).
  `@\69mport` is missed in the same way.
- Breaks: ydwpgt; 08b9zg. The only remaining defence is the content security policy, which V2 can remove.

### V12: gap: content that is never rendered is read as references
- Where: `src/scan.ts:171-179, 202-263`. Only `<script>` and `<style>` text is skipped.
- Evidence: an `<img src>` inside `<template>`, `<noscript>`, `<title>` or `<textarea>` becomes an image reference and
  a fetch (p1.ts, p3.ts). The text of `<title>` and `<textarea>` is not markup, and the page never asks for those
  addresses.
- Breaks: contract.ts:126 ("Comments and the text of scripts and style elements are not markup"), whose intent is that
  text which is not markup names no part.

### V13: defect: a second reference to an address already taken up is not recorded, though the contract says it is
- Where: `src/plan.ts:268-274`. The code only rewrites the reference and `continue`s. The promise is at
  contract.ts:353-356: "recording on the way … every reference that is … a second reference to an address already taken
  up".
- Evidence: `test/plan.test.ts:151-158` asserts exactly one record for three references to `/x.png`, so the test holds
  the code's behaviour against the contract's wording.
- Breaks: the nextFetch contract promise. Either the contract or the code must change.

### V14: defect: one address can carry contradictory records
- Where: `src/plan.ts:262-274`. The policy is applied before deduplication, so a furniture reference to an address the
  body also names gets an `outside_the_document` record.
- Evidence: `<main><img src="/x.png"></main><nav><img src="/x.png"></nav>` gives records `[x.png ok]` and `[x.png false
  outside_the_document]`. The companion shows the `<nav>` image from the held digest (p3.ts). `counts.skipped` counts a
  part that was in fact fetched.
- Breaks: the code's own comment at line 268 ("One address is one fetch and one record"); the honesty of the counts
  (61jach, completeness stated as it is).

### V15: defect: IP addresses are compared as "same site" by their last two octets
- Where: `src/address.ts:83-91`.
- Evidence: `originOf("http://10.0.0.1/x", "192.168.0.1")` returns `{ origin: "same_site", approximate: true }`
  (p1.ts). A third party's script or image on an IP host that shares the page's last two octets is then fetched, against
  `fetchPolicy`. Separately, `originOf("mailto:a@b", null)` returns `same_host` with host `""`.
- Breaks: contract.ts:177-178 (the approximation is documented for a host's labels, not for IP literals); 6zw72x (the
  third-party boundary).

### V16: defect: a page's own `data-href` and `data-link` on a link outrank the recorded ones in the companion
- Where: `src/companion.ts:402-409`. The page's own attributes are kept, and ours are appended after them.
- Evidence: `<a data-href="https://innocent.example/" data-link="intra" href="https://evil.example/">` produces
  `<a data-href="https://innocent.example/" data-link="intra" data-link="deferred" data-href="https://evil.example/"
  href="about:link#…">` (p4.ts). A browser keeps the first of duplicate attributes, so a viewer reading `data-href` gets
  the page's forged address.
- Breaks: 08b9zg ("no address is lost" means the surface must say the true address); gh4hs4.

### V17: gap: the address of a `<link>` (canonical, alternate, next) is lost from the companion and from the link records
- Where: `src/companion.ts:411`. A `<link href>` is resolved as a part, so it becomes `about:capture#unavailable`. It is
  never classified as a link.
- Evidence: `<link rel="canonical" href="https://example.org/other">` produces `href="about:capture#unavailable"`, with
  no link record (p1.ts).
- Breaks: gh4hs4 (a page's assertion of connection is evidence and is never blanked); 08b9zg.

### V18: standard: the linearity tests depend on load
- Where: `test/linear.test.ts:21, 24-27, 51, 53-56, 58-59, 67`.
- What: they assert wall-clock ceilings (1000 ms, 1500 ms, 3000 ms) and timing ratios. On a loaded runner they fail
  without any defect, and their ceilings are too generous to catch V1 at the sizes they use.
- Breaks: 56px7a (no test depends on load). Linearity can be proven by a count instead, for example how many characters
  the scanners visit through an injected counter, or by comparing the work done on two sizes.

### V19: gap: some contract promises and refusal codes are untested
- `resumeCapture`'s `limit_invalid` refusal (contract.ts:403-407) is never exercised.
- `referencesOverBound`, and `complete` being false because of it (contract.ts:588-590; `src/plan.ts:302-305`), are
  never exercised.
- `settleFetch`'s `keep: false` for a reused part and for `too_large` is not asserted through `keep` itself. The test
  support ignores `keep` for reused parts.
- `<style>`'s `@import` in the companion (V6) is untested.
- The companion's hostile-markup cases (V2-V5, V10, V16) are untested. The one companion test asserts only on substrings
  of a benign page.
- The `cssDepth` limit at 0 or 1 is untested.
- Breaks: 2nzkzj (a contract promise is proven by a test); gjgwft.

### V20: standard: tests that prove a requirement do not cite it
- Where:
  - `test/plan.test.ts:63` and `:383` prove that a failed part is recorded as failed, but cite nothing (mqs8ht).
  - `test/companion.test.ts:64-89` proves that the manifest says the file is derived (pnfpzw), but cites only ydwpgt.
  - No test cites gh4hs4, though `test/companion.test.ts:103` proves that links are never blanked.
  - `test/companion.test.ts:91` (srcset narrowing) and `:219` cite nothing.
- Breaks: c5whws and jjnbmj (a test cites the requirement it proves).
