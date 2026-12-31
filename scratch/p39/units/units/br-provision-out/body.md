# A provision that was entered wrongly can be withdrawn, and what only a hidden paper tells of a law counts for nothing (nxy87nzpv, nb0k0387x, npn2recxk)

A section of a rule was entered by its number and a passage, and could never be taken out: a wrong passage stayed the rule's words for good, and a law that names no section could be read as speaking by it. It can now be withdrawn, with a reason, and entered again only as it was. Technical, under what Arch #35 settled on 30 December (`docs/harvest/ARCH-HANDOFF.md`); none of it is Bob's words.

## What is built

- **`substrate/norms`**: `withdrawFact` takes a portion, and withdraws the force confirmed of it with it, by the same reason, each told by the feed. `portionOf` answers none there. Whether it was in force is `undetermined`, reason `provisionWithdrawn`, in `inForce`, `versionInForce` and `endOn`; only on a day on which the whole norm surely wasn't in force is it "not in force". An override by it leaves open what it displaces. `portionsOf` lists it, marked. No table, no migration, no new act.
- **Its number stays taken.** `holdPortion` takes there the same passage and the same requirements again and refuses all else (`portion_held`), also once the withdrawn words were expunged.
- **`substrate/norm-binding`**: where no section is named, a withdrawn one is no longer looked for by its passage; where it is named, what a law imposes by it isn't known to bind. `readNorm` lists those that stand, and gives a member's own call the withdrawn ones apart (`withdrawnPortions`).
- **`substrate/obligations`**: a duty under it stands with that doubt, and rests on the provision's paper still, so nobody who may not see that is told.
- **Once its words are expunged too it stays withdrawn**, to whoever could see them as they went: a law that speaks by it, or an override by it, isn't firm again (`withdrawnPapers`).
- **`substrate/analysis`**: no figure is measured against it any more. One measured before keeps its figure and its "met" or "not met", which are the policy's own, but says from that moment no more that a duty of that provision was met, so what is overdue is then undetermined; and is stale from the next hourly pass to whoever sees the provision. It says so again once the same words are entered again.
- **`slice/norm-answers`**: an outcome by it goes at once, stays in the history, and is there again if the same words are entered again. An override no longer says of it that it stood, also where nothing states when the rule ends. A project in which its paper doesn't count is told that this isn't known, and not that it was withdrawn.
- **`slice/following`, `slice/inquiry`**: a withdrawn provision leaves it known whether a change of a policy is held; no question is asked about it.
- **The rule's page**: "Withdraw this" on each provision, what that does, the withdrawn ones beneath with who, when and why, "Enter it again as it was", and the way to correcting the rule. The words of `portion_held` and `portion_unknown` say it too.

## What a member meets, and the tradeoff of each

1. **One wrong passage still means entering the rule again.** *Tradeoff:* more work; in return no duty, outcome or case comes to rest on other words unseen.
2. **A withdrawal isn't refused while something names the provision, and the page can't list what does.** *Tradeoff:* a member may be surprised by what turns undetermined; a refusal would keep false words in force and could tell of a project that they can't see.
3. **The same words may be entered again under the number.** *Tradeoff:* what had fallen stands again with nobody looking at it; it rests on exactly what it rested on before.
4. **The provision's confirmed force goes with it.** *Tradeoff:* undoing a mistake takes a second act.
5. **Links and overrides that name it stay and count.** A repeal of "5" still ends "5(a)". *Tradeoff:* a wrong one has to be withdrawn by itself; but each rests on a passage of its own and may be right.
6. **A published case stays as published, and its owners are told.** *Tradeoff:* it shows the wrong section's words until they publish a correction, as with every other change today.
7. **A breach already pursued by it stays one** until the act reads as followed under a rule that is right. *Tradeoff:* a letter's ground may be gone while the escalation stands; its statement isn't made any more.
8. **Whoever may not see all that the provision names isn't told of the withdrawal, or why.** What they read of the provision, a refusal too, is as before. Its confirmed force, where they saw that, is no longer there for them. *Tradeoff:* it goes without a word; the reason may speak of what they may not see.
9. **What an AI reads.** `read_norm` gives it neither the provision nor the force that went with it, no reason and no new field. `norm_in_force_at` of that number, and the determination of an act by it, answer `undetermined` with `{"provisionWithdrawn": "5"}` where they said "in force"; `norm_binds_at` of what a law imposes by it, `undetermined` with `in_force_undetermined`; `read_law_provision`, that there is no such part. Who withdrew it, when and why it reads nowhere. *Tradeoff:* it can't say why, only that it was.
10. **A duty under it can't be changed in other respects while it names it:** its due date can't be corrected, for instance. On the page it is withdrawn and adopted anew by the right provision, or changed once the same words are entered again. *Tradeoff:* one more step; in return nobody confirms a duty anew on words that are gone. So it is today of one whose passage was expunged.

