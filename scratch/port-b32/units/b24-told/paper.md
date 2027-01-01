# Unit 2: what leaves the team is told truly, and a picture shows all it has
On claude/sm-b24-told (1d91eaa88); nothing is built yet. All of it shows something or changes a contract.

## Mended already, by the code
- `nfcx4qwyt` 1, and its act's own words (`warns`, ui/settings identity.ts:233). `n6xsf3nf9` 2; 3 is by design. In both, the shell's sentence is left.
- `nq3es252q`: ui/subjects draws one line for each pair and direction (money-graph.ts `linesOf`). Nothing in `graph` itself.
- `n6tk31fhf`: `inText` is kept, and Find says it for dates only (recording.ts:172). For a person's fact `then: () => done()` (:112) drops it, and nothing is said.
- **1437 touches no file of ui/find, ui/shell, ui/settings or ui/assets.** It meets this unit only in edge/words (screens.ts, find-screens.ts, one line of acts.ts), on other lines. Its person page already says `inText`. ui/subjects is not touched here.

## A. "This leaves your team's Civicsmith. Someone outside will see it."
**Where it is decided:** the op's published `weight.effectOutside` alone. ui/shell acts.ts:323 (sign on the button, explanation :333), :571 (dialog), weight.ts:40 (the dialog opens at all). No argument is looked at.
**Who gets it:** 34 ops (each package's declarations were loaded and listed).
- intake: transcribe_pages, request_archive_save, ask_deeper_check, ask_safe_copy, test_security_tool, ask_for_capture, capture_address, retry_ and take_over_capture_request, begin_own_browser_fetch
- slice: ready_evidence, go_on_publishing, sign_case, delete_for_cause, place_entry, withdraw_editions, ask_for_complete_copy, begin_export, read_follow_now, share_guide, check_now, declare_team_stake, show_account, ask_for_register_alert, connect_register_alerts, import_register, plan_register_import, read_register_import_again, look_at_register, measure_register, translate_content, grant_review, ratify_sweep, share_wizard_script

**Untrue in five uses of five ops:** show_account with `null`; look_at_register, plan_register_import, import_register and read_register_import_again with a team's own document. The last two are not in the notice, but are the same mistake on the next button. declare_team_stake with `null` stays: "no stake" is itself told to the public. I read the arguments of the register ops and public-read's; the others I judged by name and words only.
**A trap:** a register may keep its headings at an address of their own (`headings.stand: "at_address"`). Then its site IS asked though the rows come from a document (register-imports reading.ts:299, :842). Today's words of plan_register_import, "and no site is asked", are untrue there. So neither a screen nor the arguments can tell.

**Design: what stays inside is an op of its own, declared with `effectOutside: false` by its owner, whose handler cannot send.** ui/shell changes nothing for it: sign, sentence and dialog follow the declaration. The old ops keep their weight and sentence, whoever calls them and with what.

| New op | Package | Takes | Runs |
|---|---|---|---|
| `take_account_off` | slice/public-read | nothing | `showAccount`'s handler with `null` |
| `look_at_held_register` | slice/register-list | `document`, `inside` (no form, so no address) | `begunIn` with form `null` |
| `plan_held_register_import` | slice/register-imports | as `planImport`, with `document` for `from` | `planRun`, after the guard |
| `import_held_register` | same | as `importRegister` | `importRun`, after the guard |
| `read_held_register_again` | same | as `readImportAgain`, with `document` | `againRun`, after the guard |

- **Guard,** before anything is asked and again as the run asks: a plan whose `from` is a source, or a register with its headings apart, is refused with the new code `site_needed`. A run begun by these ops that comes to `asksHeadings` (a register said again meanwhile) ends, and asks nothing; for that its row keeps a mark that it was begun as staying inside (one column), since a run of the old op with a document may still ask.
- `Register` gets `readonly headingsApart: boolean`, so that the screen offers the old act, with its true sentence, for such a register. A screen that chooses wrongly is refused; it never sends unsaid.
- `showAccount` no longer takes `null` ("Takes what the team says of itself to the public, and shows exactly that … `takeAccountOff` takes it off"). The document form of the other old ops stays, for headings apart.
- Weight: reversible, nothing outside. Looking, planning, bringing in and reading again from a document then run at one press. "Take it off" keeps its dialog through `warns`, with "From then on nobody reads it there any more. Whoever has read it can't be made to forget it."

**Words of the acts:** take_account_off: "Your public page no longer says it." look_at_held_register: "The document is read here. No site is asked." plan_held_…: "The rows are counted here, from the document. No site is asked." import_held_…: "The rows become the whole team's. They are read here, from the document, and no site is asked." read_held_…: "The document is read here. No site is asked." `site_needed`: "This register keeps its headings at its site, so its site has to be asked." plan_register_import's second sentence becomes: "For rows from a document, it is asked for the headings alone, where the register keeps them apart."
**Not chosen:** (1) an option of `act` by which a screen hushes it: trusts the caller. (2) A condition on the arguments published in `kernel/ops`' `Weight`: fewer lines, but blind to the headings, and a changed contract of kernel/ops makes the suites of its 137 users due. (3) A list in ui/shell: the truth would stand apart from the code that sends.

## B. The picture (ui/shell `graph`)
**Cause, proved from the numbers (the repository's own `laid`, called in a throwaway script on places that `graph.ts` would give; no test was run): the frame is not at fault; the picture outgrows its place.** `filled` holds every line's own box (lines.ts, end of `worded`), and the frame is that plus 16 on each side (graph.ts, `whole`). What a curve can pass beyond its 17 points is under 1/1,000 of its size, so some 3 pixels. But `.gwrap` scrolls sideways and opens at the center (given.ts:114).
Why it grows: the first thing beside the center stands straight above it (`-Math.PI / 2`). Lines to it run upright, so words of some 190 pixels have to fit BETWEEN two of them, and bends are a share of the length. `pictured` then grows all by 1.08 until they fit:

| Lines between the same two (words of 26 letters) | thing above (now) | thing at the side |
|---|---|---|
| 2 | size 1.00, 476 × 263 | 1.00, 434 × 193 |
| 3 | 4.66, 859 × 790 | 1.17, 474 × 302 |
| 6 | 7.40, 1437 × 1184 | 1.85, 638 × 569 |
| 6, and 3 other things | 7.40, 3744 × 2241 | 1.85, 1082 × 644 |
| 6, and 7 other things | 7.40, 3744 × 2241 | 2.72, 1499 × 894 |

In a place of some 900 pixels the outer two of six lines and their amounts lie out of sight at both sides: the walk's finding.
1. **Turn:** where two or more lines join the center and one thing, the ring is turned so that the thing with the most of them stands at the side (angle 0). Without such a pair nothing moves. 15 lines.
2. **Direction:** an open point at the end of each line, 12 long and 7 to each side, along the curve's last tangent, in the line's color (`.e-tip`: no dashes, 2 thick). None on `same`, which has no direction. In the legend: "Which way it goes", explained "The point stands at the second of the two, as the line's explanation names them." 25 lines, 6 of css.
3. **Chain:** `GraphShown` gets `readonly chain?: readonly string[]`. Contract: "`chain`, the keys from the center to an end, each joined to the next by one of `steps`: drawn to its end, however far out. One that is not among the things throws." The rings stay as they are. Those of the chain in neither ring stand one under another beneath everything else, under the last of it that is in a ring, 135 apart times the size: down, since the page scrolls that way and the picture's sides don't move. They count as ring 3, 4, … for where a word stands. `grown` and `laid` see them like the rest. 45 lines.
   `graph`'s own text, after: "Draws the center, what is joined to it, what is joined to those, and a chain to its end; what else lies further out is not drawn until …".
4. **ui/find `around`:** with an end chosen and `between` read, its first path (the one named most direct) goes in: its steps and things beside the walk's, each once, and `chain` from the center on. Where the center was moved off that path, no chain is drawn, and beneath the picture: "The chain to {name} isn't drawn from here. Go back to where you started, above, to see it." While `between` is being read, or has no path, the picture is as now, and the section beneath says which. 25 lines.

Other callers (ui/subjects money and person graphs) give no `chain`: they get the points, and the turn where it applies.

## C. A fact about a person recorded in Find
`recordPersonFact` answers the fact's id alone. So `next` of the act reads `personFactsOf` of that person (`look`, no rung, which a step after an act may be) and finds the fact; `then` hands `inText` to `done`. Where the read fails it is `null`: said as untold, never silent.
In `find-in-found.ts` the sentence goes by `doing`. Dates: as now. A fact, `false`: "What you entered wasn't found in these words, as they were read." `null`: undetermined, "because it can't be told whether these words say what you entered". The person page's "These words weren't found in its text" won't do here: the words in the row are the passage, which was found. 15 lines. No contract changes.

## D. The contract of ui/shell: 101,144 bytes
The limit is rule 1 of docs/engineering/substrate/workflows/BUILDERS.md (item 528; README.md:9): no contract over 100,000 bytes is built; one that work brings past it is split. **No tool or ci step that I found checks it** (searched: tools/, .github, units.js). B adds some 400 bytes. Out go some 2,000, comments alone, so nobody's types change: in `startInterface`, "What comes later" (1,000, cut to what a caller must know) and "What is kept on the device" (400), both told in CLAUDE.md, where what is missing is added; in `Screen`, the keyholder's query under `takesBrought` (500, to one sentence); the rest in `ActOptions`. Target: under 99,800. A split isn't worth it for that.

## Cases (small new files, each walked by hand first)
- public-read: taking off empties it, for an administrator alone. register-list: a document looked at, no fetch asked. register-imports: each held op with a document asks nothing; with headings apart, and a source's plan, `site_needed`; headings set apart between plan and run: it ends, nothing asked.
- ui/settings, ui/find: each button names its op; a register with headings apart gets the old one.
- graph: six lines to one of four things: all curves and words in the frame, width under 1,200; a point at the `to` end, none on `same`; a chain of ten reaches its end; one with a shortcut into a ring draws each thing once; center off the path: the sentence. Find: `inText` false, null, true, read refused.
- Old cases changed: `show_account` with `null` (face.cases.ts:219, :238, :334).

## Size, and what is left out
Code: A 230 (five ops, their words, two screens), B 120, C 15, D 0 = **365 lines**, and some 200 of tests. The order said 230; the difference is the two further register ops and the guard. Suites due: public-read, register-list, register-imports, their users, ui/shell, ui/find, ui/settings, edge/words.
Left out: two things each with several lines can't both stand at the side, and a picture of very many things is still wider than its place and scrolls; shrinking it would make letters too small to read.
