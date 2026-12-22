# `slice/content`: blind check of the contract

22 December 2026, branch `claude/contract-content`, commit `7a01887`. Read: the package's 12 keys and the 115 entries cited, the four standards groups, `contract.ts`, the notes, and the parts of its dependencies' contracts it uses. There is no `src/` and no test to judge, as the mode allows. One probe run, on typed chains and addresses. No package test, type check or lint was run; the builder's report of them is taken as given.

24 findings: 9 defects, 12 gaps, 3 standard. The first four matter most.

## V1 · defect

**Where:** `packages/slice/content/contract.ts:211-218, 312-315, 1123-1126, 1237-1238, 1256`

`MadeBy: "system"` tells every reader that a citation exists. It is defined as a piece made 'where a citation or an observation needed it', and `cite` is what a citing package calls just before it writes its reference. So in a captured document a `system` piece means somebody cited that place, though `readContent` promises not to say 'whether anything does'. With `contentWhere`/`registerCited`, `madeBy: system` beside `cited: false` ('cited by nothing' where only something hidden cites it) points straight at a citation in a project the caller cannot see. Also, `cite` called for the assistant is labeled `system`, not machine work of the assistant.

**Evidence.** Read against the comments on `readContent`, `cite` and `CitedReader`. The header (line 15) makes the same promise. Fix: `cite` records who called (member or assistant), the same value a mark gives; `system` only for an observation's own piece.

**Breaks:** 2x4bv8, fycvfs, m3nb22, 0xnnfv; contract lines 15 and 314

## V2 · defect

**Where:** `packages/slice/content/contract.ts:1018-1021, 1040-1041, 1046-1047, 1056-1059`

`howItTravels` tells any member who sees a document whether a case has asked for its copy: `not_made` is 'no case asked for one yet', `waiting` carries `since`, and `cleaned_copy` means one did. For a document used by a hidden project this discloses that a case is being prepared on it, and when.

**Evidence.** The states are defined by whether `carry` was called, and `carry` is only for the package that prepares a case. No sight of that case is applied. Fix: one answer for all three to a caller who only asks, or make the copy independently of any case.

**Breaks:** 2x4bv8, m3nb22, fycvfs

## V3 · defect

**Where:** packages/slice/content/contract.ts:312, 463, 621, 716, 727-738, 1167-1177, 1201-1211 (against 1138-1147)

An address does not name one document. The same bytes may have several homes (one open, one for each member and set of projects they are limited to), and the address is taken over the capture, the place and the chain, so equal passages in two homes have one address. Only `contentNamed` takes the document too. `readContent`, `attestText`, `newerCopiesOf`, `survivesIn`, `earnedBy`, `translateContent` and `portionEarns` take the address alone and answer one `document`. Undefined: which home answers, whose grade, whose attestations, whose `madeBy` and `stale`. If the piece is one row, facts from a limited home (an attestation, a mark, who made it) show in the open one; if it is one per home, a caller who sees both cannot say which they attest. The notes do not mention it; choice 9 sees it for copies only.

**Evidence.** `found/passages` `contentAddress` hashes `{v, capture_sha, extent, chain}` and no document (src read by probe). `intake/capture` `openToTeam` (contract.ts:1188-1192): 'opened too where the record holds the same bytes open elsewhere: both documents stand'; `heldAt` and `holdersOf` answer several documents of the same bytes; harvest map item 331 (e).

**Breaks:** jar177, 72kdx3, wtjztg; contract line 13

## V4 · defect

**Where:** `packages/slice/content/contract.ts:261-293, 872-882, 1104-1118, 1120-1121, 1138-1148, 1160-1165`

A withdrawn observation is not shown as withdrawn except by the observation's own ops. `ContentShown`, `Content` and `Earned` have no field for it, so `readContent`, `contentOfDocument`, `contentWhere`, `contentNamed` and `earnedBy` give its words and its D as if it stood, against 'Its words stay, marked'. It is also citable by another path: `cite` refuses it, but a leg written from an address through `contentNamed` is told only to ask `kernel/record`, which (the notes say) has no word for it. And 'what cites it already is flagged to be looked at again' has no item behind it: there is no feed of withdrawals (`staleAfter` is of stale pieces only) and no cascade is promised.

