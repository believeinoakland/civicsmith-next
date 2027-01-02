# br-browser-tool: left (30 December 2026, after its first reading)

Branch claude/br-browser-tool, pushed, origin/main (a9aa739852) merged in. Typecheck, biome and key lists clean. No test was run.

- Read whole by a second session: findings.md. Its two commits, 7171796df8 and a6dbb42518, and the note in owed/ have been read by nobody else.
- **Before the pull request: `pnpm check edge/words` here,** once. It is the one changed package whose turbo.json doesn't name CHECK_HOST, so it isn't left to ci alone. app/browser-tool, tool/browser-capture and tools/checks name it: ci alone.
- Then the pull request, from body.md.
- test/built.test.ts has still never run; read line by line against the code, and right as far as reading shows.
- Not Chromium's: a try in Firefox, Safari, Edge. Firefox's id waits for the publisher (377).
- look.mjs, a scratch script of the writer, isn't in this folder any more; nothing needs it.
- The row in OWED.md goes when the records worker takes in owed/br-browser-tool.md.
