# found/recognisers: blind verification

Checks: `pnpm turbo run typecheck test --filter=...@civicsmith/found-recognisers` passes (97 tests, 6 tasks); `pnpm exec biome check packages/found/recognisers` is clean. Probe scripts are in the verifier's scratchpad (`p1.ts` to `p8.ts`); every number below was measured with Node 22.

Paths are relative to `packages/found/recognisers/`.

## V1 (defect): a page's digests do work that grows with the square of the page's size, with no limit
- Where: `src/stack/handlers.ts:63-65`, `:72`, `:91` (WebForms rules `<input[^>]*...` and boundary `<main\b[^>]*>([\s\S]*)<\/main>`), applied by `src/stack/digests.ts:401-405`, which counts no work and has no stated limit.
- Evidence: `digests` under `aspnet_webforms` takes 6.7 s on 140 KB of `<input ` (no `>`), 27.8 s on 280 KB and 107 s on 560 KB. `<main>` repeated takes 27 s on 480 KB. `assessChange` on two 210 KB captures, with only a spoofed `x-powered-by: ASP.NET` header (stack only likely), takes 31 s to answer `undetermined/stack_not_certain`.
- Breaks: the package brief (inputs are untrusted; bound sizes with stated limits), and 56px7a (load on a copy never causes an error). `src/stack/scan.ts:1-4` records the same failure (18 s) and fixes it only for identification.

