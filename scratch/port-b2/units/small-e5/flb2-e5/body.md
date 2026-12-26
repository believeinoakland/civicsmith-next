A text kept inside the team (a reading-room or paywalled standard's) stays kept in the other copies of its file once the document it was entered from is expunged. Closes the flaw notice `ntcysax42`: until now the assistant was given a second copy's text whole as soon as the first was gone.

**What it does**
- `intake/text`: as a document is expunged, `forgetText` first writes down the ids of the other held copies of its file, read or not, with the expunged document's id beside each. `keptFrom` then asks what is kept of that id too. A copy that is itself expunged hands its marks on. A member reads as before, and an archive or page that merely has the file in it isn't marked.
- `intake/capture`: a new internal read, `copiesOf`, answers the other held documents whose own file is the same bytes. It gives out no digest and applies no sight.
- Two tables in `intake/text`, of ids alone: `kept_copy` (travels to administrators) and `kept_copy_of` (never travels).

**How it was checked**
- `pnpm check packages/intake/text` and `pnpm check packages/intake/capture`, after main was merged in: 0 failed. The merge had one conflict (`src/asking.ts`, with 915's `anyone`), so the rest was type-checked: 0 failed.
- Two cases in `intake/text`, through the real `expungeDocument`: a second copy, a later copy, a correction, a copy put back, copies never read, and an archive. The second failed on the first build's code. One assertion in `intake/capture` holds `copiesOf`, an archive's case included.
- A blind check of the first build found five faults; all are mended.
- `copiesOf` was added while landing. It closes a gap found by reading: a kept document never read, expunged while its damaged bytes were being put together again, would have left its copies unmarked. That moment itself has no test; the code no longer depends on it.

**Contract changes, and who must act**
- `intake/capture` `copiesOf`: new. Nobody; `intake/text`, its one user, asks it here.
- `intake/text` `keptFrom`, `forgetText`: their comments alone. Nobody.

**Technical decisions (text for a harvest map §6 item)**

> **A kept text stays kept in the other copies of an expunged document's file** (26 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words).
>
> It mends `ntcysax42` in `intake/text`, over items 906 and 914. (1) As a document is expunged, the other held copies of its file are written down by id with its own id beside each, never a digest. *Reading* of `d5kpaf`: an id may stay, but a digest would let whoever has the file show that the team had held it. *Tradeoff:* once no copy is held, the same file brought in again is read like any other until the text is declared from it. (2) Whether anything is still kept is asked of the norms each time. *Reading* of `aj7pvs`: an entry that holds the expunged document's id alone knows no place in it, so each copy is kept whole until nothing of that document is kept. *Tradeoff:* a passage that a correction had opened closes again. (3) Which document was expunged never travels. *Tradeoff:* in a team's copy put back such a copy is closed for good to all but members, and no correction opens it. (4) An archive or page that has the file in it is no copy: marking it would close what stands beside the file. (5) `intake/capture` alone answers which documents are the same file (`copiesOf`), read or not.
>
> Nothing to fold.

**Left open**
- No package purges one document today (only tests call `purge`). Whoever first builds that must tell `intake/text`; the comment of `keptFrom` says that such a purge tells nothing here.
- Marks aren't cleared when a correction frees them. They then have no effect, and go with the copy.

**Known faults:** none.

**Notices:** this closes `ntcysax42`. It lands past `njc48gssz` (`intake/capture`, requirement `vkn739`): that is about which telephone numbers are covered in what is published, nothing in the package cites it, and this change doesn't touch it.

**Questions for Bob:** none.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcedE2NdB7SmU4kW4U9S
