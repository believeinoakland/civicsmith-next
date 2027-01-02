TITLE: slice/litigation-holds has its code: which holds stand, what each reaches, and who is told of what was removed under one

BEFORE IT IS OPENED: take out this head (three lines); take out what has landed or been mended since; give the last merge's facts as they then are.
-----
`slice/litigation-holds` is written whole from its contract, in the split of the packages over 100 KB (harvest map §6 items 525, 528 and 529, wave 14).

## What it does

- Places a hold on an action, an entry, a project, a case or pressure, with its reason and what prompted it; tells beforehand what a release would free; releases it; records each notice sent.
- One table and one function say what a hold reaches, for everything that asks: a purge, an expunging (`holdCheck`), a publication (`publicationHeld`), a limit on a document (`holdsResting`).
- Lists pressure wherever it came: on a reply, on a filing, or recorded here. A legal threat of which nobody has said whether a hold is needed stays before the members.
- Tells whoever placed a hold what was removed under it, read from the feed of each package that expunges; expunges its own words.
- `app/plane` starts it, registers `holdCheck` with the store, where nothing stood, and gives a case its determinations by `determinationsForCases`; `edge/words` has its words.

## How it was checked

Its cases run over worlds of the packages beneath. A blind check read it against its contract; its findings are mended, but for the known faults below. After claude/w13-case-preparation, claude/w14-action and `main` were merged in, `pnpm typecheck` passed whole, and `pnpm check` of `app/plane`, `edge/words`, `slice/restore`, `slice/action-keeping` and `slice/litigation-holds` passed.

## Contract changes, and who must act

- `slice/litigation-holds` `HoldToldCode` gains `removed_by_unsaid` -> none: `edge/words` has its words. `registerBundleAction` and the two code types: comments alone -> none.
- `slice/action-keeping` `ActionDeed` gains `marked`, the note of the mark of pressure an act made, and says that `wrote` of a recording is the entry's note -> none: `slice/litigation-holds` reads it here.
- `slice/watches` `expungeSecondLookNotes`: its comment alone -> none.

## Technical decisions (harvest map §6)

**slice/litigation-holds, as it is built** (a session, under Bob's delegation, items 208 and 243). (a) A hold released in the same millisecond as a removal still stood at it, and an instant told in whole seconds is any moment of its second. *Tradeoff:* one placer too many may be told, never one too few. (b) A feed, or a piece of the consumer's work, that fails stops no other, and is told once nothing else is to be done. (c) `expungeFromHolds` judges everything named first, then takes each thing in its own commit. *Tradeoff:* a hold placed between two leaves the first gone and refuses the rest; the act may be repeated. (d) Pressure expunged loses every word; its day, kind, project and document's id stay, since the hold it prompted goes on by them. *Reading.* (e) An administrator who may not see a hold isn't told of its release; of a removal they learn that it happened, by whom and when. (f) `holdsResting` counts each hold on a case, published or not. *Tradeoff:* a document named in a notice of such a hold can't be limited though the case is only prepared. (g) `beforeReleasing` of a project or a case names every kind it keeps, whether or not there is any. (h) Each question opened from pressure is a new one; those opened from a filing are listed as none. *Reading.* (i) Whether a case's determinations moved is `null`, "can't be told", until `slice/determinations` tells it, so no case is told as held.

## Left open

- `registerBundleAction` is unfilled until `slice/filings` and `slice/counsel-packets` stand, and the feeds of `slice/projects` and `slice/action-dates` are added as each is started.
- `nscep1k0p` (`slice/determinations`): the line of `app/plane` in (i) goes once it is mended.
- The rest is on [the unit's page](docs/engineering/slices/port/owed/w14-litigation-holds.md).

Known faults:

- `nqfe2g4ne`, in `kernel/record`: `focusOf` can't place a bundle held in a project's own scope. Until it does, any hold in the team stops a purge of another project's stance or journal, or an expunging of its words as confidential. `holdCheck`, registered here, is what makes it felt.
- `nhycx3q0h`, in `slice/success-records`: `sees` of `determinationsForCases`, written here, answers no of everything for a reader outside the team, so a review copy for one covers every sentence that cites a determination or an outcome. Nothing is shown that may not be.

## Notices

- Closed by this: `nzpr2d8jd`, `ndrs78cyg`, `nmqkbtvdv`, `nneeqyyyj`, `nrc1mh7ag`, `n0kawkytq`, `n5fpf425m`, `nt33ek19d`, and this package's share of `n90awym4h`.
- `8tgk19` is retired in the canon with the landing.
- Those that `canon notices --below` names besides are on packages this only uses, and speak of nothing it changes.

Questions for Bob: none.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq
