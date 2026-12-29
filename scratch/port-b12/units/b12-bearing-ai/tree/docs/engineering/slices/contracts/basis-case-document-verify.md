# `slice/basis` and `slice/case-document`: blind verification

22 December 2026, at `ed01410`. Contracts only, judged against the canon as it stood that day, the standards, harvest map §6 item 310 and the task. 33 findings: 18 defect, 13 gap, 2 standard.

Evidence: reading, and one type probe (`tsc` over a scratch file) showing what the types admit and lack. No package test was run. The grade order and the content address were read; nothing was found in them. The packages have no tests, as intended, and `node --test` with no matching file exits 0.

A person named in the case counts as evidence of every cite (recommendation 4), so a sentence that puts the wrong named person beside a cited act is not caught. The coordinator accepted this, so it is not a finding.

## V1 (defect)

**Where:** packages/slice/basis/contract.ts:606-615 (step 2, step 5), 627; packages/slice/case-document/contract.ts:568-570

A withheld source at D is counted at D and only marked as lowered. The canon says a leg at the lowest letter counts only beside an independent one. Step 5 asks for corroboration only where the credit is team or project, so a withheld source attested by a member credited by name or cover counts at D alone, equal to a named source's D. `anonymous_uncorroborated` has the same hole. `InertWhy` `uncorroborated` (518) is worded for an anonymous tip only.

**Breaks:** qbvmsv (body as of 2026-12-22T05:22:42), 0ntazy, nwmb6j, dd0nv6

## V2 (defect)

**Where:** packages/slice/case-document/contract.ts:174, 549-598; packages/slice/basis/contract.ts:478-488

What the file says of a material and what the grade is worked out from can disagree, and no check compares them. `Material.source` may say withheld while the leg's `facts.sourceWithheld` is false; `Attestation.credit` may be `team` while `facts.credit` is null or `name`; `testimony`, `hunch` and `inherits` are free of the target's kind (a content leg may carry `inherits: {from:"edition", strength: A}`). `strength_differs` only recomputes from the same facts, so the case passes with a letter one or more steps too high, or with an anonymous tip counted alone. Shown admitted by a type probe. Derive these facts from the material and target, or add a document check.

**Breaks:** 0ntazy, 2s39kf, 83qa0p, k90vzg, wv1dww

## V3 (defect)

**Where:** packages/slice/basis/contract.ts:481-482, 365-371, 484; packages/slice/case-document/contract.ts:174, 257

The printed tokens undo the withholding. `voice` is equal for all legs resting on one member's word, and `Origin.ref` of kind `person` or `issuer` is equal wherever the origin is shared. All are in the public document. A team-credited account whose token equals that of a leg credited by name tells every reader whose account it is; a withheld source whose person token equals a named document's is named the same way. The contract says only that the token is "never the member" or "opaque", which does not prevent linking. It also does not forbid a token derived from the id, which could be guessed and confirmed.

**Breaks:** 2s39kf ("The answer never names the member"), wf89sa, yt47r5

## V4 (defect)

**Where:** packages/slice/case-document/contract.ts:248, 254-264, 287-303, 582-584

The format offers no way to withhold a source or member along a capture's route, and refuses the honest gap. `CustodyHop.who` is a bare string: naming the hop reveals the source or the team-credited member, and naming nobody is `custody_incomplete`. With `source.withheld`, the type still admits `author: {named}`, an identifying `origin`, `archivedCopy` and `title`, though line 70 promises "Nothing else of a withheld source is stated". No document or record check covers it (`source_not_consented` is about consent). `signed: {statement, signature}` is admitted with `credit: {level:"team"}`: the signature carries the member's key. Shown admitted by a type probe.

**Breaks:** wf89sa, yt47r5, 2s39kf, b89akp; survey E §4.2 item 3 lists these leaks to close

## V5 (defect)

**Where:** packages/slice/case-document/contract.ts:707-714 (`container`), 287-303, 786-789

A cleaned member document's container is given a path in the case file. The container holds the uncleaned original, which must not travel. The document has no field that gives a container's digest, so `checkManifest` must also call every one `file_unexplained`. The entry is at once a leak and impossible to list.

**Breaks:** k8jkfx; survey E §4.2 item 3 (the container of a cleaned document is withheld)

## V6 (defect)

**Where:** packages/slice/case-document/contract.ts:312, 714, 780-789

A calculation over a member-supplied document or photo cannot be published. Its input is "the case's own file of it", by digest: listing that file is `original_listed` ("under any path"), leaving it out is `file_missing`. The contract names no copy, no reduced input and no "not carried" state for an input, so an implementation must either leak the uncleaned original or refuse the case.

