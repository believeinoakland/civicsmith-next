# "Not known" told as "no", and the rest of the walk

Read on 31 December 2026: `claude/br-walk-joint` at d1297fee, `claude/br-case`, Port B's `sm-b22-money` and `sm-b22-replies` with their notes. No code, no test. Paths are under `packages/`; words = `edge/words/src/words/`; "on money", "on replies" = on that branch.

## 1. What a package answers

**The canon has the rule already:** a "no" always says which kind it is (`wwwc20`), "could not read" isn't "none" (`9yzbj1`), absence at one level is none at the next (`5bp3ng`). No change of the canon is needed.

**The shape is there too, in three forms, by what is asked:**

| Asked | Form | Stands in |
|---|---|---|
| What is there? (a list, a search) | beside the items `found: "some" \| "none" \| "not_looked"` and `whole: boolean`; `none` only where something was looked in | `LevelTold` and `allSearched`, slice/find `contract.ts:745`, `:728`; like it `InterpretStands`, intake/interpretation `:597` |
| Is it so? | `boolean \| null`; `null`: it can't be told | `inText` of obligations, time, people; `isPublic`, obligations `src/fields.ts:234` |
| How does it stand? | an arm `undetermined` with `why`, one code for each reason | `HolderAt`; `ReadingsRelated` on money (`why`) |

**The convention, in three sentences.** (1) `none`, `no` and `two` are answered only where somebody looked, or a member said so. (2) Every other case has its own arm or code. No two causes share a code, so the compiler asks for a word for each, since `edge/words` is typed by the codes. (3) Where a package beneath can't know whether anybody looked, it doesn't guess: its contract says what it lists ("matched", "recorded"), and the screen's empty sentence says that and no more.

**Where it lives:** in each package's own contract, beside the op. No shared type: one in the kernel, or in `ui/shell`, whose contract is at its limit of size, would make suites due and prove nothing, since these are plain fields. The three sentences go into `docs/engineering/slices/contracts/RULES.md` as rule 8. No check, gate or tool.

**Smallest change.** Most places need words alone. Only one contract still open needs a new code: `found/rule-questions` (row 1). `money-sums` and `organisations` get theirs on money. For E1 the contract stays: `substrate/entities` can't know whether names were looked for, since that is `intake/interpretation`'s, above it. So words do it, as Port B's paper (`b22-walk2`, D) has it. `ui/document`, which reads both, tells it exactly since the joint (`src/naming.ts:307`).

## 2. The places

How it was searched: the empty answers and codes of the contracts in substrate, slice and intake, then the empty sentences in `edge/words` and the code that draws them. Likely ones were read, not each of the hundreds to its end. "New" = no finding or notice has it; seen in the code alone, never on a screen.

**Met by the joint:** D27 (`numbered_only`), E2, E21's reason, F16, D30, F18, F19, E22, E7, E28.

### Ours (12)

| # | Place | Says today | True | W |
|---|---|---|---|---|
| 1 | found/rule-questions `src/passages.ts:49` | "this isn't the kind of document" | nobody has pointed at the words that show its kind (G1) | 3 |
| 2 | ui/matter `src/plan-seen.ts:416`; words `plan-screens:283` | "There is no open or concluded question here" | none that the project draws on; some were asked here (G7) | 2 |
| 3 | ui/matter `src/plan-going.ts:391` | "Nothing with a date is ahead." | the line leaves out an option's own dates (G9) | 3 |
| 4 | ui/matter `src/answer-shown.ts:97` | "YES" in a box under "Not known" | what it would read if the rest were sure (G2) | 3 |
| 5 | ui/matter `src/plan-dates.ts:102` (word shared with ui/action `src/dating.ts:234`) | "Your team's record holds no event of whoever this action goes to." | none that you can see: `eventsFor` leaves out the others. New | 3 |
| 6 | ui/settings `src/bias.ts:217`, `:218` | "No lens is in force for this project. A case published now says that none was declared." | you can see none (B19) | 3 |
| 7 | ui/settings `src/bias-writing.ts:403` | "No document your team holds has these words." | nothing found in what was searched: `tally` and lanes not searched are never read. New | 2 |
| 8 | words `codes/slice-bias.ts:97` (`neither`) | "it says nothing of how to read a source" | none of the words that Civicsmith knows was found (B6) | 3 |
| 9 | ui/settings `src/offices.ts:140`, ui/entry `src/offices.ts:181` | "the record of it has no certain dates" | who began and when; no end is stated (A11) | 3 |
| 10 | ui/entry `src/setup.ts:773` | "Optional" for a part that is done | what this page saved is all it asks; `hostingHolder` (kernel/members `:970`) has the answer (A15) | 3 |
| 11 | ui/projects `src/project-questions.ts:92`, `src/projects.ts:155` | "No questions yet"; "Questions: 0" | none that it draws on (D4) | 3 |
| 12 | ui/document `src/tied.ts:217` | "The record has found no connection to another document." | where names were never looked for, nobody looked: say so, as `naming.ts` does. New | 3 |

