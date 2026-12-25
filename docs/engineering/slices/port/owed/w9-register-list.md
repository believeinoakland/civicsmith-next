# `w9-register-list`: `slice/register-list`, first of the three pieces of the registers

Written from its paper, which is its contract now, beside the old `slice/registers`. Nothing starts it yet: it lands with `slice/registers` and `slice/register-imports` in the one pull request of `claude/w9-registers-family`.

## Met

- `slice/register-list`: written ([`w9-registers-contracts.md`](w9-registers-contracts.md), "Owes": what registers there are, those a member names, a register as its files are read, `fileSaid`).
- `slice/register-list`, of `ndq3mkvfv`: `SourceUnread`, `StatementMalformed`, `ColumnIsContact` and `RegisterListed` tell their facts. `PartUnknown` is declared here and refused by nothing here: whoever refuses with it, `slice/registers` or `slice/register-imports`, tells `part`. The notice is closed by the landing.
- `slice/register-list`: the types of Bob's rule on figures were looked up on `main` once more. `FigureStanding`, `CivilPeriod`, `comparePeriods` and `FileUnread` with `beginning_too_long` fit the paper word for word.

Where the contract says otherwise than the paper:

- `FileDate`, `stated`: the words are `null` for a day that a document states. `teamTime` of `substrate/time` gives the day alone.
- `REGISTER_LIST_PACKAGE`: what the profiles last said of each register is exported too. Without it a copy put back couldn't tell of a register the profiles list no more, whose rows it holds.
- `SourceUnread`: of a register of several files it tells `part` too, and what the other files came to is kept.
- `measureRegister`: a register of up to 200 files can't always be asked whole in one call, at the pace of its host. Those asked longest ago come first, and asking again goes on.

## Owed by others

- `slice/registers`: takes `list` in its start and fills `RegisterUse` (`registerRegisterUse`). A part's key, in `proved` too, is its file's name. `moved` is called inside the correction's transaction, at most once for each of its two codes, and only where the name, the source or the address changed, or the limit did.
- `slice/registers`: `forgetStatedWords` answers the older names, sources and addresses that what stands doesn't have, an empty list where only other things differ, and `null` where nothing older is held. It asks nothing of the record: the register's bundle holds no word. The hold is asked over the register's own id.
- `slice/registers`: `describedNow` and `registerOf` read the profiles anew at each call; one that shows many rows of one register asks once.
- `slice/register-imports`: `openRegisterFile` reads the beginning of the file each time it is called, so its `bytes.from(0)` must be there also where a reading goes on from a later place. Begun at the start, `stretch(null, …)` gives the stretch already read, whatever size is asked, and the source isn't asked again.
- `slice/register-imports`: headings that stand at an address of their own are had by `readStretch` over that file, with the same form and `first_row`; a file of one line answers its headings and no rows.
- `slice/register-imports`: `fileSaid` tells no period of a pair of years that follow each other ("2023-2024", a cycle or one fiscal year), of a fiscal year, of folders by year and month, or where a file's name and its address differ. The member then says it, so the screen asks and doesn't take silence for "as it stands", which is never told.
- `slice/register-imports`, with `slice/registers`: *a gap in the contract* (`p454x5`): a limit is to hold "from the moment" a redirect leads a register's file to a host under it. `measureRegister` keeps the hosts it was led to, but a reading's fetch is `slice/register-imports`' own, and no item takes what it was led to. Recommended: an item here that joins the transaction which notes a reading, `noteLedTo(list, tx, register, file, hosts, headings)`, over the table `measured`. Until then such a register gets its notice when somebody measures it, and a document by its own addresses.
- `slice/registers`: *a gap in the contract* (`nnapet`): what the profiles last said of a register is kept as an op here is called, since `registerRead` may stand in a commit and `openRegisterFile` "writes nothing". Where they changed it and then left it out, and only readings nobody started came between, it is told as somebody was last shown it. Recommended: `openRegisterFile` may keep it, which takes one sentence of its comment.
- `app/plane`, in the landing: `startRegisterList` first of the three, once: `store`, `ops`, the hold on the record with `REGISTERS_BUNDLES`, `fetching`, `capturing`, `reviewing`, `safety`, `time`, `view`, `listed`, `contribute`, `clock`, `randomness`. It registers no consumer, no item and no resting reader. `REGISTER_LIST_PACKAGE` joins the packages of the corpus, `REGISTER_LIST_READINGS` the readings, `registerListRebuild` the rebuilds before `registersRebuild`. The five ops have the names they had.
- `edge/words`, in the landing: the codes that members meet, with sentences to begin from, are under "Words" below.
- `ui/find`, in the landing: `Register.held.lastRead` may be `null`; `Register.stated` fills the form that corrects a register; a figure `estimated` is said to be one; `RegisterFound.readsStreets` `false` says that street addresses would be kept; a register with `listed.from` `no_longer_listed` is read no more. A register is looked at and measured only at a member's press.
- `found/jurisdictions`: `languageWords` has no kind for the words by which a source says how final its figures are ("preliminary", "final"). English's stand in `src/file-said.ts` here, and in a place of another language a file's standing stays undetermined until a member says it (`kgbb6h`).

### Words

Refusals: `source_unread` "The source gave nothing that could be read." with `reason`, `why`, `status`, `size`, `bound`, `part`; `statement_malformed` "Something you said of the register can't stand." with `field`, `value`, `size`, `bound`; `column_is_contact` "This column holds telephone numbers or street addresses." with `column`, `reads`; `register_listed` "A register is listed at that address already." with `register`, `name`; `register_unknown`, `register_known`, `register_in_use`, `no_longer_listed`, `act_required`, `document_limited`, `officers_wait` as the old package had them. `space_unknown`, `own_host` and the codes of an address carry `value` or `field` now.

- The codes of the fact `field`: `name`, `source`, `address`, `limit_law`, `limit_words`, `files`, `file`, `file_inside`, `file_address`, `headings_address`, `columns`, `sheet`, `heading`, `key`, `name_part`, `amendment`. Of `reads`: `address`, `phone`.
- The fact `reason` is a code of `intake/fetch`, `found/register-files` or `intake/file-safety`; `why` one of `intake/fetch` or `intake/addresses`. Each names its owner.
- In answers: the codes of `Figure.how` and `why`, `RegisterKind`, `RegisterAccess`, `ColumnRole`, `RegisterFrom.from`, `ColumnLeftOut`, `FileCovers`, `FileDate.dated`, `FilePassage.in`.
- Nobody meets: `registration_refused`, `slot_filled`, and `not_that_register`, `columns_unsaid`, `part_unknown` and `file_misstated` by this package, which only declares or answers them to the two above.

## For the canon

- Nothing.

## Must act

- `slice/register-list` * -> none: it is new, and its users are written on the branches after this one.
