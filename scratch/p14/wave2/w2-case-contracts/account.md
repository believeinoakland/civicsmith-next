# w2-case-contracts: account

Done: the contracts of the three pieces of `slice/case-document`, on paper, in /home/user/w2-case/docs/engineering/slices/splits/contracts/: `slice-case-facts.ts`, `slice-case-document.ts`, `slice-case-judging.ts`; and /home/user/w2-case/docs/engineering/slices/port/owed/w2-case-contracts.md. Committed on claude/w2-case-contracts, not pushed. Nothing under packages/ changes; no test was run, none applies. Notices taken: none open on the three packages.

**Sizes** (bytes: paper as biome formats it + binding = contract). The binding was generated from today's `...Impl` imports, with a file guessed for each new item.
- case-facts: 73,767 + 1,160 = 74,927 (99 items)
- case-document: 73,445 + 1,341 = 74,786 (64)
- case-judging: 60,265 + 875 = 61,140 (34)
All under 75,000, but the first two by 73 and 214 bytes: anything added while their code moves means two checkers. No further cut is needed.

**Proof of the move** (`$S/split.mjs`, with `words.mjs`; S = /tmp/claude-0/s/247088040317/scratchpad/wave2/w2-case-contracts): 182 items today, each in exactly one paper by the drawing's list, 177 unchanged, 5 changed. `slice/case-document` passes nothing on. The papers type-check together against the real found/*, kernel/grammar and slice/basis (scratch copy, exit 0). Today's `JUDGED` table fits `MomentPath` exactly, and with one line taken out it no longer compiles.

**Changed items** (users on main)
- `ByDay`, `AnyCalculation` (case-facts): exported, `ByDay` with a comment. Asked by OWED.md. Users: none.
- `RegisterFile` (case-facts; edge/words): `origin.address` is `string | null`, and what `null` means. A8.
- `FixedWordKey` (case-document; no users): `register.address_removed`. A8.
- `RecordCheck` (case-judging; edge/words, case-drafts, case-preparation, case-checker): the comment of `extract_misstated` holds a gone address to the record. A8.
Also: `ExtractedUnit` stands under "the evidence", so that no section holds one item.

**New items** (all needed by the piece above; used on main by nobody)
- case-facts: `isFindingKey`, `officeTexts`, `rowQuoted`, `lackingVouchers` (document and judging both ask); `DATA_NESTING`, `isFigure`, `calculationMalformedAt` (document asks).
- case-document, for judging: `caseFormatOf`, `pastCaseLimits`, `fellShort`, `cureStands`, `CaseLists`, `listsOf`, `capturesOf`, `MomentPath`.
- case-judging: none. The guard on instants is promised in its head, and the comment of `MomentPath` tells whoever adds a field.

**A8 and the checks.** With no address: `hour_told` and `home_detail_told` find nothing there; `extract_differs` never asked for it; `extract_misstated` refuses `null` where the record still tells one, and an address where it tells none; a cite of the document holds none. The format keeps version 1: `CASE_FORMAT`'s own words say "a version is open until the first case is signed in it", and none is. A page with an address reads as before, byte for byte.

**Where I left the drawing, and why**
- The cut needs seven promises the drawing doesn't name, the seven of case-facts. `readCalculationInput` and the reader of a whole case share the form of a calculation; the form of a finding's key, an office's texts and what vouches for a copy are asked on both sides.
- Not promised: the four levels (they are the keys of `searched.levels`); `withheldDigests`, which the drawing calls "which fingerprints an order or a source withholds" but which is the digests no file may be carried under, and which judging alone uses; `materialsOf`, one line over `capturesOf`.
- `extracts.ts`: only `rowQuoted` goes to case-facts; whether the words are the row's cells is asked by the checks alone, and stays with them.
- `MomentPath` is promised by case-document, and not worked out in judging: the page too must know every place (`statesDay`), so there is one holder. Tradeoff: about 1,000 bytes in the fuller contract.
- `DATA_NESTING` in case-facts holds the depth that `CASE_LIMITS.nesting` repeats by reference, since case-facts can't import upward.
- Small helpers that know nothing of a case are copied, as the drawing says. Tradeoff: up to three copies of `shape.ts`.

**What the builders must know, by piece:** in the owed page, under "Owes". The chief points: case-facts' code, `RegisterFile`, the page's words, the reader's form and `tool/case-checker`'s specification land in one pull request; the dependency between case-facts and case-document turns round there; `slice/publication`'s `Travels` moves then too.

**Canon.** Nothing contradicts. To fold as the code lands: the last sentence of `ds2vj8` and of `2cpmkk`, the scope of `f2amss`, and which of the three implements which entry.

**Must act:** none; no contract on main changes, and `canon merged --dry-run` raises no notice.

**Questions for Bob:** none. The words proposed for a removed address ("an address since removed from the team's record") only say what A8 asks; whoever lands them may choose others until a case is signed.
