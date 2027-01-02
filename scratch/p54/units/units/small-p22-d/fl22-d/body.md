## What it does

`slice/answer-check` decides whether each sentence of an AI's answer may be shown. This mends the flaw notice `nv5kt4fz5` on `checkAnswer`, whole:

- **A denied cause stands where a source denies it.** "The delay was not caused by the vendor." stands on "The delay was caused by heavy rain, not by the vendor.". It was withheld as `cause_not_sourced`.
- **What opens a sentence is told by itself.** "The mayor left." stands on "After the mayor left, the clerk signed the lease.".
- **A sentence or a quote that breaks off is withheld**: "The clerk signed the lease with the.".
- **Two true sentences that were withheld now stand**, both added to the notice while this was landed: "The roof was paid for." on "The city paid for the roof.", and "The mayor read the lease he had asked for." on the same sentence with "quickly".

It also stops untrue sentences that passed, many of them on `main` before. A part of a sentence was told by itself though the rest said whose word it was ("the vendor swore the roof leaked and the city sold the park"), in what tale it was so ("... and the mayor left in the play"), took it back ("... and the money was sent back") or called it false ("... and the signature was forged"). What a report "requires" was told as done. "Smith was the clerk who took the money" gave that he was the clerk. A very long sentence that sets causes apart took up to 27 s, and now takes about 0.1 s.

## How it was checked

- `pnpm check packages/slice/answer-check` and Biome pass, after `main` was merged in without conflicts. New rows are in `borne.test.ts`, each for a promise that was broken. No assertion was weakened.
- A blind checker read the unit up to 62223ebee and found V1 to V12 and A1. All are mended or shown not to be faults in c627f930b.
- **No blind checker has read what came after:** c627f930b, which reworks how parts of a sentence are told, and the two commits made while landing. Whoever landed it read c627f930b and tried it on some 45 new sentences. That found two faults, both mended here: "not caused by the vendor or the city acting together" gave that the vendor was no cause, and "the signature was forged" took nothing back. The trial sentences of the unit's fix were run again at the end, with the results they should have.

## Contract

- `checkProposed`: its comment alone, which now says that something was not the cause may stand where a source that was read says so. Must act: none, since no package calls it yet. `canon merged --dry-run` raises no notice.

## Technical decisions (text for a harvest map §6 item; its number is still to be taken)

**What `slice/answer-check` tells of a part of a sentence, of a denied cause and of one that breaks off** (26 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings, and none of it Bob's words). For the notice `nv5kt4fz5`. (1) A denied cause is borne out only by a source that denies the same of the same thing, in listed forms ("by rain, not by the vendor"). *Tradeoff:* "caused by rain, not the vendor" bears out no denial, since it may set the effect apart. (2) A proposal may deny a cause that a read source denies; the cause itself it says only as supposed or in a quote. (3) "After X, Y" gives X where both tell of what was and Y has a listed verb; "before" and a closing clause don't. (4) A part is told by itself only where the first part tells one thing outright and what is dropped says nothing of whose word it is, how sure, in what tale, or that it was undone. After "in" and "on" only listed places, papers, events, names and dates are harmless. *Tradeoff:* a true sentence is withheld where its source has another word there ("in the attic"). (5) A sentence breaks off at listed words, unless a source ends so or what the word leads to stands before it. (6) An aside says who somebody is only by a listed role. *Tradeoff:* "the surveyor" is withheld. (7) "Was paid for" is read as "paid for" that thing, and "he had asked for", after the thing, only says which it is.

## Left open

- Each tradeoff above withholds something true and lets nothing untrue through, which the package's rule asks where it can't be told ("Where it can't be told whether a sentence may stand, it may not").
- What takes a statement back is a list of words, so a new way of saying it has to be added there.

No known fault is open. No question for Bob. It closes `nv5kt4fz5`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq
