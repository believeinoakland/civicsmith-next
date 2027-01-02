# Item 1229, part 3: the screens of what was set aside. For the blind reader, then the builder

Drawn 29 December 2026 on 1c986d1ec (claude/sm-b15-aside-screens = parts 1, 2a, 2b). Read in code, nothing run. Every op below was looked up in its contract. Asked by `n1cejxc5r`, `nyk3dcgc0`, `nn2e1xrf7` (`b386fv`), `ntky5p503` (`e7r034`), `n43c6npn9` (`12mkqr`), the owed page's "Must act" (`ui/question`, `ui/ai`), items 1228, 1232, 1236. No package `ui/panel` exists: the panel is `ui/ai`'s. `ui/case`, `ui/subjects`, `ui/matter` are Port's.

**One finding first (G1): today nobody can take up an AI's suggested reading on the question's page.** `seen.ts` asks `readVersion` and `strengthOf` by the suggestion's own name; `slice/citing` (`versionNamed`) and `slice/question-reading` find a suggestion by its proposal's id alone, so both answer `version_unknown`, and the act stands only beside legs that were read. If a real version has the same name, that one's legs are shown under the suggestion. `changing.ts:649` already addresses it rightly. Mended in 3a, since the same reads serve one set aside.

## The same on every screen

- **To whom:** every member whom the read answers. No screen judges sight. What the call can't see is in no answer, so nothing says that something was left out, limited or hidden. A list with nothing in it isn't drawn, whatever the cause (but on the project's list, below).
- **Its place:** at the foot of the part where the open ones of that kind stand, one closed line. It stands also where no open one does.
- **A row:** what was suggested; the machine's mark, or "suggested by <member>"; who set it aside and when; the reason in quotes. One taken up since has "Taken up by <member>, <day>" beneath, no act, and isn't counted.
- **The act** is the one that takes up an open one, drawn by the same function, so its refusals, its notice of a court and its words are the same. Who isn't offered the act sees the row without it. A question that was divided shows rows without acts.
- **Refusals:** no new code, no new words. `proposal_unknown` ("no longer waiting for a decision, or is not one you can see"), `suggestion_unknown`, `recommendation_unknown` are true of one that somebody took up a moment before. The shell reads all again after an act, so the row then shows both acts.
- **Couldn't be read:** the line stands, says so, and has no number. More than one page: no number, "There may be more than these", and the ways on.
- **Keyboard and phone:** nothing of its own. It is `fold`, `row`, `act` and `press` of the shell, which open by Enter and by touch and stand one under another on a phone.

## 3a. The piece, and the question's page

**`ui/shell`, `src/kit/lines.ts`, contract section of `row`** (98,690 bytes; at most 1,250 may be added, so two sentences of prose):

```ts
export type SetAsideShown = {
  readonly key: string;
  readonly words: ViewPart;                        // what was suggested
  readonly mark?: ViewPart;                        // the machine's
  readonly by: View | null;                        // null: dismissed before that was kept (intake/review)
  readonly at: Instant | null;
  readonly reason: string | null;
  readonly says?: ViewPart;                        // what else is told of it
  readonly taken?: { readonly by: View; readonly at: Instant };
  readonly act?: ViewPart;                         // not drawn where `taken` is
};
export const setAside: (name: string, all: readonly SetAsideShown[],
  options?: { readonly heading?: Phrase; readonly rest?: ViewPart }) => View | null;
```

`rest` is what says that there is more or that it couldn't be read, with the ways on; where it is given there is no number. With `heading` the rows stand open under that heading (the project's list); without, folded. `null` where there are neither rows nor a `rest`.

Differs from the page's sketch: `by` and `at` may be `null`; `cut` is `rest`; `heading` is new.

| Key `screen.shell.` | Words |
| --- | --- |
| `aside`, `aside-count` | "Set aside" ; "Set aside: {count}" |
| `aside-says` | "These count for nothing. A member can still take one up." |
| `aside-by`, `aside-then` | "Set aside by" ; "Set aside" (no member known) |
| `aside-no-reason` | "No reason is given here." |
| `aside-taken` | "Taken up since by" |