**Evidence.** Types read field by field; docs/engineering/slices/contracts/content.md, 'Blocks part', the `kernel/record` item. `kernel/record`'s `cascade` could carry the flag, if the contract said that content sets it off and with which cause.

**Breaks:** 1zq178, tnxf4b; contract lines 872-873

## V5 · defect

**Where:** `packages/slice/content/contract.ts:353-369`

`markCitable` is one op of nature `propose`, 'at the reversible rung' for a member. `kernel/ops` gives a weight only to an `authored` op; a `propose` op has none, and an `authored` op may not admit the assistant (`assistant_cannot_author`). So the rung promised cannot be declared, and a member's mark, which changes the record, is published as a proposal without rung or ground.

**Evidence.** packages/kernel/ops/contract.ts:273-278 and 419-421 (`OpSpec`: weight only where `N extends AuthoredNature`), 456-458. Fix: an authored op for members and a propose op for the assistant.

**Breaks:** 15d877, 1jm62j, fz5105; `kernel/ops` `OpSpec`

## V6 · defect

**Where:** `packages/slice/content/contract.ts:300-310, 463-466, 239-255`

Attesting a passage longer than `KEPT_WORDS_MAX` raises text the member was never shown. `readContent` gives 100,000 characters with `whole: false`; `attestText` takes the digest of 'the words the member was shown', and the attestation then covers the whole place and 'every piece of the same reading that lies within' it, to B. Nothing refuses it. It is not said either whether `digest` is of the words given or of the whole passage; the assistant's cut at 30,000 characters has the same doubt.

**Evidence.** `ContentWords.whole` exists, and no refusal of `attestText` names it. A whole document's piece is the common case.

**Breaks:** hg809e, 4s7mpn, 6k9gjx, ccv46r

## V7 · defect

**Where:** `packages/slice/content/contract.ts:621-645`

`translateContent` is a `look`, which 'only reads; it changes nothing', yet it sends the words to an outside provider and spends an account's money ('The words leave the team for the account's provider'). A `look` op publishes no weight, so a client cannot learn of the effect outside or show the cost. The like act in `intake/acquisition`, transcribing by an AI, was settled as reasoned with an effect outside.

**Evidence.** packages/kernel/ops/contract.ts:271-272, 306-311 (`effectOutside`); harvest map item 325 (i). Q1 in the notes (whether captured documents may be translated) is separate and stays provisional.

**Breaks:** 1952m5, 15d877

## V8 · defect

**Where:** `packages/slice/content/contract.ts:149-151, 924-936, 979-1014, 1030-1044`

A photo whose mark is recorded and whose copy is not made has no state and no way forward. The copy is made 'before it answers', so a stop between the two leaves standing marks with `copy: null` and `notMade: null`, which `PhotoShown` defines only for 'none stands'. `Carried` has `waiting` for a cleaned copy only, and the consumer `content-copies` makes only 'the cleaned copies asked for'. Nor is it said whether the mark is kept when `markPhoto` or `withdrawMark` refuses `files_unavailable`.

**Evidence.** Case analysis of the declared states: marks > 0, copy absent, no `CopyUnmade` code. Fix: a `waiting` state for the photo's copy, made by the consumer too, and one sentence on the mark's fate.

**Breaks:** p5p0rd, 18rb1g, jbyp51

## V9 · defect

**Where:** `packages/slice/content/contract.ts:145-147, 457-459, 463-490, 1123-1126`

A document read again under a chain it had before leaves its passages stale for good and unattestable. Stale is never undone, and the address under the returned chain is the old, stale piece's. `cite` 'under the document's current reading' then answers a stale piece, and `attestText` refuses it as `content_stale`, saying 'The passage is attested in the current reading', which is that same piece. Its old attestations stay stale too, so nothing can raise it.

**Evidence.** Follows from the address holding only capture, place and chain. The contract does not consider the case. How often a chain returns was not measured; nothing in `ReadingChanged` rules it out. Fix within one-way stale: let attesting be judged by whether the piece's chain is the current one, not by the flag.

**Breaks:** 10xrxj, jzrssh, ccv46r

## V10 · gap

**Where:** `packages/slice/content/contract.ts:1018-1031`

`Carried` of `whole` says nothing of the container a document came in, and `slice/case-document` carries a whole document with 'that container'. An archive this copy fetched, holding a relied-on text and a photo, would then take the uncovered original photo, camera details included, into the case. Neither the contract nor the notes mention it. The old code refused such archives.

