**The answer whether an office broke a rule is no longer kept with a question's conclusion.** Unit 7b of the work by which the evidence, and no member, decides that (Bob's items 990, 991 and 995; canon `ghfdbc`; `docs/engineering/slices/contracts/claims-answers.md` §2 and §5). Since unit 7a-2 (#1088) nobody is asked, and the field stood empty in what is kept.

**What changes**

- A question's own conclusion, as it is written and as it is read, has no field for the answer: `ConclusionMade` of `slice/question-keeping`, `OwnConclusion` of `slice/question-reading`. `slice/citing` writes none.
- The form of the answer and its reader are gone from `slice/basis` (`OfficeAnswer`, `OfficeKept`, `OfficeSaid`, `readOfficeAnswer`, `OFFICE_TEXT_MAX` and their codes), and its words from `edge/words` (`basis.office-kept`, `basis.office-answer-part`).
- No screen changes: none showed the field.

**What was kept before.** A conclusion kept while members were still asked is read without the answer, by the one function that reads the file (`readHeld` of `slice/question-keeping`), and the question's next write leaves the answer out. The conclusion itself stays, with its claim. Only the file as it was kept has the answer still. *Tradeoff:* it is shown nowhere, not even as history. No team's copy is installed, so that touches copies for tests alone; should one be installed before this lands, that is looked at again first (§5 of the paper).

**Grades already published or given stay as they are.** The versioned grading method of `slice/basis`, its forms and a basis's digest are untouched; no version of the method had any part in the answer. What a case file has under `againstOffice` is a form of `slice/case-facts` of its own, and stands until unit 12b.

**Tests.** The test of the answer's form goes. A test in `slice/question-keeping` keeps a conclusion with an answer beside it and reads it without. The tests of the five packages passed, and everything that uses them typechecks.

**Notices this closes** (once merged): `slice/basis` naa488ms6, nv5agyh24; `slice/question-keeping` n735ksgtd, nvphw4n3w, nspj3cvdt, n3chj4epc; `slice/question-reading` npw959sew, nwbba8s22, nnzwaa6ep, nmxf3r21e; `slice/inquiry`, which needs no change, n2e20n366, nbbzwce4q, n6xb5w2nt, n39jdgp21, naxnbsczd, nwyw5nag6, n7qm1r3nf, nnv4cxtbc. Read too, and asking nothing of these packages: `g8fs3a` (how the use of a policy is counted, which none of them does), nqsea9phk, ns320rrdr, n4rjde5mc, and n6jd5359e of `slice/citing`; `4v8k5m` (a release's correction voids a held check), n3v75vvcs: that is told by the owner of the outcome, and what `slice/question-reading` marks, the origins of a finding's evidence, holds no outcome of a rule.

**Must act:** nobody (`docs/engineering/slices/port/owed/br-7b.md`). Next is unit 12b, once the screens (10) are in: the argument that is still sent, and the last names in a case.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq
