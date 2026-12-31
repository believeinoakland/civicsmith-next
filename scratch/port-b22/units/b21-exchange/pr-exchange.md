# found/ai-exchange: the rounds of an exchange with an AI, its codes, and the reading of replies

The package that the canon names in `18vwa4`, by items 1327 and 1329: it says what to ask an AI next, reads what came back, gives each part its codes, keeps the best version of each, sends back only what code proved wrong, and says when it is over. It calls nobody and stores nothing. What was tried under items 1311 to 1332 is carried over; asking twice, facts that everybody knows and the switches of the trial are left out. Nothing that serves a member uses it yet. `edge/words` has words for the nine codes that a member meets.

## Rulings, each with its tradeoff

1. **One message waits at a time, and its id names its words** (`try-2-<digest>`). A reply that comes twice, or late to an exchange that was begun anew, changes nothing. *Tradeoff:* the message is made anew from the state each time it is needed.
2. **A state goes on only with what made it.** Another version of the exchange or of the job, other rules, another document or question, or a message that comes out otherwise: it begins anew. *Tradeoff:* up to five calls already paid are lost.
3. **The question after the end is one of the six tries.** *Tradeoff:* after six tries with faults it isn't asked.
4. **Two answers that differ are none,** in one reply or under one name spelled in two ways. The trial took the first. *Tradeoff:* a draft before the answer costs a try.
5. **What stands further out in a reply goes before what stands within a field nobody asked for.** `{"notes": {"P1": "because..."}, "P1": ...}` is one answer with a remark, and no two answers. Where what stands within reads as another whole answer, as in `{"R1": "open", "final": {"R1": "aligns"}}`, there are two, and so none. *Tradeoff:* a remark that repeats another answer in full costs a try; of two texts code can't tell which is meant, and the outer one stands.
6. **What was put right is counted, never listed,** in the state too, so that no reply makes the state large by its fields.
7. **Where the program keeps parts of an earlier answer, what was put right in that one still counts** for the answer that stands. *Tradeoff:* a repair in the part that was replaced is counted with it.
8. **`read_as_meant` isn't given for a part that the program only kept as it stood:** no form was put right there. No choice between two answers changes by it.
9. **A comma after the last number of a list names nothing,** and isn't read as a sentence that there isn't, as the trial did.
10. **What may stay after a member's run holds no word, no id and no number of documents or answers** (`Counts`): only flaws are counted by code, though a high count hints at how many there were. *Tradeoff:* how many good answers there were can't be told from it later.
11. **The version is raised by hand,** and a pinned test holds it for the codes and every word told. *Tradeoff:* for a change of the reading or the choosing only the package's page says so.
12. **Signs that nobody sees are left out of what an AI is shown,** and don't become a space: a soft hyphen or a joining sign no longer cuts a word in two, and the AI reads what a member sees. A member's quote is the document's own text, unchanged. *Tradeoff:* a script that uses such signs to shape its letters is shown to the AI without them.
13. **One text in place of an answer's parts is the first part's only where no other part could be it.** `{"P1": "P1.1"}` doesn't say whether the sentence speaks for or against. *Tradeoff:* it costs a try.
14. **A number that JSON may have changed** (more than 15 digits) isn't taken as a text.

15. **What may say the opposite isn't taken.** An answer under a name such as "not" in a list, within a field named "nothing" or "against", or with one word alone after it ("accounts: no", "aligns: nein"); a side left out beside a field that could be it ("not_for"); another answer within an answer, or under "P1 corrected"; and an answer beside another that can't be read. *Tradeoff:* a remark of one word ("aligns, clearly") costs a try; and a remark of more words that takes the answer back in another language isn't seen.
16. **"P1.1" is no name for "P11".** Marks between two digits count in a name.
17. **An answer given twice, or left open, isn't held to** by the sentence named beside it.

## Hostile replies

Two of the trial's readings could be broken by a reply: an object with its own `toString` in a list of choices threw, and two patterns went over a long run of spaces or dots again and again. Neither can happen here. Nesting past 32, 100,000 brackets, 20,000 fields and `__proto__` are among the tests. The same key twice to the letter can't be seen after `JSON.parse`, which keeps the last.

## Tests

22 cases in three files, by replies written by hand; no AI was asked. They passed. The trial's stored replies, each in eight forms (904 answers), were read by the trial's reader and by this one, with the same outcome (a throwaway script). The types of `edge/words` pass; its suite runs with the reader's.

## Notices

Met whole: none stands on `found/ai-exchange`. Met partly: none. `qgtb4y7hc` is answered by item 1333: an answer whose form was put right has no flaw (`read_as_meant`), and `putRight.form` gives the count to show beside the result, apart from `putRight.source`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5eoMw4fbEMeUfsYXoMG
