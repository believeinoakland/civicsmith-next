# Item 1229, part 3: the screens of what was set aside. For the builder; mended by its blind reader ([read.md](read.md))

Drawn 29 December 2026 on parts 1, 2a, 2b; mended 30 December on 7ec095ec4, with item 1244 as drawn in ../b15-contrary/unit.md. Read in code, nothing run. Every op below was looked up in its contract. Asked by `n1cejxc5r`, `nyk3dcgc0`, `nn2e1xrf7` (`b386fv`), `ntky5p503` (`e7r034`), `n43c6npn9` (`12mkqr`), the owed page's "Must act" (`ui/question`, `ui/ai`), items 1228, 1232, 1236. No package `ui/panel` exists: the panel is `ui/ai`'s. `ui/case`, `ui/subjects`, `ui/matter` are Port's.

**One finding first (G1): today nobody can take up an AI's suggested reading on the question's page.** `seen.ts` asks `readVersion` and `strengthOf` by the suggestion's own name; `slice/citing` (`versionNamed`) and `slice/question-reading` find a suggestion by its proposal's id alone, so both answer `version_unknown`, and the act stands only beside legs that were read. If a real version has the same name, that one's legs are shown under the suggestion. `changing.ts` (`removable`) already addresses it rightly. Mended in 3a, since the same reads serve one set aside.

## The same on every screen

- **To whom:** every member whom the read answers. No screen judges sight. What the call can't see is in no answer, so nothing says that something was left out, limited or hidden. A list with nothing in it isn't drawn, whatever the cause (but on the project's list, below).
- **Its place:** at the foot of the part where the open ones of that kind stand, one closed line. It stands also where no open one does.
- **A row:** what was suggested; the machine's mark, or "suggested by <member>"; who set it aside and when; the reason in quotes. One taken up since has "Taken up by <member>, <day>" beneath, no act, and isn't counted.
- **The act** is the one that takes up an open one, drawn by the same function and under the same conditions (`isWorked`, `mayDo`, `offers`, `mayWrite`), so its refusals, its notice of a court and its words are the same. Who isn't offered the act sees the row without it. A question that was divided shows rows without acts.
- **Refusals:** no new code, no new words. `proposal_unknown` ("no longer waiting for a decision, or is not one you can see"), `suggestion_unknown`, `recommendation_unknown` are true of one that somebody took up a moment before. The shell reads all again after an act, so the row then shows both acts.
- **Couldn't be read:** the line stands, says so, and has no number. More than one page: no number, "There may be more than these", and the ways on. Several reads answer a bare list without a `next` (readings, hunches, steps, theories, responses, conflicts): one as long as the limit counts as more to come, as `isCutShort` has it.
- **Keyboard and phone:** nothing of its own. It is `fold`, `row`, `act` and `press` of the shell, which open by Enter and by touch and stand one under another on a phone.

## 3a. The piece, and the question's page

**`ui/shell`, `src/kit/lines.ts`, contract section of `row`** (98,690 bytes; at most 1,250 may be added, so two sentences of prose):

```ts
export type SetAsideShown = {
  readonly key: string;
  readonly words: ViewPart;                        // what was suggested
  readonly mark?: ViewPart;                        // the machine's
  readonly by: { readonly who: View; readonly at: Instant } | null; // null: dismissed before that was kept (intake/review)
  readonly reason: string | null;
  readonly says?: ViewPart;                        // what else is told of it
  readonly taken?: { readonly by: View; readonly at: Instant };
  readonly act?: ViewPart;                         // not drawn where `taken` is
};
export const setAside: (name: string, all: readonly SetAsideShown[],
  options?: { readonly heading?: Phrase; readonly rest?: ViewPart }) => View | null;
```

`rest` is what says that there is more or that it couldn't be read, with the ways on; where it is given there is no number. With `heading` the rows stand open under that heading (the project's list), without `aside-says`; without, folded. `null` where there are neither rows nor a `rest`.

| Key `screen.shell.` | Words |
| --- | --- |
| `aside`, `aside-count` | "Set aside" ; "Set aside: {count}" |
| `aside-says` | "These count for nothing here." |
| `aside-by` | "Set aside by"; no line where nobody is known |
| `aside-no-reason` | "No reason is given here." |
| `aside-taken` | "Taken up since by" |

