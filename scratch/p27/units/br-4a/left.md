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

## 27 December, third pass (for the builder of claude/br-4b above all)
**Added:** two reasons in `WhyNoneStated` of slice/case-facts, so in `RuleStated.none` and `CaseRule`:
- `other_body`: Civicsmith has a list for these very words, and none that names the records of this office, or the record doesn't tell that it does.
- `other_citation`: it has one for these words and that body, and the citation given leads to none of them.
Both tell something public of the rule and nothing of the evidence. Each has `rows`, as `no_list` and `other_wording` have, and carries nothing more. In slice/case-document: the words `rule.none.other_body` and `rule.none.other_citation` (`FixedWordKey`), with no place to fill, and the form takes both. edge/words: a phrase for each code.
**A switch over the reasons now has six cases:** `no_list`, `other_wording`, `other_body`, `other_citation` (rows needed, nothing beside), `overridden` (rows, and `overriddenBy`), `not_stated` (no rows). claude/br-4b as pushed (03264f46) handles them by its generic branch: determined.ts asks for rows of all but `not_stated`; the checker's program.ts takes `rule.none.${none}` from the fixed words. Nothing to add there but, if wanted, a test.
**6b:** `NotStated` of slice/norm-answers maps by name for no_list, other_wording, other_body, other_citation, overridden; `words_unread` and `withheld` are `not_stated`. What tells of `other_body` is a line `part_of`, which project members see: if one that can't be published is what decides, the caller gives `not_stated`.
**The page:** every text put into a rule's part goes through `sayInOneLine` (src/rules.ts, not exported by the contract). No export and no shape changed otherwise.
**Merging:** br-4b also changes case-facts src/rules.ts and one comment of contract.ts, elsewhere than here.
**Where the text stood:** the published form's six reasons are in determinations-answers.md on origin/claude/br-1b (0a24c22a); on br-3b that page points to slice/case-facts, and the reasons stand in packages/slice/norm-answers/contract.ts (`NotStated`), the newest, which adds "or the record doesn't tell that it does". That one governs. This branch's own copy of determinations-answers.md is older and untouched: it comes right when 1b and 3b land.
**Known, not changed:** a double prime or a quotation mark used for inches (36") is written 36' within Civicsmith's statement, since what may end a quotation is made a single mark (the contract's rule). The case's facts keep the words as they were.
Not done: origin/main isn't merged in; that is for the landing.
