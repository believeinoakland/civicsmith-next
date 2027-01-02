# Unit 3's paper, read blind. This governs over paper.md; what isn't named here is built as the paper has it.
Lines are of 47f0054ba1. My own list was made from `PROPOSALS` in packages/app/plane/src/tools.ts:580-814, every op by which a run proposes, before the paper was opened. Nothing was run.

## 1. ndv3ngsqk. Smaller than the paper, and two sentences mended

**A. The sentence over all (weighs; the paper's is untrue).** "None of this counts until a member takes it up" is false of two kinds:
- a sentence pointed out in a letter holds back its approval until a member resolves it, and is never set aside (`proposeForFilings`, slice/filings/contract.ts:1280-1285);
- a judged pair makes a candidate that marks, counts and is told of before anybody acts on it (`proposeJudgment`, slice/contradiction-acts/contract.ts:470-481).

Keep the key `screen.assistant.proposed-says` where it is (edge/words src/words/screens.ts:209) and change its text alone:
> What becomes of each is for a member to decide.

True of every op in the list. `screen.power.proposed-says` is not used here.

**B. A kind that the paper lacks (weighs): steps.** `proposeStep` may place a step on a question, on a project or on the team (`StepPlaceAsked`, slice/steps/contract.ts:341-344; `askForSteps` takes a project). Only the question's page asks for the open ones, by its question (ui/question src/seen.ts:686). One placed on a project or the team stands on no page; ui/projects src/aside-kinds.ts gives those no address either. Steps are therefore a third kind with a page for a part.

Every other kind has its page and its accepting act, held one by one: passages marked, themes (themes.ts:258, hunches stand among the theme's own), held documents, responses to a case (docket-filed.ts:493), what a document says, declared bias, rules (all five forms), calculations (all four), questions, versions, hypotheses, judged pairs and how they may differ, options, comparisons, drafts of a case's account, an action's parts (all five), sentences of a letter, theories (taken into a packet, counsel-theories.ts:138-214), places to cover. The paper's table of those without one is right.

**C. The list by types: overruled (weighs).** No `PagelessAct`, no change to `opRef`, nothing in ui/shell or in edge/words' contract. Why:
- it changes two contracts on which every screen package rests, so that all their suites run again, for a list that one page reads; ui/shell's stands at 101,144 bytes, over its limit already;
- it guards an act and the sentence is about a kind: a page that takes up dates and not events frees the whole act, as the paper says itself; and `write_guide` is in it though a run never proposes by it;
- nobody asked for it (Bob's rules 7 and 12). The same knowledge stands beside the kinds of ui/projects src/aside-kinds.ts as a plain table with a comment, and that is the pattern to follow.

Instead, one table in ui/ai src/conversation.ts, beside `madeShown`, by the name of the proposing op:
```ts
/** What no page takes up yet, or for a part alone, by the act that proposed it: what it is called, and what is said of it.
 *  Whoever builds a page that takes one of these up takes it off here, and gives it its address in `KINDS` of
 *  `ui/projects` (aside-kinds.ts). */
```
Each entry is `{ kind: WordKey, says: WordKey, leads: boolean }`:

| by | kind | says | leads |
|---|---|---|---|
| `propose_to_time` | `screen.project-aside.dates` | `no-page` | no |
| `propose_to_obligations` | `screen.project-aside.duties` | `no-page` | no |
| `propose_to_organisations` | `screen.project-aside.people` | `no-page` | no |
| `propose_follow` | `screen.project-aside.follows` | `no-page` | no |
| `propose_standing` | `screen.project-aside.standing` | `no-page` | no |
| `propose_for_registers` | `screen.project-aside.registers` | `no-page` | no |
| `propose_guide` | `screen.project-aside.guides` | `no-page` | no |
| `propose_to_money` | `screen.project-aside.figures` | `figures-says` | yes |
| `propose_to_office_acts` | `screen.project-aside.offices` | `offices-says` | yes |
| `propose_step` | `screen.project-aside.steps` | `steps-says` | yes |

`leads: no` leaves out the link to the run's question or project. An op not in the table is drawn as now. The count stays, and so does what is said of `not_known`, which joins `says` where both are there (the row has one `says`: put them in one `layout("stack", …)`).

**D. The seven "instead" sentences go out (weighs).** The notice asks for words that say that no page takes these up. The acts that the paper names do exist, but the row tells only how many were proposed, never which date or which person. So "You can enter a date from its passage" can't be followed for what was proposed: the member doesn't know what that is. They are also seven claims on other packages' pages, each untrue on the day one of those changes. The halves of `figures-says` and `offices-says` that advise go for the same reason.

**E. The words**, in packages/edge/words/src/words/assistant-screens.ts, spread into `SCREEN_WORDS` and named in its type as `PLAN_SCREEN_WORDS` is (screens.ts:14, 14356-14366). Four, whole:
- `screen.assistant.no-page`: "No page shows these yet, so nobody can take them up. They stay held."
- `screen.assistant.figures-says`: "A figure put forward for a money trail is decided on that trail's page. No page shows one that was read from a document yet. It stays held."
- `screen.assistant.offices-says`: "What a document says of how a power was used is decided on that power's page. No page shows yet what one says of a time that a duty fell due. It stays held."
- `screen.assistant.steps-says`: "A step for a question is decided on that question's page. No page shows one for a project or the whole team yet. It stays held."

"Nobody can take them up" is true of the page's reader: the acts beneath have no screen.

**F. Contract and notes of ui/ai.** contract.ts:113: "what was proposed, with the way to where it is held" gains ", **or that no page takes it up yet**" and no more. packages/ui/ai/CLAUDE.md, rule 18: "each has the way to where a member does it" becomes "each has the way to where a member does it, or is said to have no page yet".

**G. Cases** (ui/ai test/no-page.test.ts), three: `propose_to_time` says `no-page` and has no link; `propose_to_money` says `figures-says`, keeps its link and doesn't say `no-page`; `propose_for_action` is drawn as now and says none of the four. Before the build, search ui/ai/test for a `propose_step` or `propose_to_*` row among the old ones and bring it up to date.

Canon, for Arch: `b386fv`, "Not built yet", speaks of what was set aside alone; it is so of the open ones too. Steps for a project or the team join "those other kinds".

## 2. nefa6r4ma's second part and n8dcah9sm: agreed, with these
- **The word shared with unit 4, its exact text** (key `screen.due-date.day-not-found`, in packages/edge/words/src/words/subject-screens.ts, no full stop):
  > A day that it goes by wasn't found in the words cited for it, as they were read

  It stands for an occurrence alone (`Occurrence.isDueUnfound`), which is there only where the passage was found not to give the day, so "wasn't found" is true of it, and it is the sentence of the code `due_day_not_found` in other grammar. It must NOT follow the new text of `screen.action.day-not-found`: claude/sm-b24-gone changes that one to speak of words that were removed too, and of adding the date again, which are true of an action's or a plan's date and not of a duty's. The paper's remark that the two "are the same" no longer holds: strike it.
- **How they are joined.** `line` puts " · " between its parts, and a sentence that begins with "because" can't stand alone. The reason goes with the state: `together(said(state), called(", "), said(reason))`, "Undetermined, because …". "screen.due-date.force-beside" ends with a comma: it and its why are one part, joined by a space.
- **When the doubt is asked for.** Look at the state first (`overdue` or `met_late`), and at `sourceInForce` only then. So the old case of ui/question test/evidence.test.ts:244, all `discharged`, needs `reason: null` and nothing else.
- **`went`** in ui/question takes `sourceInForce.answer.removed ?? []` (it is optional, norms/contract.ts:1235) only of those beside which the doubt is shown: nothing else shown rests on it.
- ui/matter: `whyUntold` goes into src/rule.ts beside the longer one that is there, which draws links and can't stand in a list to choose from; say so in its comment.
- "Undetermined" with `isDueUnfound` and another reason: both are told, the reason first. That is right: neither says the other.

## 3. nhxerzkbg: agreed, with one contract text changed
- **The shortened `PlanCheck` drops a duty (weighs).** "so read a date with `isDueUnfound` (`OptionDate`)" is narrower than what `isBefore` does (checks.ts:31): a date whose paper the call may not see is told with `due: null` and no such field, and its check still reads `undetermined`. Write instead:
  > `undetermined` says that it can't be told: so read a date that goes by a day that isn't found (`isDateUnfound` of `slice/action-dates`), and the checks over an option's matters …

  What the day is of (passage or event) stands at `isDateUnfound` itself.
- **The comment of `OptionDate`, joined with claude/sm-b24-gone**, from "and the day worked out" on, whole:
  > and the day worked out from it, `null` where the basis names an event withheld, or a passage withheld that was found not to give the day, or is gone, with `isDueUnfound` beside a day that wasn't found in the words cited for it, or these are gone, as `ClockShown` of `slice/action-dates` has it, which whoever shows the day says in place of whose it is; the entry of the option's action, not yet settled …

  "or is gone" is that branch's and stays. Whichever lands second writes this text; the first writes its own part alone.
- **Bytes**, counted with both branches' texts, both fields and the line of `WhereItStands`: 99,863 before the shortening, some 99,815 after it. Limit 100,000. Nothing else need be shortened.
- **With that branch's code:** who could see a paper that is gone keeps the day, and `isDateUnfound` answers true, so the field is there; who couldn't gets `due: null` and no field. `dateShown` needs nothing more than the paper's two conditions. `isByUnfound` is asked only once `now` holds a day.
- `WhereItStands.waits`: agreed. The field speaks of the basis as it is read anew, and so stands beside an older kept day too. It goes into no kept copy.
- **The page**: agreed. By that branch `screen.action.day-not-found` is three sentences, so in both places it is a part of its own inside `small(…)` or after the day, never joined into a `line` between other parts: `standingShown` (plan-going.ts:443-448) is a `line`; put `small(…)` beneath it where the field is there. "The date can be added again from that paper" holds of an option's date: its form takes a passage (plan-dates.ts:141-151).
- Not changed: a day that the team set itself (`window`) cites nothing and is never so marked.

## 4. ngzzwgsts: agreed
- **Is anybody named as holding the office?** No. `screen.action.held-by` is never used for it, and "Recorded as holding it: … since …" is never drawn without the "Undetermined, because no end is stated …" that follows in the same line: build both in one function that returns one view, as ui/entry src/offices.ts:217-229 does, so that neither can be drawn alone. Three other pages say it in these words already; a fourth wording would be worse.
- **The day it began** may be a day, a month, a year, one that is doubtful ("2025~", "2025-XX") or an instant. `dateShown` of ui/action src/due.ts gives a doubtful one as its bare code. Take `since` with its three doubts from ui/entry src/offices.ts:199-215, as ui/settings did.
- Ids for `labelsOf`: those of `begun` whose `from` is an entity; the list may be empty, and `labelledEach` then asks nothing.
- Cases: agreed; the first also holds that `screen.action.held-by` isn't among its keys.

## The paper's own decisions
| Decision | |
|---|---|
| Rows of a pageless kind are named by the kind and lose their link | agreed |
| The sentence over all | overruled, A |
| The types | overruled, C |
| The sentences on what can be done instead | overruled, D |
| ui/question tells nothing of an unfound day, since it shows no day | agreed: the reason says it wherever the state turns on it |
| The same function in two screen packages | agreed |
| ui/matter's list of times tells of no removal | agreed, asked by no notice |
| No new word for who began to hold an office | agreed |
| New suites | none: the cases above, and the whole suites once, with the landing |

To run with the landing, besides left.md's: packages/ui/ai, packages/slice/plans, packages/edge/words. Not packages/ui/shell.
