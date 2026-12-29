# `set-aside`: a suggestion that was set aside stays visible in the project, apart, and can be taken up later

Item 1229, of Bob's item [1228](../../../../harvest/rulings/1228.md) (`b386fv`, `q0306b`, `cg6zej`, `2jr8tk`). A design: nothing of it is built. The contract of `kernel/work` stands in [`set-aside-work.diff`](../../contracts/set-aside-work.diff), type-checked by applying it with a parser behind it.

Of the six readings of 1228, Bob has answered two (29 December 2026, in the viewer): 1, it holds for every kind of suggestion, an AI's or a member's; and 2, the published ratio still counts one set aside. His reason for the first says what the place is for: "a list of project notes that can be referred back to and reconsidered at a later point in the investigation". Readings 3 to 6 wait; what hangs on one of them is marked **[3]** to **[6]**, and isn't built before he answers.

## The shape

One proposal, one way:

| It stands | A member's act | Then |
| --- | --- | --- |
| open | takes it up | taken up, for good |
| open | sets it aside | set aside, with who, when and why |
| set aside | takes it up, by the same accepting act | taken up; that it had been set aside, with who, when and why, stays kept **[5]** |
| set aside | sets it aside | refused as one not held: the first setting aside stays |
| taken up | either | refused as one not held |

- **Taking up later is the accepting act itself.** There is no new act, no new code, and nothing that puts one back among the open. Every package's act only stops refusing it.
- **It is judged anew** as it is taken up, by all that an open one is judged by. What it rests on may have changed, been withdrawn or be decided by hand since: the act then refuses with the code it has for that today. It stays in its place, where whoever sees it may still read it.
- **Expunged, or out of the caller's sight** (a document made limited, a project hidden, a member who left it): neither shown, counted nor taken up, alike an id that names nothing. The row and who decided stay kept as now.
- **Two at once.** Two who take it up: the first written holds, the other is refused as now. One sets it aside as another takes it up: the taking up holds, whichever came first, since anyone may take up what another set aside.
- **What was set aside before this change** is found as it is: every package has kept what was proposed, who, when and why. No row is converted.

`kernel/work` gives the packages: the rule (the table above), `ProposalsAsked` with `parseProposalsAsked`, `SetAside`, and `OpenProposal.aside`. So **each package's one read of open proposals answers those set aside too**, asked with `aside: true`, by the same sight and pages, never the two together. `about` narrows a read to projects and questions named, by which the project's list is gathered. The old parser goes on refusing both words, so a package that hasn't changed yet can't answer open ones as set aside.

## The packages

"Shared": the row keeps the member and instant of either decision in the same columns. It needs a column `aside` (who, when, why), written only as one set aside is taken up **[5]**; where rows are only added to, a table beside. "Apart": the row keeps both already, and nothing is added. What refuses is the accepting act in all of them. Lines are guesses, tests among them. Every row's taking up waits for **[5]** if both acts couldn't be kept; the reading is free.

| Package | Keeps | Reads out today | Changes | Lines |
| --- | --- | --- | --- | --- |
| `kernel/work` | nothing | | the diff, a parser, `CLAUDE.md` | 90 |
| `substrate/analysis-proposals` | apart | nothing | read, act | 50 |
| `substrate/money` | apart | nothing | read, act; contract at 99,998 bytes, shortened first | 60 |
| `substrate/norm-binding` | apart | `proposals` by `set_aside`, `readProposal` with who, when, why | the act alone, and `ProposalAside` no longer of it | 35 |
| `substrate/obligations` | apart | nothing | read, act; the project of a run, for `about` | 60 |
| `substrate/office-acts` | apart | nothing | read, act | 45 |
| `substrate/organisations` | apart | nothing | read, act; an uptake that made nothing goes back to where it stood; the project of a run | 65 |
| `substrate/time` | apart | nothing | read, act; the project of a run; contract at 99,993, shortened first | 65 |
| `substrate/ties` | shared, in the placement | `readTheme.takenOut`, with who, when, why | its id told, the act, both kept; a hunch set aside gives way to one that stands; not proposed there again, as built **[6]** | 70 |
| `intake/interpretation` | shared | nothing | read, act, column; contract at 99,631 | 70 |
| `slice/citing` | apart (`suggested_version`) | `versionsOf`, as `rejected` | read, act, the read before signing below | 150 |
| `slice/question-keeping` | the history's line: who, when | who, when | `HeldVersion.suggested.aside`, since the row goes once taken up **[5]** | 25 |
| `slice/understanding` | apart (its list of decisions) | `readHypothesisProposal` | read, act; its table gets the row: set aside, as a call sees it, leads to taken up, for a hidden project apart too | 70 |
| `slice/steps` | shared | nothing | read, act, column. A step set aside keeps its own rules | 65 |
| `slice/bias` | apart | nothing | read, act | 45 |
| `slice/contradiction`, `slice/contradiction-acts` | apart (the acts on the candidate) | nothing | read, a respect taken from one set aside, told apart on the candidate; contract of the first at 99,991, shortened first | 90 |
| `slice/counsel-packets` | apart | nothing | read, one move of its table | 45 |
| `slice/docket-inbox` | shared, only added to | nothing | read of those decided, act, table | 80 |
| `slice/following` | shared | nothing | read of those decided, act, column | 65 |
| `slice/guides` | apart | nothing | read, act | 40 |
| `slice/plan-replies` | shared | `became: "set_aside"`, without who, when or why | that said, one move of its table, column | 55 |
| `slice/register-imports` | shared, JSON | nothing | read, act with its claim, both in the JSON. A search stays seen by its asker alone | 60 |
| `slice/sweeps` | apart | nothing | read, act | 40 |
| `slice/wizard-scripts` | shared, only added to | nothing | read, act, table | 65 |
| `slice/assistant` (finds) | apart | who and when, in the same list | the reason answered; the words "offered to nobody again". Nothing refuses using one later: a member cites what was found, as ever | 30 |
| `slice/plans`, `slice/operations`, `slice/standing-acts` | no proposal | | nothing: they keep how one was taken up, and the package that held it keeps both acts | 0 |
| `edge/words` | | | some 20 sentences that say "for good" or "never taken up", with each package | 40 |

