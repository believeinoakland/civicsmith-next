# claude/w7-content-after: ui/document and ui/find show what slice/content and slice/renditions newly tell

**State.** Finished and committed on claude/w7-content-after (worktree /home/user/w7-content-after), not pushed, no pull request opened (the task asked for neither). origin/main is merged in, with 737 (w7-content), 723 (w6-after) and 719 (w6-family): all merged, so the landing waits for no branch.
**Checks.** `pnpm check packages/ui/document packages/ui/find packages/edge/words` passed on the merged tree, and ui/document once more after a formatting line; biome clean; the key lists match the canon; `canon merged --dry-run` raises no contract notice.

**Found done already.** claude/w6-after had shown `readInPart` beside a passage, a side of a contradiction and a piece found, with one sentence for all (`screen.document.more-stands-here`). A refusal's `reason` (`not_read`, `read_in_part`) had its words in edge/words.

**Done here.**
- ui/document, `src/citing.ts`: `limitSaid` is the one place that says a limit on use. It now stands beside a translation (`Translated.useLimit`) and beside a passage opened without its words, which lost it before. A passage nobody read says so, opened or among several to choose from, in place of "more may stand".
- ui/document, `src/keeping.ts`: the limit of its document stands beneath a photo.
- ui/document, `src/cited.ts`: what goes with a passage in the list stands in small letters, as it does once opened; it was broken in two lines.
- ui/document, `wordsMissing`: "Undetermined" is said only where nobody read the words. That a passage is held back, cited as a picture, without text or not kept is said as a fact, in a contradiction's sides too.
- edge/words: `nothing_to_translate` read "There are no words here to translate.", which may be untrue where nobody read the place. It says now that no reading gives any.
- One test a screen. No new code, no new key.
- Page: docs/engineering/slices/port/owed/w7-content-after.md; one sentence in port/ui-drawings.md.

**Looked at** beside the drawings (`document`, `finder`), light, at desktop and phone width, over given answers. The drawings have no place for these sentences, so they stand in small letters under what they are of. Nothing overflows. The last change to `wordsMissing` came after the pictures: it alters only how "held back", "cited as a picture", "no text" and "not kept" are drawn, and those weren't pictured.

**Contract changes:** none. **Must act:** none.

**Decisions, each with its tradeoff.**
1. A photo's limit is taken from the passages marked in it (`contentOfDocument`), since the picture comes as bytes and no op tells a document's limit by itself. *Tradeoff:* a photo in which nothing is marked says none. By `RegisterForm`, a register's rows come from delimited text, a spreadsheet or JSON, never from a picture file, so no photo is known to have one today. *Instead of:* a field in `PhotoShown` of slice/renditions, a package this unit doesn't change.
2. Closed, an unread passage in Document's list, and one in Find, says "More may stand at this place than was read.": their answers (`ContentShown`) don't tell part from nothing. It is true of both. Opened, it says that nobody read it. *Tradeoff:* less exact until opened.
3. No sentence of its own stands at the act of vouching: that more may stand there is said right above it, with the words. *Tradeoff:* it isn't repeated at the button.

**Left as it is.** A passage cited as a picture shows no picture when opened, as on main: it says that it is cited as one, with its limit. The task doesn't ask for the picture. "Undetermined," is followed by a whole sentence wherever content's codes are its reason, also as on main.

**Notices.** Met here, to close with this unit's pull request: `n4sm33qp9` (`Translated`, `Carried`, `PictureShown` of slice/renditions, on ui/document). No screen asks how a document travels (`Carried`), so nothing of it is to be shown. Standing past this unit: ui/document `nd2ht9d8p`, `nnak31929`, `nwyqa6qhe` (figures and contradictions, wave 9's); ui/find `n8069cb71`, `ny06faz37` (files of registers by period, the registers' own unit's).

**Questions for Bob:** none.
