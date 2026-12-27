What confirms an archive also confirms what was in it (`5amcbs`), and a case did not go by that for a file cut from an archive.

**Asked for again.** Before a case is signed, a co-attestation that failed is asked for again (`mxjzg3`). For a cut file `readyEvidence` of `slice/case-evidence` asked only for the file itself, so an archive whose public copy had failed was not asked for again. It now has `retryAttestations` of `intake/attestations` ask for what the archive lacks. None is asked on a day whose hours the case may not tell, nor where the file's source is withheld.

**Told.** A case called such a file co-attested by its own timestamp alone, though it came from an address inside an archive of which no public copy is held. So a published case could claim more than is so.
- `slice/case-evidence` says once whether a file was cut from an archive that came from an address (`cutFromServed`). A public archive's copy is then that archive's, shown and lacking for the file as it is for the archive.
- `Material` of `slice/case-facts` states `cutFromServed`, and `lackingVouchers` goes by it, so the page and the judging agree. The published page and the checker's specification say the same.
- The page says that the public copy is of the archive file and not of the file by itself. It is not given as the file's own archived copy.
- The notice that a covered file can still be had whole elsewhere now counts the archive's address too.

**What a reader should know**
- `cutFromServed` is a new field of the case document, required of every document whose source is named, and there is no reading of a document without it.
- A timestamp held over the archive alone is not shown for the file, since a case's token is over the fingerprint it states of the document. `readyEvidence` asks for one of the file's own; until one comes the case says that it can show none. That is less than `5amcbs` gives the file, never more. Showing the archive's token would change what a token in a case is over, and is not done here.

Closes the flaw notice `nbaa98nsp`, and `nzj77bag1` as far as a case claimed more than is so.

Tests: the archive's failed copy is asked for again, but not on the day an unnamed source's material came in, and the file reads as lacking it; a cut file with a timestamp still lacks the archive's copy; the page says so. No test runs a case in which the archive's copy is held and shown for the file. `pnpm check` passes for the ten packages changed.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhceeJEABVR49faWuQ39m
