The words by which it is found that a text says whether somebody followed a rule (`accusing_words`, `followed_words` of `languageWords`; read by `accusingWords` of `found/rule-questions`) miss a rule that is cited in its short form. "The council complied with Gov. Code § 54954.2", "broke Gov. Code § 54954.2", "ignored Cal. Gov. Code § 54954.2" and "followed O.M.C. § 2.20.080" are found by neither list, while "complied with Government Code § 54954.2" is.

What it breaks: `c02xkd`. That is how the record writes a citation, so a letter whose blank `norms` is filled says it so: "You complied with {{norms}}" passes. "Violated", "failed to" and "did not comply" are found whatever follows them.

Why: between a verb and the rule's name no word may hold a stop but one initial (`APART` in `src/languages/en-accusing.ts`), so "Gov." and "O.M.C." end the search before "Code" or "§ 54954.2" is reached.

What would mend it: let an abbreviation that stands in a citation pass, as "Gov.", "Mun.", "Cal." and letters each with a stop, where a section by its number or a rule's name follows within the four words.

How sure: run on 29 December 2026, with the eight sentences above and their like, while unit 9b-1 made a letter go by these lists.
