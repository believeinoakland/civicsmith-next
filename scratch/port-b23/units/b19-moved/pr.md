# A packet for a lawyer says that something moved once a law in it is renumbered or moved
Meets `nzwg3fyp6` (`slice/counsel-packets`, on `InForceReason` of `substrate/norms`).

**What is so now.** Once a law that a packet rests on, or a part of it, was renumbered or moved to another place, the packet says that something it draws on has changed, as it did for a law that ended. It says so from the day of the move on, and no longer once that is withdrawn. Whoever may not see the paper that tells of the move learns nothing of it.

**A fault mended beside it.** How a law stood was read as one answer. So a hidden paper that put off a law's end made a packet say "something changed" to a member who couldn't see that paper, though to them nothing had. That showed them that something is kept from them. The same would have come of a move.

## Rulings (a session's, under items 208 and 243; none is in Bob's words)
1. **Of a law that was renumbered or moved, a packet says that something moved, and not what.** *Tradeoff:* the member opens the packet's laws to find which. The words of the page fit already, so none are new.
2. **A move of a part of a law counts as one of the law.** A packet names whole laws, never a part of one. *Tradeoff:* it is said too where the part has nothing to do with the matter.
3. **Each act of another law is kept as a part of its own, read as though nothing else had ended or moved the law.** Otherwise a hidden repeal hides an open move from the packet, which then seems new to whoever sees the move alone. *Tradeoff:* an act that changes nothing in the end, as a second repeal, also reads as a change.
4. **An act whose day is still to come is kept with the papers that tell of it, and by itself says nothing.** So one that a hidden paper put off isn't told as new. *Tradeoff:* whoever may not see one of those papers isn't told by that packet when the day does come; the next version starts anew.
5. **A law's end by another law is told to whoever may see what tells of it.** Until now it was told to nobody unless it was new. An end that a later vote may have taken back also needs sight of what tells of that vote. So it does of which vote had enacted the law that ended it, and of the version that the later vote enacted, with its first day and every version before it. All that bears on any end of the law, or on its own enactment or an override of it, is asked for together. *Tradeoff:* a member who may not see one of these isn't told by that packet when the end is withdrawn, or when an act still to come comes, even where the one they can't see bears on another end; the next version starts anew.

## What a member meets once
A packet made before this lands, about a law that another had moved or ended by then, reads once as changed; so does one about a law held only by its citation that had ended. The next version clears it.

## Who must act
Nobody: no item of a contract changed, only the comment at the head of `contract.ts`.

## Texts for Arch
None. The rules cited (`pegwa2`, `p80hn5`, `m3nb22`) already say it.

## Tests
`test/moved-law.test.ts`, five cases: the move, its day, a part, and its withdrawal; hidden acts beside an open one; a day put off by a hidden paper, of a move and of an end; a repeal by a vote that was taken back, where a hidden paper says which vote it was, or when the next version began; an end taken back by the vote for a later version, where a hidden version lies between. No old case became untrue.
`tools/world`: the made-up law claims renumbering and recodifying beside repealing, as the real one does. No slice could test a move before.