"No reason is given here", and not "none was given": a reason that was expunged reads `null` too (`slice/contradiction`, `operations`, `plan-replies`), and the two can't be told apart.

**`ui/question`.** Five lists, each one read more, `look`, limit 200, by `Onward` (four names more; the held documents have no pages):

| Kind | Read | Where | Act |
| --- | --- | --- | --- |
| Suggested readings | `openSuggestedVersions { question, aside: true, request: null, after, limit }` | foot of "readings" (`accounts.ts`) | `acceptSuggestedVersion`, or `acceptSuggestedForTeam` once refused `opens_to_team`: `takingUp` without its fold for setting aside |
| Hunches | `openHypothesisProposals { …, aside: true }` | foot of the hunches suggested (`hunches.ts`) | `takeUpHypothesis`, `takeUpHypothesisForTeam`: the form of `offeredRow` without the field and act of setting aside |
| Steps | `openStepProposals { …, aside: true }` | foot of the steps suggested (`doing.ts`) | `acceptStep`: `proposedRow` without its last fold |
| Held documents turned down | `dismissedSuggestions { questions: [question] }` | under "suggested" (`waiting.ts`) | `answerSuggestion { suggestion, taken: true }`, "I'll take it from here" |
| What exploring found | `finds { questions: [question], aside: true, after, limit }`, moved here from the panel | after the held documents (`waiting.ts`) | none: under the list, "To use one, cite it on this page." |

