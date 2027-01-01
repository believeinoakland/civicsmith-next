# First reading of `found/ai-exchange`
SOUND after the mends below. No other reader needed; the coordinator reads the two commits.
## Mended: a reply was guessed at
1. A list entry with one part beside the id, `{"id":"P1","against":"P1.2"}`, was read as **for** P1.2; as a list it was no answer.
2. `{"P1":"P1.1"}` was read as "for". Now it goes back, where another part could be it.
3. An answer further out hid another whole answer further in (`final`, `corrected`). Now two answers, so none; a remark still doesn't count.
4. A word before a choice in a script other than Latin was passed over ("не aligns, ..."), and "open-ended" was read as "open".
5. A JSON number of more digits than JSON keeps was taken as a text with other digits.
6. An unusable answer with a sentence under `kept` was taken as holding to the former answer.
7. Of two clashing answers, a bogus sentence for the second undid a real one for the first.
8. A whole answer that is a text: `null`, `""` or an object passed as an answer without fault (no job has one).
9. An entry's `row` or `passage` was dropped uncounted, though a part may have that name.
## Mended: other
10. `{}` before an answer is no answer, and no longer makes the reply none.
11. `inLine`: a soft hyphen or joining sign cut a word in two for the AI, and in every comparison (a true figure or name could go back as false). Now left out. A member's quote was never altered.
12. `standsIn`: "30" stood in "30.5", "300" in "1,300", against the contract.
13. `Counts` said that it doesn't tell how many there were; `list_as_object` and `left_out` hint at it. The comment says so now.
## Weighed and left
- An object that names no element, before the answer (`{"thinking":...}`), makes the reply none: it may be a draft. An object that can't be parsed is passed over.
- "aligns, ..." is read as "aligns" whatever the remark says: code can't judge it.
- A hold on a clash stands when the other answer later changes and still clashes: shown as `held`.
- Depth, odd names, 100,000 brackets: read by hand, no pattern stalls. Digits not ASCII and numbers past the safe range name no sentence. Element ids are the program's, so `versions[id]` in a plain object is safe.
- The state: at most six, ends always, `keeps` always points back, a reply to another message changes nothing.
- 1333: met by `read_as_meant` (no flaw) and `putRight.form`.
- Contract: every item has a user in the jobs, the driver or the tests; nothing goes.
- Words in `edge/words`: true and plain; the barred words' check finds nothing; its suite is still to run.
