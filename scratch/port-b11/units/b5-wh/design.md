# b5-wh: every state of a passage and of the copy it stands in

| State | What moves it here | Kept | Keyed | Told, and to whom | What moves it on |
|---|---|---|---|---|---|
| stands in the file as it came | the letter is sent | the file | nothing | nothing; `asItCame` is `null` | its document is expunged and `removePassage` is called |
| going asked, a hold stops it | `hold_in_place`, `hold_unknown` | all as it was | nothing | the caller alone | asked again later |
| gone, the letter sent | `removePassage` | the copy; the came digest, plain (register, receipts, attestations, the head); a row of `passage` for each act with the day of each of its places | nothing | whoever sees the letter: digest, size, days; other holders by ground | another going; a taking back; the letter's expunging |
| a second document in the same letter | the same | one row more; of the copy that gives way nothing, but while something else holds it | nothing | the new day beside the old | the same |
| more of the same document, named `again` | the same, where the words aren't the copy's | one row more, with its own day; the first note keeps its day | nothing | both days | the same |
| asked twice, words as the copy's | the same call again | nothing new | nothing | `before` | nothing |
| the sending taken back after a passage went | `forgetAsItCame` | the copy made anew, its head without the digest; the days; how it came | the came digest: a mark under a secret of this copy, in every row that had it (register, receipts, `gave_way`); attestations, size and list of parts go | days alone; `came` is `null` | the letter's expunging |
| the same, while something else holds that very file | the same | as above; the digest noted beside `copy_went`, as for a copy | the same | the caller, by `elsewhere` | cleared within a day of the last holder |
| the same bytes brought in after it | an arrival | the arrival, with no receipt; the bytes aren't kept | found by the mark | whoever brings them: the document | nothing |
| a further passage after it | `removePassage` | as above, still with no plain digest | the mark stays | days; `came` is `null` | the same |
| sent anew after it | the caller's own | no plain digest comes back | the mark stays | the file is known by bringing it in | the same |
| words that a machine read | a part `{ machineRead }` | in the copy's text, between two sentences of its own paragraphs | nothing | `intake/text`: `machineRead` | given as such at each going |
| the letter expunged | `expungeDocument` | tombstones | the mark goes too | as before | none |
