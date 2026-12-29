# `intake/capture`, second round: verification

22 December 2026, branch `claude/s-capture2` at `9b12cc15`, read against the canon, the contracts and the four standards groups. No package test was run. The probes (`probe.cases.ts`, `two.cases.ts`) ran in workerd over the package's own test world: seventeen cases, each named below where it showed something. Ann and Bo take part in project TIPS; Ann and Cy in DUES.

## Defects

### V1 (defect) A copy of material just limited is opened to the whole team by a member who may not open it
- **Where:** `packages/intake/capture/src/redact.ts:291` (`releaseJudge` and `limits` are read before the copy is read) and `:363` (the commit asks only whether the redaction was approved).
- **What:** `approve` judges who may open the material, awaits the reading of the copy, and then files the copy without judging again.
- **Evidence (Q1):** Ann's letter is open; Bo made a copy of it and approves it to the team. While the copy is read, Ann limits the letter to TIPS, and is told `limited: [letter]`. Bo's approval then succeeds: Cy, outside TIPS, can't see the letter and reads the copy. Bo never held the letter. (P3b): Ann approves a copy of limited material to the team, hands the material to Bo while the copy is read, and her approval still opens the copy.
- **Also (P3, P3a):** where the approver can't see the material any more, the same race throws (`provenance refused a receipt (parent_unregistered)`, `an approved copy was refused (restriction_unseen)`) instead of refusing.
- **Breaks:** `72kdx3` ("nobody else can"; open copies "are limited with it"), `zfxwwe` ("that member alone can open it"), `19f91f`. No race of `handOver` or `limitToProjects` with another act is tested.

### V2 (defect) A redacted copy that two documents share stays open when one of them is limited
- **Where:** `packages/intake/capture/src/limited.ts:255` (`madeFrom`) and `:159` (`standingWith`): copies are found by `parent` alone.
- **What:** a copy whose bytes are held already is filed as a second sighting (`filing.ts`, `sighted`), so its `parent` names the first original only. Its approval (`REDACTION.approved`) and its arrival's `from_document` name the second, and neither is read.
- **Evidence (Q2):** two letters of Ann's have the same redacted copy, and a team question rests on it. Limiting the second letter answers `limited: [second letter]`: the copy stays open to Cy, and the question resting on it is not counted. Limiting the first is refused with `rests_elsewhere`. (P4): the same where the first letter is another member's.
- **The other way (P4b):** Ann's limiting of her letter also limits, and gives her, the copy Bo made and approved of his own open letter, since arrivals by redaction are left out of `brought_by_another`.
- **Breaks:** `72kdx3` ("the open redacted copies made from it are limited with it, what rests on one of them counting as resting on it"); `limitToProjects`' promise ("every open redacted copy made from any of them").

### V3 (defect) Material made from a public source can be limited
- **Where:** `packages/intake/capture/src/limited.ts:278` (`NOT_PUBLIC`) and `:285` (`staysOpen`): only the document's own arrivals are asked, and `unpacked` and `redacted` pass whatever the document they came from was.
- **Evidence (P1):** Ann captures a public address and approves an open copy of it. `limitToProjects` refuses the page (`public_not_limited`) and limits the copy, which Cy then can't see. (P1b): a file cut from a fetched archive is limited once the archive was removed; before that it is refused only as `held_openly`.
- **Breaks:** `72kdx3` ("Material fetched from a public source is never limited this way"); `PublicNotLimited`.

### V4 (defect) Handing on gives material to a member who can't read it, and nobody can open it afterward
- **Where:** `packages/intake/capture/src/limited.ts:194` (`handEach`) and `:159` (`standingWith`): the receiver is judged against the document named, not against what goes with it.
- **Evidence (P2):** Ann limits an open copy to DUES, then its letter to TIPS, and hands the letter to Bo, who isn't in DUES. The answer hands both. Bo gets `document_unknown` on the copy, Ann `not_the_receiver`, so nobody opens it or hands it on, and Bo's count is 2, one of them a piece he can't see.
- **Breaks:** `zfxwwe` ("hand it to another member of those projects"); `CannotHold`.

### V5 (defect) Opening an archive throws where a file of it is limited to a project its holder doesn't see
- **Where:** `packages/intake/capture/src/limited.ts:131` (`openEach`): `insideOf` is filtered by who holds each file, never by whether the call sees it, and `openOne` takes any refusal as a defect.
- **Evidence (P2b):** Ann limits an archive to TIPS, opens a file of it, limits that file to DUES, and hands the archive to Bo. `openToTeam` by Bo throws `the opening of a limited document was refused (bundle_unknown)`. The archive can't be opened by anyone.
- **Breaks:** `72kdx3`, `19f91f` ("a refusal is a code, never an exception"); `openToTeam` answers each item by itself. Mending V4 removes this way to it; the call should still not throw.

### V6 (defect) Limiting an archive throws where another member now holds a file of it
- **Where:** `packages/intake/capture/src/limited.ts:72` (`restrictionJudge`) and `:383` (the `default` branch of `limitAll`).
- **Evidence (P5):** Ann brings in a file limited to TIPS and hands it to Bo, who opens it. Ann then brings in an open archive that contains it. `limitToProjects` on the archive throws `the limiting of a document was refused (restriction_not_allowed)`: the file's arrivals are all Ann's, so `staysOpen` passes it, but its holder is Bo.
- **Breaks:** `19f91f`; `limitToProjects`' declared refusals, none of which is answered.

## Gaps

### V7 (gap) The giver still opens the bytes of a file they handed on
- **Where:** `packages/intake/capture/src/limited.ts:131` (`openEach`): files another member holds are left out in silence.
- **Evidence (P6):** Ann hands one file of her limited archive to Bo, then opens the archive. It opens, with that file's bytes in it, while the file stays limited and its entry reads `document: null` to Cy. The answer doesn't say that a file was left.
- **Breaks:** `zfxwwe` ("that member alone can open it to the team"); `openToTeam` ("an archive with every limited document that a file of it is held as"). Either the opening is refused while another holds a file of it, or a file isn't handed on without its archive.

## Standard

### V8 (standard) Comments of `kernel/authority` were re-wrapped, and three end on an empty line
- **Where:** `packages/kernel/authority/contract.ts:268`, `:547`, `:1371` (a last line ` *  */`).
- **What:** about ten comments that this change doesn't otherwise touch were re-wrapped, three of them leaving an empty last line. It adds unrelated lines to the diff of a contract.
- **Breaks:** `253mer` in spirit (a comment says how and why); the smallest change to a merged package.

## Looked at and found sound
- What a hidden project cites is refused in the one code, with nothing named, as `qqns9h8cy`'s option A has it, and in one place (`restsElsewhere`).
- The count shown before a removal is a number alone; one that can't be read must be seen too.
- With no hand-off, an owner, an administrator and the other readers can't open the material; `whoMayOpen` answers `nobody`.
- The reads without sight (`documentFacts`, `factsChanged`, `stillWaiting`, `broughtByMember`) are plain functions of the handle, and no op reaches them. A removed document leaves `factsChanged` (Q4), and positions are never used twice.
- `demand_kind_unlisted` is refused in `slice/looks` and `substrate/organisations`, and in looks alike whatever the item is.
- Naming a document twice in one hand-off answers `not_the_receiver` for the second (Q5).