"No reason is given here", and not "none was given": a reason that was expunged reads `null` too (`slice/contradiction`, `operations`, `plan-replies`), and the two can't be told apart.

**`ui/question`.** Four lists, each one read more, `look`, limit 200, by `Onward` (three names more; the held documents have no pages):

| Kind | Read | Where | Act |
| --- | --- | --- | --- |
| Suggested readings | `openSuggestedVersions { question, aside: true, request: null, after, limit }` | foot of "readings" (`accounts.ts`) | `acceptSuggestedVersion`, or `acceptSuggestedForTeam` once refused `opens_to_team`: `takingUp` without its fold for setting aside |
| Hunches | `openHypothesisProposals { …, aside: true }` | foot of the hunches suggested (`hunches.ts`) | `takeUpHypothesis`, `takeUpHypothesisForTeam`: the form of `offeredRow` without the field and act of setting aside |
| Steps | `openStepProposals { …, aside: true }` | foot of the steps suggested (`doing.ts`) | `acceptStep`: `proposedRow` without its last fold |
| Held documents turned down | `dismissedSuggestions { questions: [question] }` | under "suggested" (`waiting.ts`) | `answerSuggestion { suggestion, taken: true }`, "I'll take it from here" |

- **A reading set aside leaves the other readings.** One rule in `seen.ts`, `isSetAside`: `suggested !== null && uptake === null && state === "rejected"`. Such a one is left out of `versionsOf`'s items for: the list, "Rejected or hidden: {count}", the choice of the reading shown, the choice to compare with, `claimSides`. A version that a member wrote and rejected stays where it is.
- **Its row:** its name, description and claim, and "It rests on this many things: {count}" (from `proposal.legs`). What it rests on is read only once a member presses **"Look at it again"** (`screen.question.aside-look`): one `readVersion` by the proposal's id, `memory.again: string | null`. Its legs and the act stand under the row, drawn by `suggestedShown`; the act isn't there while the legs couldn't be read, as with an open one.
- **G1:** `addressOf(one)` in `seen.ts`: `one.suggested?.uptake === null ? one.suggested.proposal : one.name`, used wherever a version is asked for or a menu has its value (`suggestedVersions`, `versions`, `claimSides`, `readings.ts`, `comparing`; `Shown.version`). Beware: `called(version)` must go on showing the name. So `Shown` keeps `version` as the address, and what is shown is `account.name`.
- **That a reason may be published** is said already where it is true: at the reason of a reading with a leg that cuts against (`screen.question.reject-published`, 2a). Not at hunches, steps and held documents (decision 3).
- **Steps:** a step of the plan that was set aside stays among the steps, by its own rule. Only a *suggested* step that was declined is here. "Decline it" stays the act's word; the row says "Set aside by".
- `courtOver(acceptSuggestedVersion)` stands also where only one set aside waits. None of this is read in a signing: `ui/signing` and `ui/case` don't draw this page.

**Lines:** ui/shell 55, edge/words 20, seen 60, accounts 90, hunches 45, doing 35, waiting 35, readings/ops/CLAUDE.md 20, tests 90. **450.**

**Cases (3):**
1. `ui/shell`: nothing given is nothing drawn; one open and one taken up count as one and only the first has its act; with `rest`, no number.
2. `ui/question`: a reading set aside is in its own place with its act and in neither the count of rejected ones, the choice nor the comparison, while a member's rejected version is still in all three; hunch, step and held document each with the act of its kind; one taken up since without. One case, four rows in a table.
3. `ui/question`: a suggested reading is asked for by its proposal's id, and a version of the same name by its name (G1; fails today).

## 3b. Document, conflict, declared bias, theme, the assistant's panel