To look at while there, not counted: ui/projects `src/project-ground.ts:142` ("neither your team nor this project has declared a bias"), if an outsider can open that page; `src/project-cases.ts:92` ("No case has been begun" above "something is withheld"); words `codes/kernel-members.ts:40` ("Withdrawn", where nobody withdrew: A7).

### Port B's (10)

| # | Place | Says today | True | W | Where it stands |
|---|---|---|---|---|---|
| 13 | money-sums `src/questions.ts:173` | "two" | nobody said (F4) | 1 | on money; the screen is still to do |
| 14 | slice/action-dates `src/basis.ts`, `src/stands.ts` | overdue by a day that the paper cited doesn't give | undetermined | 1 | after the joint (br-walk-words `left.md` 12) |
| 15 | slice/action-dates items | "no reply is recorded" where one is (G17) | a reply came, late | 1 | on replies |
| 16 | words `codes/substrate-money-sums.ts:68` | "no amount committed is recorded" | none tied to this award (F8) | 2 | on money |
| 17 | ui/subjects `src/standard.ts:1011` | "No link to another rule is recorded." | a court's link isn't asked for (E23) | 2 | on money |
| 18 | ui/subjects `src/acts-cells.ts:123` | "Overdue" alone in a table's cell | the day passed and nothing recorded meets it. On the duty's own page a sentence says so; here none does. The word is the canon's (`ttasb2`). New | 2 | open: tell Port B |
| 19 | ui/subjects `src/people-rows.ts:265` | "named in no document you can see" | matched to none yet (E1) | 3 | b22-walk2, D |
| 20 | ui/subjects `src/person-says.ts:366` | "No other document ... has one of these names in what was read of it" | none among those searched for names (E1) | 3 | b22-walk2, D |
| 21 | organisations `src/structure.ts`, `HolderAt` | `line_undetermined` for an open end | `end_unstated`, with who began (A11) | 3 | on money |
| 22 | ui/question `src/second-look.ts:193` | "No finding is known to need a second look." | newer copies aren't told of here | 3 | on replies |

### The frozen AI packages

None found in their contracts, and they are left as they are. What an AI is *told* has two, which wait for the exchange: `person_facts_of` in people `src/model-uses.ts:22` says nothing of `inText`; "documents that name an entity" in entities `src/model-uses.ts:68` doesn't say that names may never have been looked for.

### On claude/br-case (2)

| # | Place | Says today | True | W |
|---|---|---|---|---|
| 23 | slice/case-facts `src/says.ts:155`, `:197`, `:199` | "Needed to tell: the signed contract", in a published case too | it was brought and doesn't tell surely (G4) | 3 |
| 24 | slice/case-document, a calculation's period (`nz6r2mh1j`) | a period beside a total | rows may lie outside it, or have no known day | 1 |

**24 places: ours 12, Port B's 10, the case's 2.** Weight 1: 13, 14, 15, 24.

## 3. The rest of the walk

**Changed since the task was written:** Bob answered about the wizards on 31 December, 23:04 (item 1354, "As recommended."), and **Port B builds `ui/wizards`** as its unit "guides", after replies. So five screens are left to us.

**Whose the rest is.** Port B: E1, E3 to E26 and what of E28, E29, E33 and E34 is `ui/subjects`' (b22-walk2, two pieces), E21's screen for an organization's sector, `n70eaewx1`, `ngr6pbg2n`, and `ne0ck4bea` for B1, which its notes leave open without a unit: **ask it.** Item 1349 takes B18.

**How they land.** Three branches side by side, read, then **one joint**, so that `edge/words` and each screen run once. Main is taken in after money: offices and rule days need its `end_unstated` and its "from ... until" words.

### Landing 1: ui/matter (weight 2 first)

About 200 lines. Suites: ui/matter, edge/words. No contract beneath changes, and `claude/br-case` changes only `carrying.ts`, `cures.ts` and `matter.test.ts` there, so nothing waits.

- `nqwy390sa`, all four:
  - **G7, weight 2:** `askChoosing` asks `how: "asked_in"` too, each question once, and says which the project doesn't draw on yet. The empty sentence: "No question was asked here or is drawn on, and no act is set beside a rule."
  - **G19, weight 2:** `/app/action-plan` without a project says that there is none that you can see; links to the lists on both screens.
  - G8: `plan-seen.ts:479` asks for `["duty", "prohibition"]`.
  - G9: the sentence says which dates the line holds, and that those of an option not begun stand at the option.
- `ncxmcpcwh`, two of five: G2 ("If the rest were sure, it would read:", above the box) and G5's words ("only a copy fetched from the public body's own site counts here", true until item 1348 is built).
- `rule.ts:80-90`: a rule's days as "from ... until ..." (Port B's `notice-ui-matter.md`). Row 5.

### Landing 2: ui/settings with ui/entry

Together, since they share the invitation, the offices and their words. About 560 lines. Suites: ui/settings, ui/entry, kernel/credentials, found/jurisdictions, edge/words. Nothing of it is on `claude/br-case` but `edge/words`.

