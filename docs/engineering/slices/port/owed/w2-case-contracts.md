# w2-case-contracts: the contracts of the three pieces of slice/case-document, on paper

The papers are `docs/engineering/slices/splits/contracts/slice-case-facts.ts`, `slice-case-document.ts` and `slice-case-judging.ts`. As a contract, bound to its code: 74,968, 74,837 and 61,534 bytes. The first two stand 32 and 163 bytes under the 75,000 that one checker reads, so whatever is added to either while its code moves asks for a second checker. No contract on `main` changes here.

## Owed by others

- `slice/registers`: `FileOrigin.address` is still a `string`. Until it may be `null` (`registers-build.md`, A8), no case can state that an address was removed. The papers don't wait for it.

## Owes

- `slice/case-facts`, whoever moves its code: its source is `calculations.ts` and `calculation-shape.ts` whole; `digests.ts` but `lensFingerprint`; `dayOf`; `isFindingKey` (`document-shape.ts`); `officeTexts` (`evidence.ts`); `lackingOf` of `facts.ts`, promised as `lackingVouchers`; and `rowQuoted` (`extracts.ts`). `isFigure` and `calculationMalformedAt` are `figure` and `calculation` of `calculation-shape.ts`. `DATA_NESTING` is the 32 of `CASE_LIMITS`. It exports `ByDay` and `AnyCalculation`, which meets their part of the row in `OWED.md`.
- `slice/case-facts`, in the pull request that gives it its code: the dependency turns round, so `slice/case-document` depends on it and drops its 92 items at once; `slice/publication`'s contract takes `Travels` from it, the last user that asks the old name; `edge/words`' one file of codes for a case, `slice-case-document.ts`, already takes each item from its piece and is divided as each piece lands; and the two rules "while it is a name" leave its `CLAUDE.md`. `slice/case-judging` goes on passing its 34 items on from `slice/case-document` until its own code lands.
- `slice/case-facts`, with `slice/case-document` in the same pull request: a register file's address that was removed (A8). `RegisterFile.origin.address` as `null` doesn't compile in `src/content.ts` until the page has words for it: the key `register.address_removed`, filled in as `{address}` of `register.came.served`. Proposed: "an address since removed from the team's record", so that the page reads "The file was read from an address since removed from the team's record, at …". `document-shape.ts` admits `null` there. `evidence.ts` and `hour.ts` pass a `null` over as they stand. The format stays `civicsmith-case/1`.
- `slice/case-document`, whoever moves its code: `CASE_LIMITS.nesting` is `DATA_NESTING`, taken from `slice/case-facts` and never written again, and the comment of `CASE_LIMITS` says so from then on, which tells its users and asks nothing of them; `document-shape.ts` judges a calculation by `calculationMalformedAt`, and `figureIn` asks `isFigure`; `caseFormatOf`, `pastCaseLimits`, `fellShort`, `cureStands`, `listsOf` and `capturesOf` are today's `formatOf`, `pastBound` and the four of those names. `statesDay` stays with the page and needs its own table over `MomentPath`, so that a new place doesn't compile there either. It needs nothing of `stated.ts`.
- `slice/case-judging`, whoever moves its code: its source is `checks.ts`, `sentences.ts`, `stated.ts`, `records.ts`, `extracted-text.ts` and `case-file.ts`; `hour.ts` but `dayOf` and `statesDay`; `extracts.ts` but `rowQuoted`; `determined.ts` but `fellShort` and `cureStands`; and `withheldDigests` of `facts.ts`, which only the checks and the manifest use. `JUDGED` is a `Readonly<Record<MomentPath, boolean>>`: that is the guard its contract's head promises. `materialsOf` is one line over `capturesOf` and `CaseLists`, and the levels are the keys of `searched.levels`, so neither is promised.
- `slice/case-facts`, `slice/case-document`, `slice/case-judging`: `shape.ts`, `outcome.ts`, `parseJson` and `pastNesting` know nothing of a case and are copied where they are used; `visible.ts` is needed by the document and the judging alone.
- `slice/case-preparation`: when it judges `extract_misstated`, an address the record no longer tells is stated as `null`, and one it still tells never is.
- `tool/case-checker`: its specification of the format says that the address of a register's file may be `null`, and what that means, in the pull request that changes `RegisterFile`; and it names the packages of the three pieces where it names one.

## For the canon

- `ds2vj8` and `2cpmkk`: each ends "Until `slice/case-document` is split, this package only passes on items of that one, and implements the same entries." That sentence goes as each one's code lands, and the entries that the three implement are then divided among them.
- `f2amss`: "the case file and its parts" and "the check of each sentence against the evidence it cites" are `slice/case-judging`'s once its code lands.

## Must act

- `slice/case-document` * -> none: no contract on `main` changes; the papers are documents.
