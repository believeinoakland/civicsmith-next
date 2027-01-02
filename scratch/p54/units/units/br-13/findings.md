# Findings of the blind reader of 12b's last commit and of 13 A, 30 December 2026
No test was run. Everything below is mended on claude/br-13.

## d48f5056d (12b's last way round): right, and not the last
1. **Serious: two more ways by which a copy for review told an event from a paper that nobody had looked through.** An attestation names the dated fact and, apart from it, the passage that states what happened, which may stand in another document; `statedBy` looked at the first alone. And whom the event concerns ("concerning Harbor Board", by which alone it is in the timeline at all) has attestations of its own, which nothing asked. The case itself told both too, though only a paper outside the case stated them, against the function's own words. Mended in 59d8a23b7 for the case and the copy; the new case (test/copied-event) has the minutes give the day and a note say that the meeting was called off.
No other way found: the day, the kind, how it stands and whom it concerns are all that the sentence of an event is made of, but for "put off" (left.md, Doubtful).

## 13 A
2. **Serious: claims in an opinion went unshown.** Any "good", "best", "must" or "enough" anywhere spared the sentence: "The Board turned down the best bid", "The mayor must have met the builder". A sentence ended only after a word of four letters, so "The mayor signed it. That is wrong." was one, and spared. "The clerk said that the council should wait" was spared by "should". Mended (a50883998), a row in the table for each.
3. **A claim marked as a question was shown to nobody,** as "The mayor met the builder." under "A question, which states nothing". Shown now.
4. **An opinion published as fact with nobody shown it:** "We believe that the rent is high", a question marked as fact, and a title, an exclusion or what is said of a determination that judges. Shown now.
5. **The signed page said that all but opinions, questions, comments and reasons is stated as fact,** so a suggestion set aside (an AI's words too), a declared bias and a hunch of the opened thinking. It says now that the evidence isn't said to show those either. And the reason beside a fact about a person stood behind no word that says so.
6. **Before part B an owner confirmed the marking without being shown it:** the want gave only what seemed wrong. It gives now all that isn't stated as fact (`own`), and says that all else is.

## Looked for, and not found
- A case signed with a marking nobody confirmed, or confirmed for other words: the want is asked of the very document whose text is kept, by whoever prepares it; the ready case is judged by no wants left; what is confirmed is each text with its place and kind, under the draft and the owner. Opening the thinking moves none of these texts.
- An edit that leaves the confirmation standing: only what a sentence cites, which is checked by itself (design.md §4.7), and the names of people, which no text marks.
- Words that say that Civicsmith decided: none. The assistant's own opinion: refused by `stated_as_refused` and not offered to the model.
- Hidden things told: the want is told to owners alone, of the text that they would sign.
- A true case refused with no way on: nothing that only seems wrong is refused.
- The signed text, the checker, its specification and the page agree on the words, on `marking_unconfirmed` and on comments held to `words_accuse`.

## Tests
Each new or changed one of 13 A read line by line against code and helpers; none found that would fail but that marking.test.ts would have passed over finding 2.
