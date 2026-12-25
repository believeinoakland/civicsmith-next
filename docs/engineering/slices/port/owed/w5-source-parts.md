# `w5-source-parts`: the code of `intake/source-parts`, by its paper

The paper is the package's contract now, and left `splits/contracts/`. Nobody can ask for a complete copy yet, so nothing here is reached but `sourcePartStanding` and `partsAsked`, which answer that there is none. What differs from the paper:

- `PartLock` and `PartLocks` come from `found/part-locks`, `ActiveMembersReader` from `kernel/members`, and aren't declared again.
- `TeamCopyKind` is declared here, since `kernel/store` has none yet. `slice/export` has one of its own, of the same two words.
- The parts put back stay behind in every further copy (`qs50tj6m6`), at `SOURCE_PARTS_PACKAGE` and in the states of a part.
- Whether a making stands is settled once: the first time `partsMade` is asked after every page of it was given out. An expunging since, or chance, has the parts made anew then, and neither does before or after. By the paper's words a making stood no more as soon as something was expunged, while chance came at the last page alone, so one that ended at any other moment would have told of an expunging. Asked in the call that completes the copy, it lets no copy be completed that holds what had been expunged by then.
- `SourcePartStanding` has one field more, `kept`: whether the parts of that copy are kept here. That a copy was put back travels in every copy, while its parts and who opened one stay behind. By `opened` alone, a member who had opened theirs would have been asked to open a part that isn't here, and every member would have counted for good as one who may see something of a source. So that rule holds only while parts are kept.
- The comments of `PartNotOpened`, `openMyPart` and `ChooseByCode` say nothing of parts that came along in a later copy, since none does.
- A row that holds nothing beside its own key makes nobody one who may see something, and isn't told of as left out. The inbox and sources put a mark of every expunging into each part, and by them a member who sees nothing of a source would have been told of the copy.
- The consumer `source-parts-make` also puts chance in the place of an opened part.

## Met

- `intake/source-parts`, everything under "Owes" of [`w5-sources-contracts.md`](w5-sources-contracts.md), and of [`w5-part-locks.md`](w5-part-locks.md), [`w5-sources.md`](w5-sources.md) and [`p16-copies-declared.md`](p16-copies-declared.md) what they owe to it: the three owners are registered, in the order `intake/inbox`, `intake/sources`, `substrate/people`, and the alarm is set once a part is opened.
- `app/plane`: `startSourceParts`, with `partLocks(randomness)`, `activeMembersReader` and `awayCredentials`.
- `slice/docket`: the `seen` of its two kinds of inbox item answers for a member who is away as in a session of theirs.
- `slice/case-drafts`: the same. Its code did so already, by `PositionReader`, which answers for a member away; a case holds it now.
- `edge/words`: the acts, the refusals, the items and the codes of this package. `TeamCopyKind` is said by the words that `slice/export`'s has.

## Owed by others

- Tables that wait for `qs50tj6m6`. Each keeps the class it has:

  | Table | Class meanwhile | Lost in a copy put back |
  |---|---|---|
  | `intake/source-parts` `part_page`: the pages and locks of the parts put back, sealed | `never` | in a further copy, every part that nobody opened before: what only it holds is lost once the earlier Civicsmith is gone |

- `kernel/store`, with the class `complete_copy_only`: takes `TeamCopyKind`, and this package and `slice/export` take it from there.
- `intake/source-parts`, with that class: `part_page` takes it, and these sentences of the paper come back, word for word, at `SOURCE_PARTS_PACKAGE`: "the parts put back travel as they stand, sealed, in a complete one"; and in the states of a part: "All parts of a copy put back go along in a further complete one as they stand, sealed, so that nobody can tell how many were opened. One still closed can be opened there once its member's part of the further copy was, so that what was expunged here meanwhile is known by then; so not by a member who chose no passphrase for that, which the item that asks them to choose tells them beforehand." Then `openMyPart` refuses such a part until the later one is open. In that of `PartNotOpened` stands again "their part of a later copy it came along with isn't open"; in that of `openMyPart`, "One that came along with a later copy is opened once the caller's part of that one was."; and in that of `ChooseByCode`, "and that a file still waiting in the inbox stays behind, and that without a passphrase a part of an earlier copy that they haven't opened can't be opened in the new one." `kept` is then true of those copies too. The item `choose_passphrase` of `edge/words` then says that a part not opened yet can't be opened in the new Civicsmith without a passphrase, in place of that it stays behind.
- `slice/export`, with the complete copy: `lockedOwners`, which must name `intake/inbox`, `intake/sources` and `substrate/people`; `askForParts`; `partsMade` and `partPage`, last of all, and everything again when `making` has grown; `partsMade` once more in the call that completes the copy, and not between the last page and that call: that asking settles whether the making stands, and what is expunged after it is no longer reached; where it answers `null` or another making, all parts are taken again, and it is said no more than that; and `endParts` as the copy completes, is given up or runs out, or the pages stay. Each opens a transaction of its own, so none is called within another's. A page is 1 MiB, and a copy has at least 4 MiB for each active member.
- `slice/restore`, with the complete copy: `keepPartPage` for each page checked, `copyPutBack` for either kind. Today it tells this package of no copy, so `sourcePartStanding` names none after a reduced copy either, and the warning about earlier withdrawals stands nowhere: `copyPutBack` with `reduced` can be called before the rest is built.
- `tool/team-copy`, with the complete copy: carries the pages as bytes, by the locks and numbers of `PartsMade`.
- The screens, with the complete copy (`ui/settings`, Your team; `ui/intake`): choosing a passphrase, by `partsAsked`, `lockFrom` of `found/part-locks` and `lockMyPart`, typed twice; it is said that a lost one can't be replaced, that a file still waiting in the inbox stays behind unless it is pulled first, and that a part not opened yet stays behind. Opening a part is offered where `sourcePartStanding` says `kept` and `opened` is `null`; it goes by `openerFrom` and `openMyPart`, in the full dialog of an act that can't be undone; `unread`, where it isn't 0, says how many things a later release made that this one can't read. Where `sourcePartStanding` names any copy, the warning stands where a giver is stated and where a consent is recorded. The words of these screens are written with them.

## Must act

- `intake/source-parts` * -> none: the package is new, and `app/plane`, its one user, is brought into step here.
- `slice/docket` * -> none: no item of its contract changed.
- `slice/case-drafts` * -> none: the same.
