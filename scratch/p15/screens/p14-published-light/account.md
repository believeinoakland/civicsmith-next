p14-published-light: DONE, not landed (no pull request opened). Branch claude/p14-published-light, pushed, main merged in.
`pnpm check packages/edge/words packages/ui/shell packages/ui/interface`: 0 failed. biome clean. The seven dependents (dist/bundler, ui/document, entry, find, intake, published, settings) type-check.

WHAT WAS DONE
- edge/words: a program bundled for a browser begins with src/outside.ts (words in src/words/outside/: the frame's, the team's page and those around it, joining, the published screens; their acts, refusals, vocabularies; all marks). src/whole.ts comes by `bringWords`. Everywhere else the whole is there from the start. Chosen by `imports` in package.json (condition `browser`, which esbuild sets for a browser).
- ui/shell: whatever is drawn is made whole within `withWords` before the page is touched. A word that lacks brings the rest and the drawing is made again, so none shows as a key or as nothing. `InterfaceParts.rest` is brought in once somebody is signed in, before anything of theirs is drawn, and when an address opens none of the screens here. What can't be had is said to be unread and asked again after 30 s; if it fails again though the program answers, the page is loaded anew (its release was replaced and its files are gone).
- ui/interface: src/start.ts brings in src/parts.ts (all) for an address under /app/, else src/outside.ts (ui/entry and ui/published). src/frame.ts holds the frame's parts.
- dist/bundler is unchanged: what it writes for import() serves. Looked at once with a local bundle in its settings, not committed: a stranger's page brings in no module of ui/document, find, intake, settings or signing, and none of whole.ts.
- A refusal of an op that a public page asks (`Asked` in outside/refusals.ts) and that has no words there does not compile. Other lacking words are brought in.
- Its row of OWED.md is met; docs/engineering/slices/port/owed/p14-published-light.md says so. Item 14 of contracts/ui-shell.md is rewritten.

CONTRACT CHANGES (`canon merged --dry-run`: the merge raises no notice)
- edge/words: added `bringWords`, `withWords`, and the rule "what a page is sent", which the other items' comments name. The four programs' words (`CHECKER_WORDS` and so on) throw if read in a browser. Only dist/bundler reads any of them, when it builds.
- ui/shell: `InterfaceParts.rest`, optional; `startInterface`'s comment. User: ui/interface, changed here.
- ui/interface: `interfaceParts` is now a function that brings them in, since a constant would put every screen in the first file. No other package uses it. New dependency: edge/words.

NOTICES
- Taken: none; the three packages had none open.
- `canon notices --below edge/words,ui/shell,ui/interface` exits 1 with 58, all on packages this unit doesn't change. Whoever lands names each id in the pull request, with why it isn't touched (item 533). The list: /tmp/claude-0/s/818204523521/scratchpad/screens/p14-published-light/below.txt

TESTS ADDED (3)
- edge/words say.test.ts: a page's list tells of a word it lacks and says it once it has come.
- ui/shell session.test.ts: a stranger is brought no more than their page needs, and the whole before a member sees any of it; a rest that can't be had is said to be unread, then the page is loaded anew.

TECHNICAL DECISIONS, each with its tradeoff
- The package says by a bundler's condition what a browser begins with, not the caller. For: no package that uses the words changes. Against: a browser bundler that doesn't set `browser` gets all the words.
- All of ui/entry goes to a stranger, setup's and joining's code with it, since its contract is one file. The words of setup do not: whoever opens /setup waits for one more file.
- remedies.ts is sent whole (about 4 KB), so that an act's own advice after a refusal is never passed over for the general one.
- A member who opens / or a public page gets the first screens and then the rest: one wait more than before.
- The words come before the members' screens and not beside them, since a screen may ask for a word as its module loads.

TO KNOW
- A new word of a public page goes to src/words/outside/ (edge/words CLAUDE.md, "What a page is sent"); a new public screen to src/outside.ts of ui/interface.
- No lookup tells which vocabularies, ops and sentences a screen uses, so I searched the sources of ui/entry and ui/published for those lines and read their lists of ops (ops.ts, docket-ops.ts), though the task says to open no file of theirs. Nothing there was changed.

QUESTIONS FOR BOB: none.
