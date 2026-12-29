# `tool/case-checker`: blind verification of the contract

Commit 032c4447, 22 December 2026. Read against the canon entries it implements and cites, the contracts it depends on, the four standards groups and `RULES.md`. No test was run; three small probes were. There is no `src/` and no test, as a contract round has none.

9 defects, 13 gaps, 2 standards findings.

## V1 (defect): A fault about a finding that has no entry is lost, and the case can end wholly recreated

- **Where:** packages/tool/case-checker/contract.ts:347-357, 353, 600-603
- **What:** `CaseCheck.findings` holds "each finding of the chain". A finding of the case that is not in the chain has no `FindingCheck`. Faults that name it (`chain_incomplete`, a bad signature on it) are "its own" by the doc comment, so they go to no entry, and only a fault that "belongs to no finding" goes to the case. With an empty chain `findings` is empty, and exit 0, "every finding recreated", is true of nothing even though `differs` holds `no_relied_on_finding`. The type cannot hold the missing finding either: `inquiry` and `strength` are required. Fix: a fault whose finding has no entry is the case's, and exit 0 needs at least one finding and nothing in the case's `differs` or `missing`.
- **Evidence:** Reading of the attribution rule against `chain_incomplete` (slice/case-document/contract.ts, `DocumentCheck`), which exists for this state.
- **Breaks:** k90vzg, q6r1jt

## V2 (defect): A signature that could not be verified reads as one that holds

- **Where:** packages/tool/case-checker/contract.ts:213-223
- **What:** `SignatureCheck.fault` is "its fault, or `null` where it holds". Where the runtime cannot verify signatures (`signatures_not_available`), no `SignatureFault` fits, so the entry must be `null`, which says it holds. `not_checked_here` also asks a `path`, and an attestation's signature is inside the case document and has none. Fix: a third state, not checked, and `over` in place of `path` for signatures.
- **Evidence:** `verifySshsig` answers `crypto-unavailable`; `SignatureFault` (199-211) has no code for it.
- **Breaks:** k90vzg; 9wmqq4; a check must not report success where it could not check

## V3 (defect): "Which statements made the difference" can answer none when the finding moved

- **Where:** packages/tool/case-checker/contract.ts:478-492
- **What:** The test changes one application alone, or leaves one alone as published. Take two independent grounds of two legs each, with one statement applied to all four legs. Published gives D, bias removed gives A, and all four applications get an empty `moved`. The same happens with four different statements. The rule asks which statements, so the test must also be by statement, and must name a minimal set where no single one suffices. Notes choice 7 considers only two statements that each hold the same grade down.
- **Evidence:** Probe `/tmp/claude-0/s/988651612951/scratchpad/case-checker/lens.mjs`, the arithmetic of slice/basis steps 4 and 6: published D, removed A, moved false for 0 to 3.
- **Breaks:** w6wxhr, jkcfra

## V4 (defect): A key added to the manifest passes, and the complete edition then vouches for it

- **Where:** packages/tool/case-checker/contract.ts:228-272, 402-418
- **What:** The manifest is unsigned. `writeCompleteEdition` prints `manifest.keys`, and step 8 remakes the edition from that same list. Someone who adds their own key to the manifest, writes the edition again and corrects its digest passes every step. `checkManifest` has no fault for a key by which no signature is made, `Difference` has no such code, and `publishedKeys` is compared only with keys that signed. The edition then shows the stranger's key as one of the case's. Fix: a listed key that signs nothing in the file is a difference.
- **Evidence:** `Manifest`, `ManifestFaultCode` and `writeCompleteEdition` in slice/case-document/contract.ts; `SignatureFault` here.
- **Breaks:** k90vzg, 16eptb, tsdy52

## V5 (defect): One archive holding two files of one name is not reported, whichever copy is altered

- **Where:** packages/tool/case-checker/contract.ts:138-151, 67-77
- **What:** The archive reader lists such an archive as `ok` and only counts `nameShared`. The contract takes "one that matches the manifest", so an altered duplicate beside the true file passes with nothing said, while an ordinary unzip tool may give the reader the altered one. The same holds for a differing copy in another part. Two differing manifests in one archive are not covered: `several_case_files` speaks of "the archives given". Fix: refuse, or name, a repeated path within a part, and name every copy that does not match.
- **Evidence:** Probe `/tmp/claude-0/s/988651612951/scratchpad/case-checker/dup.mjs`: `listArchive` answers `ok` with `nameShared` 2 for two `manifest.json` and two `text.txt`.
- **Breaks:** k90vzg, m6fqwb; a substituted file that passes

