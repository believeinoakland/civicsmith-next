# S, part 6: who is told of a recommendation, a flag, a proposed date or statement, and a run's request (for the pull request's description)

Packages: slice/contradiction, intake/withholding, substrate/time, slice/bias, intake/gathering; one line each in app/plane and tools/world-capture. Branch claude/sm-b34-fence2, on part 5.

**What changes for a member**
- A respect that an AI recommended on a conflict, and that no member took anything from, is there only for whoever may see all that its run had read, and for whoever set it aside. The conflict itself stays with everybody who sees both sides, its AI's reason left empty as before.
- A place that an AI flagged to be covered is likewise there only for them. Until now everybody who saw the paper saw the place, without the reason. Nor does the list of limited papers say any more that a reason would be seen with the paper, where the only one is such a flag's.
- What an AI proposed in time (a date, an event, somebody who took part, a relation, a deadline), and statements that it read out of an outside policy: the same, in the lists, as a place to read on from, and in taking up and setting aside. Time and bias didn't ask this at all until now.
- An address that an AI's run asked to have fetched: listed, and withdrawn, only by whoever may see the run and all that it had read as it asked.
- What a member took up stays for everybody.

**Who loses, in plain words**
- Whoever covers a paper: that an AI found a detail to cover, where its run had read what they may not see. Nothing tells them. It is the one loss here that somebody may need: a flag can rest on more than the paper (a name flagged as a source's tells who the source is), so there is no exception. Until T that also meets somebody who hasn't joined an open project, when a run over it flagged an open paper. Whatever another run, or a member, finds at that place is held as their own flag and told to whoever may see it (ruling 2). Neither the redacting of a paper nor the approving of a copy asks whether a flag stands, and no page says that there is none: a paper without flags shows nothing in that place.
- Teammates: that an AI proposed a date or statements, recommended a respect or asked for an address, where its run had read what they may not see; and what was thrown away of it by somebody else. Nothing tells them.
- Of a run of which nothing is known (a team's old copy): the same for everybody, until asked again. The system's own jobs still see all.

**Does anything turn firmer about a government?** No. A conflict keeps its weight, its state and its place among what a published case must disclose, since the candidate isn't fenced. A recommendation never decided one. A proposal in time counted for no event, day or deadline before a member took it up. A date taken up says for which proposal it was drawn, to everybody, as before.

**Rulings** (a session's reading, none is Bob's word)
1. Only recommendations are fenced in contradiction, not the candidate. *Tradeoff:* somebody sees that an AI judged two sides to conflict, though its run had read more; the judgment rests on the two sides alone.
2. An AI's open flag stops its own run alone: what a member or another run finds at the same place is held beside it, and told to whoever may be told of that (reader, c4998f1eb: as first built, a flag that the finder could see still stopped theirs, and then whoever wasn't told of the first wasn't told of the second either, not even of a member's). A member's flag stops everybody while it is open; one that a member dealt with goes on stopping every machine, for whoever it was hidden from too. *Tradeoff:* the same place may stand flagged several times, and a run counts as its own proposal a place that an earlier run flagged; whoever may see several is told of the place once, by the first, so with the first one's reason, or none.
3. What a member does with a place (covers it, passes it over) is done with every flag on it. *Tradeoff:* a flag that they weren't told of ends with it; whoever could see it is shown it no more.
4. A number of a flag that the member isn't told of is passed over as one that isn't there, and not counted.
5. A run's request is judged as of when it was asked first; signing in for it later doesn't change that. The run reads its own, whatever its member may see by then; the member acts on none that they aren't told of.
6. The fetch itself is an act that was done and no proposal: a paper's receipt goes on saying, to whoever may see the run, that the run asked for it. *Tradeoff:* a teammate may learn there what the list of requests no longer says, once the paper is in. The log of looks says so too, to whoever may see the run, once the address was tried.

**Where the code differed from the paper**
- F5 (`time`, `drawingsSeen`) needs nothing: a date is drawn for a proposal only in the act that takes it up, in one transaction, and nothing undoes a taking up. So no open proposal stands there, and what was taken up is everybody's.
- contradiction's `recommendationsOpen` took a hidden recommendation's id as a place to read on from. It is now as an id that names nothing.
- withholding has a third place that told of a flag: `keptTells` (confiding.ts).
- tools/world-capture starts gathering for some 30 packages' tests: it gives the hold too.

- contradiction's To-do item says "Machine work: no member has looked at it yet." to a teammate also where another member set aside a recommendation that they aren't told of.

**For the folds (item 1408)**
- Fold 1's new rule: done here for these five. Owes: slice/content, with part 7.
- `jxjkb9`, `qtt0qv`, `gmn2hs`, `74bbh4`, `ab57jr`, `5cnh6y`, `b386fv`: hold as they stand.

**Notices met:** `napz5fc8f` (contradiction; mended on claude/br-p1-u7, not touched here); time's stand on `eventIdsSeen`, `splitEvent` and a purge, none touched. None closes with this part.

**Old cases changed, since they became untrue**
- contradiction free-words: the one who isn't told the AI's words is now one to whom something is gone (`here.bereft`), since to one from whom something is kept the recommendation isn't there.
- withholding flags: the same (`"gone"`); it no longer registers what runs had read by itself, since the world does.
- withholding redacting: a member's flag on a place that the assistant flagged is now held (1, was 0), so a later one is numbered 4.
- Worlds of time, bias, withholding and gathering register what runs had read: all seen, until a case says otherwise (`w.reads`). Without it every proposal of the assistant's would be as of an unknown run.
