# Second reading of claude/sm-b25-flag (590b921269): SOUND, with one mend of mine, which a third reader has to see

## 1. The first reader's commit: right
`settles` (project-journal/src/flags.ts) keeps the event with a look at time's moves, so `lookSeen` asks both who is told of the move and who sees the event.
- **No move is told that only a hidden paper made:** nothing of it reaches the flag, `last`, `withheld`, the stamp, the refusal of a look, the words, or the naming of a look by its act. `withheld` is said only where the reader sees the move's paper and not the event.
- **No flag is taken from somebody who may see it:** a look clears only where `isLeft` is false, and is refused where a source is kept from the member; the daily clearing asks with sight of everything.
- `source: null` for an act on a question is right: `movesSeen` wants the question seen first (`viewOf`).
- One bound, older, by reading alone: "nobody" means that sight of everything isn't told. `eventMovesSeen` judges a moved day also by what a reader sees now, so after a purge somebody who sees less might in theory be told where sight of everything is not, and the flag would be cleared. I found no case that comes to it; `slice/reevaluation` goes by the same.

## 2. Item 5 of read-1.md: so, but not as it is told there
- **Its example can't happen.** The record flags only what has an edge to the source, and the work and the stances have edges to questions alone (`questionsIn`; `writeAct` of project-stances). A limited document expunged reaches them only as an act on a question, which `movesSeen` judges.
- **Stances don't leak:** a look's words are left out with the stance's question (`questionSeen` in joined.ts, `named` in words.ts).
- **The work does, rarely:** an event over a question that is no act on it. Today that is only `gated_deletion` of a question that goes whole (`goesWhole` of question-keeping): raised by an AI in a hidden project, once named by the condition and named no longer (a severed edge is flagged too), worked on by nobody.
- No open notice had it: **nnjrw142b** raised.

**Mend, small, in one place:** `flagLookSeen` (project-stances/src/flag-events.ts) asks of each event who is told of the move, and then of what it was of, by `questionSeen`: withheld, or kept for a source from whom a published case let in: `withheld`; purged: `nobody`. Every place that tells a look goes by it (words, name, instant, place among the words, the act by its id, the removal by a purged id). Its signature stands; its comment says more. The journal still judges its own kept source too, with the same answer.
- **Their own words:** no exception. None of the three packages gives a member their own look once they may not be told of what it was on.
- One that no replay brought (`undefined`) is told as before: set off in the project, over what is its own.

**Run:** projects/test/flag-look.test.ts, once: passed. It sets off `substantive_annotation`, which stands in for the deletion; the deletion itself was not walked. Types of project-stances, projects and project-journal pass.

## For a third reader
My one commit, "slice/project-stances: a look at a flag is told only to whoever is told of what the event was of too".
