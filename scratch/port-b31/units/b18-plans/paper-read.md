# Reading of paper.md (1261 in slice/plans and slice/plan-replies), 30 December 2026

READY TO BUILD, with what stands here; it governs over the paper. Read at b01b11a74. No test was run and no code changed. One thing about how it was read: I opened the paper before I had made my own list from the code, so this wasn't blind; the list was made from the code afterwards and held against it. Paths: PR = packages/slice/plan-replies, PL = packages/slice/plans.

## A. Must change (these weigh)

**1. Taken up as proposed is still judged, for why another had set it aside.** Paper §2 table ("the same: the words are the member's") and "Judging" 2 ("As proposed: a member's, not judged") would tell another member's reason to whoever may not see all that was read. Such a reason may quote the AI, and kernel/work says of it: "judged whichever way it was taken up" (contract, `proposalsTold`; src/told.ts, last lines). So every machine's proposal goes through `tells`, one taken up as proposed with `{ uptake: "as_proposed" }`: its words stay whole, another's reason reads `null`. A case for it: set aside by Bo with a reason, taken up as proposed by Ann, read by Cy who may not see all: words whole, reason `null`; and Cy's expunging is `nothing_there`.

**2. One taken up as proposed whose words are gone must not go through `tells` with `null`.** `tells(made, { proposal: null }, as_proposed)` answers `null` to whoever may not see all (told.ts: `withoutFreeWords` gives back the `null`), so the row would vanish, against the paper's own table. See the function in B.

**3. The reason that an expunging would remove is judged apart from the words.** PR src/state.ts keeps the reason in `WORDS` after the option's own words were expunged, while `shown` (PR src/sight.ts, `answer`) then reads it `null`. Today it can still be removed by the proposal's id (PR src/expunge.ts:28, on `held.aside`), and the contract promises that. If "is told the reason" were read off the answer, nobody could ever remove it by that id. Judge it by itself: `tells(made, { proposal: {}, aside: held.aside })?.aside?.reason ?? null` (`{}` says nothing at any place, so only the reason is judged). In `judged` of expunge.ts, for one with an option: that `null` -> missing; and the row not told at all -> missing.

**4. What a member left in an edit: `from` too is something that the edit names, and nothing keeps it.** `adoptOption` takes `content.from` and `content.why` unjudged (PR src/proposals.ts, `adoptRun`), and the option keeps neither. So an edit that leaves the sentence and adds a hidden question to `from` would count the sentence as the member's for people from whom that question is hidden, and `adoptedProposal`, which looks at the option's first version alone, can't know. Rule: `left` is empty unless `content.from` is the same as the proposal's `from` (`canonicalJson`). ui/matter always sends it unchanged (plan-suggested.ts, `changed`), so nothing is lost in practice. The names of an unchanged `from` are judged with the row, by `names`.

