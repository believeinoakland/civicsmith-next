# Port report: `kernel/grammar` (level 0)

Mode RESHAPE from the old `bio-plane/src/record-grammar`. Branch `claude/kernel-grammar`.

## What was ported

- `sha256.mjs` → `src/sha256.ts`: the one compression function, streamed and resumable. A snapshot is the same JSON state (`h`, `t`, `b`), now read back only from the exact text a stream writes. `sha256` hashes a string over UTF-8 with its own encoder, because the package compiles without platform types. Dropped: `b64ToBytes`, byte array-likes as input (the contract takes `Uint8Array`).
- `json.mjs` → `src/json.ts`: canonical JSON over `JsonValue`.
- `ids.mjs` → `src/ids.ts`: the two core forms and the legacy form, now read through an owner's `IdKind` in place of the central `ID_TABLE`. The slug rule is split into the new (two to six words) and the read form. The annotation id keeps the old shape `<bundle id>.ann-<YYYYMMDD>T<HHMMSS>Z-<author>`.
- `types.mjs` → `src/names.ts`: `focus`/`problem` → `inquiry`. Schema stamps and the team slug are new as parsers.
- `frontmatter.mjs` → `src/front-matter.ts`: the restricted parser, with the old messages replaced by the eleven finding codes. New: aliases are read under their canonical name, `core_field_missing`, and `writeDocument`.
- `document.mjs` `sectionText` → `src/headings.ts` `sectionOf`, plus `headingsIn` and `parseHeading`. New: `src/instants.ts`.
- Not brought (other packages' work): machine identity, grades, labels, acts, actors, acceptance, locator, titles, `OBJECT_TYPES`, `HEADINGS`, `STATES`, `checkBundle`.

## Tests

Old tests shown passing on the old code first (`node --test` in the old repo): `digests` 10/10, `frontmatter` 7/7, `document` 14/14, `ids-types` 19/19 and `vocabulary` 5/5.

- **Kept and ported (21):** digests 7: vectors, chunking, UTF-8 strings, the three resumable tests including the 105 MiB one, and use after finishing. Front matter 6: fences, line endings, the grammar, scalars, unfit lines, buried keys. `sectionText` 1. Ids 4: sequential validity, opaque and legacy validity, and the bundle and annotation slug grids (R1, R46 and R47 cases). Also normalizeType (R5, strings only), ISO timestamps (R2) and canonical JSON (R12).
- **Dropped (old tests out of the contract):** digests 3 (array-likes, the TypeError for non-bytes, base64). Front matter 1 (R11: the finding shape is now a type, and the non-string input is ruled out by the compiler). Document 13 (heading sets, states, vocabFor, case members, inquiry titles, and `sectionText`'s TypeError for non-strings). Ids-types 15 (the ID_TABLE census, `isXId`, FILENAME_RE, OBJECT_TYPES, owner rows). Vocabulary 4 (identity and grades). Every acceptance, bundle, labels, locator and invariants test.
- **Added:** the new suite has 57 tests in 7 files. Every contract item, every one of the 16 refusal codes and all 11 finding codes is tested. Front matter is shown to round-trip through `writeDocument`.
- **Assertions changed on purpose (never weakened):**
  - `sectionText("x ## A\n## B", "## A")` gave `"## A"`, matching a heading in the middle of a line. `sectionOf` now answers `null`, because a heading is a whole literal line (`mcxve1`).
  - A buried alias used to be recovered under the alias. It is now recovered under its canonical name and is also `alias_used`, as the contract says.
  - The fence findings carry `line: null`, because they concern the whole document.

## Contract changes (for the coordinator's notice)

1. `writeDocument`'s doc comment now adds that `readDocument` reads the text back to the same fields and body. It also says that a value the layout cannot carry (a line break, an empty map, a key outside the grammar, a number not written in digits) or a field under a known alias is a defect and throws. Reason: such values cannot be laid out at all, and `067m39` says new writes use canonical names.
2. `readDocument`'s doc comment now says that a known alias is read under its canonical name, unless that name is also written, and then the canonical name keeps its own value. Reason: the contract said "read under the canonical name" but not which value wins.
3. All signatures are unchanged. The declarations are now bound to `src/` (`export const name: <type> = nameImpl`), and `CLAUDE.md`'s "no implementation yet" line is updated.

## Decisions taken in building (technical, recorded here for the coordinator to fold under item 208)

- ~~Inside a map or a list, an inline `[a, b]` is read as text.~~ Reversed by fix V1 below: old bundles carry such lines.
- `composeId` takes a year from 1000 to 9999 ("four digits"). `parseId` reads any four-digit year, 0000 included.
- When the same alias is written twice, the later value is kept (as the old code did for duplicates). Between two different aliases, the first one written keeps its value.
- `instantAt` throws on a moment outside years 0000 to 9999, or on one that is not finite. That is a clock defect.

## Questions

None raised. `vp9bes` is cited on `parseTeamSlug` in the contract but is `kernel/record`'s entry (item 217). The source does not cite it, because no change to that entry would change the parser. The coordinator may want to drop the citation from the contract as well.

## Fixes

From the blind verifier's report (`grammar-verify.md`).

- **V1 fixed.** An inline `[a, b]` after a key in a map or a list element is read as a list again, as the old parser did and as old bundles wrote it (`coordinates: [...]`, `citations: []`); `writeDocument` writes such a member inline and throws for an element no spelling carries (one holding a comma). A bare list item stays a scalar. Contract change: `FrontMatterMap`'s members widened to a scalar or a list of scalars; needs a notice to `kernel/record`, the one contract that reads `FrontMatterFields`.
- **V2 fixed.** The body is cut from the original text after the closing fence's line ending, so it keeps its bytes (CRLF included) and round-trips. The earlier assertion that a CRLF body reads as LF is changed on purpose to the bytes as written. Contract: `readDocument`'s comment now says the body is byte for byte.
- **V3 fixed.** `-0` is written `-0`, and the read-back check compares with `Object.is`; tested top-level, in a map, in a list and in inline lists.
- **V4 fixed by narrowing the wording.** A key standing where a map's or an element's member stands is that member, whatever its name (`references: - id: X`, `visuals: - type: png` are real members), so only a key where the grammar has no place is `key_buried`, as the old parser did. Contract: `KeyBuried`'s comment says so; behaviour unchanged.
- **V5 fixed.** A buried core or alias key with no value opens its own block, so the items under it are its own and not the preceding list's.
- **V6 fixed.** `canonicalJson` writes a hole or `undefined` in an array as `null` and leaves out a member holding `undefined`, as `JSON.stringify` and the old module did.
- **V7 rejected.** `parseAnnotationId` returns the stamp as an `Instant`, and a stamp naming no real date is no instant; every old annotation id was composed from a real clock reading, so none already written is refused.
- **V8 fixed.** The round-trip test now has CRLF and lone-CR bodies, `-0` in every place and inline lists in maps and elements; a test reads a buried core field with no value, and one shows core names as map and element members.

Contract changes for the coordinator's notice: `FrontMatterMap` widened (V1); doc comments of `readDocument` (inline lists, body byte for byte) and `KeyBuried` (where the grammar has no place) (V2, V4). Tests: 58 in 7 files.
