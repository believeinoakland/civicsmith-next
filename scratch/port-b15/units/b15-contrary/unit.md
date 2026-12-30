# Item 1244: an owner says whether an AI's other answer speaks against the claim. For the blind reader, then the builder

Drawn 30 December 2026 on claude/sm-b15-contrary (PR 1278 with origin/main, item 1244's page and fold `c3vcdsj9q` in). On paper: no test ran. The contract is changed and compiles against the packages beneath; what fails is only what isn't written yet (`src/declare.ts`, `against.ts`, `versions.ts`). Its exact words and types: [contract.diff](contract.diff), or whole, [contract-as-changed.ts](contract-as-changed.ts). By 1244, 1239, 1235, 1234; canon `q0306b`, `2jr8tk`, `cg6zej`, `zsh6r9`, `4v8k5m`, `vcecev`.

## 1. What it comes to

**Another answer** is a version that an AI suggested to the finding's question, nobody took up, open or set aside, whose claim isn't word for word the finding's, and that isn't "against by a leg" (1239: it has a leg that cuts against and isn't connected as such; that rule stays as built). It stops being one once the question holds the thing of each of its legs as cutting against.

An owner of the case's project says of it: against, or not. Until then it is **undecided**, also where a member set it aside earlier (reading 4). *Not:* gone from all three reads. *Against:* it stands like any suggestion against: undecided while open; it ends by being connected, or is set aside and named.

**The word belongs to a project, an answer and a claim.** It names the version of which it was said; it counts for every version of that question that states the same claim word for word.

## 2. The contract: 99,937 bytes of 100,000 (99,261 before)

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
undecidedAgainst(citing, ctx, project, findings): boolean

VersionListed.suggested.said: readonly WhetherAgainst[] // for ui/question, oldest first
```

The three names stay; **their arguments don't**: a project, and with each question the version. Without them no read can tell whose claim is meant or whose word counts.

**What was shortened** (63 bytes are left, so the next change here splits the package or shortens more): `limited`, explained in eight acts, is explained once at the head; refusals that two or three ops share are named once (`AccountRefused`, `LegMoveRefused`, `ConclusionRefused`), the same codes; the table of legs has narrower columns; 14 `// canon:` lines on refusal codes and two types went where an op of the same act has the same key; some sentences are shorter. The reader is asked to read `git diff --word-diff` of it for anything lost.

## 3. Rows and migration

One new table in `src/tables.ts`, first step of its own, nothing converted; `exported`, purged with its question, `CITING_READINGS` takes it in by itself (ids alone):

```sql
CREATE TABLE said_against (n INTEGER PRIMARY KEY, question TEXT NOT NULL, proposal TEXT NOT NULL, project TEXT NOT NULL,
  version TEXT NOT NULL, against INTEGER NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL)
CREATE INDEX said_against_by_question ON said_against (question, n)  -- key: ["n"]
```

Only added to: a word replaced stays, the last one counts. No claim and no digest of one is in it (`qx9bnd`), only the version's name, whose claim is read from the question; a version is frozen, so that can't change under it. **A name can be given again** once its version was expunged, so the rows go in that very transaction.

Rows go: with a version expunged (every row that names it, and every row of the proposal it was made of); with a suggestion expunged (`goes` in `src/expunging.ts`, both places that call it). Not as it is set aside, taken up, or its document is expunged: they are then told nowhere, or beside the version made of it.

## 4. How it is judged

In `src/against.ts`, one function more that the act and all three reads use, after `suggestedOn` (which stays the one judge of sight):

| In this order | Then it is |
| --- | --- |
| a leg cuts against and isn't connected so (`isAgainst`, as now) | against, by a leg |
| not an AI's, or a find | nothing here |
| its claim is the claim of the finding's version, neither `null` | nothing here |
| each of its legs' things is held as cutting against | nothing here: connected |
| the last word of this project on this claim: none, or the call may not read the project (`seesProject`) | another answer, unsaid |
| … says that it is against | against, by a word |
| … says that it isn't | nothing here |

"On this claim": the word's version is the finding's version, or states the same claim, not `null`. Undecided: by a leg, an AI's and open; unsaid; by a word and open. `connected` of a leg of another answer: whether the thing is held as cutting against, whatever side the leg has.

**The act,** in one transaction, waiting for nothing: a member's session with contribute; the position (`project_absent`, `not_a_participant`, `not_joined`, `not_an_owner`); the suggestion as `suggestedOn` gives it to this call, else `suggestion_unknown` (taken up, expunged, a document of it gone, or resting on anything this owner may not see, what its AI had read included); the version held, else `version_unknown`; against by a leg or nothing here for any reason but a word: `not_another_answer`; the same word holds already: that one is answered, nothing written; the opposite holds and `instead` isn't `true`: `said_otherwise`; else a row. It writes no line in the question's history and changes nothing of its `seen`. A divided question's are decided on as well.

## 5. Every state against every read

"In mark": whether the entry is part of `mark`. "Undecided": `undecidedAgainst` of an owner who may see it. All rows but the last six are of another answer.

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
| 9 | taken up, as proposed or changed, or that version rejected or hidden later | nowhere | nowhere | no | no | not as a suggestion |
| 10 | expunged, or one of its documents | nowhere | nowhere | no | no | silent |
| 11 | rests on what this owner may not see | nowhere, for this owner | never in the project's read | no | no, for this owner; by its state for one who may see it | silent |
| 12 | said in another project, or of another claim | as 1 or 2 | as 1 or 2 | no | **yes** | silent |
| 13 | `cut` (a copy put back) | as by its state, `cut` | as by its state, `cut` | by its state | by its state | silent |
| 14 | the same claim, no leg against | nowhere | nowhere | no | no | silent |
| 15 | a member's own answer, no leg against, open or set aside | nowhere | nowhere | no | no | silent |
| 16 | against by a leg, open, an AI's | `open` | open, `against: true` | yes | **yes** | silent, not signed |
| 17 | against by a leg, open, a member's | nowhere | nowhere | no | no | silent |
| 18 | against by a leg, set aside | counted | set aside, `against: true` | yes | no | **names it** |
| 19 | 16 or 18, an AI's of another claim, once that leg is connected | becomes 1 or 2 (or by its word, or 8) | the same | leaves it | by that | by that |

**Checked again, path by path:**
- 1 → not → 3 → `instead`, against → 5 → set aside → 6 → `instead`, not → 4 → `instead`, against → 6. Each has its row, and the mark changes exactly where the case's text or what has to be done for it does: at 3→5, 5→6, 6→4, 4→6; never at 1→3 or as 1 arrives.
- 2 → against → 6 at one word; 2 → not → 4. 1 → set aside → 2, still undecided: setting it aside doesn't say why, and the case couldn't tell whether to name it.
- 5 → each thing cited as cutting against → 8. One such leg expunged later: back to 5, 6 or, unsaid, 1 or 2. A leg withdrawn is still held (as built): stays 8.
- 5 or 6 → taken up → 9 for good; the word stays beside the version made of it. That version expunged: the row and its words go too (10).
- The project stands on another version: the same claim word for word, all as it was; another, 12 for each: asked anew; back to the first, the old word holds again. On the answer's own claim: 14.
- The version the word names expunged: 12, though another version says the same.
- A new AI answer: 1. The same text suggested again is another proposal: 1.
- Taken up without its leg that cuts against stands as built (16 or 18) and, once that leg is connected, is taken up (9), never 19.
- Two hundred: 1, 2 and 5 leave `others` as they are decided on, so the 201st comes up; `more` says that it waits; the act takes any proposal by its id; `undecidedAgainst` and `suggestionsAgainst` go over all of them.
- Two owners at once: the same word twice, the first stays and both are answered it; opposite, the second is refused `said_otherwise` and shown it; a word and a setting aside, both hold (4 or 6); a word after a taking up, `suggestion_unknown`; a taking up after a word, 9.

## 6. Words (`edge/words`)

| Where | Words |
| --- | --- |
| act `say_whether_against` | "Say whether it speaks against the claim": "It is kept with your name, for the project's members. You can say the opposite later." |
| `not_another_answer` | "There is nothing to say of this answer here: it claims the same, or something in it has to be connected or set aside instead, or was already." · "Read again what is still to be decided on." |
| `said_otherwise` | "It was already said in this project that the opposite is so." · "Look who said it, and when. Then say it again if yours is to hold instead." |

`suggestion_unknown`, `version_unknown` and the four of a position are there. No new vocabulary: nothing here is a type of codes for people to choose among.

## 7. Cases and lines

1. `slice/citing`, one new case, the walk of section 5: rows 1 to 6, 8, 9, 11, 12 and 14 with the three reads and the mark at each step, by two owners and a member who is none (`not_an_owner`), with `said_otherwise`, `instead`, the same word twice, `not_another_answer` of one against by a leg, the version's expunging, and what `versionsOf` tells a member who may not read the project (nothing).
2. The walk that is there: its calls get a project and a version, and its fixture "For it" claims the same as the version (row 14).

No case for two hundred: the bound is a slice of a list that all else reads whole.

| | Lines |
| --- | --- |
| `slice/citing`: table 15, against 75, act 55, versions 20, expunging 12, declare and start 20, CLAUDE.md 6 | 203 |
| its cases | 110 |
| `edge/words` | 12 |
| `ui/question`: `said: []` in one fixture, so that it compiles | 1 |
| the owed page `set-aside.md` | 20 |
| **All** | **some 350** |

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
8. **It ends as connected once each of its legs' things is held as cutting against,** and not only its supporting ones or one of them. *Why:* what supports a contrary answer speaks against the claim, so connecting it as such decides on it, said or not. *Cost:* an owner who thinks a single leg matters cites that and then sets the answer aside, and the case names it as set aside beside the evidence; `connected` tells the case which.
9. **The mark leaves out answers of which nobody has said.** *Why:* a "no" changes nothing in the case, and would else end every owner's agreement and the prepared edition for nothing (`q0306b`: one that comes after an edition was prepared "is decided on too before that edition is signed"). *Cost:* the mark alone no longer tells that one waits; whoever holds a check must look at the entries too ("For Port", 3).
10. **What the call may not read of a project counts as unsaid,** and isn't refused. *Why:* a refusal, or an answer left out, would tell of a hidden project or of its owners' word.
11. **No line in the question's history:** the question is every project's, the word is one project's.
12. **Of a member's own contrary answer nobody is asked** (1244 is about an AI's), set aside or not, so no case names it unless a leg of it cuts against. *Cost:* the case is silent on a contrary answer that a member suggested and another turned down.

3, 4, 9 and 12 read Bob's item, and are for Arch to confirm and for Bob to overturn.

**For Arch, one gap that reading 3 of 1244 leaves.** Taking an answer up ends it here, also right after an owner said that it speaks against the claim. Its evidence is then in a version of the question that supports the *other* claim, and is held nowhere as cutting against this one. `q0306b` wants it "in the case or named as left out". Nothing in `slice/citing` can hold that back without going against reading 3; the case's packages can count it ("For Port", 5). Recommended: that, and no change of 1244.

## For Port

1. **The names stay, the arguments change:** `suggestedAgainst({ project, findings })`, `suggestionsAgainst(citing, ctx, project, findings)`, `undecidedAgainst(citing, ctx, project, findings)`; a finding is `{ question, version }`, the version that the case pins. Begin with these.
2. `slice/case-preparation`: `undecidedAgainst` as agreed before; it counts the other answers by itself. Nothing else changes.
3. `slice/case-checks`: name only entries with `aside !== null && against`, and never one that is `cut`. **Compare `mark`, and also look for entries that aren't `cut` and wait: `!against`, or `aside === null`.** One that waits voids a held check (`4v8k5m`) and stops an edition that is signed and waits for its hour (`rab5ae`), though the mark is the same.
4. Another answer has no leg that cuts against and isn't `connected`: name it as an answer that was suggested and set aside, by its `claim` (`null`: it states none).
5. An answer said to speak against the claim and then **taken up** leaves these reads. Its version still tells the word (`versionsOf`, `suggested.said`, the last of your project on this claim): count its supporting legs among what the record holds against the claim.
6. `ui/case`, of `others`: `!against && !aside`, ask "Does this speak against the claim?": no is `sayWhetherAgainst` with `against: false`, one click; yes is the same with `true`, and the item stays, `against`, to be connected or set aside (`setAsideSuggestedVersion`).
7. `!against && aside`: the same question, and nothing after it. Show the reason beside it (`readVersion` by its `id`, `moved.reason`): with a yes the case names it, with that reason.
8. To connect one, cite each thing of it as cutting against; it leaves the list once all are. What it says, its name and its legs: `readVersion` by its `id`.
9. `said_otherwise`: show who said the opposite (`readVersion`, `suggested.said`), and send `instead: true` if the owner insists. To take a word back is the same.
10. The number to be decided on: the different ids in `open` and the items of `others`; "or more" where either has `more`. Read again after each act. The act's words, and those of its refusals, are in `edge/words` with ours.
