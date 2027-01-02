**An act is missing: one paper proposed for or against a claim, with its sentences, for a member to take or leave by itself.** `b7szx9` says that each paper for or against a claim comes as a proposal, and since item 1332 evidence is the fifth job asked through `found/ai-exchange`. No act takes such a proposal. The notice stands on `citeLeg`, since that is the act by which a member would take one up.

**What the job hands over** (`ForAndAgainst`, the result of `forAndAgainst` in `packages/found/ai-jobs/contract.ts`; on branch `claude/sm-b21-jobs`, not on main yet). For each paper handed in:
- its side, made by the program from the sentences that the AI named: `for`, `against`, `both` or `neither`; `null` where no usable answer came or the paper has no words;
- **every** sentence that speaks for the claim and every one that speaks against it, as they stand in the paper, each with its place;
- where the side hung on a word that can be read in two ways, that word, its plainest meaning and the other, both in the AI's words;
- figures of one kind that stand together in a sentence, added up by the program, with the sum. Whether something was counted twice isn't known;
- the faults that the program found in the answer, as codes, with the sentences that show each, and what the AI says is left open.

**Where today's acts fall short** (`contract.ts` of `slice/citing`, lines as on main at e2fd948c21):
- `citeLeg` (386) writes a member's own leg at once. It is no proposal, and the assistant can't send one. It takes one thing it rests on (`rests`) and one role, so not several sentences of a paper, nor a paper that speaks for both sides.
- `VersionProposal` (767) and `suggestVersion` (812) propose a whole other account of a question, with a name and a description in the AI's words, and are taken up or set aside as one. This job makes no account and names none, and one paper couldn't be taken without the rest. A leg there has one place and a note: no list of sentences, sums, two meanings or faults.
- The rule "suggested against a claim" (898) and `AgainstFrom` (988) know two sources: a suggested version, and a find from exploring. A paper proposed against a claim by this job would be in neither, so the owners of a case wouldn't be shown it before signing, as `q0306b` asks.

**What the new act must do:**
1. Receive, for a question and the claim asked about in its exact words, one paper with its side, its sentences on each side, the word with its meanings, the sums, the faults and what is left open. Each sentence is checked to stand in the paper at that place.
2. Hold each paper as a proposal of its own, labeled the machine's, apart from the question's basis. Nothing rests on it and it counts as no coverage until a member acts (`w82k0g`). The side is a proposal: the role of a leg is always the member's to say (`g2e3qw`).
3. Let a member take, change or leave each paper by itself. Taken up, it goes through what `citeLeg` does and is judged as a member's own leg is: `for` as `supports`, `against` as `cuts_against`. Of a paper that is `both`, the member takes either side or each. The record keeps how it was taken up (`b386fv`).
4. Propose nothing of a paper that is `neither` or has no side. That it was read, or that no usable answer came, is told beside the others, so that nobody takes it for one that wasn't handed in.
5. List what is open and what was set aside, and set one aside with a reason or none.
6. Count a paper proposed against the claim, which no member has decided on, among what `suggestedAgainst`, `suggestionsAgainst` and `undecidedAgainst` tell, by the rule at 898.
7. Hold the two meanings and what is left open as the AI's own words (`FreeWords` of `kernel/work`), judged by `slice/answer-check` before they are sent.

**Who may see and take it:** as a suggested version today. It is told only to somebody who may see the question and the paper, and the AI's own words only to somebody who may see all that its run had read. One made in a run over a hidden project is seen in that project alone until a member's act opens it. It is taken by a member who may cite on that question, never by the assistant.

**It states no breach.** Neither what the AI hands over nor the act says that a rule was broken, and the act has no place for such a statement.

**When:** after the findings of the first internal walk are mended; nothing that is walked needs it. No team is offered the job before the conditions of `3axwg0` are met: the final rules approved, and an AI tested for the job under them. This act is to stand before that offer.
