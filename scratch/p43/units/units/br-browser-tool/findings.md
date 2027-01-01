# br-browser-tool: findings of the reading (30 December 2026)

Read: app/browser-tool whole; the contract of tool/browser-capture and its tool.ts, kept.ts, receive.ts, says.ts, stated.ts, told.ts, manifest.ts, look.ts, piece.ts; of take.ts (on main before this unit) the reading of a file and of pictures and the head it writes, not the whole; `5xtc28`, `s614wy`, `qpt20g`, `r3y9ev`; the two contract papers in part. The build command was run into a scratch folder and what it made was read (no test).

## Mended

1. **A false statement after a giving** (a6dbb42518). The tool's page loaded again showed "The copy was not given. The page was closed, stopped answering, ...", also right after the copy had been given, and with the page still open; built.test.ts expected exactly that. It now shows `cannot.not_pressed`, a new code of `CannotTake`: press the tool again. The tool isn't started at all without a press.
2. **A file's time and origin said too firmly** (a6dbb42518). "The file is what the site answers now": the fetch is `force-cache`, so it may be the browser's own older copy. Words and contract comments say either.
3. **`page_gone` didn't cover a page that was left** (a6dbb42518). In Chrome, a tab that went to another document of the same site answers `page_gone` (documentIds), not `page_changed`. The word now says "closed or left", and what to do.
4. **Teams could be lost** (7171796df8). Where the device's storage failed to be read, keeping a team wrote a list of that one over all the others, and forgetting one said it was done. Now `teams_not_written`, nothing written. One case added to tool.test.ts, not run.
5. A comment in pressed.ts: the tool's page isn't opened "beside" the other; no place is asked for.

## Looked for and found in order

- Permissions: the built manifests ask for activeTab, scripting, storage; no host, no optional one, no content script, no web-accessible page, no outside messaging. CSP: connect-src none, no framing, no form.
- Sending: the only fetches are inside the source's page (the file; its pictures). The copy goes by postMessage to the exact origin of a kept team, after the member's press on it. Nothing is opened or taken before.
- Messages: heard only from the window it opened and only at the team's origin, and each is read anew; no page can open or frame the tool's.
- Credentials: none held; no cookies permission. Storage: origins, names and times of teams kept.
- What a page states is written as text nodes and attributes alone; a team's address stands beside its name.
- The Edge build names no other browser (its whole folder searched).
- built.test.ts line by line: selectors, words, order of views, the counts, the background tab and the second loading agree with the code. Its driver differs from tool/browser-capture's proven one only by what was taken out.

## Left as it is, known

- After "Save the copy", the copy is let go though the browser never says whether it was written (decision 7 of body.md); the page doesn't claim that it was saved.
- Where the storage can't be read, the page says that no team is kept yet. Keeping one then says that it wasn't saved.
- If the tab leaves for another site in the instant between the press and the first look, the page says the browser lets no tool read it.
- Firefox, Safari and Edge: untried, as the contract says.

## Which changed packages ci alone would not run

edge/words: its turbo.json names no CHECK_HOST. app/browser-tool, tool/browser-capture and tools/checks name it.
