# Item 1244: an owner says whether an AI's other answer speaks against the claim. For the builder; mended by its blind reader ([read.md](read.md))

Drawn 30 December 2026 on claude/sm-b15-contrary (PR 1278 with origin/main, item 1244's page and fold `c3vcdsj9q` in). On paper: no test ran. The contract is changed and compiles against the packages beneath; what fails is only what isn't written yet (`src/declare.ts`, `against.ts`, `versions.ts`). Its exact words and types: [contract.diff](contract.diff), or whole, [contract-as-changed.ts](contract-as-changed.ts). By 1244, 1239, 1235, 1234; canon `q0306b`, `2jr8tk`, `cg6zej`, `zsh6r9`, `4v8k5m`, `vcecev`.

## 1. What it comes to

**Another answer** is a version that an AI suggested to the finding's question, nobody took up, open or set aside, whose claim isn't word for word the finding's, whatever its legs say (ruling 14: what an AI marked against another answer says nothing of this claim; "against by a leg", 1239, is a find, or an answer that claims the same). It stops being one once each thing that supports it is held as cutting against **this claim**: in the live basis, withdrawn from it, or in a version that states the claim word for word (not in a version of another claim: that says nothing of this one).

An owner of the case's project says of it: against, or not. Until then it is **undecided**, also where a member set it aside earlier (reading 4). *Not:* gone from all three reads. *Against:* it stands like any suggestion against: undecided while open; it ends by being connected, or is set aside and named. Taken up, its evidence counts against the claim, and the project's read goes on telling it (`takenUp`).

**The word belongs to a project, an answer and a claim.** It names the version of which it was said; it counts for every version of that question that states the same claim word for word.

## 2. The contract: 99,920 bytes of 100,000 (99,261 before)

New: `FindingAsked`, `WhetherAgainst`, `sayWhetherAgainst`, `NotAnotherAnswer`, `SaidOtherwise`. Changed:

```ts
type FindingAsked = { readonly question: string; readonly version: string }; // the version the project stands on

sayWhetherAgainst: Op<
  { project: string; version: string; proposal: string; against: boolean; instead?: boolean },
  WhetherAgainst, // { project, version, against, by, at }: the word that holds
  ArgumentsMalformed | NotASession | CapabilityMissing | PositionCode | SuggestionUnknown | VersionUnknown
    | NotAnotherAnswer | SaidOtherwise, "authored">; // rung: reversible

suggestedAgainst: Op<{ project: string; findings: readonly FindingAsked[] }, readonly SuggestedAgainst[], …>
  // SuggestedAgainst.others.items: { id, claim, at, cut, aside: boolean, against: boolean }: the undecided alone
suggestionsAgainst(citing, ctx, project, findings): readonly SuggestionsAgainst[]
  // WholeSuggestion.against: boolean; false: another answer of which nobody has said
  // SuggestionsAgainst.takenUp: readonly WholeSuggestion[]; said to speak against, then taken up
undecidedAgainst(citing, ctx, project, findings): boolean

VersionListed.suggested.said: readonly WhetherAgainst[] // for ui/question, oldest first
```

The three names stay; **their arguments don't**: a project, and with each question the version. Without them no read can tell whose claim is meant or whose word counts.

**What was shortened** (80 bytes are left, so the next change here splits the package or shortens more): `limited`, explained in ten places, is explained once at the head; refusals that two or three ops share are named once (`AccountRefused`, `LegMoveRefused`, `ConclusionRefused`), the same codes; the table of legs has narrower columns; 12 `// canon:` lines on refusal codes and two types went where an op that uses them has the same key (`tkrc1g` on `LegIn`: where `writeVersion` has it); some sentences are shorter. The reader is asked to read `git diff --word-diff` of it for anything lost.

## 3. Rows and migration

One new table in `src/tables.ts`, first step of its own, nothing converted; `exported`, purged with its question, `CITING_READINGS` takes it in by itself (ids alone):

```sql
CREATE TABLE said_against (n INTEGER PRIMARY KEY, question TEXT NOT NULL, proposal TEXT NOT NULL, project TEXT NOT NULL,
  version TEXT NOT NULL, against INTEGER NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL)
CREATE INDEX said_against_by_question ON said_against (question, n)  -- key: ["n"]
```

Only added to: a word replaced stays, the last one counts. No claim and no digest of one is in it (`qx9bnd`), only the version's name, whose claim is read from the question; a version is frozen, so that can't change under it. **A name can be given again** once its version was expunged, so the rows go in that very transaction.

Rows go: with a version expunged (every row that names it, and every row of the proposal it was made of); with a suggestion expunged (`goes` in `src/expunging.ts`, both places that call it). **An answer's own row in `SUGGESTED` stays as it is taken up wherever any owner's word on it is kept,** with `taken_by`, though it was never set aside (`takeSuggested` deletes the others as now). Every read of what stands leaves it out already, and `keptSince` lets it go with its version; `keptBy` answers one that was never set aside to nobody, as today, and its expunging calls no `suggestionGone`: else a question's reader would learn that a project they can't see has said something of it.

The words don't go as it is set aside, taken up, or its document is expunged: they are then told nowhere, or beside the version made of it.

## 4. How it is judged

In `src/against.ts`, one function more that the act and all three reads use, after `suggestedOn` (which stays the one judge of sight):

| In this order | Then it is |
| --- | --- |
| it claims the same, or is a find, and a leg cuts against and isn't connected so (as now) | against, by a leg |
| it claims the same, no such leg | nothing here |
| not an AI's, or a find | nothing here |
| each thing that supports it (at least one) is held as cutting against this claim (section 1) | nothing here: connected |
| the last word of this project on this claim: none, or the call may not read the project (`seesProject`) | another answer, unsaid |
| … says that it is against | against, by a word |
| … says that it isn't | nothing here |

One taken up (`standing`) is judged by the same rows, and is in `takenUp` where the last word says that it is against, else nowhere; it is never undecided, open or counted. Two findings of one question are told apart by question and version, so none is passed over as asked twice.

"On this claim": the word's version is the finding's version, or states the same claim, not `null`. Undecided: by a leg, an AI's and open; unsaid; by a word and open. `connected` of a leg of another answer: whether the thing is held as cutting against this claim, whatever side the leg has.

**The act,** in one transaction, waiting for nothing: a member's session with contribute; the position (`project_absent`, `not_a_participant`, `not_joined`, `not_an_owner`); the suggestion as `suggestedOn` gives it to this call, else `suggestion_unknown` (taken up with no word of this project on this claim, expunged, a document of it gone, or resting on anything this owner may not see, what its AI had read included); the version held, else `version_unknown`; against by a leg or nothing here for any reason but a word: `not_another_answer`; the same word holds already: that one is answered, nothing written; the opposite holds and `instead` isn't `true`: `said_otherwise`; else a row. It writes no line in the question's history and changes nothing of its `seen`. A divided question's are decided on as well.

## 5. Every state against every read

"In mark": whether the entry is part of `mark`. "Undecided": `undecidedAgainst` of an owner who may see it. All rows but 14 to 19 are of another answer.

| | State | `suggestedAgainst` | `suggestionsAgainst` | In mark | Undecided | The case |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | open, unsaid | `others`, aside no, against no | open, `against: false` | no | **yes** | silent |
| 2 | set aside, unsaid (before anybody was asked, or since) | `others`, aside yes, against no | set aside, `against: false` | no | **yes** | silent |
| 3 | open, said not to | nowhere | nowhere | no | no | silent |
| 4 | set aside, said not to (either first) | nowhere, uncounted | nowhere | no | no | silent |
| 5 | open, said to | `others`, aside no, against yes | open, `against: true` | yes | **yes** | silent, not signed |
| 6 | set aside, said to (either first) | counted in `setAside` | set aside, `against: true` | yes | no | **names it** |
| 7 | 5 or 6, some of its things connected | as 5 or 6 | as 5 or 6, those legs `connected` | yes, another | as 5 or 6 | as 5 or 6 |
| 8 | each of its things held as cutting against, whatever was said | nowhere | nowhere | no | no | as evidence, or left out |
| 9 | taken up, as proposed or changed, or that version rejected or hidden later; unsaid or said not to | nowhere | nowhere | no | no | not as a suggestion |
| 9a | the same, said to (5 or 6 before) | nowhere | `takenUp`, whole as suggested | yes | no | its supporting legs not `connected`: evidence, or named as left out |
| 10 | expunged, or one of its documents | nowhere | nowhere | no | no | silent |
| 11 | rests on what this owner may not see | nowhere, for this owner | never in the project's read | no | no, for this owner; by its state for one who may see it | silent |
| 12 | said in another project, or of another claim | as 1 or 2 | as 1 or 2 | no | **yes** | silent |
| 13 | `cut` (a copy put back) | as by its state, `cut` | as by its state, `cut` | by its state | by its state | silent |
| 14 | the same claim, no leg against | nowhere | nowhere | no | no | silent |
| 15 | a member's own answer, no leg against, open or set aside | nowhere | nowhere | no | no | silent |
| 16 | the same claim or a find: against by a leg, open, an AI's | `open` | open, `against: true` | yes | **yes** | silent, not signed |
| 17 | against by a leg, open, a member's | nowhere | nowhere | no | no | silent |
| 18 | against by a leg, set aside | counted | set aside, `against: true` | yes | no | **names it** |
| 19 | falls away (ruling 14): 16 or 18 once connected is nowhere; an answer of another claim with a leg that cuts against is 1 to 9a | | | | | |

**Checked again, path by path:**
- 1 → not → 3 → `instead`, against → 5 → set aside → 6 → `instead`, not → 4 → `instead`, against → 6. Each has its row, and the mark changes exactly where the case's text or what has to be done for it does: at 1→5, 2→6, 3→5, 5→3, 5→6, 6→4, 4→6, 5→8, 5 or 6→9a; never at 1→3 or 2→4, or as 1 arrives. So a "yes" ends the agreements given, and a "no" of what nobody had spoken of ends none.
- 2 → against → 6 at one word; 2 → not → 4. 1 → set aside → 2, still undecided: setting it aside doesn't say why, and the case couldn't tell whether to name it.
- 5 → each thing cited as cutting against → 8. Such a leg changed to support by `changeLeg`, or the version expunged that alone held it: back to 5, 6 or, unsaid, 1 or 2. A leg withdrawn is still held (as built): stays 8.
- 5 or 6 → taken up → 9a, also where whoever took it up left out legs or reworded the claim: `takenUp` tells it as it was suggested, so nothing leaves by being edited. `instead`, not → 9, and back. 3 or 4 → taken up → 9, and by `instead` 9a. The word stays beside the version made of it, too. That version expunged: the row and its words go too (10).
- The project stands on another version: the same claim word for word, all as it was; another, 12 for each: asked anew; back to the first, the old word holds again. On the answer's own claim: 14.
- The version the word names expunged: 12, though another version says the same.
- A new AI answer: 1. The same text suggested again is another proposal: 1.
- Of the same claim and taken up without its leg that cuts against: stands as built (16 or 18) until that leg is connected. Of another claim: 9 or 9a at once, though it still stands on its question's page.
- Two hundred: 1, 2 and 5 leave `others` as they are decided on, so the 201st comes up; `more` says that it waits; the act takes any proposal by its id; `undecidedAgainst` and `suggestionsAgainst` go over all of them.
- Two owners at once: the same word twice, the first stays and both are answered it; opposite, the second is refused `said_otherwise` and shown it; a word and a setting aside, both hold (4 or 6); a first word after a taking up, `suggestion_unknown`; a taking up after a word, 9 or 9a.

## 6. Words (`edge/words`)

| Where | Words |
| --- | --- |
| act `say_whether_against` | "Say whether it speaks against the claim": "It is kept with your name, for the project's members. You can say the opposite later." |
| `not_another_answer` | "There is nothing to say of this answer here: it claims the same, or something in it has to be connected or set aside instead, or was already." · "Read again what is still to be decided on." |
| `said_otherwise` | "It was already said in this project that the opposite is so." · "Look who said it, and when. Then say it again if yours is to hold instead." |

`suggestion_unknown`, `version_unknown` and the four of a position are there. No new vocabulary: nothing here is a type of codes for people to choose among.

## 7. Cases and lines

1. `slice/citing`, one new case, the walk of section 5: rows 1 to 6, 8, 9a (taken up without one of its legs), 11, 12 and 14 with the three reads and the mark at each step, by two owners and a member who is none (`not_an_owner`), with `said_otherwise`, `instead`, the same word twice, `not_another_answer` of one against by a leg, the version's expunging, and what `versionsOf` tells a member who may not read the project (nothing).
2. The walk that is there: its calls get a project and a version, and its fixture "For it" claims the same as the version (row 14).

No case for two hundred: the bound is a slice of a list that all else reads whole.

| | Lines |
| --- | --- |
| `slice/citing`: table 15, against 85, act 55, versions and suggested 30, expunging 14, declare and start 20, CLAUDE.md 6 | 225 |
| its cases | 120 |
| `edge/words` | 12 |
| `ui/question`: `said: []` in one fixture, so that it compiles | 1 |
| the owed page `set-aside.md` | 20 |
| **All** | **some 380** |

Checks once built: `slice/citing`, `edge/words`; types of `ui/question` and `app/plane`, where nothing changes (`CitingStart` is the same).

## 8. What the others take up

**`slice/case-checks`, `slice/case-preparation`, `ui/case` (Port's):** "For Port", below.

**`ui/question` (ours, S/p19/b15-aside-screens/unit.md, 3a), by `vcecev`:**
- Beside a reading that an AI suggested, open, set aside or taken up: for each project and claim the last of `suggested.said`, where that says it is **not** against: "Doesn't speak against the claim of <version>: <member>, <day>, in <project>". For one set aside take it from the item of `versionsOf`, which 3a reads and leaves out of the readings; `openSuggestedVersions` doesn't have it.
- **The notice that a reason may be published stands at more places than now.** `screen.question.reject-published` shows only where a leg cuts against. An owner may now say of any other answer of an AI's that it speaks against the claim, and the case then names it with the reason. So at an AI's suggestion without such a leg: "If an owner says that this answer speaks against the claim of a published case, the case may name it, with your reason." This narrows 3a's decision 3. 10 lines.
- No act there: `cg6zej` has it, `vcecev` doesn't.

## 9. Decided, as rulings (technical; for the description)

1. **The word is said of the claim of a version, for one project.** *Why:* two projects may conclude opposite things on one question, so an answer that is against one's claim is for the other's; and the owners who decide are the case's (1239, reading 1). *Cost:* two projects with the same claim are each asked.
2. **It holds as long as the claim is the same word for word, whichever version states it.** *Cost:* a comma changed in the claim, and each answer is asked about anew. The other way, a word would hold for a claim nobody had read when it was said.
3. **An answer that claims word for word the same isn't another answer,** and nobody is asked about it. *Why:* Bob was asked about one "that differs from the case's". *Cost:* if its description or notes speak against the claim all the same, with no leg that cuts against, nobody is told. PR 1278 handed these out in `others` too.
4. **One without a claim is asked about.** *Why:* nothing shows that it says the same, and it would be passed over in silence. *Cost:* a click for harmless ones.
5. **Only an owner's word counts here,** though any member may set a suggestion aside. *Why:* 1244 says "the owners". So one that a member who is no owner sets aside unsaid is still asked about.
6. **No third state and no act that takes back:** an owner says the opposite, and must say that they mean to (`instead`). *Why:* without it, of two owners at once the second would undo the first's word without having seen it, and a contrary answer could leave the case unnoticed. *Cost:* one refusal more; and a word can't be made unsaid.
7. **A word replaced is kept,** with who and when, and told to the project's members who see the answer.
8. **It ends as connected once each thing that supports it is held as cutting against this very claim,** and not one of them alone, nor as cutting against another claim of the same question. *Why:* what supports a contrary answer speaks against the claim, so connecting it as such decides on it, said or not. *Cost:* an owner who thinks a single leg matters cites that and then sets the answer aside, and the case names it as set aside beside the evidence; `connected` tells the case which.
9. **The mark leaves out answers of which nobody has said.** *Why:* a "no" changes nothing in the case, and would else end every owner's agreement and the prepared edition for nothing (`q0306b`: one that comes after an edition was prepared "is decided on too before that edition is signed"). *Cost:* the mark alone no longer tells that one waits; whoever holds a check must look at the entries too ("For Port", 3).
10. **What the call may not read of a project counts as unsaid,** and isn't refused. *Why:* a refusal, or an answer left out, would tell of a hidden project or of its owners' word.
11. **No line in the question's history:** the question is every project's, the word is one project's.
12. **Of a member's own contrary answer nobody is asked** (1244 is about an AI's), set aside or not, so no case names it, a leg that cuts against or not, unless it claims the same (14). *Cost:* the case is silent on a contrary answer that a member suggested and another turned down.

13. **An answer said to speak against the claim and then taken up isn't asked about any more, but its evidence counts against the claim** for the case's packages: included, or named as left out (`q0306b`). It is told as it was suggested, not as it was taken up. *Why:* else whoever takes it up with other words or fewer legs lets it leave the case in silence. *Cost:* its row is kept beside the version until that is expunged.

14. **What an AI marked as cutting against another answer says nothing against the case's claim.** Such an answer is asked about like any other, and counts only after an owner's yes; one that states no claim too. 1239 goes on for a find, and for an answer that claims word for word the same. *Why:* 1244 governs. *Cost:* one that does speak against the claim is named only after an owner's yes.

3, 4, 9, 12 and 14 read Bob's item. Arch has confirmed them (30 December 2026) as sessions' readings, for Bob to overturn; each stands in the description with its cost, as does the reading of the gap (13), by which 1244's reading 3 stays.

## For Port

1. **The names stay, the arguments change:** `suggestedAgainst({ project, findings })`, `suggestionsAgainst(citing, ctx, project, findings)`, `undecidedAgainst(citing, ctx, project, findings)`; a finding is `{ question, version }`, the version that the case pins. The context must be able to read the project, or every word counts as unsaid.
2. `slice/case-preparation`: `undecidedAgainst` for each owner, as agreed before; it counts the other answers by itself.
3. `slice/case-checks`: name, of `suggestions`, only those with `aside !== null && against`, never one that is `cut`. A changed `mark` ends the agreements given; a "yes" changes it.
4. **The mark doesn't tell that an answer waits:** look too for an entry of `suggestions` that isn't `cut` and has `!against` or `aside === null`. It voids a held check (`4v8k5m`) and stops an edition that waits for its hour (`rab5ae`).
5. Another answer that is named: by its `claim` (`null`: it states none), as an answer suggested and set aside. It may have no leg that cuts against, and one that it has is against its own claim, not the case's.
6. **`takenUp`: said to speak against the claim, then taken up.** Count each leg with `role: "supports"` that isn't `connected` as evidence against the claim: in the case, or named as left out, `cut` or not. Never tell it as a suggestion.
7. `ui/case`, of `others`: with `!against`, ask "Does this speak against the claim?". No is `sayWhetherAgainst` with `against: false`, one click. After a yes, one that isn't `aside` stays, `against`, to be connected or set aside; one that is `aside` is done, and the case names it: show its reason beside the question (`readVersion` by its `id`, `moved.reason`).
8. To connect one, cite each thing that **supports** it (`readVersion` by its `id`) as cutting against, in the live basis; it goes once all are. What cuts against it isn't cited.
9. `said_otherwise`: show who said the opposite (`readVersion`, `suggested.said`); `instead: true` if the owner insists.
10. Still to be decided on: the different ids in `open` and the items of `others`, "or more" where either has `more`. Read again after each act. The words are in `edge/words`.