**Evidence.** packages/slice/case-document/contract.ts:511-524 (`container`). Old rulings K2291 (2): an archive that holds any image is carried for no material, 'fail closed'; the like for an archive a member supplied (old case-carriage requirements, line 50). Content must say whether the container may travel, or name who does.

**Breaks:** k8jkfx, jbyp51 (Bob, K2108, K2248)

## V11 · gap

**Where:** `packages/slice/content/contract.ts:1024-1027`

Files that came in an imported case (`imported`) are not placed. 'What a member supplied is what no fetch of this copy's ever brought: given, in person, own browser or pulled': an imported file fits the first half and not the list. The canon carries as captured only what this copy fetched.

**Evidence.** packages/intake/capture/contract.ts, `Arrived.came`, has `imported` and `cited` beside the four listed.

**Breaks:** k8jkfx

## V12 · gap

**Where:** `packages/slice/content/contract.ts:969-977, 930-936`

`photoMarks` cannot say that a photo is out of use. It has no such refusal, and `notMade` holds only `found/images`' codes, so a held photo with marks answers either its copy, against line 14, or no copy with no reason. `markPhoto` and `withdrawMark` do refuse it.

**Evidence.** Refusal lists and `CopyUnmade` (line 958) compared.

**Breaks:** b1pq6n, 81qzj2; contract line 14

## V13 · gap

**Where:** `packages/slice/content/contract.ts:649-663, 727-738`

`survivesIn` has no answer for a piece whose own document is out of use. It refuses only what is not held or not seen, and `SurvivalUntold` names only the other document (`there_held`). Either the held words are compared, and a likeness given from them, or the answer must be undetermined with a cause the type lacks. A newer copy whose reading was refused, or that holds no text, has no fitting cause either: `there_unread` is 'nobody has read it'.

**Evidence.** `newerCopiesOf` refuses `document_not_in_use` for the same piece, so the two items differ.

**Breaks:** cs5gc8, 81qzj2; contract line 14

## V14 · gap

**Where:** `packages/slice/content/contract.ts:665-682`

Grade A is 'the same words at the same place' and B 'the same words elsewhere'; the canon says byte-identical and identical text. What counts as a word, and whether case, punctuation or spacing may differ, is not said. A changed decimal point or minus sign could then read A, 'unaffected', and raise no notice.

**Evidence.** Compared with mvv1h5's text. `markCitable` does state its tolerance ('but for its spacing'); this item states none.

**Breaks:** mvv1h5, xcncd6

## V15 · gap

**Where:** `packages/slice/content/contract.ts:261-293, 304-310, 1104-1118`

A piece's words do not say which of them are the envelope's. `intake/acquisition` answers each part with `says: document | envelope`; here the parts become one string, and `part` is `null` where there are several. A whole document's words, or a range's, then mix reviewers' comments and tracked deletions with the document's text, unmarked. `Content`, which citing packages quote from, carries neither `part`, `hidden` nor `machineRead`. The contract cites `pzyr5w` on `ContentShown`, with no field that meets it for such a piece.

**Evidence.** packages/intake/acquisition/contract.ts:1775-1780 (`PassageText.parts[].says`, `machineRead`).

**Breaks:** pzyr5w (provisional), 0xnnfv

## V16 · gap

**Where:** `packages/slice/content/contract.ts:378-382`

'The same one again is the same' holds only if the typed step leaves out its instant, and the contract does not say so. The chain is part of the address, and `Step.at` is 'when' the member typed; a builder who fills it gives every repeat a new address, and an attestation of the first does not raise the second.

**Evidence.** Probe: `canonicalChain` of a typed step with and without `at` gives two texts (`{member, step, text_sha256}` against `{at, member, step, text_sha256}`), so two addresses. State that the instant is kept beside the piece.

**Breaks:** yvq76s; contract lines 381-382

## V17 · gap

**Where:** `packages/slice/content/contract.ts:1293-1306, 97-101`

No way to expunge an observation. `forgetContent` is reached only through capture's `registerDocumentForgetter`, for captured documents, and no op here removes an observation, though the package owns the type and says nothing but an expunging removes a row. An account that a court order or the law requires removed stays. The notes do not list it.

