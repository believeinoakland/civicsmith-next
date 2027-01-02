A change of a duty is taken from everybody once a document that only some could see is expunged, where that document said whether the duty's law was in force. Read in the code on 30 December 2026; nothing was run. It is so on `main`, with and without harvest map item 1265.

What goes wrong: a change that several readings come to alike is recorded once, with the answer of its source as those read it who see the most, and with the documents that this answer cites (`recordPart` of `src/transitions.ts`, `daysFrom` of `src/behind.ts`). Whoever can't see one of these documents is told their own answer in its place (`restsSeen` of `src/rests.ts`). Once that document is expunged, the change goes with it for them too, and the next pass records it anew.

Example: a duty is overdue for all. A letter of Ann's project alone says until what day its law is in force, and is cited in the answer recorded. The letter is expunged. Bo's "Overdue" goes, and he is noticed of the same lapse a second time an hour later: from that he can tell that something he can't see went.

What it breaks: `8vc2p7`, `m3nb22`, and `6t0dsw` (once).

What to do: as is done for a contract's period since item 1265 (`Rests.own`): record the answer as whoever sees the least of those told reads it, with its documents alone, and tell each their own beside it.
