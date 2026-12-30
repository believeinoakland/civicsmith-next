# Verification: what a case says of a contradiction it discloses

22 December 2026. Branch `claude/disclosed-contradiction`, commits `a450d207` and `94812c5b`. Blind review against the canon, the contracts and the four standards. No package test was run; the evidence is from reading and from two probes over `writeCaseDocument`, `readCaseDocument`, `checkCaseDocument` and `caseEvidence`.

The builder's port report was opened along with the diff, before this review was finished. The findings rest on the sources and the probes, but the reading was not wholly blind.

## Findings

### V1 (defect): an acknowledgment's clock time excuses a sentence that tells an unnamed source's hour
- **Where:** `packages/slice/case-document/src/evidence.ts:319` (`acknowledged.at`), read by `sentencesTelling` in `packages/slice/case-document/src/hour.ts`.
- **What:** `caseEvidence` now gives a contradiction's acknowledgment instant as a text it holds. `sentencesTelling` excuses a time of day that any cited text gives, on whatever day. So a sentence that gives the hour a letter came in is passed when it cites a contradiction acknowledged at the same clock time on another day. Before this change a contradiction gave no time of its own.
- **Evidence:** a case with an unnamed letter of 9 March 2024, and the account sentence "On 9 March 2024 at 14:05 a letter came to us." citing the contradiction and the letter. Acknowledged `2026-09-01T10:00:00Z`: `hour_told` and `sentence_fact_not_cited`. Acknowledged `2026-09-01T14:05:00Z`: no fault of either kind. The same looseness already exists for other cites that hold an instant (a look, a level); this change adds one more. The sound fix is for a time to excuse only where the cited text gives it for one of the days judged.
- **Breaks:** `tk2hrm`.

### V2 (gap): a review copy's evidence now needs an acknowledgment that may not exist, and `slice/case-drafts` was not brought along
- **Where:** `packages/slice/case-document/contract.ts:1245`; `packages/slice/case-drafts/contract.ts:715-742`.
- **What:** `CopyEvidence.facts` is typed `AsData<CaseDocument[Part]>`, and `"contradictions"` is one of its parts, so that contract does carry the changed type. A review copy is drawn from a draft at any time, before anybody has acknowledged a contradiction. `acknowledged` is required, so the composer must either leave out the whole part (`undrawn`), which hides every disclosure from the reviewer, or state an acknowledgment nobody gave. `EvidencePart`'s comment says that what exists only once a case is prepared is left out, and names the statement's acknowledgments, but not this one.
- **Evidence:** the two types. The port report says that `slice/case-drafts` does not name the type and needs no change.
- **Breaks:** `872ndz` (as complete as a publication can be, naming what is missing), `kz6rn4`, `xx89t3`, and the task's "where `slice/case-drafts` or another contract names the type, bring it along".

### V3 (gap): the case does not say that a disclosure reaches one level
- **Where:** `packages/slice/case-document/src/content.ts:1442` (`contradictions`); no key in `FixedWordKey`.
- **What:** nothing in either form of the page says that the disclosure covers only the finding's claim and what each leg points at.
- **Evidence:** the section as written by `writeCaseDocument` for the full-form fixture. The port report raises it as a question; the canon is settled, so there is nothing to ask. The omission predates this change.
- **Breaks:** `g2hjvc` ("It says so"), `bas156` ("reaching one level and saying so").

### V4 (gap): a case can't say that some contradictions could not be read, and the contract refuses it instead
- **Where:** `packages/slice/case-document/contract.ts:1776-1783` (`contradiction_undisclosed`).
- **What:** the comment, rewritten here, still makes a failed read refuse the case. `slice/contradiction`'s `Disclosures.whole` promises that "a case published without it says that some could not be read", and `contradiction.md` (what `slice/case-preparation` does) says to let the case say so "rather than stop it". The format has no field for it, so the two contracts can't both be met.
- **Evidence:** the two contract texts. It predates this change, but it is in the same notes and in an item this change rewrote.
- **Breaks:** `1a89rd` (discloses and never blocks), the contract of `slice/contradiction`.

### V5 (gap): `notCarried` is false where the other side is a claim and not a document
- **Where:** `packages/slice/case-document/src/words.ts:356` (`contradiction.not_carried`); `packages/slice/case-document/contract.ts:1230-1241`.
- **What:** the other side of a conflict may be another question's claim or a project's conclusion (`SideShown.document` is `null` "for what is in none"). If every member may see it and the case doesn't hold it, the only form is `notCarried`, which prints "The other side is in a document this case does not carry." That is untrue in a signed text. `not_shown` would be untrue too.
- **Evidence:** pairs of the keys `same_subject`, `same_passage` and `same_question` have claims or conclusions as sides. The words predate this change, which now says in the contract that `notCarried` is always a document.
- **Breaks:** `kz6rn4` (both sides stated), `8hjqyh`.

### V6 (gap): the tests do not show that a cited contradiction holds how it stands
- **Where:** `packages/slice/case-document/test/sentences.test.ts:352-354`.
- **What:** `caseEvidence` now gives the standing's words and, for a side not carried, its sentence. The test checks sides, a name, a date and the publisher's words only. Dropping `say("contradiction.<standing>")` or `say("contradiction.not_carried")` from `evidence.ts:316-317` fails no test.
- **Evidence:** the three rows of that test. No other test asks `caseEvidence` about a contradiction's standing.
- **Breaks:** `gjgwft`, and `caseEvidence`'s contract ("all the document states of it").

### V7 (standard): one citation stands twice on one entry
- **Where:** `packages/slice/case-document/src/words.ts:384-385`.
- **What:** `// canon:mtb4xp` is written on two lines running above `deleted.court_order`; this change added the second.
- **Breaks:** `n51h7f` (several citations stack, one line for each).

### V8 (standard): a test's comment does not say what it means
- **Where:** `packages/slice/case-document/test/document.test.ts:207`.
- **What:** "It is not told as a document the case does not carry, nor the other as it." can't be followed, and the assertion under it only shows that a field `notShown` is refused.
- **Breaks:** `253mer`.

## Looked at and found sound

- A second side beside `not_shown`, one side beside another standing, an unknown standing, a field too many, a recipient as the acknowledger, or a name beside the `team` level: each is refused as `case_malformed` at its path. An acknowledgment by day alone reads back.
- A zero-width name counts as blank.
- An id of a hidden question or project typed into the publisher's words passes. The contract says so plainly, and a document alone can't tell.
- The mark is in both forms: a word in the signed text, and a border as well in the complete edition.
- The checker's specification names every field and standing. `slice/publication` lets an order reach the acknowledger's name, and marks a carried side whose material an order withholds.
- The code is pure: no clock, no randomness, no state between calls.