**5. A mark of a draft lets any words through (the paper's UNCHECKED: it is not read).** `judgeAddressee` -> `wordingOf` (packages/slice/action/src/values.ts:128) reads `words` alone, and PR src/values.ts has `drafted: orNull(isObject)`. So an AI can send any object of any fields in `states.to.described.drafted`; it is held and told. In PR src/values.ts: `const wording = fields({ words: text, drafted: (value) => parseDraftMark(value).ok })`, as PL src/values.ts:87. Then `states.to.described.drafted.draft` is `null` in the constant. Search whether `isObject` is still used there. A case: an AI's audience with `drafted: { note: "..." }` is `arguments_malformed`.

## B. How it is judged, in one place (instead of "Judging" 1 to 3 of the paper)

`tellingTo(state, ctx)` in PR src/free-words.ts, made anew for each answer and again inside each transaction, before any wait:
```ts
const tells = proposalsTold(state.given.work, ctx, OPTION_FREE_WORDS);
return (at: PlanAt, held: Held): OptionProposed | "withheld" | null   // null: say nothing
```
with `made = { by: held.by, machine: held.machine, at: held.at }` and `now` = `adoptedProposal(...)` where there is an option:

| It is | told by | not told |
|---|---|---|
| no option | `tells(made, { proposal: held.states, aside })` | nothing |
| as proposed, `now.gone === null` | `tells(made, { proposal: now.proposed, aside }, { uptake: "as_proposed" })` | can't be |
| as proposed, expunged | itself, `states: null`, the reason `null` as today; `tells` not asked for the words | can't be |
| as proposed, withheld | `"withheld"` | |
| edited or own words, `gone === null` | `tells(made, { proposal: now.proposed, aside }, howTaken(...))` | nothing |
| edited or own words, expunged or withheld | `tells(made, { proposal: null, aside })`; told and `withheld` -> `"withheld"`, told and expunged -> `states: null` | nothing |

Then, of one told: `tellsOfSource` and `namesSeen(held.names)` as in `shown` today; not so -> `"withheld"`. A member's own proposal passes `tells` as it is, so nothing changes for it. `proposalsRun`, `untaken` and `judged` go through this alone; `withheld` is true where any row answers `"withheld"`. The assistant is told no `aside` and no `taken`, as now. `untaken` keeps its order: `proposal_unknown` before why the caller may not act, or that the plan is closed.

**`left` and `howTaken` need no walker of places.** The kernel gives both:
- as it is taken up: `left = places.filter((place) => withoutFreeWords({ whole: [], beside: [place] }, proposed, { uptake: "edited", content }) === proposed)`, `places` being `whole` and `beside` together; `[]` by finding 4.
- as it is read: as proposed -> `{ uptake }`; else `{ uptake, content: withoutFreeWords({ whole: [], beside: places.filter((p) => !left.includes(p)) }, proposed) }`: a text of nothing at each place that isn't theirs, which counts as changed. This stands in place of "`null` at each free place" in paper §4. A few lines, in each of the two packages; nothing is exported for it.

A list is one place (`states.dates.*.says`): a member who takes one date off changes all of them, and the proposal is hidden from who may not see all. Too much, never too little: leave it.

## C. Smaller, to do

1. **Reading the option's first version (PL, `left`):** `rows.stated.get(option.act)`, then each matter by `rows.matter(id)` (`null` counts as not seen) and `eyes.seesMatter`, the addressee, `lobbies.restores` and `namedBy(basis)` by `eyes.sees`; and none by `seesOrGone`. As proposed isn't judged so: today's rule stays.
2. **`forgetsProposed`:** `ForgettingRows.put` writes back the row "as it was read", so read `SELECT w.*` alone and take `origin` and the act's instant from another select or strip them; else an unknown column breaks the insert. Key `{ act, slot }` (PL src/tables.ts:57). Condition: `json_extract(o.origin,'$.machine')`, `'$.run' = by`, `coalesce('$.at', the adopting act's at) >= from`, `uptake != 'as_proposed'`.
3. **An old fault on the lines you rewrite:** `expungeRun` judges ALL proposals named again for each plan (PR src/expunge.ts:64). Where one taken up lost its reason in the first plan, the second plan's turn answers `nothing_there` and stops midway, though the contract says that what is gone is passed over. Judge there only `held` of that plan. One line; put it into an existing or new case only if it is cheap.
4. **The run's own count** (paper §2 lacks it): `counted` of slice/assistant src/read.ts hides proposals of a tool with `free.whole` from who may not see all. It comes by the line in tools.ts; nothing to do. The run ids told by `startedByReply` say that a run began, not that it proposed: nothing to do.
5. **ui/matter** (paper §5 says no notice is due; overruled, light): among those set aside, removing is offered for one taken up since whenever its words are told, though only the reason can be removed there (plan-suggested.ts, `asideHere`: `states !== null || aside?.reason != null`), so with no reason told it is offered and refused. It was so before; it comes up more often now. It tells nothing. ui/matter is Port #38's: raise a flaw notice on `expungeOptionProposal`'s use there, change nothing.
6. **Contract of plan-replies, lines that become untrue:** the head's "who sees what is here" ("One the call may not see whole is ... left out of every list, which then says that something is withheld": not of one left out for its words); `optionProposals` ("`withheld` says that one of the plan's is"; "every run that proposed for the plan something the call may see"); `OptionProposed`; `expungeOptionProposal` (who isn't told). Of slice/plans: `AdoptedFrom`, `adoptedProposal`, and "whose words" (the AI's text beside an option may go without the option).
7. **Old cases** (PL options.cases.ts 526, 530 and after the expunging): the paper has them. In plan-replies' world only one binding changes (`ownOf(w, PLAN_REPLIES_PACKAGE, { work: [PLAN_WORK] ...})`, world.ts:317). `forgets` of the copied runs.ts gives `by: "ai-1"`: here call it with the caller's name for plan-replies and with the run's id for plans, as slice/assistant does (src/forgetting.ts:253), and `went` is true if either was.

## D. What was UNCHECKED

| | |
|---|---|
| the draft's mark | not read: finding 5 |
| `isAllSeen` for a document that is gone, read only by its comments | right: an expunging deletes the bundle (kernel/record src/deletion.ts:72), `thingsSeen` then answers `gone` or `withheld`, and `seeing` takes `seen` alone, whichever sort the row is of. So after it nobody is told an AI's words of that run |
| canon keys after the cuts | none lost, by comparing the two texts; 13 keys are cited fewer times, each still at an item that it is about |
| ui/action | reads no `optionProposals`; only ui/projects and ui/matter do |
| app/plane test/tools.test.ts | nothing there counts `free` or forgetters; the case of `propose_option` compares `parts`, `ofAsk`, `args` and `same`: unchanged. program.cases.ts proposes no option |
| free places by the parser | right: `lead.units` and `.closures` are any text (slice/action-dates src/basis.ts:40), and its own constant has both W |
| the run that proposed sees its own | right (slice/assistant src/carried.ts:109) |
| a stored position of the two feeds | right: `both` takes an old position, a number as text, for the first feed's |
| Port's aeae1684e0 | stands beside: it changes only src/start.ts and adds test/kept.*; the contract is byte for byte the same there and on claude/br-words-8. In app/plane tools.ts and holds.ts its branches change other lines: add yours alone |

## E. The cuts to the contract of slice/plans
Read one by one against the head and the types: no rule is lost, no key, and nothing but comments changes (compared without comments). shorten.py is mended and was run on a copy: every cut applies once, 2,521 saved, 97,132 left. Three texts were changed, not two: "It marks, notes and moves those reminders, and changes nothing else"; "saveReport" dropped; and at `judgeCheckpoint` "One not met" had lost what it speaks of: "A condition not met says nothing of any public body". To use it: `python3 shorten.py --write`, once, FIRST, before your own lines (without `--write` it only makes the copy). Its room: some 2,800 bytes for what is added.

## F. The paper's own decisions

1. Not told that there is one: agreed (kernel/work's rule; readings 10 and 14 of 1261).
2. No "withheld" for it: agreed; also where it can't be told which of the two hides it.
3. `detail` whole: agreed, for the paper's reason.
4. The option tells its words to who sees the plan: agreed (reading 8, `ar4tyb`). That it came from an AI, with the proposal's id and "edited", stays told there.
5. What was left, only to who sees all that the edit names: agreed, and widened by finding 4.
6. A row from before counts as changed: agreed. No `at`: the act's instant: agreed.
7. Who expunges an option's words removes the proposal beside it, untold: agreed (`expungeFromPlan` says so already, and action-dates does the same with an entry).
8. `uptakeKept` still called though it changes nothing: agreed, one call.
9. Not told of an expunged one, but by who may see all: agreed.
10. No new registration in slice/plans, plan-replies' forgetter going first, then plans': agreed. An adoption between the two finds the row gone; one before is found by the second.

Nothing is Bob's. The paper does no more than was asked; nothing goes out.