**Breaks:** k8jkfx, s6dgdk, fp4kz9

## V7 (defect)

**Where:** packages/slice/case-document/contract.ts:447-499, 484-485, 371-380

The case's bias manifest is missing. The canon requires each bias set and its revision, the fingerprint of the effective statements, "no manifest was in force" where nothing is adopted, and a statement where a proposed revision is pinned; a case document without the block is refused. `lens` holds statements only. An empty list cannot tell "nothing adopted" from "adopted, with no statement", and a checker cannot tell which revision was applied.

**Breaks:** py1hj7, ta68p1, wha162, hwte1z, 3fwfd1, pkxq4e

## V8 (defect)

**Where:** packages/slice/case-document/contract.ts:320-327

What was searched cannot be stated as the canon requires. `Look` is one search that was made, with a required `at` and free-text `outcome`, so "never looked", "undetermined" and "no subjects" have no form, nor has a level's count of unidentified referents or its cap at partial, nor the subjects taken from the case downward. No check refuses a silent level.

**Breaks:** 6y14ap, aj2v3q, e54h9q, mfcbfe, 8wzbyj

## V9 (defect)

**Where:** packages/slice/case-document/contract.ts:79-86, 108-112, 136-139, 344

The case's statements about itself cannot pass their own check honestly. Every fact must cite something, wherever it stands, but `Cite` cannot name an exclusion, a search, a bias statement, a contradiction or an earlier edition. "We left out the 2019 letters", "We searched the minutes and found nothing" and the acknowledgment have nothing to cite, and are `sentence_unsupported` unless mislabeled as opinion. `left_out` and `acknowledgment` are required, so this meets every case.

**Breaks:** pemzc2, 23zjx3, 1m777p, fzgj82

## V10 (defect)

**Where:** packages/slice/case-document/contract.ts:447-499, 167-175, 549-598

A leg on a standard, an occurrence or a derived connection reaches the reader as a bare id. The document carries materials and calculations only: no title or citation of the standard, no obligation's text or parties, no names for a connection's ends and nothing of its assertion. A reader cannot tell what the claim rests on, a sentence citing the leg finds no text, and `chain_incomplete`/`material_unlisted` do not notice. The ids may also trip `unpublished_reference`.

**Breaks:** 78563s, fp4kz9, qmqx5v, sxt8qr, rhreac

## V11 (defect)

**Where:** packages/slice/basis/contract.ts:608-610 (step 3)

Step 3 reads as crossing axes: "takes that finding's answer on each axis ... at the weaker of that letter and its own connection letter". Taken as written, a C connection lowers an inherited A on capture to C, composing two axes that are never composed. It must say the leg's own connection letter bounds the connection axis alone. The earlier code did not cross axes.

**Breaks:** fp5ec8, yps7gc; old strength/method.mjs `levelPair` ("per axis, never crossed")

## V12 (defect)

**Where:** packages/slice/basis/contract.ts:603-610, 508-509, 531

A connection bound the record cannot tell (`letter: null`), on a leg resting on a finding, has no rule. Step 1 names content legs (inert) and four derived kinds (undetermined), not the three finding kinds. An implementation that treats it as "no connection letter" lets the leg inherit the finding's whole letter, stronger than the unknown allows. Two implementations could answer differently under one version.

**Breaks:** zsn27p, k90vzg, 656z9m

## V13 (defect)

**Where:** packages/slice/basis/contract.ts:224-226, 295-307, 591-592

A held letter without a referent can never be named and not counted. `readQuestionBasis` is the one check of form, at reads as well as writes, and refuses the whole basis for `letter_without_referent`, so a question that holds such a leg becomes unreadable. The canon refuses it when written, and where held names it and does not count it; `Strength.withoutReferent` promises that, but no basis reaches it.

**Breaks:** p43tzz

## V14 (defect)

**Where:** packages/slice/basis/contract.ts:247-260

The assistant cannot suggest a version derived from one that has grounds. Declaring them is `ground_by_machine`; dropping them groups the origin's legs differently, which is `regroup_unattributed` unless `regrouped` names a member who did it, and none did. The contract must say what a suggestion does with its origin's grounds.

**Breaks:** vdg7nx, bce683, g2e3qw

## V15 (defect)

**Where:** packages/slice/case-document/contract.ts:418-433, 549-644

