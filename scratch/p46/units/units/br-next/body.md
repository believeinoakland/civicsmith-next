Who ought to know of something, or to act on it, is told; and a case says why it leaves an outcome out. The landing after item 1392.

<!-- DRAFT: units joined so far: br-case-links, br-cure-why, br-handed-day, br-owners-told. To come: br-hold-follows, br-judging (with br-signed), sm-b27-typed-told, br-name-free. No suite has run on the joined code. -->

## Case and Docket

- **Every link to an edition leads to its page,** the one after signing among them. The address of a case, an edition, a docket and an entry is made in one place (`t5sg25`, `bas156`).
- **A filing whose docket entry was taken back can be listed again,** declined, changed or taken back (`5zc3q9`, `8p0q9n`). It no longer carries the mark "signed".
- **An entry to be signed stands in plain words** above its exact text, as the public docket will draw it, and without a link to a file that isn't public yet (`bxjjh5`).
- **Of every signing it is said** "Your key signs it, and your team's record says that it was you." It said "under your name", also where the public docket gives the key alone.
- **The draft of a next edition lists the outcomes carried to it** by their words (`c4q48b`). Of each one left out, its owners read the one cause to see to first, what to do, the document it is about, and the way to the act. Before, one sentence joined seven causes by "or".
- **Any member who may see the outcome reads on Matter why no case could state it,** where the record alone tells that. Where a cause rests on something that the reader may not see, they read only that the case, as it stands, can't state it.
- **An act that an office itself undid can be stated in a case though its document's day was first read from a line that doesn't give it.** Of several readings of the same day, the one whose words give it, and no other day, is taken. A cure linked before gives its day by a better line too.
- **A paper that only a rule or an undoing brings has a name** where the case lists it. A member kept at the level of the last edition is told that they are asked anew. A rule that waits for its finding is "Chosen, and not in this edition" (`pqeqn9`).
- **On the public page a document with no title is called by its address** and the day on which the team took it in, as the signed edition states both (`bas156`). A filing from nobody is called by its kind once, with its own words.

## When a paper was handed over

- **A day on which an office is said to have handed a paper over can't lie before the paper's own.** That was asked only as the word was given. It is now asked too whenever the word is agreed to, read or used (`g7b99s`). A word whose day can't be counts for nothing, says so, and counts again by itself once the day is put right. The refusal names both days, the paper's own only to whoever can read it there. Nothing published is changed.
- **Each member who may agree to such a word is asked to,** until one does or it is taken back. Nobody is asked while its day can't be.
- **A letter of thanks says nothing of what it thanks for** once the record can't tell the cure any more. It said that the office only promised, which was untrue of the office.

## Who is told

- **An edition that states an outcome the team stands by no longer.** The docket owes a word of it: the owners read which outcome, why it is over, where the act is, and that they can say so on the docket, publish a next edition or withdraw. Nothing changes in public by itself (`ar00xf`).
- **A withdrawal:** every other owner of the project is told who withdrew which editions, when, and the reason published. It goes once a later edition is published.
- **A wrong redacted copy:** a better copy of the same original takes its place on a filing, as long as everybody who sees the filing can see that copy.
- **A litigation hold:** what is told of one says its project, and the action or the case it is on, to whoever may see that. To anybody else it says no more than before.
- **The docket's list of what it owes** says again what each late disclosure is. One that can't be told to an owner no longer keeps the others from them.
- **A member who withdrew an event as recorded by mistake** reads that an outcome going by it doesn't hold, the same whether or not a paper out of their sight still holds that event (`8vc2p7`).

## Rulings

**A copy that nobody vouched for, where the office undid its act** (Arch, 1 January 2027). An undoing speaks for the office, so such a copy never keeps it out of a case. The case states the document's custody as it is. Its owners read one line, which stops nothing: that no member has vouched for the copy, and that they may, with the way to the document. The stricter rule stays where a paper speaks against an office. *Tradeoff:* a paper that isn't genuine could soften a finding; the reader of the case sees how it came in.

**For Arch to rule on, as built now**
1. The other owners are told once of a withdrawal, as news. No canon entry says so; the nearest are `kmjrr7` and `evhzgm`. An entry could cover a deletion for cause too, which is told to nobody else today.
2. An outcome whose determination reads undetermined for now isn't told as over, since nothing is known to be over; nor is one whose paper was removed for good.
3. An owner who can't see what an outcome rests on is told that other disclosures couldn't be looked for, whether it is over or not. Where an outcome holds again only by a paper that they can't see, they go on reading that it is over, as its own page tells them. *Tradeoff:* that owner reads something that the whole record doesn't hold, so that its silence tells them of no hidden paper.

## For the folds: what does it, and what doesn't

| What | Where | What the code does not do |
|---|---|---|
| a day of handing over that can't be | `slice/norm-answers` src/handed.ts `cannotBe` | it changes no edition; a day known only by its month or year makes no word fall |
| who is asked to agree | `slice/determinations` src/handed-waits.ts `handedProducer` | where nobody may agree, nobody is told; the act's page says that a second member is needed |
| the thanks | `slice/action-keeping` src/shown.ts `isUntold` | a letter already sent isn't touched |
| an outcome that is over | `slice/success-records` src/over.ts `outcomesOver`; `slice/case-checks` src/late.ts | the instant is the edition's own day where the record keeps none; the public page says nothing of it |
| a withdrawal told | `slice/docket-signing` src/items.ts `WITHDRAWN` | a deletion for cause isn't told |
| a better copy | `slice/docket` src/acts.ts `originalsOf` | not for a filing whose entry stands; the old entry's page stays as signed |
| a hold by its name | `slice/litigation-holds` src/items.ts `aboutHold` | of several holds reached by one removal the first that the reader sees gives the name |
| the cause of an outcome left out | `slice/success-records` src/why-out.ts, src/for-cases.ts | only one cause is told, the first to see to |
| the day of an undoing | `slice/breach-effects` src/undoing.ts `madeOn` | it reads no day that no member's reading has |
| a copy nobody vouched for | `slice/case-checks` src/notices.ts `undoing_not_vouched` | told only to an owner who may see the document and may vouch for it now |

## Must act

In `docs/engineering/slices/port/owed/br-next.md`: nobody has to.

## What stays open

- `njz8zvetm`: a contradiction on a side that had no words as the case was signed.
- `nafw5bzyr`: its 2-11 is built here; 1-15, 1-16 and 2-13 are elsewhere.
- An owner who can't see an outcome of their edition keeps a To-do that it couldn't be looked for, while the edition stands.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5enzFLDWApRuzfdR23i
