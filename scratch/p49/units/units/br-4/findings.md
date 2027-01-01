# br-4, the blind reading: findings
On claude/br-4 at 0bbd9e544. "Mended" is on the branch: the contract in 89f73b5ac, the paper in the commit after it. Read against found/rule-questions at e474ffa76 (origin/claude/br-1a stands at 683939d7c, older; the paper names e474ffa76, which is on origin/claude/br-1b).

## Grave
1. **A false "not followed" from a PDF page.** The paper makes an item one unit; a unit of a PDF is a whole page. `elsewise` is matched anywhere in the item (br-1a, src/silence.ts, `hits(item.words, ...)`), so "Item 8 was continued" accounts for item 7, the contract, and the record reads silent. Needed in found/rule-questions: such a word counts only in the sentence that holds the term. Paper §6. NOT mended: it is br-1a's contract and code.
2. **A document hidden by calling it "another kind".** Where the list asks for no words that a kind holds, or pages weren't read, only the member says that it is so. The paper said the copy checked it, and the case would not mention it. Mended: listed and carried, else `not_stated` (`RuleGiven.leftOut.checked`).
3. **"The team holds nothing else on it", printed under each outcome, would be untrue** where a paper was set aside unmentioned, or a confidential one says the same. Mended: "nothing else by which a question would read otherwise" (`rule.teams_word`, `nothing_else_held`).
4. **Home addresses.** Items of the minutes stand whole in the case; nothing said that they stand as in the covered copy. Mended: section rule, `stateRule`, `RuleGiven.comes`.
5. **Two opposite outcomes from one document.** Asked unit by unit only, an amount in a table's cell beside its label is passed over on both sides, while another team lays the table. Mended: asked of the units joined too; such a place makes the document read in `part`.
6. **A member's words inside Civicsmith's statement.** `civicsmithSays` takes the act's words, which a member wrote. Mended: in quotation marks, said to be the team's, joined to no sentence.
7. **"which does not bind it"** of a benchmark that a member only declared: not known (jkdhqp, item 1004 (3)). Mended.
8. **Point 5 is not settled by dd0nv6 and qbvmsv.** dd0nv6 speaks of relied-on findings and accepts any independent leg; qbvmsv changes a letter, and letters change no outcome. Bob's: question.md. The paper says so now. The check also passed over a document that gives the act's day: mended.

## Others, mended
- An outcome could rest on an adoption or a binding that is kept back: `statementOf` (3b) must refuse; `because` names nothing unpublishable.
- Edition 1 "missing: the signed contract", edition 2 "states no outcome": tells the office that something came. No form prevents it; cost told, the owner warned (6b). Bob's open question qfyvrj1mv doesn't mention it.
- The owner "is told which documents left out the case doesn't mention": now only those that they may see.
- The ids' order was by a JSON that held the id; the order of the lists themselves told what was laid first; no check held either. Mended.
- `reaches` was handed in and checked by nobody: worked out by `stateRule` and checked. `RuleGiven.reaches` is gone.
- The profile's place wasn't held to the list's; the day of a copy wasn't held to its material; days weren't held to their words (`daysIn` comes in br-1a): `determination_overstated`.
- An unknown list's sentences would be printed as Civicsmith's: printed as the case's.
- A correction that adds an exception, or changes a turn, didn't count as touching the outcome. Mended.
- Nobody told a reader of the page that a list was corrected: `ui/published`, unit 10.
- `overridden` didn't name the other rule (q8750j): `overriddenBy`.
- Accusing words: a member could write the accusation in an account of their own and quote it; spared no more. Several texts were missing from the list (the act's name, force and binding, how a source knows). `accusingWords` skips quotations, so each must be given to it again: told to the builder.
- A finding's question may still accuse ("Why did the mayor break the rule?"): left, the cost told.
- `rule.act_days` read badly for one day; `rule.looked` didn't name the record; "is of no kind" stood as Civicsmith's word where it is a member's.
- `RuleLimits` left out that a member checked a machine's reading, and that an unnamed source's document is genuine as said.
- Accusing words are data of found/jurisdictions: a release would change how a signed case is judged. Told to 1b.
- Users left out of the table: `slice/import` (FindingCheck), `slice/publication` src/verify.ts, users of recordsNamed and checkManifest. Added.

## By hand: the $72,000 contract, one confidential paper, Rosa an owner publishing
Contract from the city's site (whole), minutes of eleven meetings (two with speakers' addresses, covered copies), the file of declarations (whole).
- (a) The paper is a signed declaration of emergency, its source unnamed, not shown genuine. Inside: "it asked nothing of this act". In public: `mayGo` is false, the question reads otherwise without it, `not_stated`. The page: the rule, the act, one fixed sentence; no list, question, document or count. Without this rule the case would say "not followed", untruly. Holds. If Rosa may not see the paper, she is told only that something is withheld from her.
- (b) A memo on the contract that says nothing of an emergency, left out, checked by the copy: "not followed", the memo unmentioned. Held only after finding 3.
- (c) The same contract from the source: every question reads alike from the public copy; the outcome stands; the paper unmentioned. Holds, after finding 3.
- (d) A paper on another act, left out by a member, that can't be carried: `not_stated`. Holds.
- (e) Not laid nor left out: `unread`, `not_stated`. Holds. Limited to a project that this one isn't in: counts for nothing and nobody is told (Bob's qkm4h3vs8).
- (f) A stranger: works out the same from the lists, profile and words; the texts of the site's copy and of the covered minutes are searched. Were the contract supplied by a member, it would travel as a cleaned copy with no text, and "$72,000" would rest on the reader's own look (`not_carried`, told).

## Not mended, small
- `statementOf`'s "by the same ways and for the same reasons" can be read as "by the same documents", which would silence (c). 3b's builder should take it as the same readings.
- A left-out paper on another act from an unnamed source silences the outcome by `mayGo`, though the case could list it. On the safe side.
- A whole page of minutes may be quoted for one item; the page grows, and private speakers stand on it by name as in the document.

## Checked
Type-check of slice/case-facts and biome on its contract. No test, no `pnpm check`. The ts blocks of the paper changed in comments alone. Contract 93,359 bytes, paper about 57,700.
