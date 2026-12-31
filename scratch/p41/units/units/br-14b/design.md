# Unit 14b on today's code

Read on claude/br-14b (from origin/claude/br-13 at 1abb71490), item 1090, `zsh6r9` `cg6zej` `tngehn` `hcfewr` `ben2x2` `6b2qe8` `4jh774`, owed/br-14a.md, 30 December 2026. It goes over design-14.md (its 14b) where the two differ. The readings are a worker's, none of them Bob's words. Nothing was run.

## 1. What stands beneath, and what differs from design-14.md

- `agreeToCase`, `withholdAgreement`, `PreparedShown.owners`, `readPrepared` (`objections`, `bar`, `weighed`, `notices`, `documents`), `whatToSign.awaits`, `openRequests`: all in 14a, and enough for the page. The queue leads an owner who is asked to the prepared case already (`read_prepared` -> Publish), so ui/feed, ui/home and ui/question aren't opened.
- The signer's page already says whose agreement is awaited and lets them decide on suggestions (12a).
- Two things a second owner has to be shown aren't answered beneath: which suggestions set aside the case names (n4tsh6yh6); and what seems to be marked wrongly (13), of which only whoever prepares the case is asked. Both become notices of `slice/case-check-forms`, made by `slice/case-checks`, so `readPrepared` gives them of the prepared text to every owner who sees all of it.
- `nebxk0z4n`: its four sentences were mended by 12 to 14a already (read in edge/words); its other codes have their words. Met.

## 2. What is shown to whom

An owner of a case that **another** owner prepared, while it can still be signed, gets the page as *that* case, not as their own preparation of the draft: strengths, warnings, documents, photos and conflicts come from the prepared text (`readPrepared`), and nothing is asked of them that only a preparer is asked (what would stop it, ties, key, signing). Its steps end with "Agree".

| Who | Sees | Can do |
|---|---|---|
| Owner asked, sees all | at the top: "ana prepared this case and asks every owner to agree to it. Read it here. At the end you agree, or say what you object to." Then the whole page, the open requests for comment, how far the project's thinking opens | **Agree to this case**; or write what they object to and **Don't agree** |
| Owner who agreed | "You agreed, on …" | take it back, by saying what they object to. While it is being published: "That stops it." |
| Owner who objects | their own words | agree after all; say it in other words |
| Owner with an AI's suggestion still undecided | "Something suggested against the case waits for a decision before you can agree. It stands above …" | decide; object; not agree |
| **Owner who may not see all of it** | "This case rests on something you can't see, so you can't agree to it yet, and its text isn't shown to you. Ask {preparer} to share it with you, or to leave it out. You can say what you object to." No text, strengths, documents, warnings or conflicts, and not that any are missing | object |
| The preparer, and any owner who sees all | each owner asked: agreed / doesn't agree / still asked, since when, their words; and "{owner} can't see all that this case rests on. Share it with them, or leave it out, so that they can agree." | the preparer signs once all agree; prepares again |
| Owner who sees all, where nothing tells whether another does | "It can't be told here whether they can see all of it." | |
| Owner who may not see all, and members who are no owner | where each owner stands; never the words, never who can't see all | nothing |
| Any owner of another's case | "Prepare it yourself instead": the page as before; "The case then names you as its publisher, and theirs is gone. Every other owner is asked anew." | prepare |
| The case can't be told (`undetermined`) | "It can't be told now whether this case still holds. Whoever prepared it checks that first." | object |
| Void, or published | who had agreed or objected last, as the record of it | nothing |

*Before* a case is prepared, in a project with several owners: "Once you prepare it, each other owner is asked to agree. You can sign when all of them do."; where one is prepared: "Each owner is asked again."

*Draft changed since:* what an owner agrees to is the prepared text, and the sections taken from the draft may differ: said at the top and beside the button.

**Suggestions set aside** (every owner who sees them): under the count, by finding, each with what it says and what it rests on, that an AI or a member suggested it, and one of: "The case names it."; "The case doesn't name it. It says only that a suggestion was set aside."; "The case says nothing of it, since it rests on something that isn't open to the whole project."; "The case says nothing of it, since something it rested on is missing now." Each owner is told only of those they may see.

**Facts and opinions:** a second owner reads what seems to be marked wrongly, with why, and that whoever prepared the case confirmed it; to object is their way to change it.

## 3. Changes beneath

- `slice/case-check-forms`: two notices, `suggestion_aside` and `marking_seems`. `slice/case-checks`: both made. No pin, no text of a case and no check changes, so nothing prepared becomes void by it.
- `edge/words`: their words, and the page's.
- `ui/case`: src/agreeing-seen.ts (what is read of another owner's case), src/ceremony-agree.ts (the section, the acts), and the ceremony's order.

## 4. Decisions with their tradeoffs

1. **The page of another owner's case is drawn from what they prepared,** and preparing it oneself is a press away. *Cost:* one press more for an owner who wants to sign it themself. The other way showed two cases at once: the prepared one, and the draft as the reader would sign it.
2. **No list of what an owner who can't see all is missing, nor how much.** They learn only what `unseen` told them before. *Cost:* they must ask.
3. **Agreeing stands after the whole page.** *Cost:* a long way down; the top says so.
4. **The objection is asked in a field of its own** ("What do you object to?"), not as a "reason". *Cost:* none seen.
5. **A tie of their own is only reminded of,** with the way to declare it (design-14 §5.2). *Cost:* as there.
6. **An owner who took it back while it is published isn't offered to undo that:** the signing has stopped, and once they agree again the case is signed anew.
7. **What a set-aside suggestion rests on is listed whole,** also what of it speaks for the claim, as "It rests on". *Cost:* which of these speaks against the claim is on the question's page.

## 5. Questions for Bob

None.

(After the blind reading, 30 December: every section of a second owner's page comes from the prepared text, and one who may not see all is shown nothing of the draft; findings.md.)
