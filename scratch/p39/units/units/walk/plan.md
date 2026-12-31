# The first internal walk: plan

Port #39, 31 December 2026, against `origin/main` at `96473beaf`. Read only; nothing was run. Sizes and times are estimates, the times being a session's own and not a person's. "To see" marks what only the first start will show.

## 1. What it is

| | Settled by | So |
|---|---|---|
| Scope | 1255: "a first internal walk without the case"; "The first walk covers everything but the case, once those two packages, the lower layers and the known flaws are done" | 78 of the 87 screens; not `ui/case` (5) nor `ui/published` (4) |
| Leave | His rule 4 (447) wants everything built and every notice handled, "though Bob may request a walk outside of those conditions when need be". 1255 is that request | No further yes is needed. The notices sorted as "after the walk" (71 on 30 December) stay open, and he is told so |
| Who | "Internal" is defined nowhere. He speaks of a session walking: "deploy a development release to Cloudflare so that you can walk it" (457) | Workers, each with a browser |
| On what | **No ruling says it outright.** He was told that the installer can come after, "since the walk doesn't need them" (1255) | **The program run here, in the container.** The trial installation is another thing (454, 457), comes later, and is told to him first (1160, reading 4) |
| Data | "use no real person's data, and use no signing key" (454), which holds here too (1255, reading 1) | Made-up papers and people. The Oakland profile's offices are real, so nothing made up about them leaves the container |
| AI | "a stand-in answers for the AI" (1255, reading 1; 459; `j8vryq`); no model is asked (1135, 1303) | Section 4 |
| What is recorded | "identify all flaws (turning each into a notice or two)" (457; `hdbs8j`). A flaw that is a question of what the product should do goes to him in the viewer | Flaw notices in the canon. Beside them one line for each step walked and a picture for each finding, in scratch |
| What a finding is | Not defined beyond "flaw" | See below |
| Rounds | 457's rounds, until a complete walk finds nothing new, are the trial installation's | One walk here. Afterward only the journeys that a mend changed are walked again |

