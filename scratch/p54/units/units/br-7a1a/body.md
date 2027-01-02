# A member's own words never say whether a rule was followed

Units 7a-1a and 7a-1b of "the evidence decides" (`docs/engineering/slices/contracts/claims-answers.md` on claude/br-7; canon `c02xkd`, item 1018).

- `found/jurisdictions`: a second list of words for English, `followed_words`: "complied with the Ralph M. Brown Act", "the rules for purchasing were followed", "awarded in accordance with the charter", "the sale was lawful". Each stands beside the name of a rule, a duty or the law. "Followed the usual procedure", "the vote followed a hearing", "must comply with the Act", "if the council followed the rule", and what the writer says of themselves or asks for ("In accordance with the Public Records Act, I request ...") pass.
- Both lists pass over words behind "whether", with a plain subject between. "Whether or not she knew it, the mayor violated the charter" and "there is no doubt whether" are still found. The list that a rule was broken also finds "the rules for purchasing were not followed" and "ignored the Ralph M. Brown Act".
- `found/rule-questions`: `accusingWords` reads both lists. New: `accusingUnlessGiven`, the one rule for quotation marks. A quotation passes only where its words stand in the texts that the caller gives, which are asked for only where a quotation holds or cuts such words: the mayor "broke" the law is found too.
- `slice/case-judging` goes by it, and its own copy of that rule is gone. The words of `words_accuse` and the checker's specification say both.
- Every search takes a time that grows as the text does: long spacing, long words, marks that nothing closes and many quotations no longer cost the square.

- "The city complied", "as required by the Brown Act", "did what the law requires", "within policy", "out of policy" and "went against the charter" are found. "The bidder met the requirements" and "the protest followed the court's order" pass, since a bidder and a protest are no office.

**Tradeoffs.** A harmless sentence is stopped now and then: "the building meets the standards for a school", "the clerk complied" where only a request was made. Some still pass: "acted within her authority", "followed proper procedure", "properly posted under the Act".

**That a rule was followed is refused for now, under Bob's open question `qfa275cgc`. To take it out again:** remove `"followed_words"` from `KINDS` in `packages/found/rule-questions/src/accuse.ts`. That alone ends it everywhere. Then, to leave nothing behind: delete `languages/en-followed.ts` and its three lines in `languages/en.ts`, the kind in `lists.ts` and in the contract of `found/jurisdictions`; its test in `rule-lists.test.ts`; the examples "in accordance with the Act" in `list.test.ts`; "or that they followed one" in the contracts, the two words of `edge/words` and the specification. What is behind "whether" and the rule for quotation marks stay.

**Notices.** `nj1f83zzg` (who must act on `ruleListsOf`): stated in `docs/engineering/slices/port/owed/br-1b.md`, nobody; close it with this merge. `nggt5vc7n` (`m8t6ry` as item 1023 has it): the code of `found/rule-questions` holds with it unchanged, since a question with something unread or removed isn't known, and an outcome that reads the same whatever its answer is stated; what may be published, and who is told why, is for its callers; close it too. What others must do for this change: `docs/engineering/slices/port/owed/br-7a1a.md`, nothing.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq
