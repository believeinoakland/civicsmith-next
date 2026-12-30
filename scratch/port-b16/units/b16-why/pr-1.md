# An AI's own words rest on all that its run had read by then: the ground for it (item 1261, step 1)

When an AI proposes something, its own words (why it proposes it, a question, a draft) may draw on every document its run had read. Until now each package judged only what the proposal names. This builds the one place that judges the rest. **No package that receives proposals asks it yet, so nobody is told anything other than before**; the flaw notices on `kernel/work` and on `flagForRedaction` stay open.

## What there is now

- `kernel/work`: `FreeWords` (where an op's own words stand), `proposalsTold` (what a call is told of a proposal), `registerRunReads` (who knows what runs read), `registerWordsForgetter` and `wordsForgetters` (what removes such words for good). The rule "on what a machine's words rest" at the head says in four points what a package does for it.
- `slice/assistant`: `runReads` fills the first slot. A run that is given back a turn, or told in a look what another run proposed, has read what those rest on. The ids of what a run read travel in a team's copy, for administrators alone. Once a document goes, or a file of a letter gives way, `assistant-forgetting` asks each package's forgetter for every run that had read it, and again a day later where a hold kept something or a proposal was on its way.
- `slice/run-kinds`: `free`, which may be left out, on a tool that proposes. By it a proposal that is the AI's own words is counted only to whoever may see all that they rest on.
- `app/plane`: both slots put together.

## Rulings

A session's, under Bob's delegation; none is his words. Arch #33 answered (a) to (d) on 30 December 2026.

1. **The choice rests on what the proposal names; the free words on all that the run had read by then** (Arch: yes). *Cost:* one limited document that has nothing to do with a reason hides the reason from whoever may not see it. In a project with some limited material, somebody outside it will often find none.
2. **Nothing says that words are left out** (Arch, (a)). Words beside a proposal become an empty text; where the words are the proposal, there is none. *Cost:* nobody learns that a reason exists. This is so in full only once a machine may give no reason, which is still with Arch: where a package refuses an empty one, an empty one shows that something is hidden.
3. **A limit after the run counts too, and the words come back once it is opened** (Arch, (c)), since it is judged at each showing and nothing is kept of it. *Cost:* a few more reads for each different run in a list.
4. **What an AI is told of another AI's words carries through** (Arch, (d)). It is noted where an owner asks, so no owner has to think of it. Uses of one run side by side each count what any of them was told. *Cost:* sometimes too much is hidden, never too little.
5. **What carried through stays though a turn is taken away again**, since what was proposed before may tell of it. *Cost:* what such a run proposes later is hidden too. The paper had these rows go with the turn.
6. **Why a member set a proposal aside goes by the same judge**, since it may quote the words. *Cost:* a reason that quotes nothing is hidden as well.
7. **What isn't known counts as not to be seen:** a run of a team's copy taken before this travelled, and every machine's words while nobody says what runs read. *Cost:* in such an old copy no AI's reason is shown.
8. **A run sees its own proposals still**, or it would send again what is held already; but nothing once something it had read is gone. Then one that isn't found is "not known", and not "refused". *Cost:* its log says less there.
9. **What a member took up stays** (Arch, (b)). Telling whoever expunges a document where such words were taken up is a later step of its own.
10. **The name of a run's calls is kept with the run** (`RUN.caller`), at its first call, since other packages keep proposals by that name and only `kernel/credentials` knows its form. *Cost:* a proposal of a run from before this is found by the run's id alone. No real AI works for a team yet.

## What each owner must do next

The four points at the head of `kernel/work`'s contract: one exported `FreeWords`; `proposalsTold` in every read, position, taking up and setting aside; a `WordsForgetter` at its start; and `free` with its tool in `app/plane`. The packages stand in `docs/engineering/slices/port/owed/b16-why.md`, `intake/withholding` first.

## Tests

New, in files of their own: `kernel/work/test/told.test.ts` (4) and `slice/assistant/test/carried.test.ts` (4): limited after the run and opened again, read after the proposal, an old copy, the count, a turn and a turn of a turn, another run's words by a look, a document expunged with a hold and a proposal on its way, and a letter's old file. The suites of `kernel/work`, `slice/run-kinds`, `slice/assistant`, `app/plane` and `edge/words` passed once each, as did the types of everything above `kernel/work`. `ci` runs the rest.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_012hdw2UhKGLR6eqitpZgtGS
