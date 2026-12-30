# fl22-b: left (26 December 2026)

WAITS for a mend of `n3bnaecag` in substrate/organisations (a package this unit may not change): a read, at once and with
no sight, of every office that was read in an office's place, in order, an entry only where an act made it read otherwise.
The notice holds both parts: a first confirmation fells a breach (V1), and two corrections to different offices let one read
live again (V2). V3, V4 and V5 are mended and pushed.

Then, in slice/determinations (small):
- src/standing.ts: `OfficeRead` keeps how many readings there were at the look; `normMovedSince` gives one entry for each
  since (only for a breach), in place of "office corrected" / "office put back".
- src/reading.ts, `markOf`: the list in place of `officeActsMark`.
- contract.ts: the head's rule ("and a breach, where the office was corrected and confirmed again") may say "how its office
  is read" among what is changed more than once; `DeterminationMark` loses "Confirming the office may too." The contract has
  89,991 bytes of 90,000.
- test/workers/standing.cases.ts, the last part of "a norm that is found not to bind fells a breach...": an office only
  confirmed leaves it live; the office it was corrected to, only confirmed, too; corrected to one that isn't bound and then to
  one that is, it falls. The checker's probes are in check/pkg/test/workers/probe.cases.ts (p1, p2, p4).
- docs/engineering/slices/port/owed/fl22-b.md: take the line on substrate/organisations out of "Owed by others".

`nhekq2s1j` (NormChanged, substrate/norms) is raised too: a citation of a norm counts as a change of its force. Its mend here
is in src/moves.ts (`norms` reader), once the feed gives a relation's set and kind.
Last whole check: fix/check2.txt.
