# Unit 3, what is drawn: what the assistant proposed, the times of a duty, a plan's dates, who began to hold an office
Lines are of 47f0054ba1 (claude/br-undo with the plain part of this unit). Words are quoted whole. Nothing of this is built.

## 1. ndv3ngsqk: what the assistant proposed and no page takes up (ui/ai, edge/words, ui/shell)
**Now.** `madeShown` (ui/ai src/conversation.ts:625-662) says over everything: "What it proposed. Each waits where it is kept, until a member takes it up there or not." Each row is named by its act, which is "Propose" for most, and leads to the question or project of the run.

**Each kind, proved on this branch** (`OPS.<act>` searched in packages/ui/*/src; set-aside ones are listed by ui/projects src/aside-kinds.ts, which leads nowhere for them):

| Kind | Act that takes it up | Page |
|---|---|---|
| a figure for a money trail | `acceptMoneyProposal` | **yes**: ui/subjects money-figures.ts:375, and set aside money-aside.ts:114 |
| a figure read from a document | the same act | none: both places read `inclusion` alone (money-aside.ts:39); aside-kinds.ts:444 |
| how a power was used | `acceptOfficeActsProposal` | **yes**: power-proposed.ts:225 |
| what a document says of a time a duty fell due | the same act | none: power-proposed.ts asks `of: power` alone (:159-165); aside-kinds.ts:528 |
| dates, events, who took part, links of events | `acceptTimeProposal` | none in packages/ui (list: aside-kinds.ts:454) |
| duties and powers | `acceptObligationsProposal` | none (:469) |
| people, lines, "the same" | `acceptOrganisationsProposal` | none (:478) |
| something to follow | `acceptFollow` | none (:543) |
| a request, a sweep, a document to watch | `acceptStanding` | none (:548) |
| for a register | `acceptForRegisters` | none (:557) |
| a guide | `acceptGuideProposal` | none (:562); `writeGuide` is on no page either |

claude/br-undo and 1437 added a page for none of them. `joining` and `parting` events are unit 4's and take up no proposal.

**Will be said.** Over all, in place of `screen.assistant.proposed-says` (which goes): the word that stands, `screen.power.proposed-says`, "None of this counts until a member takes it up." Rows of other kinds stay as they are. A row of a kind below is named by what it is, in the words of the project's list (`screen.project-aside.dates` and so on), with the count; the link to the run's question or project goes, since it isn't shown there; beneath stands `screen.assistant.no-page` and what can be done instead. New words, in a file of their own, packages/edge/words/src/words/assistant-screens.ts:
- `no-page`: "No page takes these up yet. They stay held."
- `instead-time`: "You can enter a date from its passage in Find, and an event, who took part and how two events are linked on Timeline." (find recording.ts:156; timeline-forms.ts:319, 396, 449)
- `instead-duties`: "You can enter a duty or a power yourself, on the page of whoever has it." (person-duties.ts:224, person-powers.ts:136)
- `instead-people`: "You can add a person or an office under People, and say on its page what post it is or holds, and whether two records are one person." (adding.ts:126, person-stating.ts:288, person-same.ts:374)
- `instead-follow`: "You can follow a body yourself, on its own page." (person-follow.ts:95)
- `instead-standing`: "You can watch a document on its own page, and write a request or a sweep under Watched addresses." (versions.ts:151, watched.ts:550, 622)
- `instead-registers`: "You can search, match a row or watch a number yourself, under Public registers." (registers-seen.ts, registers-rows.ts:179, registers-watch.ts:302)
- `instead-guide`: "No page writes a guide yet either."
- Two kinds have a page for a part. They say where that part is decided and what to do with the rest, and claim no absence: `figures-says`, "A figure put forward for a money trail is decided on that trail's page. One that it read from a document you can enter yourself, from its passage in Find." (recording.ts:282) `offices-says`, "What a document says of how a power was used is decided on that power's page. Where it speaks of a duty, you can say on the duty's page what met it." (due-met.ts:330)

**How the list stays true, by types alone; no test, no run, nothing in the browser.**
1. edge/words' contract gains `export type PagelessAct = "accept_time_proposal" | "accept_obligations_proposal" | "accept_organisations_proposal" | "accept_follow" | "accept_standing" | "accept_for_registers" | "accept_guide_proposal" | "write_guide";`, with: "The acts that no page offers yet: the assistant says so of what they would take up, and no screen can name one (`opRef` of `ui/shell`). Whoever draws one takes it off here."
2. ui/shell `opRef`, the only maker of what `act` takes. Before: `export const opRef: <O>(name: string) => RefOf<O> = opRefImpl;` After: `export const opRef: { <O>(name: PagelessAct): unknown; <O>(name: string): RefOf<O> } = opRefImpl;`. Its comment: "Takes an op's name and returns its reference: `opRef<typeof search>("search")`, `search` imported as a type; none of an act that `edge/words` lists as on no page (`PagelessAct`), until it is taken off. `misnamed` checks the name."
3. ui/ai: one table `satisfies Record<PagelessAct, {by, kind, says}>`; a row of `propose_…` shows every entry of its `by`.
So a page that draws the act doesn't compile until the name is taken off; ui/ai's table then doesn't compile until its entry goes; and with that the sentence goes. Tried on a small copy of these types, in both ways that `opRef` is called: each step fails as said. **Limit:** a page that takes up only some of a kind (dates, not events) frees the whole act; whoever builds it is led to the table, and gives the rest a sentence like `figures-says`.
Bytes: ui/shell's contract goes from 101,144 to 101,204, which unit 2 takes into its shortening. ui/ai's contract (:113): "what was proposed, with the way to where it is held" gains "**, or that no page takes it up yet, and what the member can do themselves**".
**Who else:** teammates' work uses the same `madeShown` (:926). Every screen package asks `opRef`; none names a listed act, so none changes.
**Cases** (ui/ai, test/no-page.test.ts): a row of `propose_to_time` says `no-page` and `instead-time` and has no link; one of `propose_to_money` says `figures-says` and not `no-page`; one of `propose_step` keeps its link and says neither.
Canon, for Arch: `b386fv`, "Not built yet", speaks of those set aside alone; it holds of the open ones too. What the assistant says or is told is untouched.

## 2. nefa6r4ma's second part and n8dcah9sm: the times of a duty, in two lists
**Now.** ui/question src/citing.ts:395-399: label, state, `endedSaid`. ui/matter src/plan-laying.ts:214-223: day, "counted from", state.
**Will be.** In the order of b24-late/paper-read.md; a list to choose from takes plain words, so `said` and never `undetermined(…)`:
- after the state, where `reason` isn't `null`: `codeWord("obligations", reason)`.
- ui/matter alone, which shows the day: where `isDueUnfound` is there and `reason` isn't `due_day_not_found`, the new word. ui/question shows no day, so nothing is told as anybody's there.
- beside `overdue` and `met_late`, where `"answer" in sourceInForce` and its answer is `undetermined`: "screen.due-date.force-beside" and why, by `whyUntold` (ui/subjects src/due-working.ts:379-395). A screen package can't import another: the same function stands in ui/question src/citing.ts and ui/matter src/rule.ts, its words written once.
- ui/question: `went` (:382) takes `sourceInForce.answer.removed` too, since what is now shown rests on it. ui/matter's list tells of no removal today; left, as no notice asks it.

**The one new word, shared with unit 4:** `screen.due-date.day-not-found`, "A day that it goes by wasn't found in the words cited for it, as they were read", with no full stop, as `screen.subject.day-not-found` has none. It stands in packages/edge/words/src/words/subject-screens.ts. Whichever unit is built first writes it; the other uses it. (`screen.action.day-not-found` is the same as a whole sentence, for a date's row, and stays.)
**Cases.** ui/question test/times.test.ts, ui/matter test/duty-times.test.ts: overdue with an order whose end isn't stated; undetermined with its reason; ui/matter also pending with `isDueUnfound`, and `due_day_not_found`, which isn't said twice. Old case to bring up to date: ui/question test/evidence.test.ts:244, `time` needs `reason: null` and `sourceInForce: { source: "practice", heldAs: "practice" }`, or `"answer" in undefined` throws.

## 3. nhxerzkbg: a plan's dates (slice/plans, ui/matter)
**Now.** `dateSaid` (plan-options.ts:97) and the waits of `standingShown` (plan-going.ts:447) say whose day it is, of a day that wasn't found too.
**Contract** (slice/plans, 99,532 bytes now, **99,736** after, limit 100,000):
- `OptionDate` and each of `WhereItStands.waits` gain, after `due`: `readonly isDueUnfound?: true;`
- `OptionDate`'s comment, after "that was found not to give the day": ", with `isDueUnfound` beside a day that wasn't found in the words cited for it, as `ClockShown` of `slice/action-dates` has it, which whoever shows the day says in place of whose it is;"
- `WhereItStands`: "with its basis, the earliest first" becomes "with its basis and `isDueUnfound` as `OptionDate` has it, the earliest first".
- Shortened, `PlanCheck` (:1096): "so read a date that goes by a day which no paper gives, that of the passage it cites or of an event (`isDateUnfound` of `slice/action-dates`), and the checks" becomes "so read a date with `isDueUnfound` (`OptionDate`), and the checks". The duty stays: the field is that same finding, its comment names passage and event by `ClockShown`, and the check is undetermined by it.

**Code.** option-dates.ts `dateShown`: the field where the day told is a day (`now !== null && "due" in now`) and `isByUnfound(door, date)`. `counted` answers `null` already to who may not see the passage or the event, so nothing new is told to them. stands.ts `standsTold` (:269): the field where `entry.due !== null && entry.isDueUnfound`, asked anew at each read and kept in no closing copy, as `basis` is; it goes with an older kept day too, whose owner can't be told either.
**Page.** One helper in ui/matter src/clocks.ts, used there and by the two places, as clocks.ts:87-89 does it: whose day it is, but not of a stated day that wasn't found; and then "screen.action.day-not-found".
**Who else:** ui/action send-option.ts:223 shows an option's day and not whose it is: nothing to change. `slice/escalation` and the kept copy read neither field.
**Cases.** slice/plans test/workers/day-unfound.cases.ts, added to the world that has such passages: the field for who sees both, for a passage and for an event; absent once the passage gives the day; absent with `due: null`. The old `deepEqual(byPassage, byEvent)` still holds. ui/matter test/plan-dates-unfound.test.ts: both places.

## 4. ngzzwgsts: who began to hold an office (ui/action)
**Now.** choosing.ts:187: "Undetermined, because what your team's record says of who holds it today doesn't settle it", and nobody is named.
**Will be,** for an answer with `begun`, in words that stand already (ui/subjects people-rows.ts:163-177 says it so): "Recorded as holding it: Ann Doe since March 3, 2025", each person of `begun` after a comma; then "Undetermined, because no end is stated, so it isn't known whether they still hold it" (several: `holders-end-untold`). A start that is stated nowhere, or by an event with no date, leaves out "since"; an end that is no entity is `screen.subject.no-name`. No new word. `askHolder` (:143) asks the names of those in `begun` too, as ui/settings offices.ts `namesOf` does. The other four whys keep their sentence. The letter goes to the office and nobody is chosen: nothing in the act changes.
**Who else:** whom.ts:96 alone draws it, for a new action and for one that is addressed anew.
**Cases** (ui/action test/began.test.ts): one with a start; two, one of them with none; `lines_overlap` still says `holder-untold`. Each holds the days against the given line.