## V2 (defect): layers 2 and 3 do the costly work before the cheap test that could settle them
- Where: `src/stack/digests.ts:444-456` (`compare`).
- Evidence: both captures are decoded and every normalising rule runs before the identity hashes are compared and before the `confidence !== "certain"` test. Identical bytes, and every capture whose stack is short of certain, still pay for the full normalisation (V1's 31 s for an `undetermined` answer).
- Breaks: h3c4k6 / f39rqx (each layer is cheap next to the one after it and may settle the question).

## V3 (defect): WordPress is called certain from paths anywhere in the text, and a change of substance is then confirmed as "restyled"
- Where: `src/stack/scan.ts:97-112` and `:262-268` (markers matched anywhere in the text, prose included, not only in this site's own asset references); `src/stack/handlers.ts:172` (any two markers give certain).
- Evidence: a page that is not WordPress but shows two images hosted elsewhere (`https://partner.example/wp-content/...`, `.../wp-includes/...`) and has a teaser `<article>` is identified as `wordpress/certain`. With an address ending `/2024/05/...`, a change from "The hearing is on 3 June." to "The hearing is CANCELLED." outside the `<article>` gives `restyled / only_surroundings`, with a `same_substance` confirmation. A plain-text advisory that mentions "/wp-content/ and /wp-includes/" is also identified as `wordpress/certain`.
- Breaks: yrvfxq (certain means a signal only this thing produces), t5wfrr, and 2x3pt2 / jv4qyf (a false confirmation is stored as evidence).

## V4 (defect): a generator element is called WordPress if its content merely contains the word
- Where: `src/stack/scan.ts:253` (`value.includes("WordPress")`), and `src/stack/handlers.ts:172` (a generator alone gives certain).
- Evidence: `<meta name="generator" content="Hugo; not WordPress">` gives `wordpress/certain`. A change in `<nav>` is then reported as `restyled`.
- Breaks: yrvfxq, t5wfrr.

## V5 (defect): the change assessment reads every capture as UTF-8, whatever the declared encoding or byte-order mark
- Where: `src/assess.ts:33` and `:173` (`fromUtf8(bytesOf(...))`), while `digests` (`src/stack/digests.ts:375-380`) decodes by the declared charset and the BOM.
- Evidence: a WordPress article in UTF-16LE with a BOM is identified as `conservative/none` (`no_handler_recognised`). The same page in UTF-8 is `wordpress/certain` (`restyled` against `changed`). A windows-1252 capture reaches the content type's detect and parse with U+FFFD in place of every non-ASCII character.
- Breaks: the contract's `PageContext` (the caller's `charset` and headers are part of what is known of the page) and the `assessChange` promise that the stack is identified for the page; dr9exe (the reader runs over the text the format entry produces). It also makes layer 1 and layers 2 and 3 judge different texts.

## V6 (defect): the producer's undetermined count is trusted unchecked, so a mostly undecoded text is read as a full decode
- Where: `src/readtext.ts:179-183` (any `typeof === "number"` is accepted, NaN, negatives and Infinity included).
- Evidence: `{ document: "ab", undetermined: [{ count: 5000 }], counts: { undetermined: NaN } }` gives `determined: true, partial: false, why: "full_decode"`. With `-1e9` the result is the same, and `undetermined: -1000000000` is reported. With `5000` it is correctly `mostly_undetermined`.
- Breaks: z4kz1j (outside data is checked where it enters); the `readText` and `NotReadWhy` promises (a reading over text nobody decoded is never produced).

## V7 (defect): the grade a member should look at is still named "event"
- Where: `contract.ts:500` (`Significance = "event" | "notice" | "routine"`), `contract.ts:523`, and `src/events.ts:215-241`, `:264`.
- Evidence: the canon entry's latest change (harvest map §6 item 176) says "'event' means only a happening in the world, and its internal uses are renamed (significant, change kinds, queue changes)". The title is now "graded once as significant, a notice or routine". The contract still grades with `"event"`, and the `ChangeEvent` / `eventCatalogue` / `event()` names carry the retired sense.
- Breaks: w40nt5, j44fan.

## V8 (gap): the work of comparing entities grows with the square of their number, and a calendar's number of meetings has no limit
- Where: `src/content/entities.ts:71-73` (`intactCount`: `filter` × `some`); the calendar's parse sets no limit on entities.
- Evidence: a calendar `assess` takes 97 ms for 5,000 meetings and 1,075 ms for 20,000 (4 times the meetings, 11 times the time). The staff directory takes 1.1 s at its own limit of 10,000 entries.
- Breaks: the brief's stated limits on untrusted input, and 56px7a.

## V9 (gap): many refusal and why codes are never tested by name, and the oracle drops every `why`
- Where: `test/oracle.test.ts:41-48` and `test/oracle/record.mjs` (`/why$/i` keys dropped); `test/*.test.ts`.
- Evidence: no test names `ChangeWhy` `shell_captured`, `same_bytes`, `only_machinery`, `only_surroundings`, `type_undecided`, `type_assessed` or `not_compared` (only verdicts are asserted). The same holds for `DetectWhy` `no_series_line`; `AssessmentWhy` `substance_changed_undescribed`, `calendar_unchanged`, `agenda_unread`, `agenda_unchanged`, `minutes_unread`, `minutes_unchanged`, `report_unread`, `report_changes_and_recommendation`, `report_unchanged`, `instrument_unread`, `policy_unchanged`, `directory_unread` and `directory_unchanged`; `TemporalWhy` `meeting_upcoming`; `SectionsWhy` `no_code_heading` and `no_code_forms`; `HeaderFieldWhy` `no_date_beside`, `nothing_beside` and `no_series_named`; `HeaderWhy` `no_series_or_labels`, `no_block` and `no_block_in_scan`; `ResponsibilityUnread` `action_unbounded` and `table_no_action`; and the signal `addresses_at_one_domain_cut`. No test covers misrecognition on adversarial input (V3, V4), the digests' work (V1) or a non-UTF-8 `assessChange` (V5).
- Breaks: 2nzkzj (each contract promise is proved), xh1y8s (codes are contract items), gjgwft.

## V10 (gap): English document words are fixed in code, not taken from the view
- Where: `src/content/types/meeting-agenda.ts:25`, `:30`, `:87` ("Roll Call") and `:126` (`Subject:`/`From:`); `src/content/types/meeting-minutes.ts:17` and `:175`; `src/content/types/meeting-calendar.ts:132`; `src/content/sections.ts:191` (`SECTION`); `src/content/types/staff-report.ts:48`ff. They are justified in `src/content/vocab.ts:1-3` as "what any jurisdiction's documents share".
- Evidence: these are words a jurisdiction's clerks and staff write. A non-English jurisdiction, or one whose clerks write "Order of Business" or "Attendance", is not recognized, and a profile cannot fix that.
- Breaks: kgbb6h ("takes that vocabulary from the active jurisdiction profiles, never from code"). Decide, or raise to architecture whether such shared words are exempt.

## V11 (standard): the contract is not one short file, and it restates limits held elsewhere
- Where: `contract.ts` (1,347 lines); `contract.ts:1167-1172` (`classifyLimits` written as literals `2 * 1024 * 1024`, `256 * 1024` and `4`, which duplicate `src/content/view.ts:186`, `src/content/registry.ts:30` and `:33`, rather than being bound from them).
- Breaks: pg6v0z; the layout rule that `contract.ts` binds implementations from `src/`. A change to `registry.ts` silently diverges from the contract's stated limits.

## V12 (standard): codes without their own doc comment
- Where: `contract.ts:639-662` (`agenda_changes`, `agenda_unchanged`, `minutes_changes`, `minutes_unchanged`, `report_changes`, `report_unchanged`, `instrument_changes`, `instrument_unchanged`, `policy_changes`, `policy_unchanged`, `directory_changes`, `directory_unchanged`); `:1256-1273` (`TrailNote`: none documented); `:1253` (`Layer`); `:266-276` (`PageMark`); `:217` (`detect_threw`); `:715` (`no_key`, `no_detect`); `:1068` (`no_party_numbering`, `action_unbounded`, `table_no_action`); `:1230` (`no_reader` and `reader_threw` described together in the item's comment).
- Breaks: xh1y8s (each code's meaning is a doc comment on that code's own declaration).

## V13 (standard): codes that are not lower-case, and human-readable references built in a foundation
- Where: `src/stack/handlers.ts:16` (`"THIRD_PARTY"`, `"OUTSIDE_THE_DOCUMENT"`, `"COLLAPSED_SRCSET_FAMILY"`); `src/readtext.ts:24` (`` `p.${page + 1}` ``) and `:28` (`` `¶${para + 1}` ``), the "human form" of a reference.
- Breaks: vg78jc (codes are lower-case strings); 19f91f and 6dcx6m (no words in the foundations; words are bound at the edge).

## V14 (standard): old ids, process and old-code tooling brought into the package
- Where: `test/fixtures.ts:336-337` and `test/oracle.test.ts:17-18`, `:90-91` (`FW18`, `FW20`, `fw18:`/`fw20:` case ids); the `note` fields of `test/fixtures/fw18-doctypes.json` ("FW-18 ... bio-plane/src/pdfstructure.mjs ... 2026-09-15"), `fw20-staff-directory.json` ("FW-20, 2026-09-23 ... bio-plane/scripts/..."), `codifier-answers.json` ("doctypes R17"), `policies*.json` ("doctypes R35, T36-4", "DOCTYPES #2/#3"); `test/oracle.test.ts:1` ("The port's oracle ... recorded from the old module"); `test/oracle/record.mjs` (untyped JavaScript that imports the old repository, `CIVICSMITH_COPY`); `src/stack/digests.ts:289` (placeholder `BIO-NORMALISED`, the old product's name).
- Breaks: 253mer and pz5jfw (no old ids or process); z4kz1j (product packages are strict TypeScript); the brief (nothing the contract excludes). The placeholder enters every digest, so renaming it is a recorded choice, not a silent edit.

## V15 (standard): tests cite entries they do not prove
- Where: `test/pipeline.test.ts:501` (qna2sa, a decoding choice, sits above a test of glyph counting and size refusal; qna2sa is not among this package's keys); `test/bounded.test.ts:110` (kr2j97, Workers safety, sits above a work-counting test); `test/types.test.ts:309` (kr2j97, above a test that the calendar's connection reads the caller's time; this one is apt).
- Breaks: c5whws, jjnbmj.
