# `sm-b4-word`: a member's word speaks for just the files it was given for

What one sender sends to a docket one after another is looked at together. Where a file of theirs that is public there can't be opened any more, the word is of the others. That word was told from an older one by the time at which the file closed. A purged file, or one held for a part of it, gives no such time, and no time tells whether a later word was given for these files or for those on another docket.

## Met

- `slice/case-checks`: `n58n2vqn6`, its three cases. The files that nobody can open belong to what a word is given for, by a mark, and no time is asked for.

## Decided

- `slice/case-checks`: the mark is a digest of the ids of the files that nobody can open, in order. Ids are drawn at random, so it tells nothing of what a file held. The same files make the same mark, so a word given for them answers until one of the files, or what is lacking, is another, or, as for any word but `whole`, until another standard is declared.
- `slice/renditions`: the member gives the mark back with the word (`lacking` of `SoldTextGiven`), as a docket shows it with the look (`lookLacking` of `FilingShown`). Not chosen: to refuse a word wherever no time can be told, since where every other file is closed no word could ever answer, and the response would wait for good. *Tradeoff:* a word given on one file alone, `none` too, no longer answers beside a file that is closed: a member looks once more, as they do beside one that is open. *Tradeoff:* the mark is taken as given; a wrong one makes a word that answers for nothing.

## Must act

- `slice/renditions` `soldTextSaid`, `saySoldText`, `soldTextWords`, `SoldTextGiven` -> none: each takes `lacking`, `null` for nothing; `slice/case-checks` is in step here, and no screen calls them yet.
- `slice/docket` `FilingShown`, `SoldTextKnown`, `LookTold` -> none: `lookLacking` is new, and `lacking` is a mark and no longer a yes or no; `slice/case-checks`, which fills the slot, is in step here. A screen that asks for the word passes `lookLacking` on.
