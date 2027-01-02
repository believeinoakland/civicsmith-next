# Unit 13: facts and opinion, marked and confirmed (items 1087, 1088, 1094)

**C, after unit 12; a page of design (the form of a part, and where the check stops).** Packages: `slice/case-drafts`, `slice/case-document`, `slice/case-judging`, `slice/case-check-forms`, `slice/case-checks`, `slice/case-preparation`, `slice/review-copies`, `slice/case-facts`, `ui/case`, `ui/published`, `edge/words`.

Every part of a case is of one kind or the other, on the page, in print and in the file; an opinion is its author's, supports nothing, stands in no conclusion and makes no claim; a fact without evidence is refused; an opinion that seems to make a claim is shown to the publisher, who mends it or confirms the marking before signing, and any later edit asks again; one that says a rule was broken or followed is refused. Today an opinion, a question or an own reason simply needs no cite (`slice/case-judging` src/sentences.ts:298). The assistant proposes no opinion of its own (`581nzs`): the form of a proposed sentence offers "an opinion or a question" today (`slice/case-drafts` src/model-uses.ts); it may word the publisher's when asked, which is Port B's part. A reviewer's comment and a recommendation are of the second kind.

## Notices it closes: 33

- **requirement `1ps0f1`** "Civicsmith checks the marking of facts and opinions in a case, and then its publisher confirms it": facts and opinion marked apart, checked, and confirmed by the publisher
  - `n88tsgtw8` slice/case-checks: cited nowhere yet
  - `n9qwg9xve` slice/case-evidence: cited nowhere yet
  - `naapy77a0` slice/case-judging: cited nowhere yet
  - `ny62jzm3r` slice/case-preparation: cited nowhere yet
  - `nq9wc6kn1` ui/case: cited nowhere yet
- **requirement `581nzs`** "The assistant may draft the case's account and its drafting part's texts as labeled proposals, but never a mem": facts and opinion marked apart, checked, and confirmed by the publisher
  - `n49hte2wj` slice/case-drafts: contract.ts:522, contract.ts:533, contract.ts:850
- **requirement `brt1ka`** "Before publication every sentence of the account is checked against the evidence it cites": facts and opinion marked apart, checked, and confirmed by the publisher
  - `nv2nvymf0` slice/case-document: contract.ts:156, contract.ts:191, contract.ts:203
  - `n5yp12gff` slice/case-drafts: contract.ts:303, contract.ts:851
  - `nx4asg9kz` slice/case-judging: contract.ts:58, contract.ts:69, contract.ts:94
- **requirement `c5ryvs`** "A published case holds two kinds of content, each marked as what it is: what is based on facts, and opinion": facts and opinion marked apart, checked, and confirmed by the publisher
  - `nr5q4babn` slice/case-document: cited nowhere yet
  - `nxbnb3s92` slice/case-drafts: cited nowhere yet
  - `n66w1f45c` slice/case-facts: cited nowhere yet
  - `nm4m1wzc7` slice/case-judging: cited nowhere yet
  - `nytgv3wzn` ui/case: cited nowhere yet
  - `ntvxh3k4d` ui/published: cited nowhere yet
- **requirement `j08amc`** "A draft may carry a non-factual passage only labeled, and a published case only its author's opinion, marked a": facts and opinion marked apart, checked, and confirmed by the publisher
  - `njgrrwdsr` slice/case-check-forms: contract.ts:261
  - `ntpmdc5y1` slice/case-checks: src/words.ts:40
  - `nx99k5bhh` slice/case-drafts: contract.ts:336, contract.ts:347, contract.ts:864
  - `nx12bmre9` slice/review-copies: contract.ts:292, contract.ts:447, src/copy.ts:35
  - `nr2tzqfrx` ui/case: src/case-statements.ts:35, src/ceremony-shown.ts:130
- **requirement `vkwbhb`** "Framing under a bias statement stays in drafts and working products": facts and opinion marked apart, checked, and confirmed by the publisher
  - `ncda081hv` slice/case-check-forms: contract.ts:262
  - `nc3nv16jj` slice/case-checks: src/team.ts:76, src/words.ts:41
  - `n38wh9rbj` slice/case-document: cited nowhere yet
  - `nk12fz4pe` slice/case-drafts: contract.ts:341, contract.ts:348, src/judge.ts:150
  - `nhkcx17cz` slice/case-judging: contract.ts:439, contract.ts:598
  - `n063cf14n` slice/review-copies: contract.ts:448, src/copy.ts:36
  - `ncefh4xc3` ui/case: src/case-statements.ts:66
- **requirement `x4f8n3`** "A case isn't signed while a sentence of fact in it is unsupported, and one the record contradicts is refused i": facts and opinion marked apart, checked, and confirmed by the publisher
  - `nnn57xqne` slice/case-document: contract.ts:178, contract.ts:196, contract.ts:1421
  - `nzsxzy7dt` slice/case-drafts: contract.ts:337
  - `ny5h0mpdp` slice/case-evidence: cited nowhere yet
  - `ntx3s4r1m` slice/case-judging: contract.ts:77, contract.ts:93, src/sentences.ts:206
  - `natqxndvf` slice/case-preparation: cited nowhere yet
  - `n4ft2evh5` slice/review-copies: contract.ts:1140
