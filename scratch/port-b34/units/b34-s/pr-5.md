# S, part 5: who is told that an AI proposed something (for the pull request's description)

Packages: kernel/work, slice/assistant, substrate/ties, intake/review. Branch claude/sm-b34-fence, on parts 1 and 2.

**What changes for a member**
- An AI's proposal that no member took up is there only for whoever may see all that its run had read by then. Until now a teammate who couldn't saw the proposal bare: that there is one, its kind, and the papers it cites. Now it is to them as one never made: in lists, counts, pages, search, citations and acts.
- Whoever set one aside keeps it, without the AI's words, as they were told it once. What a member took up is theirs and stays for everybody, without what is still the AI's words.
- A paper that was expunged, or a letter's file that gave way, no longer counts as hidden: whoever could see it goes on seeing the proposals of the runs that had read it, without the AI's words.
- A theme or a pair of paper and question that holds an AI's proposal which somebody may not be told of is free to them: they place, and their AI proposes, as if nothing stood there. So the same thing may stand twice, and whoever may see both sees one until it is decided.
- A run's page counts and lists, of every kind of proposal, those alone that whoever reads it may be told of, and says as before that something was left out. A member who left a hidden project finds there no proposal of the runs they had started in it.

**Who loses, in plain words**
- Teammates: that an AI proposed something, where its run had read what they may not see. Nothing tells them; that would tell them of it.
- Teammates again: open proposals of a run that had read something since purged, or a step, a row or an AI's question that is gone since. Nothing says any more who could see those, so only the run's own member keeps them.
- Everybody: open proposals of a run of which nothing is known (a team's old copy). They can be asked for again. The system's own jobs still go over them.

**Rulings** (a session's reading, none is Bob's word)
1. Three answers in place of two: seen, gone, kept (`RunReads`). *Tradeoff:* whoever fills it has to tell gone from kept.
2. What is kept goes before what is gone; "gone" is answered only to whoever could see it as it went, so the difference tells nobody of something hidden.
3. Where nothing says who could see what is gone (purged; a row; a question), it is gone to the run's own member and kept from anybody else. *Tradeoff:* teammates who could see it lose the open proposals too.
4. **Against the blind reading (F4) for a question:** it is not judged by the projects that it was limited to. The only way by which a question leaves the record whole, but for a purge, is that it stood in an AI's words and these went (`goesWhole`, question-keeping raised.ts:220). Until then it was kept from whoever might not see what those words rested on, and the record knows nothing of that. By its limits, whoever they let in would have been told "gone", and a proposal of a run over such a question, hidden until then, would have appeared to them. (A run that read the question in a look carries what the run that raised it had read; a run over it doesn't always, and the rows don't say which it was.) So `limitLetsIn` isn't used here. *Tradeoff:* teammates lose such proposals, which without their words say little.
5. To the system's own call nothing is kept: for a run of which nothing is known it loses the words alone (F3).
6. A suggestion taken up is told without its reason to whoever may not see all: what of it the member had been told isn't kept.
7. The count on a run's page doesn't know which proposals a member took up, and leaves those out too where they aren't to be told. *Tradeoff:* it may count one fewer than the lists show; it says that something was left out.
8. `proposalsRead`, by which a version's suggestion is judged, answers as before: what is gone is `null` there.

9. A note that something placed of a letter went from a theme is told, where that was an AI's hunch that a member rejected, to those alone who were told of the hunch, before its row goes and after: the mark keeps who proposed it and when, and `proposalsTold` is asked anew (ties removed.ts). *Tradeoff:* a member who rejected one, and from whom something is kept since that its run had read, isn't told that it went.

**For the folds (item 1408)**
- Fold 1's new rule and `3b8zze`: done here for what these four hold. Owes: parts 6 and 7's packages with this landing; then `slice/run-kinds` and `slice/assistant` (T): a member's own notes as a sort of what was read, and that the run says "Only you can see this".
- `gkb9v6`, `5cnh6y`, `sywts2`, `zkyqpz`, `b386fv`: hold as they stand.

**Notices met:** see left-5.md.

**Old cases changed, since they became untrue:** kernel/work told.test.ts (its late run is now "gone"; nobody says: `null`); assistant carried (own run and expunged: `"gone"`; the count of a proposal with words beside: 0), still-had (own run: `"gone"`), telling (after leaving the hidden project: no proposal listed), believed (a boolean is made of the answer); ties words and review words (the one who may not see all is now one to whom something is gone).