## V6 (defect): Quoted words are checked only against the publisher's own extracted text, and nothing says so

- **Where:** packages/tool/case-checker/contract.ts:303-334, 402-409
- **What:** Step 3 finds a passage in the carried extracted text. That text is the publisher's file. Nothing compares it with the carried original, and a stranger's program has no reader for one. A publisher whose extracted text says other than the document gets "Recreated" with an empty `unconfirmed`. The same silence covers a standard's quoted portion (`CitedStandard.text`) against the documents it is `heldIn`, and a document said to come from a container. Each needs an `Unconfirmed` code, and the notes' limit 5 must list them.
- **Evidence:** `checkPassage(passage, extractedText)` takes the text alone; no member of `Unconfirmed` covers it, though its comment (303-304) promises that a result never claims more than was checked.
- **Breaks:** k90vzg ("each passage is found where it is said to be"), renb8p

## V7 (defect): The photo rule contradicts the rule for altered files

- **Where:** packages/tool/case-checker/contract.ts:83-111, 228-230, 246-248, 410-418
- **What:** Step 4 says a photo's copy with other bytes and the stated pixels is no difference. But `OpenCaseFile.file` answers `file_altered` for it and says its bytes "must be dropped"; `Difference` `file_altered` and "nothing is judged from an altered one" say the same. `slice/import`, which takes its files from `file`, cannot keep such a photo. And nothing in `CaseCheck` tells the reader the bytes differ, so a copy with camera details or other data put back in passes silently, though the canon has the file's hash inform.
- **Evidence:** The four comments cited, read together.
- **Breaks:** fdjans, k8jkfx

## V8 (defect): An altered case document can be excused as "needs a newer checker"

- **Where:** packages/tool/case-checker/contract.ts:120-136
- **What:** Only `case_malformed` and `case_page_differs` carry `altered`. If the damaged or substituted document names another format or method version, or is over the size limit, the answer is `version_not_held`, `case_format_unknown` or `case_too_large`, with no word that its bytes are not the manifest's. The digest is known by then. Fix: `altered` on every refusal of the document.
- **Evidence:** `OpenRefused` union, 129-136.
- **Breaks:** q6r1jt (naming what differs), 9wmqq4

## V9 (defect): Workbook bindings are left out, against a settled rule

- **Where:** packages/tool/case-checker/contract.ts:260-269, 315-324; docs/engineering/slices/contracts/case-checker.md:54
- **What:** "The stranger's checker recomputes recipes and bindings." No `Difference`, `Missing` or `Unconfirmed` code speaks of a binding. A workbook is answered `calculation_not_recomputed` whole, lowers no result, and the finding is "Recreated". The contract still cites `r1qrnb` at 260, 422 and 621 as if it were met. The notes ask `slice/case-document` for the data but do not count it as blocking (port notes, "Blocking the build"), and Bob has not put it off (RULES.md 1).
- **Evidence:** canon show r1qrnb; `CaseCalculation` carries no bindings.
- **Breaks:** r1qrnb, bkm3w8, RULES.md 1

## V10 (gap): A part or file over 256 MiB can never be read, and the notes do not say so

- **Where:** packages/tool/case-checker/contract.ts:93-111, 163-166, 294-301; docs/engineering/slices/contracts/case-checker.md:61
- **What:** The archive reader refuses an archive whose files unpack to more than 268,435,456 bytes, a member over the same size, and a member packed over 1,100 to 1. The canon lets a team take in archives of 500 MB, and a relied-on document travels whole, so a legitimate case can hold a file this checker always reports `file_unreadable`, and never more than "Recreated in part". The notes name only the 10,000-member limit. State all four to the reader and to `slice/publication`, and ask for a bound of its own for case files.
- **Evidence:** Probe `/tmp/claude-0/s/988651612951/scratchpad/case-checker/b.mjs`: `boundOf` gives unpacked_bytes 268435456, member_bytes 268435456, ratio 1100, members 10000.
- **Breaks:** m6fqwb, rjqgja, w55c14, RULES.md 4

## V11 (gap): Resuming is promised more than it can keep, and says too little of what must match

