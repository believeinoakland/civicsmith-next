On slice/filings `Approval`, kind flaw.

**Third walk, B-7. Weight 2: words given in confidence go out after their document was removed for good, and accuse somebody in the team's own name.** Seen once. Gil removed a complaint for good, "It was given in confidence". Ann's approved letter quotes it, typed in and citing the received paper: “The Harbour Master broke the law, and Tobias Fenn lied to the Selectboard.” It stands on in the letter and in "The file to send", "Approved, not recorded as sent". Beneath the sentence the page now says "No version with these words can be approved". Ann's queue: "You approved a letter, and nobody has recorded sending it. Send it and record that, or take your approval back." Nothing says to Ann that the paper went, nor to Gil that its words stand on elsewhere.
What is decided:
- That a passage which Civicsmith filled in goes with its document: `xr88q9`. That entry speaks of no other.
- That what a member typed stays, "though it says the same": the contract's head, "a document's passage in a text", a session's. `5qbxm3` (item 1394) says more broadly that "a passage of it in a letter, sent or not" goes the way of the document.
- Nothing decides that the approved file stays on offer, or that the writer is sent to send it.
Cause:
1. A sentence that cites an entry goes by whether the entry stands and its own words are gone (`ofCite`, src/basis.ts:161: `[stands, expunged]`). That the document the entry holds was removed isn't in it. So `basisMoved` is `false`, and the To-do stays `approved_unsent` in place of `approved_basis_moved`.
2. Whether the words accuse is judged as a version is approved and as its page is read, and never of a file approved already: `fileShown` (src/outgoing.ts) withholds one for a statement that fell (`notCurrent`), and for no sentence.
Should: the going of a cited entry's document moves the basis, told as far as the call may know it went; a file not sent yet, of which a sentence accuses now that its quotation stands on nothing, isn't given any more, with the cause and the way (take the sentence out, approve anew), as one whose statement fell; and the writer's To-do says so. Whoever removes a document is told that words typed from it may stand on in letters that they may see, as `1kgn89` has it of short passages.
For Arch to settle: whether the typed quotation itself goes too. By `5qbxm3` it would; by the contract it doesn't.

Found by walking on 1 January 2027, third walk, Walker B, on b6804f9ba9; the cause was read on claude/br-joint-1396-c 383b49c7c4, where it stands, and in no test.
