# A second look at the moment of use

2 January 2027, for Arch #48, by Bob's item [1437](../../../../harvest/rulings/1437.md). **On paper: nothing is built, and nobody has tried how much it catches.** An asterisk marks an inference; the example is invented. What is settled here is a session's, for Bob to overturn, unless a ruling of his stands beside it. It builds on [the flow of AI work](ai-flow.md) and on [sight](ai-sight.md).

**In short.** When a member saves a case's draft or a letter that rests on a sentence from an AI's answer, a stronger AI is asked once whether the papers hold anything that changes, limits or contradicts it. What it names is shown beside the sentence, in the paper's own words. The member decides, and nothing waits for the AI.

## 1. The moment

**Today** nothing carries a sentence from an answer into a case. The member opens its paper, chooses the passage there, and cites it in a question or marks it (`citeLeg`, `markCitable`). A case's draft takes the question's finding or one of its passages (`writeDraft`); a letter cites the finding (`prepareText`, `reviseText`). That the passage was met in an answer is kept nowhere.

- **How it is known:** a sentence opened from an answer takes the run's id along to the paper's page. Once the member cites or marks it there, its place and the run's id are kept, and no words. The program checks that the run was theirs and had read that paper.
- **When it is asked:** at the first saving of a draft or letter that rests on such a place, whoever saves. Those new in one saving go together, ten at most. The rest, and what comes in later through a question already in the case, stand as not looked at, with "Ask", until the next saving.
- **When not:** at the answer or at citing in a question, since most lead to nothing published.
- **What can't be seen:** a sentence copied by hand, reworded, or found again without going through the answer. Members are told so under an answer: "To use a sentence, open it from here. If you copy it by hand, no stronger AI looks at it again."
- *Turned down:* keeping an answer's lines on the team's side (`7z23py`); looking at every passage of a case, which is more than Bob was asked. *Tradeoff:* whoever sees the look learns that the sentence was met in an AI's answer.

## 2. What is asked

> Here are sentences from a team's papers, each with its paper and day, and after them lines from the same papers and others. For each sentence, which lines (1) change it or take it back later? (2) say that it holds only under a condition, for some cases or for a time? (3) give the same thing differently, so that both can't be right? (4) show that its paper is a draft, or was never adopted? Name only lines about the same matter. If there is none, say "none".

- It isn't told that an AI named the sentences, that anybody doubts them, or what they are for (`24z7dk`). The claim, the draft and the letter don't go out. These words are a draft, to be searched for faults before they are built.
- The program proves that each line exists and which paper is later; where "changes it later" is said of an older paper, both days stand there. A reply that can't be used isn't sent back: the sentence stands as not looked at.
- **Its pages** come from the search, and it sees no others. One message of the usual size holds, in this order: the sentence's page, those around it and its paper's first page; papers of nearly the same title, as a draft and its final text often have*; papers with its names, numbers or days, later ones first, each one page before any gets a second. *Tradeoff:* a later paper that uses other words isn't found. The trial tells whether asking the AI for words first (`ai-flow.md` §2) is worth a further call.

## 3. Account, cost, limits

- **Whose:** the account that serves the saving member's work in that project, in the usual order; never another afterwards, and never a wait for a payer or a provider (`ai-flow.md` §4). It is asked also where the same AI gave the answer, since the question and the pages are others.
- **Told before,** beside Save: "2 sentences here came from an AI's answer. When you save, a stronger AI looks at them once. About ‹cost›, from ‹account›. [Save without it]". One call costs about as much as the flow's whole question.
- It counts as asking, so the owner's limits hold. Five minutes at most; that it was asked is written down before the call goes out.
- **Without a stronger AI** the sentence says so: "No stronger AI looked at this: there is none on this account that may be asked", or the flow's other reasons, or "you saved without it", or "this is kept from AI". An empty place would look clean.

## 4. What is shown, to whom, and how it ends

> **"An appeal may be filed within 30 days."** *Appeal rules, page 2, 3 March 2051*
> A stronger AI says that this changes it later: **"The time to appeal is 10 days from 1 July 2051."** *Resolution 51-88, page 1, 12 June 2051*
> [See it in the paper] [Use it too] [It doesn't matter here] [Take my sentence out]

- **Nothing found:** "A stronger AI named nothing that changes or limits this. It had 24 pages and may have missed something", with the papers hardly read.
- **Where:** beside the evidence in the draft or letter, and again before approving or signing, also as "still looking". What was sent or published doesn't change.
- **To whom:** whoever may read the draft or letter *and* may see all that the run had read (item [1423](../../../../harvest/rulings/1423.md), reading 5): mostly the draft's other owners too. To anybody else the sentence stands as one with no look that they can see, and they may ask anew. *Tradeoff:* that is paid for twice. No review copy, published case or letter tells of it.
- **How it ends:** by one press, no reason asked. "Use it too" opens the paper, to be cited for or against like any evidence; "Take my sentence out" leads to where that is done. The answer is kept with that draft or letter, by place, with who and when, and goes when the paper goes.
- **Asked again:** never by itself for the same sentence there. Where papers with its names came in since, which the program sees without an AI, the line says "3 papers came in since. [Look again]". Another case uses the look again, but not the member's answer: a condition may matter there.
- **It is no check that anybody made:** each passage is still compared with its page (item [1256](../../../../harvest/rulings/1256.md)), and no grade moves.
- **Before a case is signed an owner decides on each thing found** (Bob, item [1443](../../../../harvest/rulings/1443.md)), with one press. "It doesn't matter here" ends it, and the case doesn't mention it. "It speaks against the claim" connects it to the question; from then on it is evidence like any other. An owner who may not see it isn't told and isn't held up. Signing never waits for an AI that is still looking. In a letter it is shown and bars nothing.

## 5. The smallest build

| Piece | Packages | Lines, tests included* |
|---|---|---|
| **1. The look:** places met in an answer, looks due, what was named and decided, who sees it, expunging | **`slice/use-looks`**, new, above `slice/assistant`, `slice/case-drafts`, `slice/filings`; `app/plane` | 800 |
| **2. The question and its pages** | `found/ai-jobs`, `slice/assistant`, `slice/run-kinds` | 550 |
| **3. What members see** | `ui/ai`, `ui/document`, `ui/case`, `ui/action`, `edge/words` | 600 |

- **A new package,** since the contracts of `slice/citing`, `slice/case-drafts` and `slice/filings` are nearly full; none of the three is opened. `slice/assistant` may first have to be split, as the flow says.
- **Order:** after the flow with landing T, on whose fence and way of choosing an AI it stands. When, and by whom of Port, is agreed with Port.
- **Before a team is offered it:** the words read by an outsider, and a trial, asked of Bob then (1437), on sentences that something changes or limits and on others that nothing does.
- **Folded with the building:** `nxra50`, `24z7dk`, and a new entry for §4. **Left out:** counting what it finds or how members answer, which would be a new measurement.

## 6. Weakest points

1. **The search:** what hid a paper from the first answer may hide it here too.
2. **"Named nothing" will be read as "checked",** whatever the words say.
3. **Needless warnings** teach members to press them away. The trial counts them.
4. **Copying by hand** passes unseen, and so does what isn't in the record.
