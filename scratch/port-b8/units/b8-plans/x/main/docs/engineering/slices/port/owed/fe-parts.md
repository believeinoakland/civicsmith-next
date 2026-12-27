# `fe-parts`: a member's part stays closed until all of it was read, and says so

Harvest map §6 items 525, 531, 533 and 556 (`j3d8gp`, `m99y27`). The rest of the mend of the flaw notice `n16rq51sf`, whose heart [`tc-restore.md`](tc-restore.md) has.

## Met

- `intake/source-parts`, of the flaw notice `n16rq51sf`: what of a part can't be read here is told to its member later too (`SourcePartStanding`, `unread`), in a table of its own, `unread`; and a part of a later form is told as unread, and no longer as opened by the wrong passphrase.
- `intake/sources`, of the same: a statement of who gave an arrival that a purge took is left out of an opened part and not counted as unread, so that it keeps no part closed for good.

The blind check of the whole mend found five more things that a part opened more than once, or in two calls at once, did wrong. All are mended:

- `intake/source-parts`: the alarm is set after a partial opening too, and where an owner throws after another put its rows back. Before, only an opened part's own pages set it, and the owners' consumers weren't woken.
- `intake/source-parts`: of two calls at once, the one that found the part's pages no longer closed was refused `part_not_opened`; it now answers when the part was opened.
- `intake/sources`: an item cleared here before the part was opened (again) counts as what every member could see, so the entry learned from it is seen by its member. Before, it was hidden from them for good.
- `intake/sources`: what an entry was learned from counts as unread where the item it names is unread; one known only to have been expunged is left out and not counted, since no update brings it.
- `substrate/people`: after a purge of the whole store no part brings a link back, in a first opening or a later one. It goes by whether this store was ever purged, not by instants: a copy is put back only where nothing was purged (`isNewCopy` of `kernel/store`), so any purge came after it.

## What an owner counts as unread

A row that isn't of the form this release writes is counted by each of the three; that is what an update can mend. Beside that, each place that answers "not read", and what brings it about:

| Owner | Where | What it is |
|---|---|---|
| `intake/sources` | an entry, a statement of who gave something, whether a member knows a source, a question or a consent, of a source not held | an altered part: the inbox's rows of the same part bring each source it names, put back first, one let go here among them |
| | an entry or a consent that says something else than the one held; a removal, or a statement of who gave something, likewise | an altered part, or two copies at odds: nothing here changes those columns once written |
| | a removal, a detail, a reader or what an entry was learned from, without the entry; evidence, a doubt or a reading, without its consent or entry | an altered part, or one whose entry or consent was itself unread: a part holds both or neither, and no entry or consent is ever deleted |
| | what an entry was learned from, where an item it names is neither held nor known here to have been cleared or expunged | the item was itself unread, which an update mends |
| | a statement about an arrival of another document | an altered part |
| | a statement about an arrival that names nothing here | a purge, in the ordinary course: **mended**, left out and not counted, after a first opening too |
| `intake/inbox` | a sender whose pseudonym differs | an altered part, or two copies at odds: it is never changed. The digest and the key mark may differ (`tc-source-key.md`, point 7) |
| | an earlier key that isn't the key of its mark | an altered part |
| | an item whose sender isn't held | an altered part: a part holds the sender of each of its items |
| | an item by an arrival that another item came by, or that differs in what is fixed | an altered part, or two copies at odds |
| | what a sender gave, without the item | an altered part, or one whose item was unread; one cleared or expunged here is read and left out already |
| `substrate/people` | a link under an id that another link has here | an altered part: a link is replaced, never changed |
| | a replaced link without the one it stood under | an altered part, or one whose governing link was unread |
| | any link, after a purge of the whole store | the purge, in the ordinary course: **mended**, left out and not counted |

## Owed by others

- `ui/settings` and `ui/intake`, claude/tc-screens: "Your part of a copy" stands while `kept` is true and `opened` is `null`. Where `unread` is there, it says that the rest came back, how many things couldn't be read, that they are kept, locked, that the part is opened again with the same passphrase once this Civicsmith was updated, and that until then they stay behind in any further copy; the act is offered as before, and trying it too early does no harm. It says so of the answer of `openMyPart` too, and never that an update will surely help, or that anything is lost. A part that isn't open may still hold, sealed, what was expunged here since. The sentence that shows the number is written with that screen.

## For the canon

- `j3d8gp` may say that what a release can't read of a part stays closed, and is opened after an update. Nothing waits for it.

## Must act

- `intake/source-parts` `sourcePartStanding`, `SourcePartStanding` -> none: `unread` is a field that may be there, which `ui/document` and `ui/intake` don't need, since their warning goes by whether any copy is named.
- `intake/source-parts` `openMyPart`, `ChooseByCode` -> none: no screen calls the one yet, and the words of the other are in step here.
- `intake/inbox` `itemLetGo` -> none: it is new, for `intake/sources` alone, which takes it here. It says why an item that a part names isn't held; `itemsKnown` answers none for each of the reasons.
- `substrate/people` `peopleLocked` -> none: its comment alone, that no part brings a link back after a purge.