- **Where:** packages/tool/case-checker/contract.ts:175-180, 402-418
- **What:** (a) A pure function with no secret cannot tell that progress "is not one this checker wrote": edited progress of the right form is taken, and its stored results stand. Say that it is trusted as its caller's own and that only its form is judged. (b) `progress_other` covers another case file or other keys, but not other supplied files, another `heldBytes` or another checker build. A check resumed after a missing file is supplied would mix two answers, against "the same file, supplied files, keys and `heldBytes` give the same answer".
- **Evidence:** Doc comments of `CheckProgress`, `ProgressOther` and `checkCaseFile`.
- **Breaks:** k90vzg; a promise no implementation could keep

## V12 (gap): "Recreated" does not say at the finding what was left unverified

- **Where:** packages/tool/case-checker/contract.ts:163-173, 303-334, 372-395
- **What:** `Unconfirmed` promises to say everything a result does not cover, but leaves out: keys not compared (`not_asked`), a signature by a revoked key, and a leg resting on an edition nobody checked (only in the case-wide `restsOn`). With no keys given, a case altered and signed again with anyone's key gives "Recreated" for every finding, empty `unconfirmed` lists and exit 0. The program prints a line on keys, but a caller that stores or shows a `FindingCheck` is told nothing.
- **Evidence:** `Unconfirmed` members, 305-334; `ProgramStatus`, 600-603.
- **Breaks:** e7763z, tsdy52, renb8p

## V13 (gap): A reader's mistake with keys becomes a finding against the case

- **Where:** packages/tool/case-checker/contract.ts:156-161, 208-211, 605-613
- **What:** "An entry that is no key matches none." A wrong, empty or saved-as-HTML `--keys` file therefore makes every case and finding signature `key_not_published`, so every finding "did not recreate", exit 1. The form of the file is also undefined: "one a line as its public page gives them" gives no way to mark a key revoked, so the program can never answer `revoked`. Fix: define the form here, and refuse a list with no key or an unreadable line.
- **Evidence:** `PublishedKey.revoked` has no source in the program's arguments; `CheckerWordKey` has no code for an unreadable key list.
- **Breaks:** 9wmqq4, 19f91f

## V14 (gap): A key the page no longer lists fails a sound case

- **Where:** packages/tool/case-checker/contract.ts:199-211
- **What:** The canon has the page list the team's owners' keys, and says nothing of past ones. Until that changes, every case signed by someone who is no longer an owner is "Did not recreate". The notes say this depends on `slice/public-read`, but the contract fixes the negative result now. Keep it provisional, or answer "not among the keys given" without a fault until past keys are listed.
- **Evidence:** docs/engineering/slices/contracts/case-checker.md:11; canon show tsdy52.
- **Breaks:** tsdy52, 9wmqq4

## V15 (gap): No result for a calculation

- **Where:** packages/tool/case-checker/contract.ts:359-370, 382-395
- **What:** The journey step says Civicsmith recreates "each finding and calculation", and "each shows Recreated, Recreated in part, or Did not recreate". The contract gives results for findings only. `slice/import` would have to work a calculation's out from the difference lists, a second statement of the rule.
- **Evidence:** canon show bkm3w8.
- **Breaks:** bkm3w8, q6r1jt

## V16 (gap): Under a lens, the bar is not reported for each finding

- **Where:** packages/tool/case-checker/contract.ts:503-507, 519-523
- **What:** "For each finding it reports whether the finding still meets the bar." `bar` is `null` for a supporting finding and for one beneath. At publication those are not asked; this rule asks. Report it for every finding, with its role beside it.
- **Evidence:** canon show w6wxhr.
- **Breaks:** w6wxhr

## V17 (gap): Where a disclosed calculation ends and a differing one begins is not said

- **Where:** packages/tool/case-checker/contract.ts:257-269, 322-324
- **What:** `calculation_differs` applies where "the case does not say so", `calculation_disclosed` where "the case itself discloses". `recomputed: "differs"` or `"unbound"` with `disclosed: null`, allowed under a supporting finding, is neither or both. `calculation_disclosed` carries no reason, so a wrong result key, a malformed input or an engine refusal is folded into it unnamed. Nor is it said what a case that states `differs` and recomputes the same is given.
- **Evidence:** `CaseCalculation.recomputed` and `.disclosed` are separate fields.
- **Breaks:** v9cwcd, q6r1jt

## V18 (gap): A supplied file that cannot be read is reported as matching nothing

