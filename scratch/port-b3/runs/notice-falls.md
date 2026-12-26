What goes wrong: the id of a cause "it rests on something weaker now" counts the falls of a strength, and the fall is worked out from the letter that the call reads (`fallNow(state, question, strength, now, then)`, `src/strengths.ts`, called from `src/reading.ts` with what this caller may see). Two members who read different letters, since something is hidden from one of them, so get different numbers for one fall, or one number for two falls: one who still sees a stronger ground counts no fall where the other counts one, and the same id later means the next fall.

What it breaks: `CauseId`, "the same move of the same thing under the same question has the same id at every reading, and a later move has another". A cause that a member closed can then stand closed for another fall that nobody looked at, or be told again. `slice/determinations` (pull request 941) works round it by going by the member's own causes alone.

What to do: number a fall by what moved and by the owner's own count, never by the letter that this call reads; whether the cause is told to a caller is judged by what they read, and its id isn't.

How sure: read in the code while 941 was mended, 26 December 2026; a trial there didn't get two readers to read different letters.
