Flaws of letters that the walk found (`nbpaxtmm3`, `ui/action`; given to Port B by Port #45).

- **Parts 1, 2 and 3 were met already.** 1: a pause in typing calls what the field's last drawing asks, so it no longer writes over an answer pressed since (`674be5a08`, `ui/shell/src/given.ts`, `this.#paused.get(name)`). 2: before approving, a records request shows what the member asked for, to be read against the letter (1418, `askedHere` in `text-approve.ts`). 3: "Stat." ends no sentence (`03495ab82`, `en.ts:606`).
- **F14.** A letter and a template are drawn with what filled a blank marked and an open one as "[UNFILLED: How to reach your team]", the canon's marker (`xqks2a`); what is withheld or was removed says so, and isn't called unfilled. Sentences do the same. One line says what the marks and "[UNFILLED: ...]" are; other brackets may be the letter's own. The fields where a member writes keep the braces, and say what they are. The letter above "Change the letter", and a template above its blanks, show what is kept and not what is being typed, and the page says so there. A counsel packet's briefing stays as its template has it, with its blanks beneath, since the packet's file carries those words.
- **F15.** One reason true of both cases: "because the words that were approved weren't found in the document sent, or couldn't be looked for there". *Tradeoff:* the member isn't told which of the two it was; `asApproved` never says "no", by design.
- **F16.** "Add it to your team's record" leads to Add, for the action's project, beside the sentence that asks for it. It stands at a reply found elsewhere too, whose sentence asks the same. It opens in another tab and says so, so what was typed in the form stays.
- **F33.** The fingerprint in the stamp is drawn by `identifier`, as elsewhere, which breaks over lines. The file's text is the same.
- **F13 isn't built:** `jszacq` allows a default only where an entry names it, none names a letter's language, and `xqks2a` says of this screen "Never invent or default a value".

Run: the types of `ui/action` and `ui/interface`; `test/blanks-read.test.ts`, once, passed. F33 wasn't looked at on a phone: it rests on the style sheet's rule `.cs-row .id` (`screens.css`, `overflow-wrap: anywhere`), and the approval is drawn as such a row. After the reader's changes: the types again, and no test, since none rests on them.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekyGjxgZcNDsUfBhyc
