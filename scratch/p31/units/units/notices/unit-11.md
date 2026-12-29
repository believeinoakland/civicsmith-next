# Unit 11: what a case states is held to evidence (item 1086)

**C, worth two workers in turn. After 6b-2 and unit 10.** Four flaws with their own mends in full (raw/slice_case-document.json, slice_case-judging.json, slice_case-check-forms.json) and duality-code.md, findings 1, 2, 5, 6, 7, 12. **A changed check is free only while the published form's version 1 is open,** before a first case is signed. Packages: `slice/case-document`, `slice/case-judging`, `slice/case-drafts` (tells the writer early), `tool/case-checker`, `slice/case-check-forms`, `slice/case-checks`, `slice/success-records`, `slice/case-facts`, `edge/words`.

- **11a:** a claim is held to its own legs (`nrtk4xzqd`: src/evidence.ts:328-329, src/checks.ts:121-122); a member's words bear out no fact (`nkxs3prpn`); title, exclusions, words on a contradiction and on a calculation are held too (`nv0t7k1dz`, `kz6rn4`); an outcome or a cause on nothing the case carries is left out (`n9afd50dk`: src/determined.ts:26-29, `!beyond`; 6b-2's part D may have met part of it: look first).
- **11b:** a finding with nothing for it that counts is refused (`ang3nk`, `5ptd22`); a calculation that differs or has no source is refused, disclosed or not, where `calculation_undisclosed` (src/checks.ts:1151-1155) lets a disclosed one pass (`v9cwcd`, `s6dgdk`, `kss8r6`; one that can't be recomputed stays disclosed); the owner is told of each open flag, a notice and no refusal (`ngtdbhcp6`).

## Notices it closes: 19

- **flaw `CaseNotice`**: a notice of each open flag
  - `ngtdbhcp6` slice/case-check-forms
- **flaw `DocumentCheck`**: what a case states is held to evidence
  - `n9afd50dk` slice/case-judging
- **flaw `SentenceEvidence`**: what a case states is held to evidence
  - `nkxs3prpn` slice/case-document
- **flaw `caseEvidence`**: what a case states is held to evidence
  - `nrtk4xzqd` slice/case-document
- **flaw `checkCaseDocument`**: what a case states is held to evidence
  - `nv0t7k1dz` slice/case-judging
- **requirement `5ptd22`** "An axis with no load-bearing leg is unrated, and the answer says which legs are why": an axis may be unrated only where a supporting leg counts on another
  - `n5twgh7vm` slice/case-document: contract.ts:1413
- **requirement `ang3nk`** "Every finding in a case has at least one piece of evidence for it that counts": a fault in the case for a finding with nothing for it that counts
  - `ntzkmesay` slice/case-judging: cited nowhere yet
- **requirement `kss8r6`** "A workbook in a case is disclosed as recomputed by the instance's engine, or as not recomputed here": a calculation that differs or has no source is refused, disclosed or not (`calculation_undisclosed` passes one disclosed)
  - `nnhme5j55` slice/case-document: contract.ts:1268, src/content.ts:1768
  - `n2zs3bekq` slice/case-facts: contract.ts:1327
  - `nfz6j3zec` tool/case-checker: contract.ts:561, src/calculations.ts:303
- **requirement `kz6rn4`** "The disclosure is stated and attributed": the words on a contradiction are held to evidence (nv0t7k1dz)
  - `na6fe7ndr` slice/case-document: contract.ts:549, contract.ts:564, contract.ts:1546
  - `np7rq7v6n` slice/case-judging: contract.ts:415, contract.ts:460
- **requirement `s6dgdk`** "Checks other parts assign to publication run with these": a calculation that differs or has no source is refused, disclosed or not (`calculation_undisclosed` passes one disclosed)
  - `nthppr2g9` slice/case-checks: contract.ts:823, src/calculations.ts:139
  - `n0tsxy8q2` slice/case-document: src/content.ts:1861
  - `n6jhdh6b4` slice/case-drafts: contract.ts:410
  - `n2vmvxqx3` slice/case-evidence: cited nowhere yet
  - `nhsakghce` slice/case-facts: contract.ts:1373
  - `nb556bzws` slice/case-judging: contract.ts:393, contract.ts:540
- **requirement `v9cwcd`** "A calculation that differs or is tied to no source isn't published, disclosed or not": a calculation that differs or has no source is refused, disclosed or not (`calculation_undisclosed` passes one disclosed)
  - `nt4p05vxz` tool/case-checker: contract.ts:422, contract.ts:577, src/calculations.ts:69

**Added 29 December (writer of 6b-2 B2):** the code publishes a differing calculation if it is disclosed, against `v9cwcd` (item 1086); no notice stands on it. It belongs here.

## Newer, 29 December, Port #31

- **requirement `kz6rn4`**: the words on a contradiction are held to evidence, on the owners' screen too
  - `n817c8gtv` ui/case: src/case-tensions.ts:291, src/case-seen.ts:204, src/review-file.ts:65

It stood in close-now.md, and failed its check. The notice of `ang3nk` for slice/case-judging can ask `supportOf` of slice/basis (1155), and has to settle what its `undetermined` does.
