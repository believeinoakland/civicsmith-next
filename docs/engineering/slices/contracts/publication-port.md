# `slice/publication`: report of the contract round

22 December 2026, branch `claude/contract-publication`.

## Done

- The package is scaffolded as the merged ones are: `contract.ts`, `CLAUDE.md` with its keys generated from the canon, `package.json`, `tsconfig.json`, `test/tsconfig.json`; the root `tsconfig.json` and the lock file name it. There is no `src/`: the round is a contract with no implementation.
- The contract covers the published record whole: ids and numbers for preparation, verifying a signed edition, carrying its files, publishing, links, docket entries, court orders and stamps, the reads, the case file and the feed.
- The choices, the refusals a member would meet, what other packages must change and the questions are in `publication.md`.
- Nothing the canon asks of this package was put off. Publishing at a set time waits by Bob's ruling (§6 item 82); nothing here stands in its way.

## Checks

- The package and what it depends on type-check, and Biome is clean on its folder.
- No test was run, kept, dropped or added.
- Every citation's title was written from the canon today. 87 keys are cited; three are provisional (`3a0xv6`, `ddhejm`, `d6fmy1`).

## Contract changes and notices

- No other package's contract was changed. No package uses this one yet, so no notice is needed.
- Open notices on `slice/publication`: none.
- `slice/basis` and `slice/case-document` were not edited. `slice/case-document` needs three small changes, listed in the notes.

## Departures from survey E

| Survey | Here | Why |
|---|---|---|
| `commitCaseEdition` and `commitFinding` | one `publishEdition` | no case is ever public in part |
| `appendStamp` | none; the entry writes its stamps | an entry and its stamp cannot disagree |
| case file built after the commit | its manifest is fixed in the commit, only the archives come after | a leg can name an edition's manifest at once |
| publication fills time's timeline slot | it does not | it holds no entity ids |
| publication imports no `kernel/credentials` | it does, to ask the key's standing | the package entry says it verifies the signed act itself |

## Tests the build owes

One for each refusal code, and these:

- a planted member's name, held reference, photo original and unpublished id, searched for in every row, file and answer;
- no file held before a signature verifies, and none answered before the commit;
- a commit stopped at each step leaves nothing; a retry answers `before`;
- two cases prepared at once that share a finding;
- each order effect over an edition, a document, a file, a field and an entry, by every read, and in a second case that carries the same document;
- a withdrawal of all, then a new edition, which is not withdrawn;
- `case-files` stopped after each archive, run twice at once, and with a file gone;
- parts at and over `CASE_PART_BYTES`, and one manifest giving one set of bytes;
- entries of an unknown format, out of order, or altered.

Old tests worth porting then: `publication`'s `published`, `services`, `g54-casefile`, `g47t-registry`; `public-read`'s `court-orders`; `docket`'s `place` and `court`.

## Questions

Five, in `publication.md`, each with a recommendation the contract follows. Three concern court orders and change what readers see or owners can do; two are technical.
