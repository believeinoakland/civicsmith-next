# ui/wizards on paper (Port #35, 30 December 2026)

Rests on ground.md. slice/wizard-scripts (on main, item 972) holds a team's scripts, their versions and the counts; ui/shell holds the dock, the ring and "Show me how". ui/wizards adds Civicsmith's own scripts, the guide, and the page Wizards.

## 1. Its contract (about 6 KB)

| Item | What |
|---|---|
| `wizards: AnyScreen` | The page Wizards (`1zf3sf`), id `wizards`, place Settings, at `/app/wizards` and `/app/wizards/<wizard>`; opens the kind `wizard_script` |
| `guide: Guide` | The guide for `InterfaceParts.guide`: its panel, `begin`, and `walks` |
| `libraryTexts()` | Each of Civicsmith's own scripts this release offers: its id, and its text as a `ScriptBody` in English. For app/plane's test |

The scripts are data in `src/library.ts`: id; required or not; steps of a screen, an op (typed by `opRef`), a side trip. Their sentences are words: `screen.wizards.<id>-name`, `<id>-<n>-what`, `<id>-<n>-why`, in a new file `packages/edge/words/src/words/wizards.ts` (about 40 KB), taken from the canon's text and not from the old library, which still says Claude and "city".

## 2. The page Wizards
One column, as `SCR.wizards` is drawn. Wide and phone have the same parts; on a phone a row's button stands beneath its words.

| Part | Shows | Acts |
|---|---|---|
| Civicsmith's | each by name, one line, "required", times finished | Start it; Copy it to change it (`copyScript`, with the text) |
| Your team's | those in use, with times finished; one that is broken says at which step | Start it; Copy; Retire, with a reason |
| Writing your own (a fold) | drafts; another team's, awaiting; retired; what was proposed | Record a new wizard; Revise; Put in use; Approve one from another team; Take one in from a file; Ask the assistant (only where it is reached) |
| One wizard, `/app/wizards/<id>` | its steps, each with why and its screen; where it came from; its versions and history; for a copy, that the original changed since (`newer`, or another digest) | the acts above for its state; Give a copy to another team (`shareScript`, full dialog, a file); Remove words for good |

States: no script of the team's yet; a page of a list could not be read (Civicsmith's own still stand, since they need no answer); a script awaiting, draft, in use, retired, broken; a text removed for good; a member who may not contribute sees all and may start any, with no act of writing.
"Submit for approval" isn't there (`ka5293`, item 150); "Approve" is for another team's alone. No editor by hand (`f1x1mf`, `ezwtwp`): a revision words, reorders and leaves out.

## 3. The guide

**The panel,** drawn as `.cs-wizard`: name and "step 3 of 9"; what; why; Back, Next; "Show me where" where the step has an act; "Stopping is fine: nothing is lost, and nobody is told"; Stop beside its name. The last step has Finish, the act `finish_wizard`. On a phone the shell already makes the dock a sheet. States: running; on another page than the step's ("Go back to the step"); the button isn't on the page; the step needs a project, question or other thing first; in a side trip; recording; nothing running (not shown).

**Walking across other packages' screens.** ui/wizards imports none of them.
1. A step is opened by the shell: `desk.open(screen, about)`, new. The shell alone knows every screen's address.
2. What it is about is what the member last had open of that kind in this walk: the panel is told the screen beside it and its address. With none, the guide lists the member's own projects, or the questions, or says where such a thing is found. It never picks one for them.
3. The shell tells each act pressed and whether it was answered. The step's own act, answered, ticks the step (`k8va12`); it moves on at Next, so that the receipt can be read. An act of the panel itself is passed over. A step that only looks is done by Next.
4. It rings the act (`desk.ring`). Two acts of one op on a page ring alike, so the step's words name which ("Advance", not only "Answer the stage").
5. A side trip starts by itself and comes back to its step, stopped or finished. Steps of `tripsGone` lose their trip.
6. Any page can be left at any time; the guide stays until Stop.

**Where the walk is held.** In the page's memory, in the guide's own closure, which `begin` fills. This is the one exception to "no state outlives a screen" (ui-shell.md), and the package's CLAUDE.md says so. Item 972 keeps nowhere where a member stopped; closing the page ends it. *Tradeoff:* a long wizard begun again starts at step 1, but any step can be passed by Next.

**"Show me how"** stands on the screen where a wizard begins (`p6cndm`), from Civicsmith's scripts and `scripts_in_use` for every screen (`screen: null`), read page by page when the member signs in and after each act on a script; hovering gives names and `wizard_times_finished`. A press with one starts it; with several, or to record one from here, the dock lists them.

