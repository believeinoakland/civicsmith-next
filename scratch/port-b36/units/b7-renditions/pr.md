`slice/renditions` now says whether what keeps an archive out of a case passes by itself, and `slice/case-evidence` asks it instead of working that out from the archive's listing. This mends the flaw `nd0ykg5xg` on `Carried`.

**What is decided**
- **`passes` stands beside the reason.** An archive that may not travel, and a document that is out of use, are answered with `passes`: true where nobody has to do anything (a scan, a cutting, bytes out of reach just now), false for what stays. *Turned down:* new reasons beside `held` and `contents_unknown`, since every reader would then have to know which of them pass.
- **What stays is told before what passes.** An archive with a picture in it and a file still to be scanned reads `holds_a_picture`, since waiting won't help. Something covered in one file is such a thing too, though another file was not looked through yet: no look would let the archive go. That nobody looked through a file is told once nothing else keeps the archive. Where a file was cut from several archives, one that may yet travel is told first.
- **Whether a file's own state passes is `intake/file-safety`'s to say.** It passes where `next` of `useOf` has `wait`. The list of causes that `slice/case-evidence` kept for this is gone, and so is `MaterialHere.archiveWaits`.
- **Bytes that are lost don't pass.** Where the storage can't be reached, the archive waits; where it answers that it holds no such file, no later try changes that, and the archive stays. *Turned down:* to wait for both, since a case would then wait for ever with nobody told.
- **`slice/docket` goes by it too.** An archive that only waits is barred by `copy_being_made`. Before, it read `copy_impossible`, whose words tell the member to bring another file. Its contract's comments are shortened to about 97,000 bytes, with no promise dropped.

**Where a case is answered otherwise than before, because the walk was wrong**
- A file in the archive whose bytes couldn't be read just now: the archive waits. Before, no copy could be made.
- A file that was just cut and that file safety holds nothing of yet: the archive waits. Before, no copy could be made.
- An archive with a file that waits and another thing that keeps it for good (a picture, something covered, an archive of a kind that is never opened): it can't travel, and that is said at once. Before, it waited first.
- A file that waits for its scan and that the caller may not see: the archive can't travel for them. Before, it waited, though it would never have travelled for them.

**Tests:** one case in `slice/renditions` for what no other proves: bytes out of reach, bytes that are lost, a kind that is never opened, and which of two causes is told. The scan and the cutting stay proved by the case in `slice/case-evidence`. The case of `slice/renditions` on covers has one more line, for a covered file beside one nobody looked through. `pnpm check` of the three packages and `edge/words` passes.

**Notices**
- Closes `nd0ykg5xg`, and `nkfp3k8n8`: nobody must act on `SoldTextSaid`, as the owed page says.
- The merge raises one on `slice/case-checks`: it still states an archive that only waits by its fingerprint, and has to wait for it (`docs/engineering/slices/port/owed/b7-renditions.md`).

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
