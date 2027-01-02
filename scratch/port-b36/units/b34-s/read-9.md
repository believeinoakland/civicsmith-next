# S: the last mends (item 1434), read by another (Port B #35, 2 January 2027)

Read `43f1b0c2e1..531c4d79a6` whole, before the writer's papers. Head now b778199c2b. **SOUND.** One small mend, one point for Arch to decide (A).

## (4) What one member reads, step by step
The reader may cover (contribute), sees the paper and what the run was over, and something that the run had read is kept from them. P is one place.

| State of P | They read | After they pass it over | After they cover it | After they flag it themself |
|---|---|---|---|---|
| a hidden flag alone | place, the line, "No explanation is shown.", the AI's icon | nothing, for good; the flag stands for who may see it | all flags end; the copy has their own kind and reason | their own flag whole, no line |
| a hidden and a shown one | the shown one alone, with its number | the shown kind ends for all; nothing in its stead | all end | the shown one (the first) |
| two hidden | one line, once | nothing | all end | their own |
| two shown, of two kinds | the first | the second | all end | the first |
| a hidden one, passed over, then flagged by a further run kept from them | nothing | | | their own |
| the same, by a run that they may see all of | that flag whole | that kind ends; nothing in its stead | all end | that flag |
| they come to see what was kept | the flag whole, also where they had passed the line over | as any | | |
| a run over what they don't see, or of which nothing is known | nothing | | | their own |

- A member who sees all: each flag whole, never the line; another's having looked changes nothing for them. A member who may not cover: nothing of a hidden one. A machine's run: no list, and `flagged` goes by no `looked_at` row.
- The list of limited papers: "reasons" counts no open hidden flag and no `looked_at` row. Once somebody dealt with a hidden flag it counts for all, as before.
- Behind the page: `class` null, empty reason, `byAssistant`, the flag's number. No run, no time. `slice/docket` and `ui/intake` ask `redactionsOf` too, for the redactions alone.
- **Can they tell more than the line says?** That it rests on something kept from them, since only such a flag has no kind (told in landing.md). Not that it is a source, a limited paper or a project. One number told more: see 1.
- **The sentence is true in each state.** On a place that can't be taken on the page (a hidden field) only passing over is offered, as with any flag there.

## Findings
1. **Mended, b778199c2b (weight 4).** That a member looked was kept as a row numbered among the flags. So whoever passed over a kind they were shown could tell from the number of their own next flag that another stood there, which the design means not to tell. It is numbered from 0 down now. One case more; two numbers in the writer's case changed; contract's comment on `passOverCandidates` said that the place isn't told again, which is untrue where they may see the other kind.
2. **A, for Arch, not mended (weight 3): order decides whether another kind survives.** A hidden "confidential_source" flagged BEFORE a member passes P over as "contact" stands. Flagged AFTER, it is refused to the machine (`flagRun`, `isStanding` goes by the place alone), and nobody is told. By the reason of decision 2 it should be held. *Mend if wanted:* in `isStanding`, a flag that was passed over stops a machine for its own kind alone; one that was covered stops all. *Tradeoff:* an AI that names one detail now by one kind and now by another brings the place back, at most once for each kind. My recommendation: do it. Said in ruling 22's tradeoff meanwhile.
3. **Left, told in ruling 23 now (weight 4): two that were turned down come back.** intake/review: once a dismissed suggestion's words were removed with a paper, `connects` is empty, and any new name counts as something new. slice/contradiction: a respect set aside is passed over once `isWordless`. Both are as on main. The first could be barred for good where nothing tells what had connected the two, which would also stop what is truly new (`sywts2`); so I left it.
4. **Numbers have gaps (weight 5).** A run over a project that somebody can't see is told to them nowhere, but leaves a gap in the numbers of flags. One that a teammate passed over leaves the same gap, so it proves nothing. Told in ruling 22.

## (1)
- ties, review, contradiction: the refusal goes to the AI and says that a member turned it down. Its answer may pass that on, and whoever then looks finds nothing in the list: told in landing.md under "Who learns something".
- By hand: ties and contradiction stop no member by what they aren't told of; `suggestHeldCapture` is the assistant's alone, and a member links the paper themself.
- What changed since: ties still asks the text's mark and whether the place stands (`stands`, `isBarredBy`), so 1237 holds both ways. Another test is another theme.
- A project's own stays with that project's runs. By the kind of the run alone: a run over a QUESTION of a hidden project counts as of no project in ties and review. As on main.

## (3)
One's own reason stays; another's is null where something is kept or nothing is known of the run. The system's own calls lose nothing. Where something is only gone, and there are no words of an AI's, another's reason stays, as the contract says.

## kernel/work
Of all callers of `proposalsTold` four have no free words beside withholding's own look: time and bias give an `aside` and gain the rule; gathering and contradiction's `isTold` give none, so nothing changes. With free words the answer is the same as before. No caller loses anything. `overSeen` left out tells nobody.

## landing.md corrected
Rulings 22 and 23, the sentence on item 1237, what was tested.

## Ran
Types of intake/withholding: no failure. Its fenced.test.ts once: 4 cases green. biome ci --changed: 0 errors. Needless runs: none. No suite. Above withholding no types ran, since only a comment of its contract changed.
