**An outcome, a letter and a hold say what is so** (br-outcome-says, unit 4; technical, items 208 and 243)

Readings that a member meets, for Bob to overturn:
1. **Whose duty an act was is told from another office of the name**, where it is looked for, beside the one chosen, also in one's place, and on the page of what was set beside it. *Tradeoff:* one read more.
2. **A case leaves a determination out once its act's event was withdrawn as a mistake, unless what the whole project sees still holds it.** Every owner is told that, and nobody that a paper holds it. *Tradeoff:* an owner who sees such a paper can't have the act stated by it.
3. **No case states a breach while the event behind what put it right is withdrawn, until the event is brought back or the link ended**, also where nobody carried the cure, and where the event was one that not all could see. Whoever doesn't see the cure is told only that something is out of their sight. *Tradeoff:* a case waits for a member's act where nothing may be wrong.
4. **Whoever withdrew an act's event reads alike whether or not a hidden paper holds it:** a determination made since names no act to them, the one before reads as it did, they can't look at it again or set out another (`event_unknown`), and a letter about it is withheld from their approval. They have no To-do to look at it again, and nobody is sent there by name once they withdrew the event: it goes to the owners. Matter says why, and that the event can be brought back. One made since is to them as to who never saw the event, also in a packet and in a letter, and what came of the act stays on the determination that they know. A case names a later one to them neither by its rule (something is out of their sight) nor by an outcome, and a cure by a letter linked since they withdrew the letter's event is as none. *Tradeoff:* while the event is withdrawn for everybody nobody has a To-do on that act.
5. **A packet says that such an event is gone,** and not that it is withheld.
6. **Matter says how a newer edition has the finding:** as before, otherwise, or not at all.
7. **"As a case would publish it" says what put the breach right, by which document and day,** that a case says it only once carried, or why none can; and, of a finding not published yet, which edition can state the rule. The form for an undoing leads to the office's timeline, where who signed is recorded. *Tradeoff:* the document isn't carried along, since the timeline takes none.
8. **A hold's page says which documents it covers,** and that one which the whole team sees can still be removed, with a locked copy. Its forms begin empty again; who is the reader isn't offered; "nobody else" beside a name is asked again; a released hold still says its dispute and who was told; a document removed for good is said to be; no form stands for what can't be seen.
9. **A packet's page calls the documents of its chronology by their names.**

Contracts: `Stirred` has `newer_edition_same`, `_otherwise`, `_without` in place of `newer_edition`; `reevaluate` and `stateCause` may refuse `event_unknown`; `CalledOutside.here`; new in slice/breach-effects `curesLinked`; `determinationSight` has `line`; new in slice/case-check-forms `RuleNotGiven`, with `event_withdrawn` and `cure_withdrawn`. Must act: nobody else; the types of every package above are green.

**For the folds**
- `c4q48b`: "the case states the breach all the same and says nothing of the undoing" holds but for 3 (slice/success-records/contract.ts, rule "an event withdrawn").
- The event entry of 1392, its sentence "What a case itself states goes by the whole record": becomes 2 and 3 (src/withdrawn.ts, src/outcomes.ts). I didn't find the entry by search.
- `1vvs96`: a rule put in isn't in the case for 2 or 3, and the owners are told (`notGiven`).
- `cyhzyr` (Matter): 1, 6, 7 (ui/matter src/making.ts `theAct`, src/matter.ts `curesTold`, src/published-form.ts, src/cures.ts `undoneToChoose`).
- `e2accy`, `z5zsfd`: 6 (slice/determinations src/findings.ts `newerThan`).
- `7vkb7r`, `zvg7vw`: 8 (ui/action src/hold-placing.ts, hold-told.ts, hold.ts).
- `8vc2p7`: 4 and 5, if it lists cases.

**What the code doesn't do:** a cure by a document that not all the project sees goes by the older rules (point 4 of Arch). Nobody is told that an edition already published rests on an event withdrawn since (ar00xf; notice on slice/docket-signing `Owed`). An escalation still names a later determination to whoever withdrew the event (notice on slice/escalation `EscalationListed`). Where an act is chosen for a case, an action or a packet, and in the published text, the office stands by its name alone (notice on ui/case `theCase`).
