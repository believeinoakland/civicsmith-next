# Blind verification of `slice/public-read` (contract)

22 December 2026, on `93acf04` and `3851513`. Judged against the canon, the four standards groups and the contracts it depends on. No test was run: there is no code and no test. Biome is clean on the folder, and every citation's title is the canon's today. Lines are of `packages/slice/public-read/contract.ts` unless another file is named.

## Defects

### V1. The stake in a matter is missing from every page but one
- **Where:** 422-426 against 594-609, 618-630, 639-647, 651-656, 662-668.
- **What:** `showMatterStake` promises to show the stake "on every page of that project's cases". Only `CasePage` has `matterStake`. `DocketPage`, `EntryPage`, `FeedPage` and `FindingPage` have no field for it. So a reader who comes by the docket, the feed or a finding's page, and a copy that pulls a docket, are shown the team's general stake and never the one in the matter.
- **Also:** `matterStake: null` cannot tell "none declared" from "the package that keeps it never said". The old code answered `undetermined` there.
- **Breaks:** the item's own promise; `xn8hzq`, `rhyyaf`; `8ghvb1` for the null.

### V2. A finding's opening cannot say what a court order withholds of it
- **Where:** 538-545, 621-628.
- **What:** `publication` lets an order name "one field of an edition's case document with all beneath it", so `findings[0]`, `findings`, or `chain[2].inquiry` can be withheld. `FindingOpening.key` and `question` are plain values, and so are `FindingPage`'s `findingEdition` and `question`. No implementation can both answer the type and withhold them. An order on one axis of a strength or a bar cannot be said either: the type has the whole or nothing.
- **Evidence:** `slice/publication/contract.ts`, `OrderedPart` (`field`) and `ShownDocument` (`in_part`: "each such field replaced by the `Withholding` in its place").
- **Breaks:** `0dzqr5`; the comment's own "as it may be shown".

### V3. A finding's page tells what the case's page withholds, or answers falsely
- **Where:** 583 against 611-630.
- **What:** Where an order withholds a whole edition, `CasePage.findings` is empty. `FindingPage` for one of its questions must then do one of two things. It lists the edition, with the finding's key and edition number, and so tells that the withheld edition has this question as a finding. Or it leaves it out and answers "no published case has it", which the comment says an empty page means, and which is false and silent. The contract does not say which, and has no form for "an order withholds this".
- **Evidence:** the only read by question is `editionsOfFinding`, which `publication` keeps for packages and never for a reader.
- **Breaks:** `0dzqr5` ("never silently"), `gpxv9c`.

### V4. `readPulledPage` cannot refuse another case's docket
- **Where:** 891-893, 895-910.
- **What:** It promises to refuse "another page than the one asked for", but takes only `at`, the kind of page. A copy asked for case A's docket that answers case B's, or an earlier page of the same docket, passes. If B's docket is empty, the citing team reads that nothing happened to A.
- **Fix:** take the `PublicTarget` asked for, and compare the case.
- **Breaks:** its own promise; `72gswq`.

### V5. The list of keys tells of projects not published
- **Where:** 60-68, 131-134, 201-208.
- **What:** `owners` gives the key of every member "who owns a project", with hidden projects and projects that published nothing among them. The copy is made again as soon as the set differs, and the page gives `asOf`. So a stranger who asks daily sees a key appear, or go, and when, as an unpublished project is begun, handed over or left by a member who owns no other. That is a count and a time of something unpublished. `tsdy52` does say "its owners'" keys, so this needs a question; the notes list neither the effect nor the question.
- **Recommend:** list the keys of owners of projects that have published, with every key that signed something here. A case's first edition brings its key with it.
- **Breaks:** `yw3b6b` ("any difference in the answer would disclose the project"); the header's lines 6-8.

### V6. `asOf` cannot carry what the page and the checker rest on it
- **Where:** 130-134, 204-208; `public-read.md`, row `tool/case-checker`.
- **What:** The copy is made only when something differs, so a list that is right and unchanged keeps an old date. A list that is stale because a reader cannot tell keeps an old date too, and the two look alike. The notes recommend that the checker answer "Did not recreate" where the list was made after the case was published. A case signed with a key already on the list causes no new copy, so for a forgery dated after the last change the list is always "before" it, and the recommended rule never catches it.
- **Fix:** record when the copy was last found right, or state the limit and withdraw the recommendation.
- **Breaks:** `8ghvb1`; the purpose `tsdy52` states.

### V7. One key that cannot be told holds back the slug and every other key
- **Where:** 60-68, 130-134, 166-168.
- **What:** One consumer copies "the team's slug and keys", and "where the readers cannot tell, the copy stands as it was". Read as written:
  - `owners` answering `null` leaves the slug uncopied. The notes say no reader of keys exists yet, so until one is given every public page and every stamp has `team: null`, with cases published.
  - `revoked` answering `null` for one key keeps another key's revocation off the page.
- **Also:** `team: null` means both "no team is recorded" and "not copied yet", which `x7n3hk` keeps apart (recorded, none, could not read).
- **Fix:** copy the slug by itself, judge each key by itself, and tell the two nulls apart.
- **Breaks:** `ezdzd5`, `ff60cc`, `x7n3hk`, `tsdy52`.

### V8. A text of more than one line is both allowed and refused
- **Where:** 226-228.
- **What:** `TextRefused` refuses a text that "holds a control character", and separately "a display name of more than one line". The second clause implies that a stake or an account may have several lines, but a line break is a control character (U+000A), so the first refuses it. A team could not write why it exists in two paragraphs.
- **Breaks:** `58segb` ("as long or short as it likes"); `xh1y8s` (a promise its reader can rely on).