To undo it: `withdrawFact` refuses a portion again; those withdrawn by then stay so.

## For the canon

- `vnn0g9`: "portion" among what is append-only and withdrawn, and: "A portion that is withdrawn keeps its number: what names it is undetermined, but where the whole norm wasn't in force, and only the same words may be entered there again. Its confirmed force is withdrawn with it."
- `2mgj7s`: "It is answered, too, of a portion that was withdrawn, but on a day on which the whole norm wasn't in force."

## In the same joint: what only another project's paper tells of a law counts for nothing in a project (nb0k0387x, npn2recxk; Port B)

Technical, by sessions of Port B, under Bob's delegation (items 208 and 243); none of it Bob's words. Whatever it is: an end, a move, a later version, a correction, an override, or the day of any of these. Once slice/case-checks has its part, a case says beside it that a record not shown is in conflict (1304).
1. A version counts by the papers of its text, its first day by the paper that gives it. *Tradeoff:* where the day alone is hidden the answer stays "not known", and somebody may guess why.
2. A hidden correction is as none. A visible one after it corrects the first only where both have one key and it surely starts no later. *Tradeoff:* the project may go by the entry that was wrong.
3. What only a hidden paper made firm is firm no more. *Tradeoff:* fewer firm answers until the paper is opened.
4. A repeal, a move or an override goes by its own letter alone, though another part of the text of the law that makes it doesn't count. *Tradeoff:* the project knows of a repealing law whose whole text it may not see, as its own paper already says.
5. All that bears on a law's end is listed by one read, `mayEndBy`; `bindsWithout` tells norms that count for nothing from those that only say nothing themselves. *Tradeoff:* two reads, and one more argument.
6. **Where the two meet:** a provision that was withdrawn is undetermined where its law's text counts; where that doesn't, the law is passed over with it, or, for an override by it, it isn't known whether that holds. That it was withdrawn is told to no project in which its paper doesn't count.

## And three small mends

- **One paper is enough** (`nzt3s5hmb`, third report). Where a rule's stated first day and two captures both say from when it stood, one that counts is enough; so too of its last day and a record that it was known in force. The second report, a rule read as in force by a later repeal that only a hidden paper tells of, is met by the above, with a case.
- **The date that a codifier's copy is current through** is as none where its paper doesn't count. *Tradeoff:* the project reads such a copy as speaking on, where the hidden paper would leave it open; before, "not known past that date" told of the paper.
- **A plan's page** offers for an option taken up since only to remove why it had been set aside, and that only where it is told (`nvbjty6hx`).

Closes `nxy87nzpv`, `nb0k0387x`, `npn2recxk`, `nzt3s5hmb` (its first report is raised anew on `slice/case-checks`), `nvbjty6hx`. Who must act: nobody (`docs/engineering/slices/port/owed/br-provision-out.md`).

🤖 Generated with [Claude Code](https://claude.com/claude-code)
https://claude.ai/code/session_01RAN5eojtertuHKuD4GA4Ai
