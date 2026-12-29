# `intake/file-safety`: report on the code

22 December 2026, branch `claude/s-file-safety`. Written to the contract as merged. The old `file-safety` (`bio-plane/src/file-safety`, 230 KB) was read for its edge cases, its figures and the platform's limits; little of it was lifted, since it judged by digest, let reading go on without a scan, and kept words.

**Done.** Every item of the contract is bound: whether a file is in use, worked out each time from its notes and holds; the feed and the flags when that changes; the gated reads; notes, holds, their release and its taking back; findings carried between documents; the threat grade; originals; safe views, of a file waiting in the inbox too; deeper checks, sandboxes and safe copies; the team's tools; the scanner's state and signatures; the hourly figures; the five kinds of item; the six consumers; forgetting a document. The spine is in the package's `CLAUDE.md`.

## Contract changes

| Item | Change | Why | Users |
|---|---|---|---|
| `startFileSafety` | the refusal's detail is `{ package, packageCode }`, no longer `{ package, code }` | a detail named `code` meets the refusal's own `code`, so no value has the type; `intake/capture` has the same name | none: only the composition root will call it |
| `FILE_SAFETY_READINGS` | new | notes and holds are exported, and the export asks a reading of every table that travels | none yet: the composition root registers it with the export, as capture's |

`AskOf` needed nothing: it is `intake/capture`'s `MayOpen["ask"]`, so it follows item 357 (c) and the handing on. Tested: once the holder has left, a project's owner may not send the material, and is told "nobody".

## Tests

**112 cases** in workerd, over the real `intake/capture`, provenance, record and kernel, with a scanner of the cases' own; 7 in plain Node. They cover every item and every refusal code of the contract, but for what is under "Not tested".

Old tests: 30 files, 145 tests, none run on the old code. *Kept, their behavior proved here again* (about 85 tests): `scan`, `deeper`, `open`, `grade`, `tools`, `view`, `text-view`, `r11-paging`, `r12-render-classes`, `r55-bounded`, `r54-encrypted` (but for its fourth), `r56-structure`, `signatures`, `mirror`, `wakes`, `absent`, `g44-large`, `fail-closed`, `r39-*`, and of `rows` those on what reaches the scanner, a purge and finding names. *Dropped* (about 60): `declared-ops`, `r1-registrar`, `r52-one-pass`, `r53-reading` (the overturned rule), `r57-bounds`, `r58-bounds`, `r59-release`, `fixtures`, everything on refusal numbers, words, module lists and listeners.

*Not tested:* `files_unavailable` of the reads that only pass on what the storage answers; and a view or a copy put again while its loose bytes are being removed (`clearLoose`), which needs two runs to meet within one call to the bucket.

Run at the end of the fixes: 127 passed (112 in workerd, 7 in Node, 8 for the files). `biome check` is clean, and the packages that depend on this one type-check. Every citation's title was compared with the canon; `sppjdb` had been retitled since, and is rewritten.

## Notices taken

`nev7jv25a` (`2kmeh7`), `nhq2dwyt2` (`FileStore`) and `nkcst5gvm` (`m7q03v`) ask nothing of this code. `n7rem5rg5` (`72kdx3`), `nvrhdbzt1` (`f36f29`) and `n08699emn` (`NotTheReceiver`) are met, and tested: who holds the material, outside companies, the weekly scan, a check asked for while it was open.

## Decided here, each with its tradeoff