Nothing checks the machine-draft line. No `RecordCheck` says that `machineDrafts` is what the record holds, so a case that omits a drafted part passes every check of `CHECKS_VERSION` and is signed without the line. No `DocumentCheck` finds a part listed twice or a finding key that is not in the chain, both promised at 429-431. Nor do `writeCaseDocument` (501-504) and `writeCompleteEdition` (807-816) promise the line; only the type's comment does.

**Breaks:** 711200, harvest map §6 item 310, zsn27p

## V16 (defect)

**Where:** packages/slice/case-document/contract.ts:593-595, 410-415

`tie_unattested` cannot be judged from the document alone. The document does not say who the publishing members are: `publisher` is one `Credit`, which at team or project level names nobody, and `signs` has no doc comment. A checker can see only that some entry signs, so a second publishing member with no attestation, or an undisclosed tie, passes. It needs a record check.

**Breaks:** ebenw9, s6dgdk

## V17 (defect)

**Where:** packages/slice/case-document/contract.ts:157-160, 167-175, 571-573; 188-201

Form faults that `slice/basis` refuses in a question are admitted in a published case, where no check runs. A leg may name a ground that `ChainFinding.grounds` does not declare, or cut against while in one; an undeclared label still makes an independent set in `gradeFinding`, so the letter can rise with nobody asserting that the set is enough. A relied-on content leg may also have no passages, or passages and a version other than its target's address. Shown admitted by a type probe.

**Breaks:** 8bc8a0, 7t05mf, 1vfvys, 78563s, gmvnb7

## V18 (defect)

**Where:** packages/slice/case-document/contract.ts:372-380, 549-598; packages/slice/basis/contract.ts:104-112

A bias statement applied to a leg or a claim need not be printed. No check requires each `AppliedStatement.statement` and `appliedToClaim` id to be in `lens`, and no record check requires `lens` to hold every statement in force. A letter can be lowered, or a leg set aside, by a statement no reader can see, and the checker's lens report would name an unknown id.

**Breaks:** sa8jnn, e0bzrd, w6wxhr

## V19 (gap)

**Where:** packages/slice/case-document/contract.ts:270-276, 709-714

The package implements `fdjans`, and the contract has nothing for it: a covered photo travels with its copy's file digest only. No digest of its pixels is stated and no check compares one, so the file's own hash, which is informative only, is the sole means of verification.

**Breaks:** fdjans (an `implements` of f2amss)

## V20 (gap)

**Where:** packages/slice/basis/contract.ts:470-476; packages/slice/case-document/contract.ts:221-242

A stranger cannot confirm a strength taken from an edition. For this team's own earlier published case the leg states a frozen strength and nothing to check it by: no digest of that case document or manifest. For another team's, `AcceptedWork` gives a manifest digest but no address, and not the strength that edition published. The writer's word is the grade.

**Breaks:** wv1dww, fbgt6k, k90vzg, qmqx5v

## V21 (gap)

**Where:** packages/slice/case-document/contract.ts:848-895

`FixedWordKey` is called a closed list of what a case says in the format's voice, and lacks words for much it must say: why a leg counts for nothing or is undetermined (`InertWhy`, `UndeterminedWhy`), including "uncorroborated anonymous testimony"; sets of reasons and whether they share an origin; the identifying notice on every page; ties; people; accepted work and what did not recreate; readings left out and why; who tied the draft; where the writer's name came from; a sentence shown as opinion or question; and the drafted part that is a finding. Adding any later is a new format.

**Breaks:** bxd3z6, 5ptd22, 2s39kf, sbcvxz, 58m2k2, ypdwnb, cs1yvh, 8rjp59, x4f8n3, 711200

## V22 (gap)

**Where:** packages/slice/case-document/contract.ts:807-816, 830-844

The complete edition has no stated place for the ties, the people named, the exclusions, the case's statements (what was left out, what changed), the bar's reason, or accepted work, and `EditionSection` has no section for them. The order in the doc comment also omits calculations, timeline, strength, opened thinking and comments, which `EditionSection` lists. What changed must stand at the top of a new edition; nothing says so.

**Breaks:** 78563s, kjhgd2, ebenw9, pemzc2

## V23 (gap)

**Where:** packages/slice/case-document/contract.ts:203-204, 638-640, 536

A child of a divided question can be unpublishable. `dividedFrom` requires the parent's and siblings' ids; if one is unpublished, stating it is `unpublished_reference` and leaving `dividedFrom` null hides the division. There is no form for "not yet published". `writeFinding` does not say whether these ids or `appliedToClaim` are in the signed text; if they are, a later sibling or another project's lens changes the bytes it promises are the same in every case.

