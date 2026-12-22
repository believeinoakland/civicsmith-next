# Contract of `slice/guides`: notes

Written 22 December 2026 (harvest map §6 items 73, 200-202, 309, 311, 313; survey F §1.3, §2.5, §2.6, Q2). Contract only, type-checked. "Old" is `bio-plane/src/reading-guides` in the read-only repository.

## Refusals and limits a member would meet that the canon does not state

In plain words, for Bob (`RULES.md` 4). Each is the contract's proposal.

1. **Only members who may contribute** write, adopt, review, withdraw, retire, share or take in a guide. Everyone on the team may read them. (The capability's meaning is canon, `n87k5b`; its use here is ours.)
2. **Teammates can read your guide before you adopt it for the team.** It is marked as yours. The canon says you may use it at once, not whether others see it.
3. **A guide is never edited.** A change is a new guide written from the old one, which you adopt again.
4. **One reading guide is in force for each kind of document.** Yours, if you ask for your own; otherwise the team's, the one adopted last; otherwise Civicsmith's. So adopting yours puts a teammate's out of force. The act says whose it displaces, and theirs stays among the team's guides.
5. **Any contributing member may take a guide out of the team's, with a reason.** It becomes its author's own again and can be adopted again. The canon allows this for a team's rule (`vg80ra`) and says nothing for a guide.
6. **Only its author may retire a guide that is not the team's**, with a reason, for good. For another team's copy, only the member who brought it may.
7. **If an author leaves before adopting a guide**, nobody can adopt it. A member writes a new one from it.
8. **You cannot review your own guide.** (`t27grc` speaks of another member's review.)
9. **Sizes.** 1 to 50 items; a label 80 characters, what to look for 500, where 200, a route 500, the reply to expect 500, a source 200, a kind's name 80, a review 2,000, a reason 500; a shared file 200,000. Each text of an item is one line. The first seven figures and the file's are the old ones.
10. **Every route of a team's procedure guide must name its source.** Civicsmith does not check the source: it is text, as in a profile.
11. **A procedure guide is for a kind of action the team can start.** Any other kind is refused.
12. **The assistant's draft of a procedure guide cannot be accepted as it stands, even edited.** You write it in your own words, because its routes are a legal statement (`eg4sh8`). A reading guide's draft can be accepted.
13. **A guide whose words would loosen the assistant's rules is refused**, even on a team that uses no AI (`cg7pwa`: "no guide can loosen its rules"). Which words those are is `slice/assistant`'s to state and list.
14. **If the rules change and a guide no longer passes, the assistant reads without a guide.** It is not given another in its place, and members see the guide is withheld and why.
15. **Only a guide of the team's can be shared**, and Civicsmith sends nothing: the member gives the file on. The file names no member.
16. **A shared guide for a kind this team's Civicsmith does not know is refused.** The file names the team it says it came from, which nothing proves.
17. **A draft from a run over a project is seen only by those in the project**, until one of them takes it up. Then the whole team can read it.
18. **The assistant is not shown members' reviews**, nor a guide that is another member's own.
19. **A guide in your own words for a kind of document** (contracts, letters) works by hand. The assistant does not find it by itself, because nothing recognizes such a document.

## Choices, with tradeoffs

- **A kind of document may be named by a member.** The old code refused any but the eight recognized kinds, so nobody could write a guide for contracts. *Cost:* two members may name one kind two ways.
- **The old word lists are not carried.** They refused ordinary public words in a reading guide ("sign", "approve", "grant", "must", "rule", "assistant", "model") and any item not opening with one of seven English phrases. So "Look for the Assistant City Manager's approval" was refused, as was any guide in another language. The check is now one slot, filled by the owner of the rules, and its doc comment says such words are not faults by themselves. *Cost:* the contract cannot state what is refused until that package is written. The real fences are the assistant's ops, which no text reaches (`247219`).
- **With no rules check registered, members write and the assistant is given nothing.** Members lose nothing without AI, and nothing unread reaches a model.
- **No fallback for the assistant when the guide in force is withheld** (the old code passed on to the next). Otherwise its reading and the checklist would differ (`pzzd1f`).
- **Every answer carries where the guide came from.** Reviews, never verdicts; the old approve/refuse and approver are gone (item 73), as is the rule that only a non-author may retire the team's guide.
- **A copy from another team is held, then adopted** (two acts), so it can be reviewed first (`t27grc`). Any contributing member may adopt it.
- **A team's `after`** (the reply after which a route comes next) is allowed, as in a profile, so `slice/action` can use a team's routes too. Only its form is checked here.
- **The member an assistant's run is for** is read from `kernel/credentials`' `runOf`, not taken as an argument, so no caller can name another member. *Cost:* one more dependency.
- **`checkGuide` answers every fault with its place**, because an op's refusal carries only a code and ids (`OffendingItems`).
- **Meaning scope.** Guides are team-wide shared knowledge; the head stays small. Rows are purged with the store and exported.
- **Ids are sequential** (`GUD`, as before): every member sees every guide, so the count tells nothing. A proposal's id is opaque.
- **Weights, for the build.** Write, take in, adopt and accept: reversible, since the system offers an act that takes each back. Review and share: reasoned, unassigned (`bw2r6f`), share with its effect outside. Withdraw: reasoned. Retire: terminal. No op takes a reason its rung does not need.

## Canon coverage

| Entry | Where |
|---|---|
| `ex610y` | `ReadingItem`, `DocumentKind` |
| `cg7pwa` | class lists (the assistant only proposes and looks); `registerRulesCheck`; asked at writing, adoption and every read for the assistant |
| `t27grc` | `writeGuide`, `adoptGuide`, `reviewGuide`, `takeInGuide`, `GuideShown` |
| `gaj5pq` | `CIVICSMITH_GUIDES`, `guidesInForce`, `shareGuide` |
| `wfft93` | the package; no import of the assistant |
| `0g18m6`, `vh1bas` | `procedureGuides`, `ProcedureItem`, `ProfileGuides` |

Nothing is put off. The library is empty until Bob, or someone he names, approves a guide with its measured use; this package invents none.

## What other packages must offer or change

- **`slice/assistant`**: fills `registerRulesCheck` and lists its words for Bob. It asks `guidesInForce` for each kind it reads and names the guide's id in the run's log. It does not carry the old word lists over.
- **`slice/action`**: gives the reader of the kinds of action a member can start (`ActionKindReader`: the product's three and the profiles'). It reads routes through `procedureGuides` and states the outcome words `after` uses (`23vax9`).
- **`slice/filings`**: offers a procedure guide only after the member has chosen the act (`0c0fxw`). It does not hold procedure guides itself.
- **`kernel/authority`** and **`kernel/instance`**: nothing new; `contributeReader`, `teamReader`.
- **`found/jurisdictions`**: data owed. No real profile carries a procedure guide yet (survey G, C6). Its strings have no length limit; none is applied to them here.
- **`app/plane`**: binds `GUIDE_WORK_KINDS`, gives the readers and fills the slot.
- **`edge/words`**: the eight document kinds, the codes and the label `legal_information_not_legal_advice`.
- **No merged contract changes.**

## Canon links and folds to make (the coordinator's)

- `w68ndd` implements `0g18m6` and `vh1bas`; today `slice/filings` (`g137f4`) reaches them through the group `6r4a3r`. Its body should name procedure guides.
- `t27grc` or a sibling: choices 2, 4 and 5 above, once Bob has seen them.

## Questions

For Bob (each changes what members see or can do; the contract follows the recommendation meanwhile):

1. **May teammates read a member's guide before its author adopts it?** (`t27grc`) *Recommend yes*, marked as the author's own: a review can then come first. The other way keeps a rough draft private, and reviews only after adoption.
2. **May a member take a teammate's guide out of the team's?** (`t27grc`, `kd939c`) *Recommend yes*, with a reason: the author keeps it and may adopt it again, and the canon already does this for a team's rule. The other way leaves a wrong guide in the team's until its author acts, though adopting a newer one puts it out of force.
3. **When two members have each adopted a guide for one kind of document, which is in force?** (`gaj5pq`) *Recommend the one adopted last*, with the act saying whose it displaces. The other way asks the member to choose each time.

Technical:

4. **Is a procedure guide a "legal statement" under `eg4sh8`?** *Recommend yes* (limit 12): it tells members what the law's routes are. `cg7pwa` still lets the assistant draft one to read from.
5. **Can a member set a proposal aside without taking it up?** No receiving package offers this, so an unwanted draft stays open. *Recommend* one shape in `kernel/work` for all of them, not one here.
6. **Who receives a guide proposed for the library, and who measures its use?** (`gaj5pq`) No package does. *Recommend* the stewards' service receives the file, and the AI test gate measures. The survey found neither has an owner yet (F §2.4).
7. **Should a team's citation point at a held passage?** *Recommend no* for now: text matches the profiles, and a held passage may be one some members cannot see.

None of the four matters Bob has yet to rule on touches this contract.
