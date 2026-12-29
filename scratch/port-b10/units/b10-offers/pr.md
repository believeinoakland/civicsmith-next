# Whoever holds limited material is told whose question it may bear on, and can share it with the projects they pick

Item 1096 (Bob, 27 December 2026), its second half, and `173kb6`. The means to share is pull request 1160, on which this stands. No AI is used.

## What changed

- `slice/watches`: a Noticed item, `LIMITED_BEARS`, told to the holder alone, once for each question and piece of material. It names the question and every discoverable project that draws on it and doesn't have the material yet. It leads to the document's page, where the holder shares. `limitedBearings` answers the holder the same for that page. A consumer, `limited-named`, looks once a day which entities the text of each limited document names. The rule of "bears on" stands in one function, `tellingOf` of `src/bearing.ts`.
- `slice/find`: `subjectsIn`, which entities of any kind some documents name. "Find in this" for people goes by the same names.
- `intake/withholding`: `heldToShare` (the pieces a member could share now, each with what goes along) and `limitedHeld` (the documents limited now), both internal.
- `ui/document`: as the holder shares, the page says which questions the material may bear on. Those projects stand first in the picker, never ticked. `ui/home`: the item leads to that page. `edge/words`: the words. `app/plane`: find's reader is given to watches, and watches is asked too when a passage goes from a document that stays, since it now keeps words of its text.

No new Worker or binding, so nothing for `dist/bundler`.

## Decisions (by the session, none of them Bob's words)

1. **Material bears on a question** where it names an entity that the question is about, by a name the registry holds or by a reference resolved in it; or where a leg of the question rests on it. The question must be open or concluded. *Reason:* both rest on ties that members made, and each can be shown in one line. *Tradeoff:* a question tied to no entity, and a name written as the registry doesn't hold it, are missed; a widely used name brings poor matches, which Bob took. The contract says so.
2. **An institution, such as the city itself, counts only where the question is about nothing narrower.** Its name stands in nearly every document. *Tradeoff:* a question about the city alone still brings many poor notices; a mute quiets each.
3. **One item for a piece and a question, naming all the projects** (`yhdy2t`). An archive with the files and copies that would go along is one piece. The item has the same key if it comes back, so one that was muted stays muted. *Tradeoff:* a holder of ten documents that name one office gets ten items for one question.
4. **Names are looked for once a day.** *Reason:* one consumer, and no feed followed for each document. *Tradeoff:* material just brought in may be told of the day after. A new question, a leg, a hand-off or a sharing counts at once. A text is read again only when it or the registry's names changed; so a day on which any name was added has every limited text read again, which is the cost to a team that limits much. A team that limits nothing is never woken.
5. **Which questions and projects is worked out as the holder reads it, and written nowhere.** What is kept is only which entities a document names. It goes with the document or with a passage of it, and no copy takes it. The holder's items are read 50 pieces a page. *Tradeoff:* each reading costs one question for each limited file held, so a holder of an archive of thousands of limited files waits longer. No figure was measured.
6. **A hidden project is never named or hinted at,** even to a holder who is in it. That a project is closed or has concluded for itself is neither told nor taken into account, since a discoverable project doesn't show it (`aw74y2`). *Tradeoff:* a holder may be told of a project that is closed.
7. **It can't be set aside, only muted** (`dn2z24`), and it is told only in the member's own session. No e-mail.
8. **A new holder is told afresh,** and not that the one before left it.

Where this differs from the design, as the code showed:
- *The projects are named in the item's words, not as things the item refers to.* `kernel/notice` refuses an item that refers to a project outside the reader's sight, and the holder is often in none of these. That guard stays as it is. The page asks for the projects by `limitedBearings`, by which it can offer them.
- *A question about the document itself is not looked for.* `slice/question-keeping` ties a question to a limited document only where everybody who sees the question sees the document, so there is never a project that lacks it.
- *Find gives its reader through a slot,* since it starts after watches in `app/plane`.

## For the canon (Arch). `ci` waits for none of it

- `x39jdq`, a clause: "It also tells whoever holds material limited to some projects which discoverable projects' questions that material bears on."
- `sywts2` and `1zj258` say that suggestions of material still held are never notified. `173kb6` is later, and tells the holder by a notice, whether the material was released for use or not. Worth a clause in each: "Except to whoever holds material limited to some projects (`173kb6`)."
- `173kb6`, to know: decisions 1 to 3 say what "bears on" and "once for each question" came to.

## Must act

Nobody (`docs/engineering/slices/port/owed/sm-b10-offers.md`). No package of Port #30's is changed.

## Tests

`slice/watches` has one new file with two cases. Assertions were added to existing cases of `slice/find`, `intake/withholding` and `ui/document`. In the cases of `slice/watches`, the team's questions, a project's name and what a text names are stood in for by the case; each is tested in its own package. No test runs all of them together.

## Notices it closes

`n7d02th5x` (kernel/authority). Nothing there cites the entry: it is built in `slice/watches`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_012hdw2V9yPUx14YRWPPheyQ
