# `tool/case-checker` and `slice/case-document`: blind verification of the last change

22 December 2026, on `92e759b`. The package's tests were not run. The probes are in `/tmp/claude-0/s/988651612951/scratchpad/case-seals` (`p1.ts`, `p2.ts`).

## Findings

### V1. defect: an opening made for another case or edition passes as this case's once its two labels are retyped, and nothing says so

- **Where:** `packages/tool/case-checker/contract.ts`, `SealCheck` and its `limit`; `src/seals.ts:19-40`; `src/program.ts`, `sealLines`.
- **What:** the case and the edition are under no digest. The check compares them as if they showed something, and neither the answer nor the contract's account of the limit says that they show nothing. The limit names four things: that the work was done, that the list was the only one, who made it, and the authority's signature.
- **Evidence (`p1.ts`):** an opening made for `CASE-2026-0002-another-case`, edition 2, of the same team and project, gives `opening_other_case`. With only `case` and `edition` retyped, `differs` is `[]`, and the program prints `seal.holds` and ends 0. The code can't detect this, so it has to be said.
- **Breaks:** `Opening` in `slice/seal-format`: "an opening copied beside another case proves nothing of that case. Whoever shows an opening to a reader says so". Also the row for this package in `contracts/published-changes.md` ("Say what an opening does not prove, by `Opening`"), and `t3ek38`.

### V2. defect: the limit says that the list existed where that was not shown

- **Where:** `packages/tool/case-checker/contract.ts`, `SealCheck`; `src/seals.ts:40`; `src/program.ts`, `sealLines`.
- **What:** every answer carries `shows_only_that_the_list_existed`, in two cases where it is not so:
  1. **The opening has a fault.** With `timestamp_unreadable`, `timestamp_differs`, `work_not_in_seal` or `project_not_in_week`, nothing shows that the list existed by any instant.
  2. **The authority's signature was not checked.** It never is. The contract says that no fault means the list "existed by that instant", but anyone can make a token with any time in it. The doc comment says the signature is not checked; no code in the answer does. The same package gives a document's timestamp a code of its own, `timestamp_authority_not_checked`.
- **Evidence:** in `p1.ts`, a token of `AAAA` gives `differs: [timestamp_unreadable]` beside `limit: "shows_only_that_the_list_existed"`. The tests' `tokenOver` makes a token that no authority signed, and it gives `seal.holds` and status 0. A reader of `--json` sees nothing about the authority.
- **Breaks:** `mwv4q5`, `t3ek38`, `tb4xce`; the contract's own "nor that the authority signed the token"; step 5 of the seal's specification.

### V3. defect: a record that the signed text names inside a sentence is reported as not in the case

- **Where:** `packages/tool/case-checker/src/seals.ts:8-14, 36-38`; `contract.ts`, `RecordNotInCase`.
- **What:** `textsOf` takes only strings that are an id and nothing else. `Opening` opens "those lines ... whose record the edition's signed text names", and step 6 of the published specification tells a stranger to check that the "signed text names every `record`". An id written in a title, a claim or a sentence is named in the signed text. A stranger who follows the specification finds agreement, and this checker says `record_not_in_case` and ends 1.
- **Evidence (`p1.ts`):** with the title `See INFO-2026-0099-another-letter`, a line on that record gives `record_not_in_case`. With the title exactly the id, it gives none.
- **Breaks:** `slice/seal-format`'s `Opening` and its specification, step 6; `RecordNotInCase` ("The signed case names no record that the line names"). The narrower reading may be the better one, but only a comment in `src/` states it. The two contracts and the specification need one rule.

### V4. gap: a line on the case's own id or the project's id counts as a record the case names

- **Where:** `packages/tool/case-checker/src/seals.ts:8-14`.
- **What:** `textsOf` gathers every string of the document, whatever field it is in, so the document's own `case` and `project` and any free text that is exactly an id all count.
- **Evidence (`p1.ts`):** openings whose one line is `PROJ-2026-4k7m2p9qa3xtn6bw`, or the case's own id, give `differs: []`.
- **Breaks:** `t3ek38` ("An opened line names a published thing"): a project is not one. Settle it with V3.