**Breaks:** 7xjzw9, eehfxf, e0bzrd

## V24 (gap)

**Where:** packages/slice/case-document/contract.ts:98, 108-139

An opinion is held tighter than the canon holds it. It need cite nothing, yet every name, figure and date in it must be in something it cites, and `Evidence.names` comes only with a cite. So an uncited opinion that names the team itself is `sentence_fact_not_cited`, against accepted recommendation 4. The canon leaves a member free to state their own words as opinion or question. The doc comment on `SentenceFactNotCited` also still says "in nothing it cites", without `names`.

**Breaks:** x4f8n3, brt1ka

## V25 (gap)

**Where:** packages/slice/case-document/contract.ts:84, 656-667

What a cite to a material holds is not said. The check reads the document alone, which has the extracted text's digest and not its text, so a `material` cite can hold only a title, author and addresses, or whichever passages its legs quote. Preparation and the checker could answer differently for one sentence under one checks version.

**Breaks:** brt1ka, zsn27p, k08bds

## V26 (gap)

**Where:** packages/slice/basis/contract.ts:611-615 (step 5), 481

Corroboration can come from the same person. The "another member's" test applies only where the other leg is testimony; a content leg whose off-the-record source the same member attests by name still bears out that member's anonymous account, though `voice` is defined to cover attestation. A `null` voice is not ruled on either: the earlier code let an unknown author bear nothing out.

**Breaks:** 83qa0p, 2s39kf; old strength/method.mjs `anonymityOf`

## V27 (gap)

**Where:** packages/slice/basis/contract.ts:121-131, 211-283

A leg written by the assistant may state a letter, or stand in the live basis or a member's own version with its role still authored by the machine; no fault refuses either. The roles rule is held only by the comment at 177-179.

**Breaks:** g2e3qw, x1cjnm, vtsr1n

## V28 (gap)

**Where:** packages/slice/basis/contract.ts:1-6, 194-202

The header says the falsifier is "written in a question's document, read back and checked" here, but `QuestionBasis`, `BASIS_FIELDS` and `writeQuestionBasis` hold none, and there is no writer or field name for one. Inquiry must invent the stored form that this contract claims.

**Breaks:** dj84ef, xh1y8s

## V29 (gap)

**Where:** packages/slice/case-document/contract.ts:188-192; packages/slice/basis/contract.ts:327-331

`ChainFinding.version.sha256` cannot be checked by a stranger and is not said to be so. `compositionDigest` covers every field, including the description, notes and members' handles, which the case omits. The digest is also a fingerprint of a withheld author's handle, confirmable by anyone who holds the other fields.

**Breaks:** qmqx5v, 2s39kf, cva6z9

## V30 (gap)

**Where:** packages/slice/case-document/contract.ts:393, 487-499

Smaller admissions. Both sides of a contradiction may be `notCarried`, which discloses nothing (387). `Source` with basis `already_public` has no citation. A reviewer's comment is signed by a bare string, so a member's name goes around `Credit` (494). A bar of `{capture: null, connection: null}` and `bar: null` are two forms of no bar (478), and a capture bar of D is admitted.

**Breaks:** 1a89rd, yt47r5, g7jv8z, 5mhwtg, 8399w9

## V31 (gap)

**Where:** packages/slice/case-document/contract.ts:445-499

The document cites the standard metadata (`2cw2bn`) and has no field for the area of government addressed or for related work from any team, and `team.address` may be null though the team's public page is the point of contact. `e21jw9` moves only the contact, status and challenges elsewhere. If survey E T10's "no new field" is meant to cover these, `2cw2bn` needs a fold, and the citation should not claim them.

**Breaks:** 2cw2bn, e21jw9

## V32 (standard)

**Where:** packages/slice/basis/contract.ts:627

The citation of `qbvmsv` carries its old title. The current one is "Evidence from a source whose identity is withheld counts one letter lower in a published case than from a named source". The port note's claim that every title matches is out of date. All other citations in both contracts match.

**Breaks:** 2807jn, n51h7f

## V33 (standard)

**Where:** packages/slice/basis/CLAUDE.md:3-10; packages/slice/case-document/CLAUDE.md:3-12

Both say "The package has no canon entry yet" and have an empty key list. Both have entries: `ztxtaw` (7 keys) and `f2amss` (10 keys). Run `canon package-keys` on each and remove the sentence. Both also carry process ("No implementation yet: the contract comes first (harvest map §6 ...)").

**Breaks:** s6cae3, 253mer
