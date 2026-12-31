# `slice/seal-format`: the port

22 December 2026, branch `claude/slice-seal-format`. Every item of the contract is bound. The package is pure and imports only `kernel/grammar` and `found/signatures`. Its 33 tests pass, it type-checks, and Biome is clean.

## Needs the coordinator first: the branch carries files of `claude/below3`

Reading the instant a token states needs `timestampInstant`, and binding a token by its own imprint needs the corrected `parseTimestampResponse`. Both are in `found/signatures` on `claude/below3`, which is not merged. The branch's first commit takes `packages/found/signatures` from there exactly as it stands (`aa26642`) and nothing else of that branch; I changed nothing in it and did not rerun its tests, which that branch reports as passing.

- **Merge `claude/below3` first.** The files are then the same on both sides, and this pull request shows only its own package.
- **If this one merges first,** it brings in that package's changes, without the rest of `below3`. Its contract is used by those of `intake/fetch`, `slice/case-document`, `slice/publication`, `slice/public-read` and `tool/case-checker`. The report of `below3` says the whole tree type-checks with it; I did not check that here.
- If `below3` changes that folder again before it merges, take it again here.

## What was done

| File | Holds |
|---|---|
| `src/week.ts` | The week by ISO 8601: its name, its span, reading one back |
| `src/format.ts` | The format's name and its fixed numbers |
| `src/digests.ts` | Every digest, the climb to a root, the week's statement |
| `src/opening.ts` | An opening's text, written and read, with the path of the first bad field |
| `src/check.ts` | What in an opening does not agree |
| `src/base64.ts` | Base64, since the package compiles without the platform's types |
| `src/specification.ts` | The published specification |

## Tests

- **Kept, by behaviour (3 of the 13 in the old `seals.test.mjs`):** the opening checked by a stranger with each part altered (R18), the padded tree (the half of one R14 test that is about form), and that only an opening's own fields are published (the half of one R17 test). None could be lifted: the lines, trees, tags and token all changed.
- **Dropped here:** the other ten, on sealing, timestamping and opening, are `slice/network`'s. In R18, the case of a week with no timestamp has no counterpart: such a week is not opened. The label test for the old `civicos-` names (`labels.test.mjs`, R17 R14): no copy carries any.
- **The suite (33):** weeks 5, digests 6, opening 10, check 8, specification 4. Every refusal and fault code has a test. Those `network-port.md` says the build owes for the form are there: weeks at a year's turn, trees of one shape for one line and many, an opening altered in each field, a text that is not one, another slug, and each case of `opening_malformed`.
- The digests are judged against `node:crypto`. A token made by openssl is pinned over the test's week. The specification is judged by running its own commands with openssl and climbing its trees without the package's code.

## Contract changes

Comments only; no signature changed, so no user has code to change. Users of the contract: `slice/network` and `slice/public-read`. `tool/case-checker` is to import it.

| Item | Change | Reason |
|---|---|---|
| `weekOf` | an instant in a week not wholly within the years 0000 to 9999 is a defect and throws | such a week's name or span cannot be written as an `Instant` |
| `WeekMalformed` | covers such a week, `9999-W52` | `weekSpan` could not answer for it |

## Notices

