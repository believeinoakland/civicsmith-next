# The shell: what is read again, what is lost on leaving, and which button a guide rings (unit 7, part A, item 1398)

## Rulings
- **A reading says that it is asked again since the member's act (`again`),** a whole for as long as any part is; never for the fresh looks. Tradeoff: each screen with a verdict has to look at the mark (part C does, for six places).
- **The frame says it once, after 0.4 seconds,** on every page: "Done. This page is being read again.", after an act of which a part was refused or not done "This page is being read again.", and "Part of this page couldn't be read again, so it may show what was there before." Tradeoff: the work gives up a line at its foot while that stands.
- **Leaving is asked about in one place** where a text shown only now was neither copied nor saved, or words of the member's were taken by no act. Nothing is kept behind their back. It says "may not be kept", since words whose act got no answer may have been kept all the same. The question says what would be lost as things stand: it goes by itself once an act that was under way has taken the words. A text typed in secret is never noted for it, and a link's secret is out of the address before it is asked. **Not covered:** words that a screen moved into its memory by a press; a line not marked as words of their own; numbers, days, choices, files; words in the dock's panels as one page is left for another (they stay there); a page whose member the program couldn't be asked about just then. A closed tab and a reload are asked about by the browser in its own words, and by some browsers only once the member has touched the page, by those of an iPhone not at all; while the browser's own question stands, the page's clock does too, so that a lock that falls due comes as it is answered. A lock, signing out and a session that is over are never held: after 12 hours locked, or a reload of a locked page, the words are gone, as before. A link within the page isn't leaving, and no tool of the assistant's opens a page.
- **No mark where an act weighs "reasoned" and its screen asks no reason** (Arch, answer 5).
- **A guide rings the first of some buttons, told by the act's key.** `rings` stands beside the script's text, so a team's copied guide rings by the act alone.
- **ui/shell's contract is 99,973 bytes;** comments were shortened with every promise kept. The next change parts it first.
- **The reader's last commit of br-save-once in ui/shell is sound:** of two acts under way the later answer stands, and the older one leaves the question to be asked anew. Both merge conflicts were settled rightly (each keeps both sides).

## What people see now
- After an act, where reading takes long: that the page is being read again.
- On leaving: "This page shows something only now. If you leave, it can't be shown again." and "You wrote something here that may not be kept yet. If you leave, what isn't kept is gone.", with "Stay here" and "Leave anyway".
- What is missing at a button goes, or says the next thing, as it is given.
- An act opened at a row's end opens beneath the row, across its width.
- In a guide, "Back" and "Next" stand right under the step's words; adding a file counts as adding; declining an option doesn't count as choosing one; inviting is offered to administrators alone.

## Canon texts for Arch
packages/edge/words/src/words/wizard-screens.ts: `first-question-4-what` (50mefr), `first-question-6-what` (gc513k), `demand-2-what` (q6hvce), old and new as in section 6 of paper-read.md. The comments above those steps in ui/wizards src/library.ts change with the entries' titles.

## Old cases changed
ui/shell test/leading.test.ts and shell.test.ts (`ring` takes a list); ui/wizards test/desk.ts, wizards.test.ts (Add rings two), offered.test.ts (two are for administrators); app/plane src/library.ts, two digests.

## Notices met by part A
n3w0kn4bs and ntqmmjpms (6-3, 3-15) whole; n2nk6rpe5 whole (ring, `administrators`); nnsax4j96 F14, F16, F18 (F17's words stand, its page is C's); the shell's half of nhnaq1p6t, ndb1bk05e and ngg1kns3a.

## Who must act
Nobody: docs/engineering/slices/port/owed/b29-shell.md, which also states it for claude/br-looking. The dry run raises no notice.

## Checked
Types of everything that rests on the changed contracts; the three new test files without a browser and `losing.test.ts` of ui/shell, each once, all passed; biome, key lists. Looked at in pictures, wide and narrow: the question (before its second sentence was reworded), the public page with the line at its foot, an act open at a row's end, and the line at the foot, with the dock and without. ui/shell's whole suite runs in `ci`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5enP5jFdVedtms9pbW8