**What counts or rests on one by mistake:** nothing found below the screens. Bounds, notices and what is owed go by the open ones alone. On `ui/question` a set-aside answer is counted among "rejected or hidden", and stands in the menu of readings to compare; both end. Setting aside is no longer terminal: the acts that say so become `reversible`.

**Port #33's packages** do the same after `kernel/work` is on main, and nothing of theirs breaks before: `slice/action-dates` (shared; act, read, 65), `slice/case-drafts` (shared, moved to a table of those decided; 70), `slice/determinations` (a comparison set aside may be drawn on by a determination; a read; 50), `slice/action` (holds none itself: nothing, likely). A proposal of `slice/filings` is a sentence pointed out, resolved with a reason: it keeps its own rules.

## Before signing

One look in `slice/citing`, called by `ui/case` itself. `slice/case-checks` and `slice/case-check-forms` need nothing: it holds up no signature, asks for no reason, and the case neither says nor keeps anything of it, so no check has anything to judge.

```ts
export type SuggestedAgainst = {
  readonly question: QuestionId;
  /** Each thing that an AI's open suggestion lays against its claim and nobody has connected to the question. */
  readonly open: readonly {
    readonly proposal: WorkProposalId;
    readonly claim: string | null; // the suggestion's own claim; null: the question's
    readonly rests: LegTarget; // the document and the place
    readonly note: string | null;
    readonly at: Instant;
  }[];
  readonly more: boolean; // over 200, of what the caller sees
  readonly setAside: number; // how many such suggestions were set aside
};
/** Takes 1 to 20 questions. */
export const suggestedAgainst: Op<{ readonly questions: readonly string[] }, readonly SuggestedAgainst[], ArgumentsMalformed, "look">;
```

- **Which:** a suggested answer of an AI's with a leg `cuts_against` whose thing the question doesn't hold, in no version of it nor withdrawn: that is evidence, shown apart already. `setAside` counts suggestions, not legs, by the same rule **[3]**.
- **Sight:** a question the call can't see is left out of the answer, as one that doesn't exist. A suggestion of which it can't see everything is in neither the list nor the number, and nothing tells that one was left out.
- **`claim`:** a suggested answer may claim something else than the case does, so what counts against it may speak for the case. The screen says against what.
- **Port's:** `ui/case` shows the list marked as the AI's, with the way to connect one; the number, with a link to the project's list of what was set aside; and nothing in the case **[4]**.
- `open` hangs on no reading: item [1227](../../../../harvest/rulings/1227.md).

## The screens

**One piece in `ui/shell`**, `setAside`, beside `fold` and `row`, of which it is made. So keyboard and phone are as everywhere: one line, closed, opened by Enter or a touch, its rows one under another on a phone.

```ts
export type SetAsideShown = {
  readonly key: string;
  readonly words: ViewPart; // what was suggested
  readonly mark?: ViewPart; // the machine's, or none
  readonly by: View;
  readonly at: Instant;
  readonly reason: string | null;
  readonly says?: ViewPart; // what it rests on
  readonly takeUp?: ViewPart; // the act or form that takes up an open one
};
export const setAside: (name: string, given: readonly SetAsideShown[], options?: { readonly cut?: ViewPart }) => View | null;
```

