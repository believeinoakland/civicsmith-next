`passageText` of `intake/text` now gives each part that a machine read the legibility of its page, so that whoever looks for a passage can tell a page that was read well from one that was read poorly. Closes `nf5h9r8w4` as far as `intake/text` goes: `slice/filings` takes it up by the contract notice that this merge raises (`docs/engineering/slices/port/owed/b7-legible.md`).

**Decided here** (technical, under Bob's delegation):

1. **One holder.** The figure is read from the page's own account, the row that `pagesOf` gives, with its `partlyLegible`. Nothing works it out a second time, and no caller needs the four-fifths of `vv4y3c`.
2. **It is of the page, not of the part.** On a page where the file's own text stands beside what an engine read, it is of what the engine found there, and it tells of no line the engine missed.
3. **What isn't known is `null`, never guessed:** the engine or a model rated no word; or the part is of no one page, as a picture's words are, or what a machine had read in a letter whose file gave way to a copy. A part that no machine read has `null` too; `machineRead` tells the two apart. No part is of several pages: each unit of a paged document is of one.
4. **`passageParts` doesn't give it.** Its callers keep and compare words, and get what they got.
5. **It reaches no seal, digest or case.** `slice/case-checks` keeps a mark of how a quoted place reads, made of the whole of `parts`. It now leaves the legibility out, so a copy drawn before this still stands. That line is the only change outside `intake/text`. The other callers (`slice/find`, `slice/contradiction`, `slice/filings`, `app/plane`, and `slice/case-checks` where it quotes) take named fields alone.

**Two other notices on `intake/text` ask nothing more and can be closed:**

- `nzhbn7xxj` (`xr88q9`, item 986), by pull request 935: a letter limited to a project, brought in again by who can't see it or inside an archive, is kept as a new file, and a text declared from the letter stays kept there. The case "a text declared from a letter stays kept in another document of the bytes the letter had" proves both. Whether the file is refused or kept is for `intake/capture`. Pull request 1038 changed nothing in `intake/text`.
- `n2nvn0j3k`, by pull requests 956 and 935: `registerRegisterFiles` took an optional reader, which `app/plane` gives it; of `ReadingHeld` only the comment changed, on what `machineRead` counts. No package must act.

**Tests:** one case more is proved, inside an existing one: the legibility is what `pagesOf` gives, and `null` where no word was rated. `pnpm check packages/intake/text packages/slice/case-checks` passes; the callers type-check on today's `main`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
