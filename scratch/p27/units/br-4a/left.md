# br-4a: left
WAITS: pull request 1028 (claude/br-1a). Then: merge origin/main into claude/br-4, `pnpm install`, `pnpm check packages/slice/case-facts packages/slice/case-document packages/edge/words` only if their code or what they use changed, `canon package-keys --check --since origin/main`, push, open with body.md.
Head 2cff300cc. Checked at 4d5e7657c: `pnpm check` of the three passed; the page of what is owed came after.
- Not run: the tests of the packages that use these (tool/case-checker, slice/case-judging, ...); only their type checks ran. ci runs them.
- Notices open on slice/case-facts and slice/case-document, all older than this unit; none closed by me:
  - taken by this unit, to close with its pull request (the member's earlier form stays until 12a and 12b): nh6ewp (nb76wtw12, nnkpxzfxq), 16nmcn (nmcbwn8rn), 7kx8wp (nrkrpwnna), c4nwjv (nygc2ve9p), k1g17w (np2nn6w3j), yh2xs7 (n0y14svng).
  - read, nothing in these two packages turns on it: 1ghqrf (n9z6dt3m0, npqfkxyvm), 62dj9f in case-facts (nv3qwmc4j), c4q48b (ntsmyr4nb), e2accy (nc6avvp2w: the cite is gone, a case states no fallen determination). x4f8n3 (ndfpsq7d8) is 4b's (words_accuse).
  - NOT built, no part of this unit: item 984, covering who a listed private person is (flaw nv1kw2js3 on HomeDetail; na12tzznp, ncpr8vtpm, njxf42cbs, nmjhq2cp8, ntq0m192d); the flaw notice sets it with unit 6 of like-cases.md.
  - not looked into: razm7v (nh3q5erek, nwnjjvzhb; pull request 1001 may have built it), 62dj9f in case-document (nh7x3k7wq).
  By item 440 the coordinator decides which of them stand before the merge.
- For 4b: a passage laid twice alike is to be refused; the order of `elsewhere`, `days` and `named` is the document's, as the caller gives it, and `stateRule` doesn't sort it.

CHECKED BLIND (findings.md). Mends in a commit of their own, main merged in, `pnpm check` of case-facts, case-document, edge/words, case-judging and case-checker passed with both suites that hadn't run. razm7v (nh3q5erek, nwnjjvzhb) was built by 1001: close. nh7x3k7wq, nv3qwmc4j: nothing turns on them: close. Still waits for 1028.