| Screen | Read | Where, what | Act | Lines |
| --- | --- | --- | --- | --- |
| Document (`mending.ts`) | `openReadingProposals { document, aside: true, request: null, … }`, named by `withSubjects` as the open ones; list name `proposalsAside` | under "Proposed readings": `whatIsRead` | `acceptReading` | 45 |
| Conflict (`settling.ts`) | none: `readCandidate` answers `setAside` with each candidate | under what is recommended, in "how they differ": each respect with its reason. The same tick field `accept-<proposal>`; `respectsGiven` and `takingOpensToo` go over `recommended` and `setAside` alike. While the conflict is undecided ticks are there; after, the rows stand in "Where the matter stands", without | `sayHowTheyDiffer`, as today | 50 |
| Declared bias (`bias-policy.ts`) | `openStatementProposals { aside: true, request: null, … }`, in the policy view | under "Proposals waiting": title, source, how many statements | the press "Take it up", which begins the set with the proposal; saving takes it up. Not while another set is being written | 35 |
| A theme (`themes.ts` of ui/projects) | none: `readTheme.takenOut` | a hunch that a member rejected leaves "Taken out" for "Set aside", under the hunches. "Taken out" keeps what its placer withdrew, and its sentence loses "and the hunches a member rejected". One taken up since is shown now, with both acts (`stillOut` goes for these) | `acceptThemeProposal`, "It belongs" | 45 |
| The assistant's panel (`finds.ts`, `panel.ts`) | `finds { aside: true }`, asked today; and `readQuestion` of the question, asked anew | below the finds: the reason (`Find.setAside.reason`); "Cited since by <member>, <day>" where the question holds the thing found, on the side the find bears, by a leg later than the setting aside; it isn't counted then | none. In place of it: "To use one, cite what was found on the question's page." The notice at the reason of a find against stands (2a) | 55 |

`aside-says` stands over each; in the panel it is the panel's own sentence. A document's readings are the whole team's: the page says nothing of projects. Words: 6 keys. **Lines with tests: 310.**

