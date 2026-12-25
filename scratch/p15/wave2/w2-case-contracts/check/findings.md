# Blind reading of w2-case-contracts

D = docs/engineering/slices/splits/contracts/

Shown by script: all 182 exported items of today stand in exactly one paper; the only texts changed (but for `declare` and the bindings) are `RegisterFile` (address may be null), `extract_misstated` and `FixedWordKey` (+`register.address_removed`), as registers-build.md A8 asks. The papers type-check together; `MomentPath` equals the paths hour.ts judges today. No import goes upward or round. With their bindings, formatted: facts about 74,956, document about 74,775, judging about 61,100 bytes.

V1 gap. D/slice-case-judging.ts:1-12 (head), 110-113, 391-395, 548-550, 677-688. The rule that a check added, removed or changed is a new version stands only on `ChecksVersion`, and the rule that a changed path is a new format only on `CaseFormat`: both now in slice/case-document (D/slice-case-document.ts:73-91). The checks and the paths are in slice/case-judging, whose head says neither that they are versioned nor that `CHECKS_VERSION`, `CASE_FORMAT` are the other package's; line 548 speaks of `CHECKS_VERSION` as if its own. Somebody who changes a check or a path in case-judging meets no word that a constant of another package must change with it. Breaks xh1y8s (an item stands on its own or on its own head), zsn27p, ndm7nh. case-facts' head does say it for its part.

V2 gap. D/slice-case-facts.ts:866-867 and D/slice-case-document.ts:97-104. One bound is stated twice, `DATA_NESTING` and `CASE_LIMITS.nesting` (one constant today, format.ts:20, used by calculations.ts `readCalculationInput`), and neither contract says that it is the other's. If one is changed alone, a case is written or read whose carried inputs are refused, or the reverse. `CASE_LIMITS.nesting` should be said to be `DATA_NESTING`. (One fact, one holder: the drawing.)

V3 gap. D/slice-case-facts.ts:418 and 986. `ByDay` and `AnyCalculation` are not exported today and become promises. No package uses either by name, and no source file of the package does. The drawing names neither. New promises that nobody needs, each of which must raise notices when it changes.

V4 standard. D/slice-case-judging.ts:497-499. The words put into `extract_misstated` don't read ("its file, whether the address it was served from is gone among it, its line") and leave one line of 177 characters, past the 120 of the rest.

V5 standard. D/slice-case-facts.ts:6-7. The head names whose `writeFinding`, `chainFacts` and the checks are, but not `readCaseDocument` (36), `case_malformed` (1080) nor `CASE_FORMAT` (4), which the comments name as if they stood here. xh1y8s.

## After the account and the owed page

V3 withdrawn: it was mistaken. The drawing's list of slice/case-facts names both `ByDay` and `AnyCalculation`, and port/OWED.md:244 asks that both be exported. The text above stands as first written.
V2 stands: that `CASE_LIMITS.nesting` is `DATA_NESTING` is said in the owed page alone, not in either contract.
No further fault from the account. The four levels, `withheldDigests` and `materialsOf` left unpromised hold up against the source. Sizes agree with mine within 30 bytes.