Taken: `nkhgjk92k` (the package's own entry, `2bq4zc`). The coordinator closes it with the merge. The one open on `found/signatures`, `np42evc26`, is met by the files from `below3`.

## Decisions, with tradeoffs

1. **A token is wrapped as the granted response it came in** before `found/signatures` judges what it is over, since its contract reads the imprint only of a whole response. *Cost:* a few lines that write DER. An item there that takes a token alone would remove them; it is not needed now.
2. **A token over another algorithm's digest `timestamp_differs`;** one followed by other bytes, or a whole response in its place, is `timestamp_unreadable`.
3. **`writeOpening` writes only the fields an opening has,** whatever else the value carries, so a closed line's salt or a count can't slip out. *Cost:* a new field must be added there by hand. A test catches one forgotten.
4. **The format is judged before the form.** Any JSON object without this format's name, or with none, is `opening_format_unknown`. *Cost:* an opening that lost its `format` is not called malformed.
5. **Fields are judged in the order the contract declares them,** then any field that doesn't belong; what two fields rule out together comes last. A text not in canonical form has no path, even where a field is wrong too. One nested deeper than an opening is named by the field that nests too deep, so that no text can exhaust the stack.
6. **Base64 has one spelling:** padded, no spaces, unused bits zero.
7. **An id is judged by its form,** and a case's by its prefix, as `slice/case-document` does: the kinds are declared by packages this one may not import. *Cost:* an id of a kind nobody declared is read.
8. **`service` is any text,** an empty one included. Nothing binds it.
9. **The specification's example digests are written out, not computed,** so a mistake in the code would show.

## Left to others

- `slice/network`: must not keep a token over `SEAL_TOKEN_BYTES`, since `readOpening` refuses its opening. `states` must be the instant the token states, to the millisecond, as `timestampInstant` gives it.
- `slice/public-read` and `tool/case-checker`: say what an opening does not prove. The specification says it in full, but `checkOpening` returns codes only.

## Questions

None for Bob, and no technical one left open.

## Fixes

From `seal-format-verify.md`: 7 findings, 7 fixed, none rejected. The package now has 37 tests, all passing. The specification's text was changed in place, since it has not been published yet.

| Finding | Result | Why |
|---|---|---|
| V1 | Fixed | New fault `timestamp_before_week_ended`, judged from the opening's own `week` and `states`, beside any fault of the token. The specification's step 4 compares them too. A fault and not a stated limit: both values are in the opening, so anyone can compare them, and no list of a week's work is whole before the week ends (`t3ek38`) |
| V2 | Fixed | The specification writes out the form of `case`, `record`, the project's id, `team`, `week`, `states` and `token` as regular expressions, and the greatest `edition`, `part` and `parts`. A test takes the expressions from the text and compares their verdicts with `readOpening`'s |
| V3 | Fixed | The project's id is read as `PROJ`, opaque, without a slug, as `kernel/authority` declares it. This replaces decision 7 for that field; a record's id is still of any kind |
| V4 | Fixed | Every text is compared with its canonical form, by a loop that does not recurse, so depth makes no difference. This replaces the last sentence of decision 5. *Cost:* the package walks canonical JSON itself, about 25 lines, since `canonicalJson` recurses |
| V5 | Fixed | `part` above `parts`, a repeated line and a repeated place are found in their turn, and the contract says what "first" means: declared order, then fields that don't belong. So `root` stays right for a stray `aaa` with a malformed `root`. This replaces "what two fields rule out together comes last" in decision 5 |
| V6 | Fixed | The contract now says when 100 lines fit: no id, team's slug or authority's name over 2,000 bytes, which a test shows. Beyond that, whoever opens puts fewer lines in each opening. No limit on an id was added, as the grammar has none (`a7ncz0`) |
| V7 | Fixed | `writeOpening`'s contract item promises that only an opening's fields are written, and cites `md8pv8` |

### Contract changes

No signature changed. The users, `slice/network` and `slice/public-read`, import only `SealedWork`, `SealWeek` and `SealFormat`, none of them changed.

| Item | Change | Reason |
|---|---|---|
| `TimestampBeforeWeekEnded`, in `OpeningFault` | new code | V1 |
| `checkOpening` | doc: no fault also says that the week had ended by then; how long after it the seal was made is not judged | V1 |
| `SealedProject` | doc: the form of the project's id, with `a7ncz0`. The type stays `Id<string>`, which `slice/network` has from its reader of projects | V3 |
| `OpeningMalformed` | doc: which field is first | V5 |
| `OPENING_BYTES` | doc: when the promise holds | V6 |
| `writeOpening` | doc and citation: only an opening's fields; it does not judge the size | V6, V7 |

### Left to others, besides the above

- `slice/network`: a token that states an instant before the week's end, by a clock that differs from the authority's, must not be kept, or its openings show the fault. An opening over `OPENING_BYTES` is split into more parts.
- `tool/case-checker`: needs words for `timestamp_before_week_ended`.
