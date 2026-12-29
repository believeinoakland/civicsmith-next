# An AI's look through limited documents: when it looks, what is kept of it, and what the holder alone is told

Item 1199, piece 3 of 4 (`look-kept`), for item 1161. No AI is asked, and none can be: `app/plane` says that none is tested for this. Then nothing is laid out, no wake is set, and everybody is told what they were told before. It stands on `claude/sm-b12-look-asked`, which must land first, with what that stands on.

## What changed

- **`slice/watches`**: a consumer, `limited-read`, finds once a day which limited documents an AI is to look through and beside which questions, and asks through a slot (`registerLimitedLooker`). What was judged is kept of the document alone. `LIMITED_BEARS` and `limitedBearings` go by it in place of the names, where it stands. `limitedLook` answers the holder what the look came to; `setLimitedLooks` is the holder's own switch, on at first.
- **`app/plane`**: `src/limited-looks.ts` fills the slot.
- **`edge/words`**: the words. No screen shows `limitedLook` or the switch yet (`look-shown`).

## Decisions

Each is a session's reading of items 1161 and 1164, not Bob's words, for him to overturn.

1. **What an AI judged and the names meet in one function** (`wayOf`). A question that already rests on the document is told of, whatever the AI says. A "yes" is told. A "no" silences the names only where the AI judged every part of the text beside that question, in the words it has now. All else goes by the names. *Tradeoff:* a document with comments, notes or text kept inside the team is never read whole, since these aren't sent, so its names go on telling though the AI saw nothing in the rest.
2. **Whether a result stands is judged at each reading,** and nobody has to clear it first: the text, "no AI" of any of its projects or the team, the question's words and state, the holder's switch, and that the holder is in one of its projects. *Tradeoff:* a few more reads for each document held.
3. **The feed of changed questions tells of an expunging and not of a purge.** A question's row goes at the next firing after its words change or are expunged. A purged question is told of no more at once, and its row goes at the round of the day.
4. **No row names a holder, a project or a payer,** and no copy takes one. The words of a question are kept as a digest keyed by the package's secret. *Tradeoff:* a copy put back reads, and pays, anew.
5. **After a copy is put back no AI looks for a member until that member says so.** Who had turned it off is in no copy, since that would tell of it, and a private document must not go to a provider against a "no" that was lost. *Tradeoff:* members who never minded must switch it on too, and until then their names alone decide.
6. **A holder who is in none of the document's projects** has nothing sent and is told nothing, until they join one. What was judged waits for them.
7. **At most 200 documents a day are begun for the whole team,** the holders taking turns. The design had it for each payer, but this package isn't told who pays, and shouldn't be. *Tradeoff:* a team with several paying accounts goes no faster.
8. **New questions wait until the document was last begun a week ago,** and then go together. *Tradeoff:* one that no name leads to may be told a week late.
9. **An answer that can't be used is passed over until the next week,** and not asked for again the next day, which would pay daily for the same failure. A provider that is down is tried after an hour, and any other refusal the next day.
10. **A document that nobody holds keeps nothing** from the next round on, in place of 30 days as designed. *Tradeoff:* it is read anew if somebody comes to hold it.
11. **Why nothing was read is told to nobody,** the holder included: `limitedLook` answers `read: null` for every cause, since a cause could tell of a hidden project or of somebody's limit. Only the holder's own switch is told.

## Contract changes, and who must act

Nobody. In `slice/watches`, `registerLimitedLooker`, `LimitedLooker`, `AskedElsewhere`, `limitedLook`, `LimitedLook`, `setLimitedLooks` and `LooksSaid` are new; `LimitedBearsCode` has three codes more, and `WatchesConsumer` one. The lines stand in `docs/engineering/slices/port/owed/bearing.md`. `canon merged --dry-run` would raise no contract notice.

## For the canon

- `htd9m6`: "The holder may turn it off for all that they hold. After a copy of the team is put back it is off until they turn it on."
- `htd9m6`, to when: "New questions go together, a week after the material was last read."
- `htd9m6`, to "Without an AI": "So they do for a question that the AI left out, and where it read a part alone and found nothing."

## Checked

`pnpm check` of `slice/watches` and `edge/words`, and `pnpm once` of `app/plane/test/program.test.ts`: passed, after merging `claude/sm-b12-look-asked` (77d3cbb1a). The type-check of `app/plane`, biome and `canon package-keys --check`: clean. New cases are in `test/workers/judged.cases.ts` of `slice/watches`, with a stand-in for the AI. A case in `app/plane` proves that with the real start nothing is asked or laid out and the consumer never runs.

The path from `app/plane` to a real asking was type-checked and read, not run, since no AI may be chosen.

## Notices closed

`n9m0sache`, `n6t9q5qzj`, `nhh7ff29p`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_012hdw2UytA65A6dDZ3VVQoA
