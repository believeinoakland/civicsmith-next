An administrator now confirms the offices the team deals with, or says of a wrong one which it really is, and every member sees where each came from (`8a58kc`, `4wkwsy`, `f02fb3`, `p8gvwb`). `substrate/organisations` had both acts and no screen showed them (harvest map §6 items 531 and 533; `owed/w4-organisations.md`).

**What it does**
- **Places and offices** (`ui/settings`, new `src/offices.ts`) lists the offices held, 25 a page by name, or those searched for. Each says whether it was filled in from a place's rules or named by a member, who confirmed it and when, or which office it really is. Who holds one is asked for by a press.
- Administrators have "Confirm this office" on each not confirmed, and "It is really another office" on each not corrected. Confirming a corrected office takes the correction back, and the screen says so. Other members see all of it and no act.
- **Setup** (`ui/entry`, new `src/offices.ts`, taken out of `setup.ts`) shows the same list and has "Confirm the list". The part is done only once every office held, on whatever page, is confirmed or corrected.
- An office added on either screen is confirmed by the same press. If confirming is refused after the office was registered, the screen says so, and the next press only confirms.
- `edge/words`: the sentences for all this.
- Mended on the way: a place held whose rules Civicsmith no longer holds stayed ticked without being drawn, so saving the places could be refused; it is now listed and can be unticked. Enter in the search for an office, and in the settings field that adds one, pressed nothing; it now does.

**How it was checked**
- `pnpm check` on `ui/settings`, `ui/entry` and `edge/words`: 0 failed. `main` was merged in afterwards without a conflict; it brought documents alone, so nothing was run again. The key lists are current.
- A checker's seven findings were all real, and are mended.
- Both screens were used in Chromium at 1200 and 390 pixels, over made-up answers. Not tried in a browser: a second page of the list, a place whose rules are gone, dark, and the last round's mends at phone width.

**Contract changes, and who must act:** none. The dry run raises no notice.

**Technical decisions**, as the text of a harvest map §6 item (its number is the discussion session's to give):

> **An administrator confirms an office or says which it really is, on Places and offices, and confirms the list at setup** (25 December 2026, decided by the sessions that built it, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). In `ui/settings` and `ui/entry`, for items 531 and 533. (1) "Confirm the list" confirms only the offices shown that nobody has spoken for, and isn't offered while how they stand is unread. *Tradeoff:* the number confirmed can be less than the rows. (2) *Reading* of `4wkwsy`: the part is done once every office held is confirmed or corrected, read from the whole list. *Tradeoff:* two more reads as setup opens, and two for each further 200 offices. (3) Adding an office registers and confirms it at one press; where confirming is refused, the same press then only confirms. *Tradeoff:* the button keeps its name, the sentence above it says what it now does, and the list shows the office once it is read again. (4) In a chain of corrections the row says where it leads now, and what the administrator named said. (5) Finding the right office shows the first 25 found and says when there are more; nothing is chosen beforehand (`jszacq`). (6) Correcting stands on Places and offices alone, and setup leads there. (7) Each screen has its own code for a row, since no screen package imports another. *Tradeoff:* some 75 lines stand twice.

**Left open**
- `y830vm` says that nothing but what it lists is an administrator's, and lists neither confirming nor correcting an office. The words to fold are in `docs/engineering/slices/port/owed/sn-offices.md`.
- claude/sn-subjects adds four of the same words (`screen.places.office-confirmed`, `-corrected`, `-filled`, `-really`). It isn't on `main` yet; whichever lands second keeps each once.

**Known faults:** none.

**For Bob:** nothing new. `qkxjbs7xa`, on what correcting an office means, is open, and this is built as decided meanwhile.

**Notices**
- Met, to be closed by this pull request: `nmw0aqxv6` (`8a58kc`) and `ndf1hha2g` (`f02fb3`).
- Landed past, by item 533. On `ui/settings`: `nrmq5g5hj`, `nq34r5eez` and `nss48t7hf` ask for the complete copy on Your team, which this branch doesn't touch; claude/tc-screens has them.
- The others are on packages that `edge/words`, `ui/settings` and `ui/entry` only word or ask. None is on `substrate/organisations`, whose acts these screens offer, and none asks anything of the offices, of Places and offices or of setup. The branch changes no code of theirs, and none can be mended in it:
@@
