# `br-save-once`: a save of a draft answers the check too, so that the case is composed once

Mends the notice `nm2620ms1`: each save of a later edition's draft composed the case twice, once in the save, for the draft's copy, and once in the check that the page asked for right after. That was read in the code and never measured, and so isn't said here how much time it saves.

**As decided here:** an owner who writes a part of a draft, or takes one up, is answered with the act what `checkCase` would answer them with the thinking closed, from the one composition that the act made. Nothing of it is kept between calls (`jc5qp7`, `kr2j97`), and nobody but an owner is told any of it. The save is committed first, as before. Where the check can't be told by it, the act says nothing of it, and Case asks by itself as before: where it couldn't be made, where another act on the draft overtook this one, and where a new case has its id already, since its copy is composed without one.

Case takes that answer for its own question once. Every later act on the page, "Check again", coming back to the page, and whatever was asked again while the save was under way ask anew. The shell does it (`answers` of `act`), since after an act it asks everything a screen reads again, and a screen can't tell of an act in the assistant's or the guide's panel.

An older page asks as it did, and is answered.

## Must act

- `slice/case-drafts` `DraftWritten` -> none: `checked` is a field more, which may be absent, and `ui/case` takes it here.
- `slice/case-drafts` `CopyKeeper` -> none: `evidence` may be given somebody to tell; a keeper that tells nobody stands as it is.
- `slice/review-copies` `DraftComposer` -> none: the same of `compose`; `slice/case-checks` tells it here.
- `slice/case-checks` `*` -> none: `DraftCheck` and `registerDraftCheck` are new, and the composition root fills that slot here.
- `slice/case-preparation` `*` -> none: `draftCheck` is new, and given by the root here.
- `ui/shell` `ActOptions` -> none: `answers` is an option more; the comments about it are in fewer words.
