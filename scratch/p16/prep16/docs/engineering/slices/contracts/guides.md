# Contract of `slice/guides`: notes

Written 22 December 2026 (harvest map §6 items 73, 200-202, 309, 311, 313; survey F §1.3, §2.5, §2.6, Q2). Contract only, type-checked. "Old" is `bio-plane/src/reading-guides` in the read-only repository.

## Refusals and limits a member would meet that the canon does not state

In plain words, for Bob (`RULES.md` 4). Each is the contract's proposal.

1. **Only members who may contribute** write, adopt, review, withdraw, retire, share or take in a guide. Everyone on the team may read them. (The capability's meaning is canon, `n87k5b`; its use here is ours.)
2. **Teammates can read your guide before you adopt it for the team.** It is marked as yours. The canon says you may use it at once, not whether others see it.
3. **A guide is never edited.** A change is a new guide written from the old one, which you adopt again.
4. **One reading guide is in force for each kind of document.** Yours, if you ask for your own; otherwise the team's, the one adopted last; otherwise Civicsmith's. Yours means any guide you wrote and have not retired, so adopting it for the team never costs you its use. Adopting yours puts a teammate's out of force for the team. The act says whose it displaces, and theirs stays among the team's guides.
5. **Any contributing member may take a guide out of the team's, with a reason.** It becomes its author's own again, its author keeps using it, and its author can adopt it again (`xq44j7`; harvest map §6 item 348 (e)). Who last did so, when and why is shown beside the guide, adopted again or not (`GuideShown`).
6. **Only its author may retire a guide that is not the team's**, with a reason, for good. For another team's copy, only the member who brought it may. The author first takes a guide out of the team's, then retires it.
7. **Once an author has left the team**, a guide of theirs that is not the team's can be adopted or retired by nobody. This holds if they left before adopting it, and also if a member later takes it out of the team's: that withdrawal is then final. A member writes a new guide from it. A copy whose bringer has left can still be adopted, but not retired.
8. **You cannot review a guide you wrote.** (`t27grc` speaks of another member's review.) The member who brought another team's copy did not write it, so they may review it, before and after it is adopted.
9. **Sizes.** 1 to 50 items; a label 80 characters, what to look for 500, where 200, a route 500, the reply to expect 500, a source 200, a kind's name 80, a review 2,000, a reason 500; a shared file 200,000. A route may come after at most 20 outcomes of a reply, each at most 40 characters: a small letter, then small letters, digits or underscores, none named twice. Each text of an item is one line of plain text. The largest guide these allow makes a file of about 166,000 characters, so every guide accepted can be shared. The first seven figures and the file's are the old ones. A profile's guide has no such limits, so one written from it may need shortening.
10. **Every route of a team's procedure guide must name its source.** Civicsmith does not check the source: it is text, as in a profile.
11. **A procedure guide is for a kind of action the team can start.** Any other kind is refused.
12. **The assistant's draft of a procedure guide cannot be accepted as it stands, even edited.** You write it in your own words, because its routes are a legal statement (`eg4sh8`). A reading guide's draft can be accepted.
13. **A guide whose words would loosen the assistant's rules is refused**, even on a team that uses no AI (`cg7pwa`: "no guide can loosen its rules"). Which words those are is `slice/assistant`'s to state and list.
14. **If the rules change and a guide no longer passes, the assistant reads without a guide.** It is not given another in its place, and members see the guide is withheld and why.
15. **Only a guide of the team's can be shared, with a reason**, and Civicsmith sends nothing: the member gives the file on. The reason stays with the team. The file names no member.
16. **A shared guide for a kind this team's Civicsmith does not know is refused.** The file names the team it says it came from, which nothing proves.
17. **A draft from a run over a project is seen only by those in the project**, until one of them takes it up. Then the whole team can read it.
18. **The assistant is not shown members' reviews**, nor why a guide was taken out of the team's, nor a guide that is another member's own.
19. **A guide in your own words for a kind of document** (contracts, letters) works by hand. The assistant does not find it by itself, because nothing recognizes such a document.
20. **Only a reading guide can be offered for Civicsmith's library.** A procedure guide can go to another team, not to the library: Civicsmith's own are in the profiles.
21. **Civicsmith's guides cannot be adopted, withdrawn, retired or shared.** A member writes their own from one. Anyone who may contribute can review one.
22. **At most 20 kinds of document are asked about at once.**
23. **The assistant always works from its member's own guide where there is one**, and cannot ask to leave it out.
24. **Any contributing member may expunge what they can read**: a guide's text, a review, the reason for an act, or a proposal, their own or another's, on one of the four grounds (`9vk4q9`, `etn4a5`). It is the authority that release has (`etn4a5`), as for a document (`FOR-BOB-intake.md`). *Against:* one member can remove another's words for good; the act names them.
25. **An expunged guide is retired for good, for everyone.** It is still listed, with who wrote it and when, only where no purpose or kind is asked for. The team's guide adopted before it is in force again.
26. **A lawful demand must be of a kind an active profile lists** (`9vk4q9`); any other is refused (`demand_kind_unlisted`). A kind on which profiles differ counts as listed by each. A team with no profile can use the other three grounds.
27. **While a litigation hold stands, or cannot be told, confidential words stay** (`5qbxm3`): a hold on the project for a proposal from a run over one, any hold in the team for the rest.
28. **Expunging one text leaves its twin.** A guide taken up from a proposal, and that proposal, are expunged by two acts. The first answers where the same words still stand (`remains`), even to a member who does not see the proposal's project; one who does must expunge it. A file already given to another team is beyond reach.

## Choices, with tradeoffs

- **A kind of document may be named by a member.** The old code refused any but the eight recognized kinds, so nobody could write a guide for contracts. *Cost:* two members may name one kind two ways.
- **The old word lists are not carried.** They refused ordinary public words in a reading guide ("sign", "approve", "grant", "must", "rule", "assistant", "model") and any item not opening with one of seven English phrases. So "Look for the Assistant City Manager's approval" was refused, as was any guide in another language. The check is now one slot, filled by the owner of the rules, and its doc comment says such words are not faults by themselves. *Cost:* the contract cannot state what is refused until that package is written. The real fences are the assistant's ops, which no text reaches (`247219`).
- **With no rules check registered, members write and the assistant is given nothing.** Members lose nothing without AI, and nothing unread reaches a model.
- **No fallback for the assistant when the guide in force is withheld** (the old code passed on to the next). Otherwise its reading and the checklist would differ (`pzzd1f`). For the same reason the member's own guides always count for it, whatever it asks.
- **Every answer carries where the guide came from.** Reviews, never verdicts; the old approve/refuse and approver are gone (item 73), as is the rule that only a non-author may retire the team's guide.
- **A copy from another team is held, then adopted** (two acts), so it can be reviewed first (`t27grc`). Any contributing member may adopt it.
- **A team's `after`** (the reply after which a route comes next) is allowed, as in a profile, so `slice/action` can use a team's routes too. Only its form is checked here.
- **The member an assistant's run is for** is read from `kernel/credentials`' `runOf`, not taken as an argument, so no caller can name another member. *Cost:* one more dependency.
- **`checkGuide` answers every fault with its place**, because an op's refusal carries only a code and ids (`OffendingItems`).
- **Meaning scope.** Guides are team-wide shared knowledge; the head stays small. Rows are purged with the store and exported.
- **Ids are opaque** (`GUD`, since harvest map §6 item 360 (4) (c); sequential before, and those still read): the assistant's class is not told of every guide, and a number would tell it that others exist. A proposal's id is opaque.
- **Weights, for the build.** Write, take in, adopt and accept: reversible, since the system offers an act that takes each back. Review: no rung, on the ground *an observation*, since `t27grc` calls a review a recorded reading and nothing follows from it. Share: unassigned, so reasoned (`bw2r6f`), with its reason and its effect outside. Withdraw: reasoned. Retire: terminal, and it takes a reason too, because it is for good.
- **Dry runs.** Every authored act has one. Adopt, review, withdraw, retire and share also publish what they need for a guide the team holds (`GUIDE_TARGET`). Which guide an adoption would displace is read from `guidesInForce` beforehand; which one a withdrawal restores is in its answer. *Cost:* before a withdrawal, the guide that would return is found from the dates in `listGuides`.
- **A failing rules check** stops a write or an adoption, since nothing may pass unread, but never a read: members go on using guides, and the assistant is given none.
- **A profile's guide is named by profile, kind and digest.** A team's guide written from one records it, and a run can log it. *Cost:* the digest shows that the text has changed, but does not bring the old text back.
- **Reviews are shown in the order written** (`28aawv`): beside a guide, the latest 20, in that order.
- **A blank source is `route_unsourced` alone**, so each fault has one code.
- **Expunged words read as `null`, never as a guide not found.** `Guide.body`, `GuideReview.words` and `GuideAct.reason` are `null` once expunged, and the act that expunged a guide's text stands in its history (`text_expunged`), so an id named elsewhere still says what became of it. The ground is the tombstone's. *Cost:* every reader of a guide must allow for no text.
- **Reviews and acts are numbered** (`n`), so that an expunging can name one.
- **A kind with no guide says why** (`vh1bas`): `missing`, it follows a procedure and no active profile holds a guide yet; `none_needed`, every profile that holds the kind says it follows none; `not_given`, no active profile holds the kind. Where profiles differ on whether it follows one, `undetermined` gives each one's word in `says`, and chooses none. *Cost:* a guide only one of them gives is withheld there.

## Canon coverage

| Entry | Where |
|---|---|
| `ex610y` | `ReadingItem`, `DocumentKind` |
| `cg7pwa` | class lists (the assistant only proposes and looks); `registerRulesCheck`; asked at writing, adoption and every read for the assistant |
| `t27grc` | `writeGuide`, `adoptGuide`, `reviewGuide`, `withdrawGuide`, `retireGuide`, `takeInGuide`, `GuideShown` |
| `gaj5pq` | `CIVICSMITH_GUIDES`, `guidesInForce`, `shareGuide` |
| `wfft93` | the package; no import of the assistant |
| `0g18m6`, `vh1bas` | `procedureGuides`, `ProcedureItem`, `ProfileGuides` |
| `9vk4q9`, `etn4a5`, `5qbxm3`, `5sa174` | `expungeGuideWords`, `GuideWordsItem`, `DemandKindUnlisted`, `WordsExpunged` |
| `26aehp`, `d4my3b` | `GUIDE_TARGET`, the dry runs, `checkGuide` |
| `bdshj6` | `GuideOrigin`, `takeInGuide`: integrity only; the signature is question 4 |

One thing is not covered: a signature on a shared guide (question 4). The library is empty until Bob, or someone he names, approves a guide with its measured use; this package invents none.

## What other packages must offer or change

- **`slice/assistant`**: fills `registerRulesCheck` and lists its words for Bob. It asks `guidesInForce` for each kind it reads and names the guide's id, or a profile's `ProfileGuideRef`, in the run's log. It does not carry the old word lists over.
- **`slice/action`**: gives the reader of the kinds of action a member can start (`ActionKindReader`: the product's three and the profiles'). It reads routes through `procedureGuides` and states the outcome words `after` uses (`23vax9`).
- **`slice/filings`**: offers a procedure guide only after the member has chosen the act (`0c0fxw`). It does not hold procedure guides itself.
- **`kernel/authority`** and **`kernel/instance`**: nothing new; `contributeReader`, `teamReader`.
- **`found/jurisdictions`**: gives the kinds of lawful demand an expunging may name (`lawful_demands`) and the procedure guides; the first profile has one for every kind that follows a procedure. Its strings have no length limit; none is applied to them here.
- **`app/plane`**: binds `GUIDE_WORK_KINDS`, gives the readers and fills the slot.
- **`edge/words`**: the eight document kinds, the codes, the fields of `GuidePlace` and the label `legal_information_not_legal_advice`.
- **No merged contract changes.**

## Canon links and folds to make (the coordinator's)

- `w68ndd` implements `0g18m6` and `vh1bas`; today `slice/filings` (`g137f4`) reaches them through the group `6r4a3r`. Its body should name procedure guides.
- `t27grc` or a sibling: limits 2, 4 and 5 above, once Bob has seen them.

## Questions

*Settled on 22 December 2026 (harvest map §6 item 315; `FOR-BOB-level0-sorted.md`): 1, 3 and 4 to 8 as recommended, and folded; the contract did not change. Question 2 was Bob's: he answered as recommended the same day (item 348 (e)). The edge tells a guide's author that teammates can read it (`mwn2ab`).*

For Bob (each changes what members see or can do; the contract follows the recommendation meanwhile):

1. **May teammates read a member's guide before its author adopts it?** (`t27grc`) *Recommend yes*, marked as the author's own: a review can then come first. The other way keeps a rough draft private, and reviews only after adoption.
2. **May a member take a teammate's guide out of the team's?** (`t27grc`, `kd939c`) *Recommend yes*, with a reason: the author keeps it and may adopt it again (unless they have left the team, limit 7), and the canon already does this for a team's rule. The other way leaves a wrong guide in the team's until its author acts, though adopting a newer one puts it out of force.
3. **When two members have each adopted a guide for one kind of document, which is in force?** (`gaj5pq`) *Recommend the one adopted last*, with the act saying whose it displaces. The other way asks the member to choose each time.
4. **Should a guide shared between teams carry a signature that proves who it came from?** (`bdshj6` says authorship comes from a detached standard signature.) Today the file only says which team it came from, and members are told nothing proves it. *Recommend no signature*: a member reads the guide before adopting it, nothing else rests on who wrote it, and a signature would tie the file to a person's or a team's key. The other way lets a team prove a guide is theirs. It costs a new purpose for signatures in `found/signatures`, a key to sign with, and a way for teams to learn each other's keys.

Technical:

5. **Is a procedure guide a "legal statement" under `eg4sh8`?** *Recommend yes* (limit 12): it tells members what the law's routes are. `cg7pwa` still lets the assistant draft one to read from.
6. **Can a member set a proposal aside without taking it up?** No receiving package offers this, so an unwanted draft stays open. *Recommend* one shape in `kernel/work` for all of them, not one here.
7. **Who receives a guide proposed for the library, and who measures its use?** (`gaj5pq`) No package does. *Recommend* the stewards' service receives the file, and the AI test gate measures. The survey found neither has an owner yet (F §2.4).
8. **Should a team's citation point at a held passage?** *Recommend no* for now: text matches the profiles, and a held passage may be one some members cannot see.

None of the four matters Bob has yet to rule on touches this contract.