**Cases (5, one a screen; the theme's turns round the one there):** document: one set aside stands apart with `accept_reading`, one taken up without. Conflict: a respect ticked on one set aside is sent with that proposal in `accepted`. Bias: "Take it up" on one set aside begins the set with its proposal. Theme: a rejected hunch is under "Set aside" with its act, a withdrawn membership under "Taken out" with none. Panel: the reason is read; one cited after it was set aside says so and isn't counted, one cited before does not.

## 3c. The project's list

**Screen `setAside` of `ui/projects`, `/app/project-aside/<project>`,** id `project-aside`, title "What was set aside", beneath: "Suggestions that members set aside in this project, to look back at. Nothing here counts for the project." It opens no kind of thing. One link on the project's page beside "at a glance", without a number (that would be all its reads); it isn't there where the page is closed to the reader. Whoever may not read the project gets here the refusal that the project's page gives, and no kinds.

**It asks** `stances { project, states: null, limit: 199 }`, then every kind of the table. `about` = the project and those questions. Beyond 199 questions the member turns to the next, "There are more questions" (one `turning`, for the whole page).

**It shows** a heading a kind that has any, in the order of the table, rows by the shell's piece with `heading`; 50 a kind, then "Next". A number at a heading only where the kind came whole. Each row's `act` is a link **"Open it where it stands"**; where no page takes up that kind yet: "No page takes this kind up yet." One that was taken up has neither.
**Where every kind was read and none has any:** "Nothing was set aside in this project." **Where one couldn't be read:** "Couldn't be read: <kinds>", and then never the sentence before. What a read says of others withheld (`optionProposals.withheld`) isn't told.

It takes nothing up, so it refuses nothing.

| Kind | Read, and by what | Its words | Leads to |
| --- | --- | --- | --- |
| Suggested readings | `openSuggestedVersions`, `about`, `question: null` | name, claim | the question |
| Hunches | `openHypothesisProposals`, same | statement | the question |
| Steps | `openStepProposals`, same | the work, or "Refer to a step there is" | the question |
| What exploring found | `finds { questions, aside: true }`; not asked without a question | the thing found, how it bears | the question. No number; "Cited since" isn't told here |
| Held documents | `dismissedSuggestions { questions }`, same | the document, why it was suggested | the question |
| Conflicts | `openRecommendations`, `about` | respects with reasons | `/app/contradiction/<candidate>/<project>` |
| Placements in a theme | **missing: G3** | document, theme | `/app/themes/<theme>` |
| Parts of a document to read | `openReadingProposals { document: null }`, `about` | the first words quoted, the document | the document |
| Calculations and tables | `openAnalysisProposals`, `about` | what is proposed, by its kind | none on main that opens one by its id |
| Figures | `openMoneyProposals`, `about` | the figure as printed and the document, or the reason of an inclusion | the document; `/app/money/<set>` |
| Dates and events | `openTimeProposals`, `about` | kind, day, document | none |
| Duties and powers | `openObligationsProposals`, `about` | the clause | none |
| People, offices, lines | `openOrganisationsProposals`, `about` | the name, or role | none |
| Rules | `proposals { project: null, about, state: "set_aside" }` of norm-binding (`setAside`, `taken` of its own shape) | citation, or kind with why | `/app/standard/<norm>` where it names one |
| What an office said | `openOfficeActsProposals`, `about` | the words quoted | the document |
| Statements of bias | `openStatementProposals`, `about` | title, source | `/app/bias/<project>` |
| Follows | `openFollowProposals`, `about` | why | none |
| Watches, requests, sweeps | `openStandingProposals`, `about` | document or title, why | none |
| Public registers | `openRegisterProposals`, `about` | why | none |
| Guides; wizard scripts | `openGuideProposals`; `openScriptProposals`, `about` | what it is for; name | none |
| Theories for counsel | `openTheories`, `about` | what it says | none |
| Responses to a case | `openSuggestedResponses`, `about` | the document, why | `/app/docket/<case>` |
| Options of a plan | `plans { project, about: null, state: null }`, of each `optionProposals { run: null }`, of each its earlier `runs`; those with `aside` | summary | none |
| Watches an owner declined | `proposedWatches { project, aside: true }` (`declined`, `taken`) | document, address | the document, whose page has `watchDocument` |
| Drafts of a case, dates of an action, comparisons | Port's, not built: G5 | | |

One table in `src/aside-kinds.ts`, a row a kind: heading, ask, `rows(answer) → SetAsideShown[]`, what of it is named. Documents and labels by `namesOf` of `project-seen.ts`, the first 100 of a page; one not known is said by its kind. What the builder must do: `ui/interface/src/screens.ts` (two lines), `package-keys`, `contract.ts`, `CLAUDE.md`, 19 packages more in `package.json` and `tsconfig.json`, types alone.

**Lines:** aside.ts 120, aside-kinds.ts 260, project-seen/project/ops/contract 60, words 45, tests 75. **560.** (The page guessed 260 with the theme: too few.)

**Cases (2):** two kinds, one with one open and one taken up, one that has more: rows with who, when, why and the way, a number at the first alone. One kind refused and the rest empty: it is named, and "nothing was set aside" isn't said; all empty: it is.

## 3d. Beneath (the list isn't true without it)

**G2. A run over a question isn't kept.** `12mkqr` lists what was suggested "in the project or on one of its questions". A run is over a question, a project or the record; `substrate/` `analysis-proposals`, `money`, `obligations`, `organisations`, `time`, `office-acts`, `norm-binding` and `ties` keep a project alone, and answer nothing by a question. So a date that the assistant suggested in work on one of the project's questions, and a member set aside, would be in no list, and "Nothing was set aside" could be false. Each needs one column (`question`, written from `ctx.run.context`), and `about` that finds by it, a question that the call may not see finding nothing. Who sees a proposal doesn't change. The same in `slice/guides` and `slice/wizard-scripts`.
**G3. `substrate/ties` reads what was taken out by theme alone.** One look, `openThemeProposals`, in the shape of the others (`ProposalsAsked`; `ThemeProposal`; the theme's name beside), over the rows `aside IS NOT NULL` or `ended = 'rejected'`; the contract has room (69,752 bytes). The row has its project already.
**Lines:** ten packages at some 20, ties 60 more. **260.** One case each, of a proposal in a run over a question: found by that question, and by nobody who can't see it; ties: its one case has the read too.
This is a flaw in what part 1 and 2b built, not an addition of the screens; a flaw notice on each read is owed by whoever builds it (none raised by me). It reruns nearly every suite, so it lands with the next change of `substrate/`, not alone. **3c lands after or with it.**

## Other gaps

- **G4. An owner without an AI account can't find the finds set aside.** `suggestedAgainst` counts them (1234), and `ui/case` leads to the question's page; but a find is shown in the assistant's panel alone, which isn't there for a member whom no account reaches. Small addition in 3a, taken in: `ui/question` shows finds set aside too, by `finds { questions: [question], aside: true }`, rows as the panel's, no act (30 lines, in none of the counts above). *Cost:* a member with the panel can read the same find twice. *Instead of:* `ui/case` naming them, which needs another read of `slice/citing`, whose contract has 800 bytes left.
- **G5. Port's three kinds.** `openDraftings`, `openActionProposals`, `openComparisons` take no `aside` yet. Whoever lands second adds its row to the table (some 8 lines each). To be agreed with Port.
- **G6. Where a kind can be taken up.** Of the kinds with "none", no page offers the open ones either. Their screens come with their units; the row's way then changes from a sentence to a link.

## Decided, as rulings (technical; for the description)

1. **What was set aside stands at the foot of its own kind, folded, with the open ones' act.** *Why:* `b386fv` asks for a place of its own, and that it be taken up like any other. *Cost:* a page with four kinds has four such lines.
2. **What a reading set aside rests on is read only once a member looks at it again.** *Why:* it may be many legs, each with reads of its own, on every opening of the page. *Cost:* one press more before taking it up.
3. **That the reason may be published is said where that can be so,** and nowhere else: a suggested reading with something against the claim, and a find against it. *Why:* a case names no other (1235, reading 1), so the sentence would be untrue at a hunch or a step. *Cost:* `12mkqr` says "on whichever page"; Arch is asked to narrow it to what can be named in a case. If Arch keeps it, one sentence goes into the fields of 3a and 3b (6 places).
4. **No reason is said as "No reason is given here",** since one removed for good reads the same. *Cost:* the reader isn't told which.
5. **A dismissal of a held document is shown without a reason,** as nobody is asked for one there. Nothing is added to ask.
6. **A hunch rejected in a theme is set aside, not taken out;** what a placer withdrew stays "Taken out". *Why:* the first was a suggestion, the second a member's own placement.
7. **A find is taken up by being cited,** told where a leg names the same thing on the same side since. *Cost:* a passage of a document counts for the find of that document, whichever passage it is.
8. **The project's list is asked for as it opens, some 26 reads and those of the plans,** and keeps nothing. *Cost:* slower than any other page; nothing lags behind who may see it. It isn't refreshed by itself.
9. **It is ordered by kind,** newest or oldest first as each package answers. *Cost:* no list by date.
10. **`ui/projects` names 19 packages more.** *Cost:* its suite, which draws from given readings, runs when one of their contracts changes. *Instead of:* a package of its own, which the canon doesn't have.

## Order, and what lands together

3a first (the piece). 3b and 3d rest on nothing of each other; 3b on 3a's piece; 3c on 3a and 3d. 3a and 3b change `edge/words` and `ui/shell`, which reruns every screen's suite: they land as one pull request, 790 lines, read package by package. G1 may go ahead in the pull request that lands first with `ui/question` in it (its 2a part does), since until then no suggested reading can be taken up: 40 lines and its case.

| Part | Lines | Rests on |
| --- | --- | --- |
| 3a | 480 with G4 | 2a, 2b |
| 3b | 310 | 3a's piece |
| 3c | 560 | 3a, 3d |
| 3d | 260 | parts 1, 2b |

Closes: `n1cejxc5r` (3a), `nyk3dcgc0`, `nn2e1xrf7` (3b), `ntky5p503`, `n43c6npn9` (3c). `ngg4h0a16`, `nfeb54ep1` (`72p2gr`), and those of `ui/settings`, `ui/ai` on other entries aren't this unit's.

**For Arch:** decision 3's sentence of `12mkqr`; `b386fv`, `12mkqr`, `e7r034`, `s58h2s` once built. **For Port:** G4, G5. **For Bob:** nothing.

## Not checked

That a leg's `at` moves when somebody only changes its note: then "Cited since" could be said of one cited before (it says "who cited it, or changed it last"). Whether a menu of `field` takes a proposal's id as its value as it takes a name. Where `ui/subjects` can open a proposed calculation by an address. No contract was compiled.