1. **A file's structure is looked at before it is scanned,** so one that needs a password is not in use for a moment first. *Against:* the scan waits for that look.
2. **Work past its wait (8 seconds; 5 where a member opens a file) goes on and is held by the handle,** joined by whoever asks for the same; its end arms the alarm, and a claim of 20 minutes covers an object that ends. There is no `waitUntil` to hand it to (`kr2j97`). *Against:* a scan cut off is asked for again 20 minutes later.
3. **A finding is carried on by looking for what is owed, not by an event.** Capture arms the alarm for its own consumers alone, so after a document is opened a finding reaches the other at the next firing or request (`heal`), not in the same call. *Against:* a short time in which the open one is still in use.
4. **Notes and holds are not append-only tables, though rows of notes are only added:** a document is forgotten in capture's transaction, which has no answer of the hold's check to give the store's `expunge`. Capture leaves the tombstone. *Against:* the store does not enforce it.
5. **Overturned on 23 December 2026** (`s-file-safety2-port.md`): a page the team's copy fetched is judged by its source alone. It was: a web page with a script, and any markup that runs one, is "active content".
6. **Overturned on 23 December 2026** (`s-file-safety2-port.md`): pictures are judged by their source alone, and the structure of an RTF and of a mail is checked. It was: a GIF, a WebP, an RTF and a mail are high.
7. **A PDF that opens without a password but is encrypted reads as "not all of it could be read",** since its scripts can't be; whether it asks for a password is the scanner's to say.
8. **A PDF with a ZIP joined to its end is not read whole** (the old rule).
9. **Macros are flagged by the structure check only where their names suggest they reach out, or they couldn't be read** (the old rule; `7e07pa`). They are always in the grade.
10. **Every address of a fetch counts:** the document's own and the one its bytes came from. A fetch is from an unlisted address only where both are. Addresses are kept as digests, so one cut back (`pv4be6`) is whole nowhere here.
11. **Budgets count the calls for files and addresses alone,** not tests, lists or hourly figures.
12. **A copy whose tool's budget was spent since the ask reads `no_longer_on`:** the contract has no code of its own for it.
13. **A safe copy holds 50 MB at most;** it comes with no digest, so it is held whole. A view is put in parts.
14. **Weights the contract leaves open:** a deeper check and a tool's test are observations, a safe copy machinery, all three with an effect outside; adding and removing a tool are reversible.
15. **A generic tool's sharing has no maker's words to quote,** so `said` is empty there.
16. **A picture that can't be decoded is `not_drawable`, `conversion-failed`:** the causes are the scanner's own, and none is of a picture.
17. **Tried again:** a scan after 5 minutes, then twice as long each time up to an hour; each hour where there is no scanner; a view or a copy five times, then given up.

## Questions

None for Bob. *Technical,* followed meanwhile as recommended:
- **`n8zqgv` against `pnt2q9` in one queue.** The contract has a file never scanned go before every scan again, however late that one is; `n8zqgv` says that what waited over a week past its time goes first. *Recommend:* the contract, and a line in `n8zqgv` that a first scan outranks it, since the other file is in use meanwhile.
- **Decision 5** is overturned; nothing is left to tell Bob.

## Left for others

- **The composition root:** give `useReader` to the record, `captureReader` to `substrate/analysis`, `forgetWaiting` to `intake/sources`; fill `registerWaitingFiles`; name this package among capture's `forgetters`; register `FILE_SAFETY_READINGS`; bind `TOOL_KEY` and `FILE_SAFETY_ITEMS`.
- **The edge:** words for the codes, and originals given as files to save.

## Fixes

From `file-safety-verify.md`, 22 December 2026. Each has a test that would have caught it, but where said. No contract item changed.

| Finding | Outcome | Why |
|---|---|---|
| V1 | fixed | A note, a hold, a submission, an address and a tool's use are written only while the file is held. A tool is also sent nothing once the document has gone: with its limit gone too, limited material would have read as open. |
| V2 | fixed | Every look that finds other bytes withdraws the file in the transaction of its note, as a rebuild does. The built-in scanner looks again within a day, whoever found it. |
| V3 | fixed | `openOriginal`, `readForUse` and `captureReader` judge again after their last wait. |
| V4 | fixed | A look is begun when it is sent, and always after the holds that stand then, though the clock has not moved. Two old cases had a second engine that was clean in the same run; it now gives no verdict there, their assertions unchanged. |
| V5 | fixed | The scanners and sandboxes of every file keep a week of their own (`tools_due`), claimed before and ended after; a scan tried again, or made for an opening, does not begin it anew. |
| V6 | fixed | What a view made here reads whole is held to the digest; of bytes known altered, only a view made before is shown. A text longer than a view (1 MiB read) is not read whole, so only its scan finds that. |
| V7 | fixed | It reads as not begun once the file is itself again, and is made when asked. |
| V8 | fixed, one half rejected | `since` is when the first of the unbroken run of the same cause was noted. An undecided file still gains a note at each try: the contract lets only one *not scanned* for the same reason add none. |
| V9 | fixed | Asked for while any file that waits was last not scanned for want of signatures, whatever was noted of others. |
| V10 | fixed | `src/markup.ts` reads references and escapes and finds all six, and an address in `srcdoc`, after a `>` in quotes, or in a definition's own address. Its time is in proportion to the file, whatever that holds. |
| V11 | fixed, one half rejected | Only a look begun after the bytes were found altered takes that back, and none does for a file capture gave as not sound. `useOf` and the reads see an arrival not yet taken up; `useReader` can't, since its contract has it read this package's own tables alone. |
| V12 | fixed, one half rejected | Work that ends late arms the alarm. No `waitUntil`: the object that holds the record stays alive with its pending work, as was decided for `kernel/scheduler` (its V7), and the claim covers one that fails. |
| V13 | fixed | Where the bytes are not given for the look at the structure, the file is not scanned either; it reads `file_unreadable`, and both are tried again. |
| V14 | fixed | The rule holds for looks at a copy too. |
| V15 | fixed | Noted as a sandbox. |
| V16 | fixed | Another size marks the file altered. As capture is now, its `size` answers the size it recorded, so this can't arise yet. |
| V17 | fixed | A position is the instant and the id of the last item, which needs nothing to be there still. Items come by when each began. |
| V18 | fixed | Each code named has its case, and so do the three situations. |