### V5. gap: the answer does not say whether a line is the thing itself or only cites it

- **Where:** `packages/tool/case-checker/contract.ts`, `SealCheck.lines`; `src/seals.ts:34`; `src/program.ts`, `sealLines`.
- **What:** `SealCheck` gives a count of lines. It drops each line's `as` and its record, and the limit does not say that a `cited` line shows no member's work on the thing. A reader told that "3 lines" hold can take all three for work done on those records.
- **Evidence:** `SealCheck` has no such field, and no `seal.*` key carries it. The seal's specification lists this among what an opening does not prove. Every opening in this package's tests has `as: "itself"`.
- **Breaks:** `t3ek38` (an opened line "says that something the project worked on is that thing or cites it"); `SealedWork` ("never that a member worked on it").

### V6. gap: openings of one week that contradict each other, or are not all given, pass with nothing said

- **Where:** `packages/tool/case-checker/src/seals.ts:19-42`.
- **What:** each opening is judged alone. Parts 1 and 2 of one week with different roots cannot come from one sealed list. `checkOpening` says it does not judge "one part of a week against another", and this package neither judges it nor says that it was not judged. Part 1 of 2 given alone also passes; only `part` and `parts` show it.
- **Evidence (`p1.ts`):** two openings of `2026-W35` for one case, parts 1 and 2 of 2, with different roots, give `[[], []]`. Part 1 of 2 alone gives `seal.holds` and status 0.
- **Breaks:** no entry asks for the comparison. The gap is that a check not made is left unsaid, against the contract's promise that `differs` holds "everything in it that does not agree". The builder's report raises the first half as its question 2.

### V7. gap: the format still takes, and its specification shows, a case id with a slug and a number in order

- **Where:** `packages/slice/case-document/src/document-shape.ts:611, 623`; `packages/tool/case-checker/src/specification.ts:21`.
- **What:** the project's id is now read as opaque, and the case's is not. The specification's one example of an id is `CASE-2026-0001-harbor-lease`, a form no new case has.
- **Breaks:** `a7ncz0`: "the ids of information, projects, cases, drafts and some others are opaque". The form is permanent after the first published case. The reader may stay wide by decision (the report's question 3), but the example is wrong either way.

### V8. gap: parts of the program's answer for seals are not tested

- **Where:** `packages/tool/case-checker/test/seals.test.ts`, `test/program.test.ts` (the opened-seal and JSON tests).
- **What:** no test gives more than one opening, so `given` above 0, the file named beside each answer and `--seal` given again are unproved. No test reads `seals` in `--json` with an opening in it, or the line's number, printed from one while the code counts from zero.
- **Evidence:** `p2.ts` shows that three seals, their files and `line=2` come out right today, so this is a lack of tests and not a fault.
- **Breaks:** the promises "by its place among those given, from zero" and "may be given again" (`2nzkzj`: a test proves a promise the contract makes).

## Checked, with nothing found

- **Another team's or project's opening:** the slug is under the timestamped statement and the project under its digest, so by the digests retyping either gives a fault of the seal itself (read in the code, not probed). `opening_other_case` is given for all four fields.
- **`timestamp_before_week_ended`:** a token that agrees and is before the week's end gives that fault alone.
- **Refused seals:** a text that is not JSON, one of no known format and one with a field missing each end 2 with the right code, in words and in JSON, with nothing checked.
- **The calculation's new fields:** `terms`, `period` and `moneyFacts` are required, refused at their paths where malformed, printed on the signed page and in the complete edition, and stated in the specification. On the signed page, a line break in the terms does not make a heading. What the record alone can judge is said as `calculation_misstated`.
- **Workers safety:** `checkSeals` and the new code keep no state between calls, start no promise that is not awaited, and read no clock or randomness.
- **The standards:** no old id, process comment, `TODO` or SQL was brought in by the change, and no English is returned by the checker's code.
