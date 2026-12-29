**A letter quotes the team's own words as nobody else's, however that letter came into the record; and lists as exhibits only the passages that still stand.**

Mends `n7j1r5m9k` and `n7y89bfr2` of `slice/filings` (notices unit 19). By `c02xkd`: a quotation stands only where its words are found in something cited there, and where that can't be told it is refused.

**1. What a quotation may not stand on.** Until now a document was known as the team's letter only where a text of `slice/filings` was recorded as sent by it. A letter recorded by `recordSent` alone wasn't, so "The council violated the charter", in a member's words, could leave the team as if a source had said it. Now no quotation stands on:

- a document that an entry of any action, standing, says was sent, with a text or without;
- one that shows the receipt of a sending, as a stamped copy does, unless it is recorded as somebody's reply too;
- one that holds a partner's signature to a text;
- one of the same bytes as any of these, its redacted copy, or what it is the redacted copy of;
- one that came in no other way than out of one, as an attachment. Evidence that also came in by itself is quoted as before;
- a copy in a file of its own of what this action sent, or of an earlier version of its texts: the same words whole, and at most as much again beside them;
- words of a reply that a letter sent before it in that action has too, as where the reply holds the letter beneath it. The office's own words in the same reply are quoted as before.

**2. Exhibits.** A passage laid by a slip and laid anew since is no exhibit, in a text prepared before the mend too, while the statement's words stay the same. A passage that gave way is nothing to quote either. The file of an approval already given stays as it was approved.

**For `intake/withholding` nothing changes.** Which documents a passage may be taken out of is another question, since of a letter recorded without a text nothing is known that was filled in. It is given `lettersAsSent`, which answers as `sentLetters` did (`app/plane`, one line).

**For `slice/counsel-packets`** (not touched, and it compiles as it is): its use of `sentLetters` stays right, and it refuses more with no change of its own: the first five points above. The last two can't be told of texts without their documents, so in a packet they pass until Port B's side is done (`nbe4qx0x0`). `wordsAccusing` takes them now: each text of `quotable` may be given as `{ document, text }`, and the packet's action, or `null`, as a fourth argument. It then judges each document as in a letter. A text given alone is taken on the caller's word as before.

What Port B does next, in `src/accusing.ts`: have `quotable` answer `{ document, text }` for each stretch, the document being its piece's; pass the packet's action; its own `isOthers` can go, since the same is judged here. What a defense packet quotes of the team's own words, if it gives any, stays a text alone. A letter that a reply has the words from may be one that the member can't see: the words are then refused as accusing, since `wordsAccusing` has no call to tell it by.

**Decided here, to be overturned if wrong:**

- A document recorded as what was sent is quoted no more though somebody else wrote it, as a news article the team passed on, or the minutes of a meeting at which a member spoke. Which words in it are whose can't be told.
- An office that repeats the letter's very words as its own admission can't be quoted by those words alone. A longer quotation of the reply, with a word that the letter hasn't, stands.
- What can't be told stays so: a copy, with other bytes, of a letter of another action, or a paper in the team's words that nothing in the record names as the team's.

Tests: one case each, in `accusing` and `stating`. Documents out of an archive, receipts and signatures are read in the code and have no case.