**Evidence.** No other item takes an `ExpungeGround`; `expungeDocument` is of `INFO` documents.

**Breaks:** 2tmbhk, etn4a5, d5kpaf

## V18 · gap

**Where:** `packages/slice/content/contract.ts:910-919, 969-977`

Every mark on a photo shows who made it and when to any member who sees the photo. Marks are made while a case is being prepared, so a mark by a member of a hidden project tells others that the project is preparing a case on that photo. The contract withholds just this for passages (notes, 11). The canon asks for the name only of who withdrew a mark. The notes neither state nor weigh it.

**Evidence.** jbyp51 lists 'already withdrawn and by whom'; the old code did show `by` and `at` (case-carriage R10), so this may be kept as a decision, but it must be stated with its tradeoff.

**Breaks:** 2x4bv8

## V19 · gap

**Where:** packages/slice/content/CLAUDE.md:12-25; docs/engineering/slices/contracts/content.md:91

Rules in the groups this package `implements` have no item here, and only the notes say so: the attribution level kept with an observation (`51xhbz`, `qf5gjf`), choosing a mention (`qe31gt`), narrowing (`rc826r`, `fjkdhm`), adopting or keeping (`x3v5c1`). They are assigned to packages with no contract yet, by T1, a recommendation not folded. Until the links move, a change to those rules is notified to this package alone.

**Evidence.** `canon show` of thpndn, t8dwf6, 660qhs and r1a66b against the exports. The assignment itself looks right.

**Breaks:** jjnbmj, s6cae3; task: a canon entry of the package not covered

## V20 · gap

**Where:** `packages/slice/content/contract.ts:716-725`

`newerCopiesOf` is admitted to the assistant, while the canon has the answer asked for 'by a member at the citation'. The comment says both. Drop the assistant, or say in the notes why it may ask.

**Evidence.** Compared with 6qe22n's text; not among the decisions in the notes.

**Breaks:** 6qe22n

## V21 · gap

**Where:** `docs/engineering/slices/contracts/content.md:28`

The notes say that of a passage over 100,000 characters 'only the address and the digest stay' once it is read again. The contract's `words: null` branch carries no digest (line 310), nor does `Content`. One of the two is wrong.

**Evidence.** Type at contract.ts:308-310.

**Breaks:** xh1y8s

## V22 · standard

**Where:** `packages/slice/content/contract.ts:601-602, 492-493, 784-785, 853-855`

Four codes each stand for two different conditions a member must be told apart: `translation_over` (too long, or its words not kept), `attestation_unknown` (none of yours, or already withdrawn), `observed_at_refused` (unreadable, or in the future), `not_the_author` (not yours, or no owner of the project). Marks and observations have a code of their own for 'already withdrawn'.

**Evidence.** Words are bound to codes at the edge, so one code gives one sentence.

**Breaks:** 19f91f, xh1y8s

## V23 · standard

**Where:** `packages/slice/content/contract.ts:1249-1257`

`ContentSought`'s comment is ambiguous: '`below` a letter being weaker than it, or undetermined, or not applying' may mean that `below` also finds undetermined and not-applying caps, or that those are other values of the filter. The two readings give different results for 'every region read below a cap'.

**Evidence.** Two readings of one sentence; the type does not settle it.

**Breaks:** w5j55g, xh1y8s

## V24 · standard

**Where:** `packages/slice/content/contract.ts:241, 749, 873, 1021`

Comment lines left unwrapped: 146, 134, 125 and 184 characters, where the file wraps near 120. Biome does not catch it.

**Evidence.** Measured with awk.

**Breaks:** 8d8r8x (form)

## Checked and found sound

- The titles of all cited entries equal the canon's; every export has a doc comment; no old ids, TODOs or SQL.
- Attestation: B at most, a typing and the machine's text kept apart, the typist refused, stale kept and not deleted.
- `document_unknown` and `content_unknown` answer alike for what is not held and what is not seen; a page says nothing of what it passed over.
- The standing of an image cited as itself, an undetermined cap and testimony are three distinct answers.
- Clock and randomness are passed in, and the copies consumer takes an expiring claim and writes its marker last.
- `portionEarns` says undetermined where the mention is unplaced or the machine would choose; what it lacks from `substrate/ties` is named in the notes.
- The questions for Bob: only Q1, and it is rightly his. It was not raised again.