- **Finds set aside stand here and no longer in the assistant's panel.** The panel isn't there for a member whom no account reaches, while every member who may see one is to see it (`b386fv`), and an owner is led to this page from the signing (1234; `12mkqr`: never to the project's list). In both places the same find would stand twice on one screen. So `asideShown` and `findsAside` leave `ui/ai`, whose list of the open ones stays. A row: what was found, how it bears (the words of `find_offered`), and the reason. "Taken up since by", with the leg's `by` and `at`, where the live basis, read already, holds the same thing on the side that the find bears (any side where that is unclear) by a leg later than the setting aside.
- **A reading set aside leaves the other readings.** One rule in `seen.ts`, `isSetAside`: `suggested !== null && uptake === null && state === "rejected"`. Such a one is left out of `versionsOf`'s items for: the list, "Rejected or hidden: {count}", the choice of the reading shown, the choice to compare with, `claimSides`. A version that a member wrote and rejected stays where it is.
- **Its row:** its name, description and claim, and "It rests on this many things: {count}" (from `proposal.legs`). What it rests on is read only once a member presses **"Look at it again"** (`screen.question.aside-look`): one `readVersion` by the proposal's id, `memory.again: string | null`. Its legs and the act stand under the row, drawn by `suggestedShown`; the act isn't there while the legs couldn't be read, as with an open one.
- **G1:** `addressOf(one)` in `seen.ts`: `one.suggested?.uptake === null ? one.suggested.proposal : one.name`, used wherever a version is asked for or a menu has its value (`suggestedVersions`, `versions`, `claimSides`, `readings.ts`, `comparing`; `Shown.version`). Beware: `called(version)` must go on showing the name. So `Shown` keeps `version` as the address, and what is shown is `account.name`. Once one is taken up its address is its name: the act's `then` forgets `memory.reading` where it held the proposal's id.
- **That a reason may be published** (1235, 1244): `screen.question.reject-published` stands at the reason of a suggested reading that has a leg that cuts against, **or that an AI made**, since an owner may say of any of these that it speaks against the claim. One sentence for both, its first one dropped: "If a case with this question is published, the case may name what you set aside, with your reason." Not at hunches, steps and held documents (decision 3).
- **The word an owner said** (1244, `vcecev`): beside a reading that an AI suggested, open, set aside or taken up, a line for each project and version of which the last of `suggested.said` is `against: false`: "<project> · Doesn't speak against the claim of “{version}” · <member>, <day>" (`screen.question.said-not-against`). For one set aside it is taken from the item of `versionsOf` with that proposal. A project's name comes from `drawings`, read already; else "a project". A word that it does speak against it isn't shown here, and no act stands here: the signing has it (`cg6zej`). Rests on claude/sm-b15-contrary; 15 lines, one row of case 2.
- **Steps:** a step of the plan that was set aside stays among the steps, by its own rule. Only a *suggested* step that was declined is here. "Decline it" stays the act's word; the row says "Set aside by".
- `courtOver(acceptSuggestedVersion)` stands also where only one set aside waits. None of this is read in a signing: `ui/signing` and `ui/case` don't draw this page.

**Lines:** ui/shell 50, edge/words 18, seen 65, accounts 105, hunches 45, doing 35, waiting 75, readings/ops/CLAUDE.md 20, `ui/ai` 25 less, tests 95. **480.**

**Cases (3):**
1. `ui/shell`: nothing given is nothing drawn; one open and one taken up count as one and only the first has its act; with `rest`, no number.
2. `ui/question`: a reading set aside is in its own place with its act and in neither the count of rejected ones, the choice nor the comparison, while a member's rejected version is still in all three; hunch, step and held document each with the act of its kind, a find with its reason and none; one taken up since without; an owner's word beside a reading, and the notice at the reason of an AI's reading that has nothing against the claim. One case, a table. The panel's case of finds set aside goes over into it.
3. `ui/question`: a suggested reading is asked for by its proposal's id, and a version of the same name by its name (G1; fails today).

## 3b. Document, conflict, declared bias, theme

| Screen | Read | Where, what | Act | Lines |
| --- | --- | --- | --- | --- |
| Document (`mending.ts`) | `openReadingProposals { document, aside: true, request: null, … }`, named by `withSubjects` as the open ones; list name `proposalsAside` | under "Proposed readings": `whatIsRead` | `acceptReading` | 45 |
| Conflict (`settling.ts`) | none: `readCandidate` answers `setAside` with each candidate | under what is recommended, in "how they differ": each respect with its reason. The same tick field `accept-<proposal>`; `respectsGiven` and `takingOpensToo` go over `recommended` and `setAside` alike. While the conflict is undecided ticks are there; after, the rows stand in "Where the matter stands", without | `sayHowTheyDiffer`, as today | 50 |
| Declared bias (`bias-policy.ts`) | `openStatementProposals { aside: true, request: null, … }`, in the policy view | under "Proposals waiting": title, source, how many statements | the press "Take it up", which begins the set with the proposal; saving takes it up. Not while another set is being written | 35 |
| A theme (`themes.ts` of ui/projects) | none: `readTheme.takenOut` | a hunch that a member rejected leaves "Taken out" for "Set aside", under the hunches. "Taken out" keeps what its placer withdrew, and its sentence loses "and the hunches a member rejected". One taken up since is shown now, with both acts (`stillOut` goes for these) | `acceptThemeProposal`, "It belongs" | 45 |

`aside-says` stands over each. A placement with no `proposal` can't be taken up by the accepting act: its row has none. A document's readings are the whole team's: the page says nothing of projects. Words: 3 keys. **Lines with tests: 235.**

**Cases (4, one a screen; the theme's turns round the one there):** document: one set aside stands apart with `accept_reading`, one taken up without. Conflict: a respect ticked on one set aside is sent with that proposal in `accepted`. Bias: "Take it up" on one set aside begins the set with its proposal. Theme: a rejected hunch is under "Set aside" with its act, a withdrawn membership under "Taken out" with none.

## 3c. The project's list

**Screen `setAside` of `ui/projects`, `/app/project-aside/<project>`,** id `project-aside`, title "What was set aside", beneath: "Suggestions that members set aside in this project, to look back at. Nothing here counts for the project." It opens no kind of thing. One link on the project's page beside "at a glance", without a number (that would be all its reads); it isn't there where the page is closed to the reader. Whoever may not read the project gets here the refusal that the project's page gives, and no kinds.

**It asks** `stances { project, states: null, limit: 199 }`, then every kind of the table. `about` = the project and those questions. Beyond 199 questions the member turns to the next 200, "There are more questions" (one `turning`, for the whole page), asked without the project, whose own stand on the first page.

**It shows** a heading a kind that has any, in the order of the table, rows by the shell's piece with `heading`; 50 a kind, then "Next". A number at a heading only where the kind came whole and the questions fit one page. Each row's `act` is a link **"Open it where it stands"**, and only to a page that shows it among those set aside, with the act. Where there is none, once under the heading: "These can't be taken up on any page yet." One that was taken up has no link.
**Where every kind was read whole, for every question, and none has any:** "Nothing that you can see was set aside in this project." It is worded so for everybody, always: true for whoever may not see one or has turned suggestions off, and telling of neither (as item 1241's "No act that you can see …"). With more pages of questions: "Nothing on these questions." **Where one couldn't be read:** "Couldn't be read: <kinds>", and then never that sentence. **While Port's three kinds aren't read (G5):** "Not listed here yet: drafts of a case's account, dates of an action, comparisons.", and where nothing else is there: "Nothing else that you can see was set aside in this project." `12mkqr` names the drafts, so silence on them would be untrue. What a read says of others withheld (`optionProposals.withheld`) isn't told.

It takes nothing up, so it refuses nothing.

| Kind | Read, and by what | Its words | Leads to |
| --- | --- | --- | --- |
| Suggested readings | `openSuggestedVersions`, `about`, `question: null` | name, claim | the question |
| Hunches | `openHypothesisProposals`, same | statement | the question |
| Steps | `openStepProposals`, same | the work, or "Refer to a step there is" | the question |
| What exploring found | `finds { questions, aside: true }`; not asked without a question | the thing found, how it bears | the question. No number, and "What was cited since isn't marked here." under the heading: whether one was cited since is read on the question's page |
| Held documents | `dismissedSuggestions { questions }`, same | the document, why it was suggested | the question |
| Conflicts | `openRecommendations`, `about` | respects with reasons | `/app/contradiction/<candidate>/<project>` |
| Placements in a theme | **missing: G3** | document, theme | `/app/themes/<theme>` |
| Parts of a document to read | `openReadingProposals { document: null }`, `about` | the first words quoted, the document | the document |
| Calculations and tables | `openAnalysisProposals`, `about` | what is proposed, by its kind | none on main that opens one by its id |
| Figures | `openMoneyProposals`, `about` | the figure as printed and the document, or the reason of an inclusion | none: neither page shows a proposed figure set aside |
| Dates and events | `openTimeProposals`, `about` | kind, day, document | none |
| Duties and powers | `openObligationsProposals`, `about` | the clause | none |
| People, offices, lines | `openOrganisationsProposals`, `about` | the name, or role | none |
| Rules | `proposals { project: null, about, state: "set_aside" }` of norm-binding (`setAside`, `taken` of its own shape) | citation, or kind with why | none yet: `/app/standard` shows the open ones alone (Port's) |
| What an office said | `openOfficeActsProposals`, `about` | the words quoted | none |
| Statements of bias | `openStatementProposals`, `about` | title, source | `/app/bias/<project>` |
| Follows | `openFollowProposals`, `about` | why | none |
| Watches, requests, sweeps | `openStandingProposals`, `about` | document or title, why | none |
| Public registers | `openRegisterProposals`, `about` | why | none |
| Guides; wizard scripts | `openGuideProposals`; `openScriptProposals`, `about` | what it is for; name | none |
| Theories for counsel | `openTheories`, `about` | what it says | none |
| Responses to a case | `openSuggestedResponses`, `about` | the document, why | none yet: `/app/docket/<case>` shows the open ones alone (Port's) |
| Options of a plan | `plans { project, about: null, state: null }`, of each `optionProposals { run: null }`, of each its earlier `runs`; those with `aside` | summary | none |
| Watches an owner declined | `proposedWatches { project, aside: true }` (`declined`, `taken`) | document, address | `/app/document/<document>/<project>`, whose page has `watchDocument` for that project |
| Drafts of a case, dates of an action, comparisons | Port's, not built: G5 | | |

One table in `src/aside-kinds.ts`, a row a kind: heading, ask, `rows(answer) → SetAsideShown[]`, what of it is named. Documents and labels by `namesOf` of `project-seen.ts`, the first 100 of a page; one not known is said by its kind. What the builder must do: `ui/interface/src/screens.ts` (two lines), `package-keys`, `contract.ts`, `CLAUDE.md`, 19 packages more in `package.json` and `tsconfig.json`, types alone.

**Is this the smallest?** Yes in kinds: `12mkqr` names seven and "every other kind", and each here is a kind of proposal that can be made over a project or on a question. What was left out, as Bob's ruling has it: a pattern, a step or a question itself, a sentence of a filing. What each costs is one row of a table.

**Lines:** aside.ts 125, aside-kinds.ts 250, project-seen/project/ops/contract 60, words 45, tests 80. **560.**

**Cases (2):** two kinds, one with one open and one taken up, one that has more: rows with who, when, why and the way, a number at the first alone. One kind refused and the rest empty: it is named, and "nothing" isn't said; all empty: it is, and Port's three are named.

## 3d. Beneath (the list isn't true without it)

**G2. What was proposed in a run over a question isn't found by it.** `12mkqr` lists what was suggested "in the project or on one of its questions", and `ProposalsAsked.about` of `kernel/work` promises both. **Sixteen packages** keep the project of a run alone and match nothing else, not the ten first named here: `analysis-proposals`, `money`, `obligations`, `organisations`, `time`, `office-acts`, `norm-binding` and `ties` of `substrate/`; `guides`, `wizard-scripts`, `following`, `sweeps`, `register-imports`, `bias`, `counsel-packets` (a theory only where it names the question) and `contradiction` (a conflict only where a side is of the question) of `slice/`. Not `citing`, `understanding`, `steps`, `plan-replies`, `intake/interpretation`, which find by the question; nor `docket-inbox`, whose suggestions are of a case, found by the case's project.

**No column, no migration.** Each run has an AI credential of its own (`kernel/credentials`: `RUNS.credential UNIQUE`), whose name is the caller, and all sixteen keep the caller as who proposed. So the run's subject is known already, of what was proposed before too:

- `kernel/credentials`: `runSubjectOf(credentials, caller)`: what the one run of an AI's credential is over, or `null`. 15 lines.
- `kernel/work` (30,719 bytes): `registerMadeOver(work, reader)`, one, filled by the composition root, the reader being `(ctx, by) => Id<string> | null`, the question that a caller's run was over and that this call may see; and `isMadeAbout(work, ctx, { by, project }, about): boolean`, which finds by the project where the call sees it, else by that question. Without a reader it finds by projects alone. 45 lines.
- `app/plane`: the reader, of the first and of who may see a question (`heldAndVisible`). 12 lines. A package of `substrate/` lies below the questions and couldn't judge that by itself, which a column would have needed besides.
- Each of the sixteen: its one filter asks `isMadeAbout`; `norm-binding` moves its from SQL into the filter there is. Some 4 lines each, the words of the contract among them ("runs over ids named": `money`, `time` and `contradiction` have under 40 bytes left). 65 lines.

**G3. `substrate/ties` reads what was taken out by theme alone.** One look, `openThemeProposals`, in the shape of the others (`ProposalsAsked`; `ThemeProposal`; the theme's name beside), over hunches `aside IS NOT NULL` or `ended = 'rejected'`; the contract has room (69,752 bytes). The row has its project already. 60 lines.

**Cases (3):** `kernel/work`, one: by project, by question, by neither, a question the call can't see, and no reader. `kernel/credentials`, a line more in the case of a run opened. `ties`: its case of one set aside has the read too. The sixteen get none: their case of `about` passes as it did. 45 lines.

**All: 240.** *Cost:* `isMadeAbout` asks `RUNS` once a row that no project matched. *Instead of:* a column `question` in sixteen packages, a migration in each, a slot for who may see a question in eight, and nothing found of what was proposed before.

Raised as flaws, since they stand on main: `nc23kf9ca` (analysis-proposals), `nzcs8ydz5` (money), `n2xz2zzgr` (obligations), `nkcdbyckc` (organisations), `naf0jaa38` (time), `n3ma5r8b9` (office-acts), `nwjgjzsbz` (norm-binding), `n3h4ytmfa` (ties, G3 with G2). The eight of `slice/` have `about` on claude/sm-b14-aside-slices alone, not on main: raised once that is there and 3d isn't. It reruns nearly every suite, as any change of `kernel/work`, so it lands once, with something else of that size. **3c lands after or with it.**

## Other gaps

- **G4. An owner without an AI account couldn't find the finds set aside.** Mended in 3a: they stand on the question's page.
- **G5. Port's three kinds.** `openDraftings`, `openActionProposals`, `openComparisons` take no `aside` yet. Whoever lands second adds its row to the table (some 8 lines each). To be agreed with Port.
- **G6. Where a kind can be taken up.** Of the kinds with "none", most have no page for the open ones either; calculations, rules and responses do, in Port's screens, which don't show those set aside yet. Their screens come with their units; the row's way then changes from a sentence to a link.

## Decided, as rulings (technical; for the description)

1. **What was set aside stands at the foot of its own kind, folded, with the open ones' act.** *Why:* `b386fv` asks for a place of its own, and that it be taken up like any other. *Cost:* a page with four kinds has four such lines.
2. **What a reading set aside rests on is read only once a member looks at it again.** *Why:* it may be many legs, each with reads of its own, on every opening of the page. *Cost:* one press more before taking it up.
3. **That the reason may be published is said where that can be so,** and nowhere else: a suggested reading that an AI made or that has something against the claim, and a find against it. *Why:* a case names no other (1235, reading 1), so the sentence would be untrue at a hunch or a step. *Cost:* `12mkqr` says "on whichever page"; Arch is asked to narrow it to a suggested answer and to what exploring found against a claim. Until then nothing waits: 3a says it at both. If Arch keeps the canon's words, one sentence goes into the other fields (6 places).
4. **No reason is said as "No reason is given here",** since one removed for good reads the same. *Cost:* the reader isn't told which.
5. **A dismissal of a held document is shown without a reason,** as nobody is asked for one there. Nothing is added to ask.
6. **A hunch rejected in a theme is set aside, not taken out;** what a placer withdrew stays "Taken out". *Why:* the first was a suggestion, the second a member's own placement.
7. **A find is taken up by being cited,** told where a leg names the same thing on the same side since. *Cost:* a passage of a document counts for the find of that document, whichever passage it is; and one cited before whose leg was changed since is told as cited since. **What was set aside of them stands on the question's page and not in the panel.** *Cost:* a member who works in the panel looks for it beside it.
8. **The project's list is asked for as it opens, some 26 reads and those of the plans (each plan, each earlier run of it),** and keeps nothing. *Cost:* slower than any other page; nothing lags behind who may see it. It isn't refreshed by itself.
9. **It is ordered by kind,** newest or oldest first as each package answers. *Cost:* no list by date.
10. **`ui/projects` names 19 packages more.** *Cost:* its suite, which draws from given readings, runs when one of their contracts changes. *Instead of:* a package of its own, which the canon doesn't have.

## Order, and what lands together

3a first (the piece). 3b and 3d rest on nothing of each other; 3b on 3a's piece; 3c on 3a and 3d. 3a and 3b change `edge/words` and `ui/shell`, which reruns every screen's suite: they land as one pull request, some 715 lines, read package by package. G1 may go ahead in the pull request that lands first with `ui/question` in it (its 2a part does), since until then no suggested reading can be taken up: 40 lines and its case.

| Part | Lines | Rests on |
| --- | --- | --- |
| 3a | 480 | 2a, 2b, and claude/sm-b15-contrary for its 15 lines on 1244 |
| 3b | 235 | 3a's piece |
| 3c | 560 | 3a, 3b (its links), 3d |
| 3d | 240 | parts 1, 2b |

Closes: `n1cejxc5r` (3a), `nyk3dcgc0`, `nn2e1xrf7` (3b), `ntky5p503`, `n43c6npn9` (3c). `ngg4h0a16`, `nfeb54ep1` (`72p2gr`), and those of `ui/settings`, `ui/ai` on other entries aren't this unit's.

**For Arch:** decision 3's sentence of `12mkqr`; `b386fv`, `12mkqr`, `e7r034`, `s58h2s` once built. **For Port:** G5; `/app/standard`, `/app/docket` and `/app/calculation` show those set aside by the same piece, and the list then leads there. **For Bob:** nothing.

## Not checked

Whether a menu of `field` takes a proposal's id as its value as it takes a name. Where `ui/subjects` can open a proposed calculation by an address. No contract was compiled.