The cases' clock was also mended: a wait of seconds could end before a file was unpacked on a loaded machine. It now stands still while a stream or a digest is under way.

## Landing (22 December 2026)
`main` was merged in with no conflict. `intake/fetch` had changed how it is started: it now takes the team's own network and the team's browser, and no secrets. The cases' world is started so, with the team's browser that `intake/sources` uses in its cases; no line of the package's code changed. The whole tree type-checks. Only this package's tests were run, since its world had changed: 127 pass. `ci` runs the rest.

No package owes this one a small change that could be made here. What is under "Left for others" waits for the composition root and the edge, which are not built.

**Notices,** each read, all closed with this pull request. To those above are added: `n3hfcgk9k` (`y830vm`, the default evidence bar), `nvw2ae1a6` (`zfxwwe`, leaving a project; `AskOf` is `intake/capture`'s own answer), `nrvat55sv` (`sppjdb`, cited by its title now; the file scanner's part is unchanged) and `nr2t17mn9` (`CallContext`, which gained `browserHints`, not read here). None asks anything of this code.

Nothing here is Bob's to answer.

## Text for harvest map §6
Corrected on 23 December 2026 after the discussion session read it (`s-file-safety2-port.md`).

Recorded, condensed, as item 390.

> **How a captured file is judged fit to use, as built** (22 and 23 December 2026, decided by the session under Bob's delegation, items 208 and 243, but for (a) and the picture half of (b), which carry out what Bob approved on 7 October 2026: K1928, Q1, "yes except archives"; `../engineering/slices/port/file-safety-port.md` and `s-file-safety2-port.md`, which hold every other point with its tradeoff). (a) *A web page that the team's copy fetched is judged by its source alone,* so it is low with or without a script or something from another host, if nothing else makes it high (`ggtd9f`, which had lost this and has it back). A page that anyone brought in is high, and the script is named. *Tradeoff:* a fetched page that runs something opens in one step; what it holds is still noted. (b) *A picture that the team's copy fetched is judged the same way, whatever its kind;* nothing looks into one except an SVG, which is looked into as XML; its note says so, and a deeper check of it never ends clean. *By the session, not Bob:* rich text and mail are looked into, a mail's own words among them, and are low only where nothing in them could act and all of it was read. *Tradeoff:* what acts is told from a file's words and headers, so a trick neither knows of is the scanner's to find; and a mail whose words show a picture from another host is high, as most newsletters are. (c) *A file never scanned goes before every scan again, however late that one is.* What has waited longer than its own cadence otherwise goes first; a first scan outranks it, since nobody can use the file until then, while the other stays in use (`n8zqgv`, reworded). *Tradeoff:* while many files arrive, the weekly scans may slip without limit, though Bob's K1888 (4) agreed to a "weekly re-scan" (this is the session's decision, open for Bob to overturn), and what older signatures missed stays unfound for longer. (d) *A file's structure is looked at before it is scanned,* so one that needs a password is never in use for a moment. *Tradeoff:* the scan waits for that look. (e) *A finding is carried to another document of the same file only where every reader of that other may see the one it was made for,* and at the next firing or request, not in the same call. Where that is not so, nothing is carried and nothing tells. *Tradeoff:* the other is still in use for a short time, or, where nothing is carried, until its own scans find the same. (f) *Notes and holds are not append-only tables, though notes are only added,* since a document is forgotten in capture's own transaction. *Tradeoff:* the store does not enforce it. (g) *Work past its wait goes on, held by the handle, with a claim of 20 minutes.* *Tradeoff:* a scan cut off is asked for again 20 minutes later. (h) *Budgets count the calls about files and addresses alone,* not a tool's tests, lists or hourly figures. *Tradeoff:* a team that sets its budget at a paid plan's limit can overrun that plan, and the screen that asks for the budget says so. (i) *A safe copy holds 50 MB at most.* It is the copy that is held to this, not the original. *Tradeoff:* a file whose copy would be larger has none.
