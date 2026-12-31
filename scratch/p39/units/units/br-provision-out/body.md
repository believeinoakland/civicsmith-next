# A provision that was entered wrongly can be withdrawn (nxy87nzpv)

A section of a rule was entered by its number and a passage, and could never be taken out: a wrong passage stayed the rule's words for good, and a law that names no section could be read as speaking by it. It can now be withdrawn, with a reason. Technical, under what Arch #35 settled on 30 December (`docs/harvest/ARCH-HANDOFF.md`); none of it is Bob's words.

## What is built

- **`substrate/norms`**: `withdrawFact` takes a portion, and withdraws the force confirmed of it with it, by the same reason, each told by the feed. `portionOf` answers none there. Whether it was in force is `undetermined`, reason `provisionWithdrawn`, in `inForce`, `versionInForce` and `endOn`; only on a day on which the whole norm surely wasn't in force is it "not in force". An override by it leaves open what it displaces. `portionsOf` lists it, marked. No table, no migration, no new act.
- **Its number stays taken.** `holdPortion` takes there the same passage and the same requirements again and refuses all else (`portion_held`), also once the withdrawn words were expunged.
- **`substrate/norm-binding`**: where no section is named, a withdrawn one is no longer looked for by its passage; where it is named, what a law imposes by it isn't known to bind. `readNorm` lists those that stand, and gives a member's own call the withdrawn ones apart (`withdrawnPortions`).
- **`substrate/obligations`**: a duty under it stands with that doubt, and rests on the provision's paper still, so nobody who may not see that is told.
- **`slice/norm-answers`**: an outcome by it goes at once, stays in the history, and is there again if the same words are entered again. An override no longer says of it that it stood; and why it isn't known is given by its right reason.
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
8. **Whoever may not see the provision's paper is told nothing:** each read, a refusal too, is as before the withdrawal. *Tradeoff:* they go on reading what they read.
9. **An AI is given the provision no more and isn't told why by the list; if it asks whether that number was in force, it is told that it was withdrawn.** *Tradeoff:* it can't explain by itself why a number is missing.

To undo it: `withdrawFact` refuses a portion again; those withdrawn by then stay so.

## For the canon

- `vnn0g9`: "portion" among what is append-only and withdrawn, and: "A portion that is withdrawn keeps its number: what names it is undetermined, but where the whole norm wasn't in force, and only the same words may be entered there again. Its confirmed force is withdrawn with it."
- `2mgj7s`: "It is answered, too, of a portion that was withdrawn, but on a day on which the whole norm wasn't in force."

Closes `nxy87nzpv`. Who must act: nobody (`docs/engineering/slices/port/owed/br-provision-out.md`).

🤖 Generated with [Claude Code](https://claude.com/claude-code)
https://claude.ai/code/session_01RAN5eojtertuHKuD4GA4Ai