**Before the working frame.** The dock is drawn in the working frame alone, for whoever is signed in. So steps 1-15 of Set up and 1-2 of Welcome aren't docked: the setup page is itself in numbered parts, each with its why (`ex0thw`), and Your invitation is one short page. The guide takes up Welcome at step 3, on the home (as the old guide did), and Set up only at its side trip. Both stay whole in Wizards to be read; Set up shows no count.

**A required wizard that fails blocks the release** (`33gkza`): its screens are typed by the ids of `edge/words`, its acts held to the real ops by `misnamed`, as every screens' package does. So a screen or act taken away fails `ci`. That an act still stands on its page is seen in a walk, not by a test. *Tradeoff:* an act moved to another page is found late.

## 4. How a team's own wizard comes to be
- **Recorded:** "Record a new wizard" on the page or from "Show me how". While recording, the guide lists each page and each act answered, never a value; one can be taken out. "Keep it" sends `recordScript`; the page opens at its draft to be given words (`reviseScript`), then `useScript`.
- **Revised:** a new version from the one read. New steps come only by recording again onto the same script.
- **Copied from Civicsmith:** `copyScript({from: {wizard, body}})`, the body from `libraryTexts`, always in English, since its digest is checked. A copy of `set-up` or `welcome` is refused, since claiming and enrolling are no acts of a member's session (`act_unknown`): those two aren't offered for copying.
- **From another team:** the file is given, `takeInScript` keeps it `awaiting`; a member reads its steps, approves it, puts it in use. Given away: `shareScript`, a file the member sends themselves.
- **By the assistant:** `askForScript` and the list of proposals can be drawn, but nothing answers yet: no run takes this kind of work (owed by `slice/run-kinds`, `slice/assistant`, Port B's). Until then the button isn't drawn; proposals are shown if any come.

## 5. Ids and digests for app/plane
`compose.ts:2749` answers none today, so none can be copied, counted or taken as a trip. The main program can't import a package of screens or the words. So a new file `packages/app/plane/src/library.ts` holds one row per script offered, `{ wizard, digest }`, as `screens.ts` holds the ids of screens; `library: () => LIBRARY`. A test there, `test/library.test.ts`, in plain Node, takes `libraryTexts()` from ui/wizards (a dev dependency, as `edge/words` is) and compares ids and digests; on a difference it prints the right row. *Tradeoff:* a changed word in a script changes a row by hand, and app/plane's checks run again when ui/wizards changes. *Instead of:* a build step that writes the file, or a third package both import, whose English would stand outside `edge/words` (`hhvaht`).
A script whose screen isn't there has no row and isn't offered: the seven of ground.md wait in no file; each comes with its screen.

## 6. What other packages change

| Package, file | What |
|---|---|
| `ui/shell` `contract.ts`, `src/start.ts` | `GuideDesk.open(screen, about?)`, answering whether it could; `ring` answers whether the button is on the page. **The contract has 220 bytes left** of 100,000 (99,780 on claude/ui-action): its comments are first made about 1 KB shorter, as slice/determinations' were. The next addition after this splits it |
| `ui/shell` `src/start.ts` (`#ringed`) | Open the closed part or fold that a rung button stands in: "Show me where" now scrolls to something hidden |
| `ui/interface` `src/parts.ts`, `src/screens.ts`, its test and CLAUDE.md | `guide` in `PARTS`; the page joined |
| `app/plane` `src/screens.ts`, `src/library.ts`, `src/compose.ts`, `test/library.test.ts` | `wizards: true`; §5 |
| `edge/words` `src/words/wizards.ts`, `screens.ts` | the scripts' and the page's sentences |
| `ui/settings` `src/settings.ts` | its line "Wizards" |
| `ui/home` `src/home-begin.ts` | under each start of "What happened?" the wizards of `s3azyf`, and in the welcome "Take the guided welcome": links to `/app/wizards/<id>`, where Start is |
| Canon (Arch) | `1zf3sf` (acts), the six links of ground.md, `8y34bx` shorter, `ketccy` after the beta |

**Later, with drafts:** a team's script may offer words for a field (`Step.draft`), and Bob ruled that they are placed in the field and not only shown to copy (DEC-120, "G5: yes"). The shell has no way to do it: a field has to say which act's words it holds, and `GuideDesk` has to place them with the dashed edge (`00kyqw`). That is one more item in ui/shell and a word on the fields of the 14 acts of `drafted.ts` (in ui/action, projects, intake, document, find, home, settings, subjects). None of Civicsmith's 16 needs it. Until it is there the page offers no field for a draft, and a script taken in with one shows the words in the dock, labeled.

## 7. Size and order
One package: the contract is far below 100,000 bytes. Too much for one build, so parts, one after another on one branch, landed as one or two pull requests:

| Part | What | Waits for |
|---|---|---|
| **A** | the shell's three changes; the 16 scripts and their words; the guide; "Show me how"; the page with both lists and starting; app/plane's rows; home and settings | claude/ui-action on main |
| **B** | recording, revising, copying, using, retiring, history; taking in, approving, giving away; removing words | A |
| **P** | the plan screen in ui/matter, with ui/projects' way to it. Shares only `edge/words`, `ui/interface` and `screens.ts` with A, so it can go beside A or B | claude/ui-action on main |
| **C** | the five wizards that begin at a plan; drafts in fields | A, P |

A alone lets every required wizard and the walk's 14 be used. The first walk is best begun after A, B, P and C's five wizards; drafts may come after it.

## 8. Open questions
All technical, looked for in his rulings (harvest map §6, the old rulings and DEC-120 to 158) and the canon. **None is Bob's.**

| Question | Recommended |
|---|---|
| Ship before the plan screen is there? | Yes: 16, the five later. A broken optional one is withdrawn, not shown (`33gkza`); every wizard is still to come (DEC-130) |
| The shell's contract: trim or split now? | Trim about 1 KB; split at the next addition |
| Ids and digests by hand or generated? | By hand, held by a test (§5) |
| Dock the guide in the setup frame too? | No (§3). It would redraw a frame that Bob has said is right (item 493) |
| Remember on the member's own device where they stopped? | No: item 972 keeps it nowhere |
| Change words that Bob approved (DEC-148)? | Only where the canon already differs or a step would be untrue: the photo step shorter, the set time left out, the screens of ground.md. The list goes to him with the walk |

`ezwtwp`, who may be granted the editor by hand, is truly his, but nothing here waits for it and nobody asked for the editor: not raised.


## 9. Read blind and changed as part A was built (30 December 2026)

Read against the canon (`nedvj6`, `9c19n5`, the 23 wizards), DEC-148 as ground.md reports it, and the code of each screen. Each act was followed from the screen's own `draw`, declaration by declaration, to the `OPS` it presses (`acts2.py` here): **all 76 pairs that ground.md gives as there are there**, the plan's included. The three it calls missing are missing: the hunch on Timeline, `remind_me` on Matter, the key on Set up.

| The paper | Changed to | Why |
|---|---|---|
| §3.5 A side trip starts by itself | The step stands with "Start it" and Next | `5j3f8a`, `tjp1gf`, `3vtepq` say "Optional … or skip": begun by itself, nobody reads that |
| §3.2 With none open, lists projects "or the questions" | Projects are listed; for anything else it says where it is found and leads there | A list of questions or documents is a screen's work, and nobody asked for one in the dock |
| §3 The walk held in the guide's closure | In the memory of the guide's panel, which ends with the session | Else the next to sign in would find it |
| §6 `open` answers whether it could | It answers nothing | Nothing would do anything with it: a screen's id is held by its type, and a team's script by the server |
| §6 The shell's two additions | A third: `onScreen` tells what the screen is about; and it is told of the page the interface was opened at | The guide can't know otherwise "what the member last had open"; found in the pictures: on a page opened by its address the guide said "This step is on another page" |
| §6 The kit's `walked` | It takes a step's `words` in the dock | It drew a page's heading alone |
| §1 Acts typed by `opRef` | Names, held by a test to the acts that `edge/words` has words for, which its own test holds to the real ops | `opRef` would make some 35 packages dependencies of this one |
| §2 "Finished by 14 members" in the drawing | "Finished 14 times" | The count names nobody and counts times |
| §2 A line on copying, "none yet" for the team's | Neither until part B | Nothing here makes one yet |
| Set up: 16 steps | 12 | The first four are the installer's, and no screen here has them |
| "As myself" (`g2jwjn`) | Left out | Neither ui/action nor slice/action offers the choice; `30y5b7` puts it in a member's own notes |
| §7 C waits for A and P | The five are in A | They need nothing more than A gives |
| Not in the paper | `fvygmn`, `7c01j6`: "or say in your own words why it stands"; `26zd6r`: "the rule it was under"; `6y940q`: no reply owed is said at the start; `hehpdr`, `dfs8d1`, `bgtmr9` | What the screens do; 990, 991, 995. Listed in `owed/ui-wizards.md` |
