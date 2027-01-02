# First reading of e (claude/br-1392-e at de289b449a, and own-placing.patch), 1 January 2027
Written before left.md and body.md were opened. By reading; numbers of steps by counting.
**Weight 1: it hangs, or is got round**
1. A long run of letters right before such a word: in TAIL the look ahead `(?![a-z]*ed\s)` is asked again at each letter of the word before, so the steps grow by the square: 90 ms at 10,000 letters (timed), by that some 9 s at 100,000. A text in a case can hold that. So rather weight 2. All other repetitions are bounded (1 to 5, 0 to 3, 0 to 6 words) and have one place where the blank before them can stand, so they read a word once.
2. Quotation marks around the whole of what is said, and not around of whom: `Mayor Dunn “lied” to the council`, `The clerk “is corrupt”`. With nothing cited it passes: with the marks there the subject isn't seen, and without them what is found lies whole in the quotation, which `cut` leaves out. Words on a rule don't have it, since they need no subject.
**Weight 2: what the design says passes is stopped**
3. Denials: "has never been corrupt", "has not been guilty" (IS and ARE take any word before "been"); "They are not liars", "are never crooks" (third pattern bars no word at all, the others not "never"); "The clerk of the board hasn't lied", "wasn't bribed", "cannot have lied" (TAIL reads the denial as part of the board's name).
4. "There is no evidence that the clerk was bribed", "The record does not show that the mayor lied": the fairest sentence a conclusion can hold.
5. Behind "whether" and "if" with another subject between: "whether the clerk or the mayor lied", "whether the minutes show that she lied".
6. What a court did: "pleaded guilty in county court", "convicted of lying to police" (last pattern: any word between).
7. Files and things: "Attachment B was corrupt", "Tape C", "SCAN_0042.TIF was corrupt", "the corrupt copy staff sent". "committed three fraud investigators", "took bribe complaints".
**Weight 3**
8. Missed and not said so: a sentence that opens with a day or a place, "On Monday the mayor lied", "At the meeting the clerk lied": "on X the clerk" is read as what something is of.
9. The contracts of filings, citing, counsel-packets, determinations' neighbours, norm-answers, case-judging, contradiction-acts, assistant, answer-check and project-stances tell of words on a rule alone.
10. The remedy on the docket doesn't say how to take back something that said such a thing.
**Right as it is:** a deletion, a receipt of a withdrawn response and a new edition's entry are never judged; a set of bias is retired unjudged, and goes back to draft unjudged; a withdrawal's, a taking back's and a standing's reason are judged, and the same owner words them anew there and then. With `blaming_words` out of KINDS both new places go on asking about a rule. The bias refusal says what can still be declared, in the words of the statement's own kinds. A restored set isn't judged. Nobody is told anything new.

**Mended** in b253f2fa73: 1 to 8 and 10, and 9 but for determinations (names the word alone) and project-stances (says nothing of it). Long texts of twelve shapes at 20,000 letters now take 1 to 3 ms.
**own-placing.patch:** who reads the addresses and numbers told (`contact`) is the owner who brings the document and may see it; the whys are published nowhere and rightly not judged. Two finds of the same words were asked twice, where one answer serves both: now once (mended in the patch). It applies on e with f at 99455091e3; f's changes there (out of use is `not_now`) leave it right: nothing found, no fact, the bar told.
**The builder's choices, judged afterwards:** good, but "a comment there makes those contracts change": done all the same, as told.
