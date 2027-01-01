# Writer C: two editions in parts (for the description of the one pull request)

Two editions that don't fit one message are no longer refused. The program settles what stands in both; an AI is shown and asked only the rest, with its neighbors, in parts of at most 120 sentences of each edition and 64,000 characters. What clashes between parts, and what is "gone" and "new" without having been shown together, is asked about once more. Of a very long sentence every place that differs is told beside each piece it touches. A matter within today's limits is one job with today's messages to the byte (the pin stands; `VERSION` is "2" for the new line and checks).

## Rulings, each with its tradeoff
1. **Where a part of the first list failed, nothing in any part is called gone or new** (item 1344 (2)). A part has failed where no answer of it has any value. *Tradeoff:* one failed part of eight leaves many sentences without a label, also some that were shown everything that is open.
2. **A part that came back with one sentence unanswered is no failed part.** Then "gone" and "new" stand where that sentence was shown beside them, or where none of the other edition lacks an answer. *Tradeoff:* the rule has two halves; a member sees `not_compared` in both.
3. **A failed asking of the second list takes "gone" and "new" only from those that it asked about,** since the others were shown all that is new or gone. *Tradeoff:* it is less strict than ruling 1 read broadly.
4. **The second list has at most as many jobs as the first.** What there is no room for isn't asked: its clash is told, and its "gone" and "new" have no label. *Tradeoff:* of a text written anew whose sentences are alike far apart, some stay without a label.
5. **Only a clash between answers of different parts is asked about again.** One within a part had its tries there. *Tradeoff:* it is told as it stands.
6. **A pair that a message names goes before "new" from a message that didn't show the two together,** also where that is one of the second list. *Tradeoff:* none seen.
7. **At most four beside one:** copies of a repeated sentence, claims on one, and "new" beside a "gone". *Tradeoff:* the AI may name the wrong one of many alike; their words are the same.
8. **Both titles together may have 32,000 characters where a matter is cut,** so that any sentence has room beside them. *Tradeoff:* a longer title is refused as `text`, which no real one meets.
9. **A sentence that nobody was asked about, since it is a copy, has `not_compared` where a copy in the first edition has no sure answer,** also in a matter of one message. *Tradeoff:* one more line for a member, where nothing was said before.
10. **In a part, an open sentence said to stand for one that the program already placed goes back,** in the words told today of the other edition's owner ("... has the very words of ..."). Without it a check of today would be lost, since a part doesn't ask about that sentence. *Tradeoff:* none seen.
11. **More than 4,000,000 pairs of words that differ between two long sentences are told as one place, cut to the piece.** *Tradeoff:* it may hold words that both have; the contract says so.
12. **Words put in where a long sentence is cut are told once:** beside the piece whose own sentence has them, else beside the next.

## Words told to an AI that are new
One line, behind the question at both of its places, in every job of a matter over today's limits: "Of both editions only some sentences are shown here, and more may differ than these. Answer for those that the form names, by what is shown." No AI was tried with it.

## Canon texts for Arch (nothing waits for them)
- `b7szx9`, two editions: "What stands word for word in both the program settles. The rest is asked about in parts, each sentence with those near it and those of the other edition that are like it. What clashes between parts, or is said to be gone and new without having been shown together, is asked about once more. Gone and new are said only where every part came back; a sentence of which that can't be said is named as not compared."
- `b7szx9`: "Of a very long sentence every place that differs is shown beside each piece of it that the place touches."

## The points of `nbj8vvx65`
| | |
|---|---|
| 5 A cut sentence has its differing words | Met |
| 6 Parts | Met for two editions |

## Old cases changed, and why
All in `two-editions.test.ts`: the version at its pin ("2", the digest unmoved); the refusal of 121 sentences is out, since they are cut now; `wordsApart` has no `isCut`, and its two cases for pieces are out. `long-sentences.test.ts` takes their place.

## New cases
`editions-apart.test.ts` (paper §7: 10 to 14, and paper-read's for the second list) and `long-sentences.test.ts` (fault 5). Each ran once and passed.
