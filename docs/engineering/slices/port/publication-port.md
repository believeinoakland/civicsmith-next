# `slice/publication`: the port

22 December 2026, branch `claude/s-publication`. Every item of the contract is bound. The package's 59 tests pass, 56 of them in workerd; it type-checks, and Biome is clean.

**Left out, waiting on Bob:** destroying a published file. An order hides, and nothing is removed.

## What was done

| File | Holds |
|---|---|
| `src/crossing.ts`, `verify.ts`, `carry.ts` | the values an act passes through, and the steps that make them |
| `src/judge.ts` | every refusal of a verified act, asked at clearing and again in the commit |
| `src/publish.ts`, `docket.ts` | the commits: an edition, a link, an entry with its stamps |
| `src/orders.ts`, `contents.ts`, `words.ts`, `paths.ts` | what an order reaches, and what stands now |
| `src/reads.ts`, `files.ts`, `positions.ts` | the reads; bytes leave in `files.ts` alone |
| `src/case-files.ts`, `zip.ts` | the consumer `case-files` and the archives' bytes |
| `src/entry-format.ts`, `shape.ts` | the docket entry's text |
| `src/tables.ts`, `texts.ts`, `readings.ts` | 19 tables, texts held in pieces, what the rows name for an export |

## Tests

- **Old, about 291 read by name and triaged by behaviour:** 185 of `publication`, 94 of `docket`, 12 of `public-read`'s court orders. None could be lifted: formats, ops and codes all changed.
- **Behaviours kept:** a retry answers what stands and writes nothing; an edition is numbered upward and never altered; a refused commit leaves nothing; two cases with one finding; links once the other is published; the documents findings rest on, paged; the case file's retries (15 s doubling to 1 h), its stop at a lost file and its marker written last; withdrawals of one or all; taking back; standing; the days, the quotation and the stale entry; an order over an edition, a file and a part, by every read and file.
- **Dropped:** the unsigned document and its readers, review grants, bias flags, criteria, group descriptions, words, op maps and migrations of old tables. None is this package's now. What a member files, declines or marks is `slice/docket`'s.
- **Reversed since:** an old redaction hid nothing, and an unsealing never ended a removal. `t5w5rx` and `h8z6wy` say otherwise.
- **Added:** every refusal code and nearly every item. What is shown under an order is gathered from every read and file and searched for the words.
- **Checked by hand once, not kept as tests:** the archives with parts made small enough to be several; and an archive with a 5 GB file, read by Python's `zipfile`.
- `kernel/store`: one assertion added; its tests pass.

## Contract changes

| Package | Item | Change | Reason | Users |
|---|---|---|---|---|
| here | `PUBLICATION_READINGS` | new | an export is not begun while a table has no reading | none yet; the composition root registers it |
| here | `Naming.as` | gains `imported` and `entity` | the signed text names both by id, and the promise covers every id | `slice/public-read` and `slice/network` import the package, neither uses it; both type-check |
| here | `OrderedPart`, comment | an order on a document reaches the tables and figures a calculation was given from it | they are the document's words again, in files of their own | as above |
| `kernel/store` | `fileKindOf` | new | a store of captured files must throw at startup, and nothing said which kind one is | none but here |

New dependencies, for types only: `found/calc`, `found/civil-time`, `found/passages`.

## Notices

None was open on `jc4gqp`.

## Decisions, each with its tradeoff

1. **An order's reach is found once, when it is placed, and kept.** Publishing again what it withholds is refused, so the reach cannot grow. *Tradeoff:* placing an order reads each edition it reaches; reads stay cheap.
2. **Same words** means the same after spaces and Unicode composition are made even; case and punctuation count. *Tradeoff:* "The lease." and "the lease" are two wordings.
3. **An order over a finding's file, or the complete edition, also withholds those words in the signed text.** *Tradeoff:* more goes than the one file; otherwise it is read beside it.
4. **An entry has no partial form,** so one that repeats withheld words, or brings a sealed document, is withheld whole.
5. **A link is left out of `publishedEdition` while an order hides either question it names.** `PublishedLink` has no form that says so; the edition reached does.
6. **Texts are held in the database in pieces of 1,000,000 bytes,** since a value may hold 2 MB and a case 8. *Tradeoff:* an export names a longer text by its pieces, not by its own digest.
7. **Each part is read three times** (checksums, digest, bytes), 5 MB at a time, 40 pieces or 20 seconds a run. *Tradeoff:* more reads, for archives that any ZIP tool opens and that resume anywhere.
8. **Archives go to whichever edition was worked on longest ago,** so a large one never holds up the rest.
9. **`CASE_PART_BYTES` is 480 MB, with 9,999 files a part; `DOCKET_ENTRY_MAX` is 64 KB.** A case whose file would list over 20,000 files is refused `case_too_large`.
10. **A second order that ends an ended part is refused** `order_unmatched`; with `parts: null` and nothing left, with no place.

**A limit:** `readyEdition` asks the store once for each file, and one Worker request may ask only so many times. A case of many thousands of files may need that bound raised.

## Questions, with what was built meanwhile

| Question | Kind | Recommended, and built | Where to change it |
|---|---|---|---|
| Does an order over a whole edition stop its documents and words being published again? `OrderedPart` says what others carry stays; `t5w5rx` speaks of what is in other editions, not of what comes next | Bob: what an owner may do | No. Name the document or the sentence to stop it | the `edition` case of `reachOf`, `src/orders.ts` |
| Does an entry that quoted a new edition's statement stay readable when that whole edition is withheld? (`t5w5rx`) | Bob: what readers see | Yes, as other carriers do. Name the entry to hide it | the same place |
| Should `verifyEdition` verify a member's signed account? The manifest lists the key the account's signature carries, and nothing has checked that it signed it (`fp4kz9`) | technical | Yes, in a contract change with its own refusal detail. **Not built,** since the contract lists what is judged | `keysOf`, `src/contents.ts`; `src/verify.ts` |

Answers still awaited elsewhere that would change this package: destroying a file (`FOR-BOB-published-sorted.md`, question 1). I searched `FOR-BOB-level0-sorted.md` and `FOR-BOB-intake.md` for what concerns publishing and found nothing that changes it; I did not read them whole.
