`slice/content` keeps the passages that everything cites. What is made from a document and is never evidence itself (the picture of a part, a translation, a covered photo, the copies that travel in a published case) is now `slice/renditions`' own code and tables; until now that package passed on items of `slice/content`. `slice/renditions` asks `slice/content`, which asks it nothing. This is content's part of wave 7 (harvest map §6 items 525, 528, 529 and 623), by the contracts written on paper, which are now the packages' own.

- `slice/content` tells its users of an observation that is expunged (`registerObservationForgetter`, `observationsChangedAfter`). `slice/standing` then removes what each question knows and told of it, and its id from what a question was asked to look in.
- `Content.earlierSince` tells since when a passage goes by an earlier reading.
- In step with it: `app/plane`, `edge/words`, four vocabulary names in `ui/document`, `tools/world-docket`.
- Contracts in bytes: `slice/content` 88,980, `slice/renditions` 51,666, `slice/standing` 32,543.
- What is owed: [`w7-content.md`](docs/engineering/slices/port/owed/w7-content.md).

## Flaws mended

- `nnvqx8dy3`: what `slice/renditions` writes or answers after a wait is asked anew first: is the document still held, seen and in use. A file no longer named by a copy goes.
- A passage is judged by the words it was made with, not by the steps of its reading alone. Words longer than are kept are given only while they are still those words; a quote must stand in the passage that is answered; a member's confirmation covers another passage of a page only where the page had the same words for both.
- A register's kept file has nothing to cite until its size is known, and then holds no picture or part.

Each has its test.

## How it was checked

- `pnpm check` of `slice/content`, `slice/renditions` and `slice/standing`, whole, before `origin/main` was merged in; and `pnpm typecheck` of everything before the last fixes, which changed no signature.
- `origin/main` merged in, and once more when a paper that this branch removes was changed there; nothing else conflicted. After the first merge, `pnpm check` of `app/plane` and `edge/words`, which both sides changed, and `canon package-keys --check`: both pass. One commit since brings the title of a cited entry (`vkn739`, item 756) up to date in four comments; the second merge changed documents alone.
- `ci` runs the rest, `slice/docket`'s tests over the changed `tools/world-docket` among it.

## Contract changes, and who must act

The merge raises four contract notices; the page gives the reason for every other change.

- `slice/content` `Content` → `slice/inquiry`, in wave 8: it gives `since` of its condition `read_again` from `earlierSince`.
- `slice/content` `observationsChangedAfter` → `slice/contradiction`, in wave 9: it reads the feed and removes what was said of an expunged observation.
- `slice/renditions` `Translated`, `Carried`, `PictureShown` → `ui/document`: it shows `useLimit` beside a translation and a picture.
- `slice/renditions` `Renditions` → `slice/case-preparation`: its start takes the handle, at its own job.
- Nobody else must act: the items that moved keep their names, and were taken from `slice/renditions` already.

## Technical decisions, as the text of a harvest map §6 item

**A passage goes by the words it was made with, and what is made from a document stands in a package of its own** (25 December 2026, decided by the sessions that built it, under Bob's delegation, items 208 and 243; none of it Bob's words). In `slice/content`, `slice/renditions` and `slice/standing`, for items 529 and 623. (1) *Reading* of `ymz66d` and `4s7mpn`: where a page is read later by the same steps, a passage cited before keeps its words. *Tradeoff:* the same place can't be cited anew for the later words, but only a place within it (`qt1a9dbw8`). (2) Each passage keeps a digest of its pages' words, so that a confirmation reaches only the same words. *Tradeoff:* one more column. (3) A passage longer than is kept is read to its end each time it is shown. *Tradeoff:* slower for long passages. (4) A covered copy made for a member's document and one for a fetched document stand in two rows. *Tradeoff:* two files for one document. (5) A covered text leaves out units that may hold the same places together, and never shows an address. *Tradeoff:* more is left out than was marked. (6) What was being made when a document went out of use is thrown away and made again. *Tradeoff:* the work is done twice. (7) Once an observation is expunged the feed tells the expunging alone, and no withdrawal before it. *Tradeoff:* a late reader doesn't learn of the withdrawal. Nothing to fold.

## Left open

- No translator is registered until `slice/assistant` takes `slice/renditions`, so `translate_content` answers `no_translator`, as its contract says and as on `main`.
- Four comments of `slice/assistant` and `slice/case-preparation` still name `slice/content` for items that moved: `ny1ws3e3g`, `n2vew06pb`, `ng0jzntfn`, `n6x14482q`.
- `slice/content`'s table of observations may name who told a member something. `q8mcrynqk` asks Bob whether he agrees that the name stays open in a copy, as on `main`; nothing is changed here.

No fault that this branch makes or leaves in the packages it changes is known. Raised for Bob: `qt1a9dbw8`, decided meanwhile as in (1) above.

## Notices

**Met here, to be closed by this pull request**
- `slice/content`: `nnvqx8dy3`; `nnc71w5xb` (a member may confirm a passage read only in part, for the words given: `attestText`).
- `slice/renditions`, the fold of the split, each read and asking nothing more: `n2f3eaxjk`, `n96btrkz8`, `nad84j5ae`, `ncxb8e1dp`, `nd8k721aw`, `nfafq4zzx`, `nfardqpwj`, `ng8nan3r8`, `nnqaqqxfy`, `ntey0m35a`, `nw843f4dd`.

**Landed past (item 533)**
- `ui/document`: `nd2ht9d8p`, `nnak31929`, `nwyqa6qhe`, on how two documents in tension are settled (items 714 and 746), which is wave 9's. The branch changes four names of vocabularies there.
- `slice/contradiction`, `np4yqcjs2`: it is mended there in wave 9, by the feed that this branch adds.
- `app/plane`, `nh2p6gh4x`: the words that may name a giver are locked in a complete copy (items 753 and 767), which `slice/export` and `intake/source-parts` build. None of the tables that this branch adds or moves is among them.
- On packages that this branch only uses, and of whose code it changes none. The flaws are of their own acts, and the requirements are rulings of 25 December or folds of splits, each cited in their own contracts: @@PAST@@.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5eo6uRf2uHgmdezUQLw