## Gaps

### V9. No address is stated, and no way to ask for a page as data
- **Where:** 460-466, 846-847, 895-899.
- **What:** The notes say "addresses are part of the contract", and `publicPath` says an address never changes once served, in every team's copy alike. No address is given, so what is approved for good is not here to approve. The edge gives a page "as canonical JSON where that is asked for", without saying how one asks. A citing copy that uses `publicPath` and `readPulledPage` therefore cannot know how to obtain the text the second reads. The one tag also stands for the drawn page, the JSON and the feed, whose words change with a release while the tag does not.
- **Source:** `15k68j`, `2xm2c4`, `xh1y8s`.

### V10. The bound on a pulled page is not stated, and a copy's own page may pass it
- **Where:** 505-506, 891-898.
- **What:** `readPulledPage` bounds size and nesting by numbers it does not name. The door gives 100 entries to a docket page, each with its text and the same facts again. At the 64 KB an entry `publication` recommends, that is about 13 MB. Nothing promises that a page this package gives is one it reads, so an honest docket could be refused as malformed.
- **Source:** `72gswq`, `2xm2c4`.

### V11. A feed's entries come again when the copy's address moves
- **Where:** 877-879.
- **What:** Each entry's id is its address, "so it is never shown twice". The address begins with the copy's origin, which is read afresh and may change (limit 13 of the notes). Every entry then has a new id, and feed readers show all of them again. An id made of the case, the entry's number and the slug would keep the promise.
- **Source:** the item's own promise.

### V12. Asking the domain too soon takes a verified domain off the page
- **Where:** 311-316, 370-379.
- **What:** `checkDomain` records whatever comes, `host_held` included, and the domain is public only while the latest verdict is verified. An administrator who presses the button again while the pace holds the host hides a domain that no one asked and that nothing is wrong with. The notes' limit 3 speaks of a failed check, not of one never made. Either nothing is recorded where nothing was asked, or the limit is listed.
- **Source:** `j9bded`; the task (every limit listed).

### V13. Nothing says whose verdict a late answer is
- **Where:** 126-137, 352-355.
- **What:** A check waits on an outside host. Meanwhile another administrator may claim another domain, a check started later may finish first, or the copy's address may change. The contract does not promise that an answer is kept only for the claim, address and slug it was asked for, nor which of two overlapping checks is "latest". A verdict for the old host could make the new one public. After a change of address, a domain whose file names the old one stays public as verified for up to a day.
- **Source:** `j9bded` ("exactly when the file names this copy's address and the team's slug"), `c4p7nt`.

### V14. A disclosed stake, a name and a logo are weighed as if they could be taken back
- **Where:** 230-240, 242-252, 281-292; `public-read.md` choice 10.
- **What:** `showAccount` states an effect outside, since it cannot be taken "out of the hands of whoever read it". The stake, the name and the logo are public from the same instant to the same readers, and say only "reversible". The rung may be right, but the second part of the weight is not stated, and the reason given for `showAccount` holds for the stake too.
- **Source:** `1952m5` ("a disclosure once read"), `2044b9`.

### V15. Administrators' names are kept in the scope strangers are answered from
- **Where:** 52-58, 385-408; `public-read.md` choice 9.
- **What:** `3a0xv6` gives the published scope signed editions, and its reason is that an unauthenticated caller never touches anything else. `slice/publication` keeps every member's name out of that scope for the same reason. Here the handles of administrators, earlier names, withdrawn accounts and unverified domains stand in it, held back only by a test yet to be written. The notes call it a cost. The fold they propose names "the team's public face" and not this private history, so whoever approves the fold would not learn of it.
- **Source:** `3a0xv6`, `gpxv9c`.

### V16. Limits a member would meet that the notes do not list
- **Where:** 327-328, 389-391; `public-read.md`, refusals.
- **What:** a domain's file over 16 KB counts as not the file; members see only the 20 latest checks; and those of V5 and V12.
- **Source:** the task; `RULES.md` 4.

## Standards

### V17. Doc comments list refusal codes
- **Where:** 725-726 (`readCase` names `CaseUnknown` and `EditionUnknown` and when each is given).
- **Source:** `xh1y8s`: codes are listed once, in the type, and "the item's doc comment does not enumerate them".

### V18. The list of reads never shown is short by two
- **Where:** `packages/slice/public-read/CLAUDE.md`, "The contract".
- **What:** It names four reads of `publication` as internal. `publication`'s header names six: `nextEdition` and `restingDocuments` as well.
- **Source:** `slice/publication/contract.ts`, header.

### V19. Comment lines run far past the width of the file
- **Where:** 167 (173 characters) and 243.
- **What:** text added without wrapping the paragraph again; the formatter does not wrap comments, so nothing reports it.
- **Source:** `vg78jc` (one format).

## Looked at and found sound

- No public read takes a caller, writes, or keeps anything of its reader.
- A case prepared, hidden or never made, a project that published nothing and a photo's original are each answered as an unknown id is.
- Files from outside are only downloaded; the complete edition is served as signed and has no script.
- An edition asked for is the one answered.
- A court order is judged at each read of a range, and no cache may answer.
- Clock, domain, origin and program are all passed in.
- Questions 1 to 5 of the notes are real, and nothing in the four undecided matters is settled here.
- No old id, TODO or SQL was brought.