It says "Set aside (3)", without a number where more pages follow; "These count for nothing here. You can still take one up."; and on each row "Set aside by ana, 3 March: 'not the bridge we meant'", or "no reason given". `null` where there is none. The contract has 98,690 bytes, so the item is short.

**Where one is taken up:** at the foot of the list where the open ones of its kind stand, with the same act or form.

| Screen | What | Lines |
| --- | --- | --- |
| `ui/shell` | the piece, five words | 80 |
| `ui/question` | suggested answers, out of the rejected and hidden ones, their count and the menu to compare; hunches; proposed steps | 170 |
| `ui/document` | readings proposed; on a conflict, recommendations | 80 |
| `ui/settings` | statements read from a policy | 40 |
| `ui/ai` | finds, out of the one list, with the reason; no act, as one is used by citing it | 30 |
| `ui/projects` | a theme's set-aside hunches, out of "Taken out"; and the project's list | 260 |
| `ui/interface` | the list's screen named | 5 |
| Port's: `ui/subjects` (calculations, figures of a trail, norms), `ui/case` (draftings, responses), `ui/matter` (comparisons) | the same piece | 150 |

**The project's list, a screen of `ui/projects`,** "Set aside", linked from the project's page and from the ceremony: the notes of what the project once put aside, to come back to. It asks each receiving package's read with `aside` and `about` (the project, and up to 199 of the questions it draws on, more by pages), and shows them by kind, each row by the same piece with a link to where it is taken up. It takes nothing up itself, or it would need the form of every kind. So a kind that has no screen yet for its open ones either (follows, sweeps, guides, theories, options of a plan, register searches, duties, dates, organisations) is still seen in the project; taking one of these up comes with the screen of its kind.

What was made in no run over a project and on no question, such as a reading of a document, is the whole team's: it stands on its own page, and in no project's list.

## The order

| | What | Hangs on | Lines |
| --- | --- | --- | --- |
| 1 | `kernel/work` with `intake/interpretation` and the eight of `substrate/`, and their words: one pull request, one commit a package, the reading before the taking up | the taking up on **[5]**; `ties` on **[6]** for what stays as it is | 650 |
| 2 | the packages of `slice/`, and `suggestedAgainst` | the same **[5]**; its number on **[3]** | 1,000 |
| 3 | `ui/shell`, the screens, the project's list | the act on a row on **[5]** | 670 |
| Port | its packages after 1, its screens after 3 | **[3]**, **[4]** for the ceremony | 400 |

Free now, so written first: `kernel/work` but for one clause of its rule ("that it had been set aside … stays kept"), every package's reading, the open half of `suggestedAgainst`, the piece, the places on the screens, and the project's list. Only the taking up, the number before signing and the ceremony wait.

`kernel/work` and what is lowest above it go in one pull request because each of them alone runs nearly every suite; so it lands once, after 1221, and once **[5]** is answered. The three may be written at once, on branches stacked in this order. If Bob answers **[5]** with no, the clause and the columns go and nothing else changes.

**Risk.** 1: a package that forgets `aside` answers open ones as set aside; so the compiler asks for it only where the new parser is used, and the package's one case shows it. The four contracts at their limit. 2: `slice/understanding` and `slice/register-imports`, whose decisions are for sides, or under a claim. 3: small.

**Cases,** the least that prove each thing:

- `kernel/work`: one, of `aside` and `about` left out, stated and malformed, and that the old parser refuses them.
- Each receiving package: its case that one set aside can't be taken up is turned round. Set aside, it leaves the open ones and stands in the others with who, when and why; not to a member who can't see what it names; taken up, it stands in neither, and both acts are kept **[5]**. Where a column is added, the same case. No package gets a second one but `slice/understanding`, for a hidden project, and `slice/citing`.
- `suggestedAgainst`: one, with a suggestion open, one set aside, one whose thing is connected, and one the caller can't see.
- `ui/shell`: one. Each screen: one, that it stands in its place alone, with the act. The project's list: one, with two kinds.

## Notices on `kernel/work`

Goes in: `n2qxdsb3z` (this), and `nvxf2fsdx` (`eg4sh8`): a proposed determination is agreed to as it stands, by its own package's refusal of the other two uptakes, which one sentence at `judgeUptake` says. A third kind of uptake isn't added: no package proposes one yet. Asks nothing of the package: `n3qqe4dcd` and `nnyernaw7` (who has the work asked for, which its contract leaves to the route, built by 1239), and `nd8q50g4p` (pages read by two AIs).