- **Where:** packages/tool/case-checker/contract.ts:88-103, 138-147
- **What:** `unused` is the only place for a supplied file, and means it "match[es] nothing the case names". A read error, `source-unreadable`, has no code, so a disk fault tells the reader the document they fetched is the wrong one. `PartGiven` keeps the two apart. `PartGiven.extra` also cannot name a file whose name is not valid UTF-8 (`ArchiveRow.name` is `null`).
- **Evidence:** found/formats-container `SourceUnreadableCode`, `ArchiveRow.name`.
- **Breaks:** 9wmqq4, 19f91f

## V19 (gap): The bound on what is held whole leaves out files that must be held

- **Where:** packages/tool/case-checker/contract.ts:163-167
- **What:** `heldBytes` covers an extracted text, a calculation's input and a photo, and "every other file is read as a stream". A timestamp token and a signature must be held whole: `parseTimestampResponse` takes all the bytes and `verifySshsig` a string. Another team's token of 200 MiB would exhaust a Worker inside the caller's bound. Every file held whole must be under it.
- **Evidence:** found/signatures contract, both signatures.
- **Breaks:** kr2j97; the contract's own promise that sizes are bounded before they are read (146)

## V20 (gap): What is judged when the case document itself is altered is not said

- **Where:** packages/tool/case-checker/contract.ts:402-418, 88-89
- **What:** An altered but readable case document opens (`documentSha256` "the manifest's or not"). "Nothing is judged from an altered one" then forbids every step, yet step 2 verifies over "the text given", and `FindingCheck` requires a recomputed strength and bar, which would be shown from the altered text. Say which holds, and that all of it is of the text given and not of the signed one.
- **Evidence:** The doc comments cited, read together.
- **Breaks:** k90vzg, q6r1jt

## V21 (gap): Exit 2 says nothing about the case even where the case is at fault, and a refused lens has no status

- **Where:** packages/tool/case-checker/contract.ts:600-616, 129-136
- **What:** `case_page_differs` with the right digest means the page a person reads and the facts beneath it differ, in the text the publisher signed. That is a fault of the case, but the program ends 2, "could not check, which says nothing about the case". And "a lens changes none of these" does not say how the program ends when the lens file cannot be read, is malformed or does not fit, though the words for it exist (571).
- **Evidence:** `CasePageDiffers` in slice/case-document; `ProgramStatus`.
- **Breaks:** 9wmqq4, q6r1jt

## V22 (gap): The way down to a leg is not defined where there are several

- **Where:** packages/tool/case-checker/contract.ts:478-492
- **What:** `path` is "the way from the finding down to the leg". Where a finding rests on two findings that both rest on a third, there are two ways. The contract does not say whether one is given, and which, or each. Given each, the number multiplies at every level of another team's case, with no bound stated, in a call meant to be made on every read.
- **Evidence:** `ChainFinding.legs` may name one question from several legs and findings.
- **Breaks:** jkcfra

## V23 (standard): Two codes for one condition

- **Where:** packages/tool/case-checker/contract.ts:120-124, 132
- **What:** `version_not_held` says it covers a version "of the format", and `case_format_unknown` is the same condition from `slice/case-document`. A caller cannot tell which it will get, and the program needs two wordings for it. Leave the format out of `version_not_held`, or map the other to it.
- **Evidence:** `OpenRefused` 132 lists both.
- **Breaks:** xh1y8s

## V24 (standard): The package's file rules out imports its build needs

- **Where:** packages/tool/case-checker/CLAUDE.md:3; docs/engineering/slices/contracts/case-checker.md:67
- **What:** "It imports only … It may import no other" and the closed dependency list shut out `found/images`, which step 4 needs for pixels, and `found/id-spaces` and `found/jurisdictions`, which the notes say will be added. State the rule as no package that carries the store, and name them. Without `found/images` declared, a builder following the file cannot keep step 4.
- **Evidence:** contract.ts:410 against package.json's dependencies.
- **Breaks:** pg6v0z, rzqj80

## Checked and found sound

- The titles of the 24 cited entries outside the package's own keys match the canon's.
- Biome is clean on the package. The builder's type-check log shows no error; it was not run again.
- Nothing asks for a store, a clock or a network. No old id, open-work mark or foreign SQL is in the contract.
- The questions Bob has open are touched only where the notes say (`qbvmsv`).

## Already admitted in the notes, not counted again

The form of a calculation's input and results, what an evaluation also reads, a timestamp token's digest and time, and a later method version read as `case_malformed`. Until each lands, the code here that rests on it (`calculation_differs`, `timestamp_differs`, `version_not_held`) cannot be kept.
