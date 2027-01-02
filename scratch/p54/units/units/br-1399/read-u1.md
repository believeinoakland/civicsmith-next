# 1399, step U, builder 1: read fresh (claude/br-1399-v, 80a1d7a842 and my one commit on it; text of two CLAUDE.md only)
Read line by line: 6e1cfad4e7, ebcd303041, 80a1d7a842; with them `rules-published.ts`, `rules-over.ts`, `withdrawn.ts`, `once.ts` of slice/success-records, and how slice/determinations names an act (`reading.ts`, `standing.ts`, `spelling.ts`). Nothing was run.

## Is something hidden told? No. Nothing was taken out.
Why: the signed document of an edition, which anybody can read, carries the determination's own id (`CaseDetermination.determination`), the rule's id and the portion. The op goes by these three, and only of a determination and a rule that the reader sees. So "this page's rule is the one that edition speaks of" is itself public, and nothing drawn turns on how the rule reads now, on a paper, or on why it is withheld.

| Place | Reader | Drawn | What they can conclude beyond the edition and the page before |
|---|---|---|---|
| Matter, beneath a rule | sees the rule's answers (some may be withheld) | the edition's words | nothing |
| the same | rule withheld | nothing (`none === "withheld"`) | nothing |
| the same | the act's event is hidden from them | nothing, as the rule is withheld then | nothing |
| Matter, before taking a word back; in the forms to say it anew and to leave out | rule withheld | the edition's words | nothing: the edition gives outcome, act and rule under this determination's id. Not which question or paper: the sentence is the same at each, and stands by the rule, not because the paper bears on it. That a word stands was shown already |
| the same | takes no part, or a later determination took this one's place | no act, so nothing | nothing |
| Matter, by an earlier determination | sees the later one | the same, of the earlier's id | nothing: that it took its place is on the page (`supersedes`). Where the act isn't told, `supersedes` is null and nothing is asked; where only the earlier's event is hidden, nothing is drawn |
| an event's form to withdraw it | sees the event and the determination with this event | the words | nothing: the determination shows them the event |
| the same | the determination hides its event, or the event is known to them only through a hidden joining | nothing | nothing, not that something is kept back |
| a rule's page | sees the rule and the determination | the words | nothing |
| an office's page, a line `part_of` | sees the line, the office and the determination | the words, by the office alone | nothing |
| any of these | doesn't see the determination or its project | nothing, the same as where none is | nothing |
| any, where it couldn't be read | everybody | the same sentence | nothing: the op refuses only a malformed or too long list |
`supersede` refuses another event or office, and ids are brought to today's before they are compared, so two joined events don't make `statedOf` fall silent.

## The other questions
- **True in every state:** yes. "may no longer say the same" holds also where the record says otherwise already, for a rule followed, and for one that asked nothing. "The owners who may see that are then told" agrees with the table in `rules-over.ts`; a paper unread for a time isn't "counts no more".
- **More of a government than the record:** no. The words are the edition's, whole, in quotation marks, with its number and name; never in Civicsmith's own voice.
- **Fifty or more:** never silent. An office's page cuts into fifties (at most 51 ids); Matter, event and rule ask one id a call. If one of two calls isn't read, every line says it couldn't be read.
- **Older cases:** none turns beyond the three that the builder turned. `matter.test.ts:398, :697` (leave-out forms without the new reading) now hold "loading" too and assert nothing of that; `published.test.ts:498` still finds "withdrawn"; `subjects.test.ts:472` has no `part_of`. No whole answer by deepEqual gets a field.
- **A-18:** right. The mark is gone, the word stands in brackets behind its own edition.

## Found
- Weight 1: none. Weight 2: none.
- Weight 3, mended (words only): rule 4 of ui/matter's CLAUDE.md said that nothing of a withheld rule tells an outcome, against its new rule 33; rule 69 of ui/subjects' claimed "whoever withdraws something", though nothing is read first on the page of another law whose link to this one (a repeal) is taken back there, nor where who took part is put right. Design part 1 names neither place; the owners are told afterward.
- Weight 4, left: "Others that are public, and what they say: {count}" counts sentences, not editions; the same edition stands again at each paper in Matter.

## For Arch
Question 1 of account-u1.md: as built, by the table above. Question 2: a notice of its own, as the builder says.

## Runs
None of mine. Types: not run, as no code changed. biome clean on both files. Suites due by the lander stay as in account-u1.md.
