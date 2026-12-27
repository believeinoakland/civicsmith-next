# 971, last mends (770fcd494..62194af67): reading

Verdict: not yet. Three mends, a line or a few each, all in `packages/found/formats/src/files/scan.ts`. All were tried together in a copy outside the repository: 64 of 64 pass in text, html* and mail* tests; no hostile text passed the thresholds after them. The branch itself was not changed, and `pnpm check` was not run.

## Must be mended

1. **BinHex costs seconds (scan.ts:704).** `(?:[!-r]{40,80}(?:\s|\\[nr])+){5}`: the class holds `\` and `n`, so a written `\n` is read as digits or as a line end.
   Input: `(This file must be converted with BinHex` + 64 `:` + 103 times `\n` (backslash, n) + `~`, repeated 33 times = 10 KB: 3.6 s, about 110 ms a mark, so some 36 s at 100 KB (reckoned). Before these mends it took 24.8 s; the mend is only partial.
   Mend: `(?:(?:[!-[\]-r]|\\"){40,80}(?:\s|\\[nr])+){5}`. With it, under 0.15 s at 10 KB and 100 KB.
2. **A deleted file in a Git patch says none (scan.ts:96, 667).** `git diff --binary` of a removed 3,000-byte file writes `literal 0`, a line, an empty line, then `literal 3000` with the whole file. Only the first size is read. Out: nothing. The same where a file is replaced by one under 256 bytes. The contract says a binary file in a patch is told.
   Mend: let the mark run on over up to 8 short lines to the second `literal|delta N`, and judge by any size of LEAST or more (diff below). Both then give `embedded-file`.
3. **An abbreviated example in a README or API page is `unread` (scan.ts:26, 491 `breaksOff`).** `MORE` takes a rule of dashes, a checksum or a long path for more digits.
   Inputs: `{"url":"data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD..."}` and then 60 dashes; `{"file":"data:application/pdf;base64,JVBERi0xLjQK...","sha256":"<64 hex>"}`. Out: `unread` as text, html and json. At 770fcd494: nothing, or only the picture.
   Mend: `MORE = /^(?!\.\.|…|\\u2026|&hellip;)[^]*?(?!([-_/+])\1{7})[a-z0-9+/_-]{40}/i`. All of these then say nothing new. An example with no ellipsis and a checksum after it is still `unread`.

## Tried diff

```diff
26c26
< const MORE = /[a-z0-9+/_-]{40}/i;
---
> const MORE = /^(?!\.\.|…|\\u2026|&hellip;)[^]*?(?!([-_/+])\1{7})[a-z0-9+/_-]{40}/i;
91c91
<   "(?<![^\\n])0{4,16}:?[ \\t]+(?:[0-9a-f]{2,8}(?:[ \\t-]{1,3}|(?=\\r?\\n))){8}[^\\n]{0,160}\\n0{2,14}[12]0:?[ \\t]";
---
>   "(?<![^\\n>])0{4,16}:?[ \\t]+(?:[0-9a-f]{2,8}(?:[ \\t-]{1,3}|(?=\\r?\\n))){8}[^\\n]{0,160}\\n0{2,14}[12]0:?[ \\t]";
96c96
<   `GIT binary patch(?:\\r?\\n|\\\\r\\\\n|\\\\n)(?:literal|delta) \\d{1,12}|<~(?=[!-uz]{60})|${DUMP}|` +
---
>   `GIT binary patch(?:\\r?\\n|\\\\r\\\\n|\\\\n)(?:literal|delta) \\d{1,12}(?:(?:\\r?\\n|\\\\r\\\\n|\\\\n)[^\\r\\n\\\\]{1,99}){0,8}(?:(?:\\r?\\n|\\\\r\\\\n|\\\\n){2}(?:literal|delta) \\d{1,12})?|<~(?=[!-uz]{60})|${DUMP}|` +
667,668c667,668
<       if (Number(/\d+$/.exec(mark)?.[0]) >= LEAST)
<         this.tellAt(mark.includes("literal") ? "embedded-file" : "unread", index);
---
>       const big = Array.from(mark.matchAll(/(literal|delta) (\d+)/g)).filter((m) => Number(m[2]) >= LEAST);
>       if (big.length > 0) this.tellAt(big.some((m) => m[1] === "literal") ? "embedded-file" : "unread", index);
704c704
<       : /^[^:]{0,64}:(?:\s|\\[nr])*(?:[!-r]{40,80}(?:\s|\\[nr])+){5}/.test(near);
---
>       : /^[^:]{0,64}:(?:\s|\\[nr])*(?:(?:[!-[\]-r]|\\"){40,80}(?:\s|\\[nr])+){5}/.test(near);
```
(The `[^\n>]` in the line of `DUMP` is the smaller matter below.)

## Description

- "Every regular expression of this change was gone over for repetition that can be read in two ways" doesn't hold for BinHex (1), and "No fault is known" must wait for the three.
- "a binary file in a patch of Git's" is not true of a deleted one until (2).
- The rest that I compared with the code agrees. Its own timings and checks were not repeated.

## Smaller

- A printed file is told only from a line's beginning: `<pre>00000000: …` (mend: `(?<![^\n>])` in `DUMP`, tried), one indented or quoted in Markdown, or in a JSON string gives nothing. Nor do `od -A d`, `od -c`, `xxd -c 32`. The contract names `xxd`, `hexdump`, `od` without these limits; a phrase there would do.
- `[0, 0, 2, 0]` in `BEGINNINGS` (kinds.ts) is only `AAACA` in base64: a line of a file that begins so splits it. PIL's `ImageFont.py` now gives a second, false picture.
- A list of numbers beginning `0,0,1,0,1,0` or `0,0,2,0,1,0` is stated as a picture, where 770fcd494 said nothing.

## What was run

- About 50 repeated shapes against the scan, as text, html and json, at 10 KB and 100 KB; all but BinHex also at 1 MB; and `showsWords`, `hasSentence`, `lettersIn`, `judged`, `areBytes`. Only BinHex was slow (thresholds: 0.15 s to 100 KB, 0.7 s at 1 MB); nothing threw or looped.
- 11,855 files of installed packages, the system and this repository, against 770fcd494: one differs (`ImageFont.py`), none took over 0.4 s.
- `xxd` and `hexdump` are not installed: their output was imitated by a script; `od`, `git`, `base64` and Python were real.
