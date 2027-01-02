# S: a place passed over bars for its own kind alone (6a178a63d), read by another (2 January 2027)

**SOUND.** Head now 054bddebb5. The code was not changed; two comments and one line on the page were.

## (1) What each reads at one place P: before -> after this commit
| Order | told the kind | told the place alone | may see nothing |
|---|---|---|---|
| kind A passed over, a run flags A | nothing -> the same | nothing -> the same | nothing |
| kind A passed over, a run flags B | nothing -> B whole, until passed over | nothing -> the place and the line, unless they had looked there already | nothing |
| B passed over too, a run flags A or B | nothing | nothing | nothing |
| A passed over, P covered, a run flags anything | nothing | nothing | nothing |
| A flagged (hidden), then B by a run that they may see, B passed over | A stands, as before | nothing in its stead, as before | nothing |
| the place alone passed over (nothing ends), a run flags | the first open flag | nothing; whole if they may see that run's reads | nothing |
- No member reads a new count or number: `flagged` goes to the run, `passed` counts as before, gaps in the numbers were there already. A row turned from passed to taken changes no list (`isMarked` counts both alike).
- A member's own flagging is refused nothing by a passed or a covered place, as before.

## (2) Lost or back too often
- Passed rows are compared by class and canonical place, so the same passage under another name is barred too. Within a batch a barred kind no longer takes the place of the other (`if (isNew)`).
- At most once for each kind holds: passing a kind over ends every open flag of it there, hidden ones too, and bars it. The exception is the place told alone: passing that ends nothing, by ruling 22, and the member isn't asked again.
- Passed, then covered: the row becomes taken and bars all. An open flag of a member put there later doesn't loosen it. Copy waiting, approved or gone: the flag stays taken. Nothing dismisses a copy and frees its places.
- Reasons forgotten: class and state are written back. An address cut: the reason alone. A passage taken from the document: every flag goes, passed ones too, so a run may flag anew; as before, since places shift.

## Findings
1. **Mended (weight 3).** edge/words, under "Pass over": "These places are not suggested again." was untrue after this commit. Now "An AI may suggest a place again for another kind of detail."
2. **Mended (weight 5).** The comment on `flagForRedaction` was hard to read and one line far too long; state.ts had a stray break.
3. **For Arch, left (weight 3), as on main:** while a flag of a member or of the same run stands OPEN at P, a second kind isn't kept, also where one flagging names both. After the first is passed over, the second is there only if some run flags it again. So a run that names one place as contact and as a source loses the source. Mend if wanted: compare by kind there too; a member is then told the next kind once the first is passed over. It goes beyond the ruling, so I left it, and said it in ruling 22's tradeoff.
4. **Left, told (weight 4):** a run sees by `flagged` which kind was turned down at a place, where it learned before only that the place was dealt with. It follows from the ruling. Ruling 22 says it.
5. **Left (weight 5):** passed to taken overwrites who passed it over and when. Nothing in the repository reads `ended_by` or `ended_at`; the raw table in an export says the coverer alone.

## (3) Elsewhere
`state` is read in redacting.ts and confiding.ts alone. app/plane's tool rests on `flagged` being 0 or not, which holds. ui/document shows what it is told. Old cases: redacting.cases (the same kind again: 0) and fenced.cases (the same kind: 0) hold by reading.

## (4) landing.md
Ruling 22's rule was true; its tradeoff gained 3 and 4. The fold of jxjkb9 didn't say what bars a machine: one sentence added. "What changes" had two lines made exact.

Ran: types of intake/withholding and edge/words, no failure; biome. No test, no suite. To run at the joint: edge/words (its words changed), which S runs anyway.
