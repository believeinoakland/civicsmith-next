# A counsel packet quotes the team's own letter as nobody else's, in a copy or a reply too

Settles `nbe4qx0x0` and `nmqpcgr8j` of `slice/counsel-packets`, with what #1237 made for them in `slice/filings` (`c02xkd`).

A member's words in a packet may say that a rule was broken only as a quotation of a document that a determination of the packet was made on. Two ways round that were left: a copy of the team's letter in a file with other bytes, and a reply that holds the letter beneath it. Both are refused now, as in a letter. The office's own words in the same reply are quoted as before.

**What changed.** `src/accusing.ts` gives `wordsAccusing` each passage with its document, and the packet's action, or `null`. Its own judgment of whose words a document holds is gone, since `slice/filings` judges the same and more: `sentLetters` there is the very function that `wordsAccusing` asks (`isOwnLetter`), and a member's own account, whose id isn't a document's, is quoted as nobody's. Nothing in a packet is given as a text alone: the statement that a defense answers isn't looked through at all, as before.

**Decided here, to be overturned if wrong:**

- A theory is proposed for no action, so a copy of a letter that an action recorded with no text isn't known as one there. The packet that takes the theory judges its words anew, by its own action.
- Where the words of a letter that a reply answers are kept from the member, a quotation of that reply that accuses is refused as accusing, whatever the letter says. A letter of an action that they may not see refuses nothing (`ba1qzw`).
- The refusal says the same in every case, so that it tells nobody which one is theirs, nor that a letter is kept from them. It now says what to do about a document recorded as sent by mistake and about a reply that repeats the letter, as it does for a letter; and last, if a quotation is still refused, to leave it out and name the document for the lawyer to read.

**Tests.** The case in `packets` on a member's own words has three more packets: one quoting a copy with other bytes, one quoting the letter's words out of a reply, both refused, and one quoting the reply's own words, accepted. That a letter is kept from a member is judged in `slice/filings` and has no case here.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
