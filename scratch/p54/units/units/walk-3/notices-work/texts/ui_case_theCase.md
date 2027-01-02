On ui/case `theCase`, kind flaw. Third walk, A-9 and A-10.

**Third walk, A-9. Weight 3.** Seen by Ann: "Cite something else" lists "A calculation · CALC-2027-s67msrkuv5y2hsht" and "A calculation · CALC-2027-gvwif9z7srw5xiei", without the question by which each calculation's own page is headed; and over twenty rows "A search · What the record already says · January 1, 2027 at 9:32 AM", alike but for the minute, without what was searched for. One can't tell which to cite.
Cause: src/case-citing.ts:72 and :121 give a calculation's id alone (this package reads no calculation); :132, `look`, gives a subject's `address` or `words`, and nothing where the subject has neither.
Should: a calculation by its question, as its own page is headed, its id beside it; a search by what was asked. Where a look keeps no words, or they are withheld, that is said, with the question it was made for.

**Third walk, A-10. Weight 3.** Seen by Ann: an outcome is left out "because ... bylaw-1231.docx. The case doesn't say who gave it", and three papers more. The one way offered, "Open the act, where this can be mended", leads to the act in Matter, where it can't be. It is mended on each document's own page, "Say more about this".
Cause: src/rules-told.ts:82, `behind`, ends with `toMatter` whatever the reason is; the papers above (`why.cannotGo`) are named by `documentHere`, and nothing says that the way is there.
Should: where the reason is in a paper (`not_publishable` with `cannotGo`), the way is that paper's page, said as such at each; "Open the act" only where what has to be done is there (`held`, `unread`, a cure). The like was asked on slice/success-records `determinationsForCases` (1-11) of the rule's own words.

Found by walking on 1 January 2027, third walk, Walker A, on b6804f9ba9; the cause was read on claude/br-joint-1396 5b10c67f5f, where it stands, and in no test.
