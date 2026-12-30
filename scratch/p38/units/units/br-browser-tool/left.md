# br-browser-tool: left (30 December 2026)

Branch claude/br-browser-tool, pushed, origin/main merged in. Whole typecheck, biome, key lists and built files clean. No test was run.

- Nobody but the writer has read any of it. For the reader: src/host.ts (the binding), src/page.ts (`pressedOn`), src/view.ts, test/built.test.ts (never run; read against the code).
- Then the pull request, from body.md. ci runs app/browser-tool and tool/browser-capture (Chromium), edge/words, tools/checks.
- Not Chromium's: a try in Firefox, Safari, Edge. Firefox's id waits for the publisher (377).
- `canon notices --below` with edge/words lists 67 open notices of packages beneath it, none on app/browser-tool, tool/browser-capture or edge/words.
- look.mjs here is a scratch script that draws the tool's page (`node look.mjs <this folder>`, after the build command into out/). It now and then hangs at a screenshot of a tab in the background and ends itself after a minute; the tool isn't the cause.
- The row in OWED.md goes when the records worker takes in owed/br-browser-tool.md.