- **`ncenqyhc5`. B12, weight 2, first:** `src/tools.ts` takes "https://" and a last "/" off; a path is refused with that reason. B13, B11, "Show" without dates.
- `nwzqthpmn`: B19, B6. Row 7.
- `nycm8s0br`: A8; A7 (words: "It stopped working when another administrator joined, or was taken back"); A14; A13; B7 (`tiesOf` with the member, for administrators). **A9, an item after a vote, is left out:** no entry of the canon asks for one; ask Arch in one line.
- `nfcx4qwyt`: B2, B3. `nm85bw3zg`. A11's part (row 9).
- `nxn92hx0p`: B10 (`SignedIn` keeps phone, tablet, computer or `null`; one column) and B4 (one "Filipino").
- `na36k7mkn`: B5, `en-phrases.ts`.
- `ndt6f821w`: A1, A2 (contribute ticked beforehand, on both pages), A3, A4, A6 with A12, A15 (row 10). `n2312depy`: C1.
- **For A14** `kernel/credentials` needs one read, for administrators alone: whether two administrators hold codes, never who. It goes with B10, since the suite runs once.

### Landing 3: ui/projects, with ui/assets

About 260 lines. Suites: ui/projects, ui/assets, edge/words. No contract changes.

- `n9fdgnswp`: D25 (the goals served; the others under "Say that it serves a goal"), D26, D4 (row 11).
- `n6ht2xk4n`: B9 (`disclosedTies`, organisations `contract.ts:1064`, asked by the project's page for those in it) and E18.
- `n4shwp5br`: D31, declaring shows a theme of that name. The choice in `ui/document` (`src/tied.ts:304`) shows its test: landing 5.
- `n0rvfaqea`: D24's days written out (`dashboard-steps.ts:329`, `:331`).
- `ncgqc2w6g` (ui/assets): G10, columns that break by the width they have.

### Landing 4: on claude/br-case, with item 1348

About 350 lines, 1348 counted roughly; its own paper comes first. Suites, most of them due there anyway: found/rule-questions, slice/norm-answers, slice/case-facts, slice/case-document, ui/matter, edge/words.

- G1 (row 1): a code `kind_not_shown`. The compiler then asks for it in `slice/case-document` `src/rule-shape.ts`, which the case changes: hence there.
- G4 (row 23): "The signed contract was brought and doesn't tell it surely."
- G6: the preview gives another reason than what is brought. The cause isn't found yet, and is looked for first.
- 1348 itself: `hadFrom` (norm-answers `src/laid.ts:211`), `had` (rule-questions `contract.ts:681`), the form in ui/matter, the sentence in the case. `ncxmcpcwh` and `naq0y1baa` close here.

**Arch orders 1348 before the case.** Its published half touches packages that the case changes. I recommend that it be built on `claude/br-case`; the tradeoff is that a team waits for it until the case lands.

### Landing 5: what is left on ui/document and ui/find

- **G3, weight 2** (`nmp7rp071`): one line of a PDF's page can be marked. About 450 lines, found/passages, intake/text, slice/content, slice/citing, ui/document (br-walk-keeping `left.md`). Until then an ordinary signed contract can't answer Matter's question. Its own paper first. `claude/br-case` changes only `keeping.ts` there.
- With it: row 12; the figures read in a document (F12's part, on `nmp7rp071`); D31's choice.
- ui/find: what Port B raises as money lands (a step's stage and period, weight 2), and `ngr6pbg2n`, which Port B draws.

**Order: 1, 2 and 3 as one joint after money; 5; 4 with the case.** If money is late, 1 goes alone, without the days of `rule.ts`.

## 4. The wizards' words

Bob approved these on 31 December (item 1354). Port B builds them; we build nothing.

| Guide, step | Now | From then on |
|---|---|---|
| Follow the money, 2 and 3 | 2 "Read just the figures you need, each with its stage and period." 3 "Start a money trail." | the two change places |
| Check a claim, 6 | "Work it out with the built-in calculation, or bind your own spreadsheet to the captured records." | "Say which table of a document holds the figures, then work it out with the built-in calculation. Or bind your own spreadsheet to the captured records." |
| Check a claim, 8 | "Members visit and record what they find, with place and date, and a photo where they can take one." | the same, then "Choose “What I saw or heard” there." |
| Follow a proceeding, 5 | "Hold each order's requirements as obligations, with their reply dates." | "Enter each order among the rules, then hold what it requires as obligations, with their reply dates." |
| Say who your team is, start | offered to everybody | offered to an administrator; anybody else reads "An administrator does this." |
| Say who your team is, 4 | "... members only, or also your public page and the directory of teams?" | "Who should see this: members only, or also your public page?" |

- **Open before Bob** (`q5zt1jg71`, Port B's): "Set up and claim", places: "choose Other" becomes "choose “Somewhere else”". It is built on replies already.
- **No word changes:** "Your ties", 3, leads to `declare_tie` instead of `disclose_tie` (`ui/wizards/src/library.ts:409`); "Show me where" finds the button that opens a form.
