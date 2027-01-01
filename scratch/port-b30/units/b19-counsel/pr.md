# Whoever may take a counsel packet out is told where something they may see tells otherwise how a rule in it stood

A packet for the team's lawyer carries Civicsmith's own statement of each rule, worked out by what counts in the project of the determination alone. Where a paper limited to another project shows that a rule in it had been repealed, or that it didn't bind the office, nobody who assembled the packet or took its file out learned of it, though they could see that paper. They are now told on the packet's page, as a member is before they approve a letter. The packet and its file say nothing of it, and nobody else learns that there is such a paper.

It rests on `claude/br-letter-apart` (`bcbc419d7d`) and on `claude/sm-b19-versions` (`4614c2c6dd`), both merged into this branch. The second mends `nb0k0387x`: a repeal that only another project's paper shows no longer turns the project's own outcome, and so what a letter or a packet states, for everybody.

## Decided

- **A member is told beside the packet, in what `readPacket` answers (`otherwise`), and not in an op of its own.** *Tradeoff:* a look carries what only the page needs. `assemblePacket` doesn't answer it, so whoever calls that without the page has to read the packet.
- **Told is a member in their own session who may act in the packet's project, sees the version whole, and sees the determination's project in full, administrators among them.** *Tradeoff:* a colleague who only reads is warned too; but any of them may take any version out. An AI is told nothing, always.
- **An empty answer never means that nothing disagrees.** It says only that nothing is told to this call, and the contract says so. *Tradeoff:* a caller can't tell "none" from "not for you", which is what keeps the paper hidden.
- **Counted is every rule of each determination that the packet is about, with a statement or without; and the rules of its action where the briefing gave this reader its statement or its rules.** *Tradeoff:* a warning over a rule of which the packet gives only the name.
- **`slice/filings` alone judges it, for a letter and for a packet (`rulesToldOtherwise`), and one function of `ui/action` draws both.** *Tradeoff:* the packet's package rests on one more function of the letter's.
- **The page draws the warning once, in the head,** above everything there is to read and above the press for the file. *Tradeoff:* it isn't repeated at that press, at the foot of a long page.
- **A packet's file no longer says whether something moved.** That goes by the sight of whoever takes it out, so two members' files of one version differed, and one of them told the other of a paper kept from them. *Tradeoff:* a file doesn't say that its version is out of date. Its version and its day stay in it, and the page still tells the member. A file made before stays as it is, since none is kept.
- **A paper that gives the act another day counts too, for letters and packets alike.** Where the rule stood on that day, by what the member may see, otherwise than on each of the days that the project's papers give, they are told. `isRuleToldOtherwise` of `slice/norm-answers` takes the events of the acts for that, not their days. It is the twin, for letters and packets, of `nts1wwfe5`, which is about cases and stays open. *Tradeoff:* where the rule stood alike on both days nothing is said of the other day, nor where such a paper shows only that the act was called off: the warning is of a rule. The words of the warning, for a letter and for a packet, say that it may be about the act's day.

Whether a packet or its file should itself say that something disagrees isn't decided here: Bob's question `qv5na3bvp`, on letters, stays open, and nothing here answers it.

## Notices met

`nhsgmck2h`, `nyr6py0q8`.

## For the canon (Arch)

- `7616x2`, to be added: "Before they take a counsel packet out, or make its next version, a member is told of each rule in it of which something that they may see, and not everyone in the project where that was determined, says otherwise whether it was in force or bound the office. Whoever may not see it is told nothing, and nothing records that anybody was told. The packet's file doesn't say that something in the packet changed since it was made."

## Who must act

Nobody. `ui/action` draws what `readPacket` answers, `slice/counsel-packets` asks `rulesToldOtherwise`, and `slice/filings`, which alone uses `isRuleToldOtherwise`, gives it events, all in this change. It stands in `docs/engineering/slices/port/owed/sm-b19-counsel.md`.

## Contracts

`slice/filings` stands at 99,964 bytes. To make room, four sentences went from its comments that promised nothing to a caller (two of `briefingOf`, one each of `statementOutside` and `wordsAccusing`).

## Old cases changed

- `slice/counsel-packets` `packets.cases.ts`: two that compare the whole answer of `readPacket` have `otherwise: []`.
- `ui/action` `counsel.test.ts`: its made-up answer has the field.

## New cases

- `slice/counsel-packets` `told-otherwise.test.ts`: who is told, with the packet, its file and the list the same for both members; the file of a packet that moved for one member alone; the rules of an action that a briefing names.
- `slice/filings` `told-otherwise.cases.ts`: two more, in the file that was there for this same behavior, since they need what has a hidden policy repeal a rule: `rulesToldOtherwise` with each blank; and a hidden paper that gives another day.
- `ui/action` `packet-otherwise.test.ts`: the warning stands above the packet, and takes no press away.
