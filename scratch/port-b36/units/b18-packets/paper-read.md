# Reading of paper.md (1261 in slice/counsel-packets and slice/assistant; nzwg3fyp6), by somebody new, 30 December 2026
By reading alone, at b01b11a74 and origin/claude/br-joint-39 (9b8194ac2). No test was run. What stands here governs over the paper.
CP = packages/slice/counsel-packets, AS = packages/slice/assistant.

**READY TO BUILD, with findings 1 to 6 done as written.** The two notices of counsel-packets and n617azccf now; nzwg3fyp6 as a piece of its own once joint 39 is on main (it isn't yet).

## What must change
**1. WEIGHS. Section 9 point 2 is overruled: why an AI proposed a theory is the member's once they took it as proposed.**
Item 1261 reading 8, the canon `b386fv` as the notice nrx31hdpd gives it ("What they took as proposed, or left as it was in an edit, is theirs from then on"), and `proposalsTold` (kernel/work contract.ts 336 to 338, src/told.ts `ofTheAi`) say so already. Who took it was told the why, since only somebody told all may take. The paper would go against the canon while it says that no canon text is wanted.
- The uptake comes from what is stored: `THEORY.uptake` (CP src/tables.ts 63, there from the start, so old rows have it) of the FIRST version that names the proposal. `as_proposed` gives `{ uptake: "as_proposed" }`: says, remedy and why are theirs. `edited` gives `{ uptake: "edited", content: { says, remedy } }` with the words of that version, as the paper has it: what reads the same is theirs, and why stays the AI's, since the content has none. Taken on other norms with the same words is `edited` (src/theories.ts 165), so there the why stays the AI's.
- Table of section 3: split "unchanged" in two. As proposed: why told as it is held. Edited with the same words: why a text of nothing. In both, why it was set aside stays null but to who wrote it. The condition that the caller sees that first version whole, with nothing of it gone, stays for both.
- Forgetter, section 4: of one taken `as_proposed` only why it had been set aside goes, says, remedy and why stay (as slice/action-dates src/expunging.ts 221 ff. does). Edited, same words: why becomes "". Edited, changed: the row goes.
- New case 2 has both; new case 3 has "taken as proposed", "taken on other norms", "taken changed".

**2. WEIGHS. A place to read on from must not depend on which of the two lists it is in.** The paper's "one that the list would tell" (section 2, `after`) read strictly breaks paging: if somebody sets aside or takes the last one of a page before the next is asked, the answer is [] and the member takes the list for complete. So `after` asks only whether THIS call may be told of that proposal, open, set aside or taken, by `theoryTold`; never whether it is in the list asked for, nor `about` nor `request`. Whether the packet that took it is known counts (the paper is right there). A member's own whose words went: a place, if seen, as today.

**3. WEIGHS. In `openRun`, words are judged last.** `theoryTold` asks `runReads`, which notes for a run in whose look this happens that it was TOLD the other run's words (AS src/carried.ts 117 to 119), and all it proposes later then rests on that too. src/theories.ts 332 to 334 judges a row before `isAbout`. So: sight by names, then `isAbout` and the packet, and `proposalsTold` only for a row that will be answered. Else an AI's proposals get hidden from members for things that its run was never told.

**4. WEIGHS. `findsAgainst` (AS src/finds.ts) stays exactly as it is, the writer's own reason too.** The paper hands the row and the caller to `wordsTold`, which `findsAgainst` calls as well. Where it isn't known what the run had read (`rests === null`, a team's copy from before that travelled) the find is told there with no reason; with the change its writer alone would get one. slice/citing makes the mark by which owners of a case agree out of `aside.reason === null` (src/against.ts 237 to 243, 260), so two owners would have two marks for the same thing, and an agreement would read as overtaken. Give the writer's rule only to `findFrom` (`finds`, `setFindAside`).

**5. WEIGHS. The contract lines that the paper doesn't name and that become untrue or incomplete:**
- CP contract.ts 71, "no act writes back words expunged meanwhile": say "no act writes back words of a packet expunged meanwhile" (follows from section 9 point 4).
- CP contract.ts 333 and 334 (`PacketSeen`): drop "or of a theory it took". The comment over `readAs` (src/state.ts 163 to 165) alike.
- CP contract.ts 59 to 67 (how a theory stands) and 635 to 639 (`openTheories`), 644 (`setTheoryAside`): to whom an AI's theory is told, and that to anybody else there is none.
- CP contract.ts 656 to 660 (`expungeFromPackets`): "only whoever may know of the packet can name it" also needs: of an AI's, only who may see all that it had read. 698 (`packetsExpungedUnderHold`): `over` is `null` for what the forgetter took, though a packet had taken it.
- CP contract.ts 616 (`proposeTheory`): an AI may give no why. src/declare.ts 234 tells the AI what why is: leave it, it is still asked for one.
- AS contract.ts 1089 to 1091 (`NothingThere`: "no answer for words that are gone already"): of a find, whoever isn't told the AI's words, its writer too once their reason went, gets it. 1092 ff.: who may remove a find's words. 1155 (`Find`): whoever set it aside reads their own reason.

**6. WEIGHS. How AS contract.ts is shortened so that no rule is lost.** Allowed, on these terms:
- Only as much as brings the file, new lines in it, just under 100,000 bytes (about 2,700, not 3,500 to 99,000: each sentence touched is a risk, and more than was asked goes out). Stop there.
- Only in the head (1 to 153) and the seam's comment (1368 to 1417). Not the tables' rows, any `// canon:` line, any "Rule: <name>" that is named elsewhere in the file (whose a run is; what a call may see; what its member may no longer see; what a refusal to choose an account becomes; proposing; what is held of a run's words; how a run stands, by CLAUDE.md), nor the four that 8d71b7ddb put back: "Whatever names a run asks this before anything else" (36); "no grade or score ... nor of a norm's question" (`FindSignal`); "offered to nobody again" and "still use one" (`setFindAside`); "and what the run is over" (`proposalsRead`).
- The first sentence of a comment stays a whole one: `canon outline` shows that alone.
- Before each cut: list the sentence's claims one by one (who, when, unless, "never", each number, each "but for"). A claim goes out only if the same file says it elsewhere, named by line. Else only the wording gets shorter.
- The table before/after goes to the reader with a third column: the claims, and where each stands now. The reader reads it against the code of the moment, not against the paper. The paper holds no such text yet, so nobody has judged a single cut so far.

## Smaller, to be done
7. Expunging a machine's proposal by id goes by "told all" alone, words or none: right. So whoever reads a taken one only since it is a member's gets `nothing_there`; the act of the version is their way. Say so in the contract.
8. Taking part of a row away (why becomes "", or only the reason goes): `expunge` with `{ proposal, slot, packet }`, then the 'proposal' slot is written again with the same `packet`, in the same transaction, or a purge of the packet would leave it. The whole store's answer covers rows of a packet too (kernel/store src/expunge.ts 145: only a bundle's answer is held to its rows).
9. `transact` of the forgetter: `state.transact(null, ...)`, `by` in `REMOVED` the member given. `position` is drawn once more for each line.
10. `readAs`: keep the shape `[acts, []]`, or everybody who has a packet open when this lands gets `packet_moved` once for nothing.
11. counsel-packets CLAUDE.md: rules and the table of files get a line for the forgetter and for to whom a theory is told.
12. nzwg3fyp6: `endOn` with `path: null` also answers for a PART that was renumbered, and for a move that only may have come (src/inforce.ts 242 to 247 there). Both count: something moved, and the mark says no more. Reading `ended` by `endOn` too is right, though a packet about a law with no stated start that had ended before reads as moved once; say it in the pull request beside the like sentence of section 7.

## Compared with my own list
Fields: the same. Nothing that a machine sends is missing; `about`, `norms` and `project` are held by code. Places: the same, and no other package keeps a theory's words. Acts: the same. Old rows: exact, by 1. Races: `assembleRun` judges again in its transaction with new `Eyes`; `removeOne` too. A stop midway: one commit for the forgetter, nothing half done.
**The file for the lawyer holds no word that is still an AI's: right** (src/show.ts 341 to 376). `matters` are ids, letters and Civicsmith's statements; `challenged`, `brief`, `stake`, `counsel`, `why` a member's; the rest is the record's or the profile's. A theory leaves with what the version itself holds in `WORDS`, which only a member's act writes; `proposal` and `by` are cut; no reason of the AI's, no uptake and no setting aside are in it. A changed theory leaves in the member's words alone. Finding 1 changes nothing in it, since a packet never holds the why. A blank reads what the action holds, which went through a member's act.

## The paper's own decisions (section 9)
1. Agreed: readings 10 and 18 of 1261.
2. **Overruled:** finding 1. It goes out of the pull request; reading 8 stands.
3. Agreed: readings 5 and 8. That members are told is 1261's last step.
4. **Agreed.** `packet_moved` over a proposal told whoever sees the packet, but not all that the run had read, that hidden words had gone, and the forgetter would do it unasked. Nothing is lost: nothing that `readPacket` answers changes when a proposal's words go; a version's own words still count, and an act's removal takes its proposals along and changes `seen` by the act; one that isn't taken yet is judged by its words in the transaction (`proposal_unknown`). *Tradeoff to state:* somebody who had read a proposal's own wording may type it into the next version after it was removed, as they may into any packet today. Only with 5 and 10 above.
5. Agreed. Who set a find aside takes along `how`, though not told it: so everywhere since step 4. To say: words that nobody may see all the sources of go only with a source.
6. Agreed, with 12.
Also agreed: blank `why` from `ctx.class === "assistant"` alone; one line in the feed for each proposal, reason ""; the hold of the whole store; `proposal_unknown` before `capability_missing`; no migration; no notice to a screen.

## What the paper left unchecked
- A run is told its own proposals: yes, while nothing it had read is gone (AS src/carried.ts 107 to 110).
- `thingsSeen` for a norm's id: yes, a norm is a bundle of the record. `endOn` with an empty `uncounted`: ended as `versionInForce` has it, but for the unstated start (12).
- `parseProposed`: `request` is null or a parsed id, else refused; `proposal` any object, then held to `theory`. No free text.
- Screens: none offers removal by a proposal's or a find's id. ui/shell src/asked-work.ts 233 names a run alone; ui/action's counsel pages have no such act. ui/action counsel-theories.ts 163 says `explained(given.why)`.
- app/plane: the row is tools.ts 741; no test there names the op.
- br-words-8, br-words-9, br-contra-words and br-joint-39: no change in either package (compared, errors shown). br-case-words and br-joint-40 weren't there to compare: look once more before the pull request.
- Old cases: words.cases.ts walked for the changed behaviors (140 to 205, 250 to 323): stands with a world where everybody may see all. telling.cases.ts 470 to 507: untrue as the paper says; both finds need `rest(...)` of role "found" with a kept run. alone.cases.ts 416 to 456: stands.
- Not checked: which world starts substrate/law for case 6 (tools/world src/substrate-policies.ts 54 names it), nor the lock file; that belongs to the piece after joint 39. AS beyond finds, removal, forgetting and `runReads` (answers, drafts, standing questions, looks): not read by me either; the pull request says that these weren't looked at under 1261, unless the builder does.

## The size of a contract
No check measures it: none in tools/checks, tools/canon, tools/lint or ci's scripts; that is why main is green. It is Bob's ruling 528 ("no contract over 100 KB is built; it is split first"), measured by hand as the file's bytes (`wc -c packages/<package>/contract.ts`), with 100,000 as the line in use (items 1029, 945, 1219; HANDOFF.md 135, which lists slice/assistant as past it). It is over since step 1 of 1261 itself: 99,995 at 8d71b7ddb, 102,165 at c8014a8ab, 102,235 now. Shortening instead of splitting has a precedent in 1029. A split of the package isn't this unit's.