**A finding** (this plan's reading): a step that can't be done, or a refusal with no way on; something untrue or misleading, of a government above all; something shown to a member who may not see it, or its existence told; a screen that departs from the canon; an error thrown in the page or logged by the program; words cut off or a control out of reach, wide (1280) or on a phone (390). Taste is none. What is known to be missing is none either: the team's own rules (`nm9mhv`), newer releases, translating, publishing at a set time. Before a notice is raised, `canon notices <package>` is looked at for the same.

**`pnpm walk` isn't part of it.** It proves wiring over HTTP, opens no screen, belongs to a release (`axb1ex`), and the hook refuses it unless Bob asked for that run.

## 2. What there is today

**Nothing runs a whole Civicsmith with its screens.** The two halves exist and, by everything I read, have never been joined: `OWED.md`, "Trials of the interface", still lists "the shell over the real `app/plane`".

| Half | Files | What it does | What it lacks |
|---|---|---|---|
| The program | `packages/e2e/journeys/test/program.ts`, `entry.ts`, `copy.ts`, `walks.ts` | The real main program, bundled, in workerd with its object and two buckets, over a folder if one is given; several members, each with a session; claim, invite, hand in a file | No interface files, no address a browser can open, no helper but a scanner that calls all clean; no list of AIs |
| The browser | `packages/ui/shell/test/chromium.ts` | The installed Chromium (`/opt/pw-browsers/chromium`); each tab is a browser of its own, so several members at once | Written for tests: no picture saved, no list of what can be pressed |
| The interface | `packages/dist/bundler/src/interface.ts` (`interfaceFiles`) | All files as a release serves them | Not in the package's contract |
| The helpers | `buildWorker` of `dist/bundler`; settings in its `src/programs.ts` | The assistant's worker, keyholder, PDF, OCR and sheet workers are plain Workers and can run here as they are | The scanner, archive worker, browser, AI tester and providers' programs need containers, and no Docker daemon runs here |
| The AI | `packages/app/plane/test/workers/assistant.cases.ts` (a made-up list with one built-in AI, and written answers), `signing.ts` (signs such a list); `packages/fleet/agent/test/workers/world.ts` | A run through the real tools with no AI | Both play inside one object, not over a running program |

- **`units/screens-*/`:** each screen was drawn in Chromium in the real shell **over made-up answers**. So layout is seen; what the real program answers is not. The drawing scripts themselves aren't in the scratch any more. `packages/ui/*/test/drawn.ts` has the made-up answers.
- **`tools/world*`** can't seed this: they start single packages inside a test's object. The seed goes through the ops, as `walks.ts` does.
- **`app/plane` by itself** is started only inside its tests.

## 3. What is missing, lowest first

All of it on one branch that is never merged, `claude/walk-here`, in `packages/e2e/journeys/here/`, where `esbuild`, `miniflare` and the neighbors' files are found. No package changes; no test, check, gate or `ci` step.

| # | What | Lines | Time |
|---|---|---|---|
| 1 | **The program at an address.** `running` with an https port of its own, the interface files as `ASSETS` (an unknown address gets the first page), Chromium told that `team.example.org` is this machine and to take its certificate. Https is needed: the session's cookie is `__Host-` | 90 | 1½ h |
| 2 | **The helpers.** The five plain Workers beside it, on the same buckets. Stand-ins: a scanner that calls one marked file infected and draws safe views with `soffice` and `pdftoppm`, both installed; the archive reader's own program run in Node (to see). Made-up websites and an empty register answer every request that leaves, so nothing reaches the network | 170 | 3 h |
| 3 | **The hands.** From `chromium.ts`: open as a member, press, fill, give a file, save a picture, list what can be pressed, and print what the page threw and the program logged | 90 | 1 h |
| 4 | **The papers and the seed.** 15 made-up papers (section 4), and one team made through the ops, kept as a folder that each worker copies | 200 | 2 h |
| 5 | **The AI's stand-in.** An entry of a few lines around the assistant's worker gives it an `AI` that answers from a table: eight answers. A list signed by a throwaway key, in the entry as `entry.ts` writes it | 150 | 2 h |
| | **Together** | **700** | **9½ h of work; 1 to 1½ days** with the first faults between the halves |

- **1 to 4 can be made now,** beside the notices: they land nothing and run no suite. Every day earlier shows sooner whether the halves fit. `main` is taken in once more just before the walk.
- **5 comes last.** The exchange with an AI is being designed anew, and its answers' form may change (1313). If the design isn't on `main` by then, the stand-in speaks today's form, and group H is walked again after it.
- **The walk itself waits for** joint 40, item 1304, `nxy87nzpv` in its small form, and Port B's joint (`HANDOFF.md`, section 3). Not for the installer, 1297, 1301 or the case.

**Not seen in this walk,** said beforehand: Cloudflare's own behavior; the real scanner, browser, AI tester and providers' sign-in; Safari, Firefox, Edge and a real phone; the browser tool's hand-over, so `/give` is only opened; the installer's three steps. A standing question's second look falls a day later, so that copy is kept and opened again the next day.

## 4. What is walked

**The members:** Fay, founder and administrator; Sol, second administrator; Ann, who owns the project Pier 7; Ben, in it; Gil, a member outside it; Cleo, new; Dan, an accountant; and somebody outside with no account. In every group **Gil opens the same addresses last,** to see what must not be shown.

**The papers,** all made up: 1 minutes with a vote; 2 a lease and its amendment; 3 a budget workbook with formulas; 4 payments (CSV); 5 a policy, the vote that adopted it, a later vote that reversed it; 6 a web page claiming "90% of potholes repaired in time", and a changed version; 7 the 200 reports behind it (CSV); 8 a scanned letter; 9 a photo; 10 a complaint and a court order with days; 11 an office's replies (mail): records, a refusal; 12 an ordinance with sections 5 and 5(a); 13 a ZIP of three files; 14 a file the scanner calls infected; 15 a list given in confidence, limited to Pier 7. Their days lie in the past where a date must be overdue, since the clock isn't moved.

The 21 journeys of the canon outside the case have 138 steps. Of the 21 wizards all but two (Publication ceremony, Use another team's case) are walked, each once, in its group.

| | Comes to | As | Screens | Journeys | Papers |
|---|---|---|---|---|---|
| **A** | Claim and set up; invite and join; lose a password and get in again; add and remove an administrator | Fay, Sol, Cleo, outsider | 11: front, how we work, join, setup, forgot, new password, about, members, team, places, recovery codes | `5exb39` `jw8kdh` `zakpay` | none |
| **B** | Say who the team is; set one's own account, ties and notes; look up a word; find, copy and record a wizard | Fay, Cleo | 15: settings, account, ties, notes, identity, security, updates, translations, bias, glossary, more, elsewhere, spot-checks, records requests, wizards | `xdg7jf` `s51pvn` | none |
| **C** | Bring papers in; see one held or refused; pull what was handed in; protect a source; limit a paper; watch a page change | Ann, Ben, outsider | 11: add, held, archive, file, inbox, source, leads, watched, doorbell, give, document | `x76egp` | 1, 6, 8, 9, 13, 14, 15 |
| **D** | Turn a problem into a question, rest it on passages, conclude it, reopen it; settle a conflict; ask for a check; work the queue | Ann, Ben, Cleo, Dan | 13: home, queue, find, find in, ask, question, contradiction, projects, project, dashboard, objective, set aside, themes | `jx14j5` `4rcj2y` `84jpq6` `b2cnwx` | 1, 5, 6, 15 |
| **E** | Follow a person, build a timeline, follow a court case | Ann, Ben | 4: people, person, timeline, proceeding | `cnratr` `hr9qj5` `f0xh6d` | 1, 2, 10 |
| **F** | Follow the money; test a claim by the office's own records; read a rule and what an office may decide; follow connections | Ann, Dan | 6: money trail, calculation, standard, power, explore, registers | `8tr1fd` `br52xt` `56qa64` | 2, 3, 4, 6, 7, 12 |
| **G** | Hold an act beside its rules; plan; ask for records; prepare a demand and record it sent; see a date missed; go to the next stage; hold papers for a lawsuit; brief counsel | Ann, Ben, Fay | 11: matter, action plan, due date, actions, start action, action, start and send, request records, litigation hold, hold notice, brief counsel | `fhbjq2` `c0r05d` `dp99nh` | 1, 5, 10, 11, 12 |
| **H** | Turn AI on for the team; connect one's own with a made-up key; set limits; use the assistant; then the same with AI kept off | Fay, Ann, Cleo | 7: AI providers, a project's AI, connect, connected, your AI, test an AI, results; and the panel beside home, question, document, money trail, plan | `xpsma8` `xd0ppz` | 1, 2, 5 |

Left out as the case's: the last step of `br52xt`, `hr9qj5` and `s51pvn`.

**What was seen on 31 December 2026,** parts 1 to 4 being built (`claude/walk-here`, `packages/e2e/journeys/here/`; its README says how to start). The two halves fit at the first start. Each of the 87 screens was opened in Chromium at its address as Ann, 15 of them as Fay, 30 as Gil. All but these draw, on something the seed holds or on their own beginning:

| Screen | | Why |
|---|---|---|
| `hold-notice` | stays "Still loading" for a hold on a project | flaw 3 of `found.md` |
| `matter` | opens on the making of a determination (`/app/matter/new`), on no determination | one rests on a finding of a published, held or accepted case; none can be prepared (flaw 4), so **`fhbjq2`, an escalation (`dp99nh`), and any letter that states a determination can't be walked** until it is mended. Then the seed makes one by itself |
| `case`, `publish`, `review-copy`, `imported-case`, `docket` | open empty or on a list | the case's, not walked. `case` answers 500 for one ask (flaw 2) |
| `published-edition`, `docket-public` | their addresses give `published`, the list | nothing is published |
| `review-outside`, `join`, `new-password` | draw what they say with no link; a walker makes the link | |
| `ai-connected`, `connect-ai`, `test-ai`, `ai-results`, `your-ai`, `project-ai`, `ai-providers` | draw, with "There is no list of AIs" | part 5: until the stand-in and a signed list are there, group H can't be walked beyond looking |
| `give` | draws its beginning | the browser tool's hand-over is left out, as below |

What differs from the plan above: the town is **Port Ellery**, the product's own test place, so its rules, offices, days and wording are there; a member can't choose it in the interface, so in group A, on a copy that nobody has claimed, only the real place is offered (nothing leaves the machine). The bylaw's sections are clauses 5 and 5(a). Mail (`.eml`) is kept and not read ("no program here reads files of this kind"). No document has a timestamp, since no authority answers. Whether a watched page's change is noticed was not tried: the seed has the watch, and `website-turned` turns the page.

**Where the AI's stand-in answers.** A to G are walked with no AI, which must lose nobody a step (`3f1ekm`). In H it answers, by the step asked and from what the run's own looks returned:
1. A question about the vote: two sentences, each with its passage.
2. A question the record can't answer: that nothing was found.
3. A sentence with no passage behind it: the check must send it back, and the mended one is shown.
4. Two suggested figures from the lease, one right and one wrong: Ann takes one up and rejects the other.
5. A suggested question for the project: Ann takes it up.
6. A suggested option for the plan: Ben rejects it.
7. "Help me write" for a request: a labeled draft.
8. No answer in time, and a daily limit reached: what the member is told.

**Side by side.** Each worker has a copy of the seeded folder, a port and a browser of its own, so groups don't disturb each other. Three at once, on four processors, with no suite beside them. A goes first, alone: if the founding fails, nothing else is worth walking. Then B, C, D; then E, F, G; then H.

**Time:** about 1½ to 2½ hours a group, so some 8 to 10 hours in all, and about 2 more to read the findings together, take out doubles and raise the notices. **One long day.** Mending isn't in it. A group stays under 400,000 tokens; D and G are the likeliest to need splitting.

## 5. Bob

**He decides nothing before it.** It uses no account, no money, no AI, no real person's data and no key, and 1255 asked for it. No question is drafted.

- **Before,** one message: that it begins, that it runs in the container, what is left out (sections 1 and 3), and how many notices are open.
- **After,** one message: groups and steps walked, steps that couldn't be, the flaws by weight (untrue of a government; seen by the wrong member; stuck; drawn badly), with a dozen pictures. The flaws are in the canon as notices; only a real question of what the product should do goes to the viewer.
- **With it goes a list promised by `units/screens-wizards/design.md`:** the words of wizards he approved (DEC-148) that were changed since a step would have been untrue.
- **He can't open this Civicsmith himself:** it has no address outside the container. That comes with the trial installation, of which he is told first. That one now puts up nine helpers and four images, more than item 454 names.
