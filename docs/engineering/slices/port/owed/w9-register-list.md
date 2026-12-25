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
- `measureRegister`: a register of up to 200 files can't always be asked whole in one call, at the pace of its host. Those asked longest ago come first, whatever came of that, and asking again goes on; a host that lets nothing through holds up its own files alone.
- `SourceUnread`: `reason` may be `not_that_register`, where what is served in a register's place has other columns, so that a page of excuses is never its size; and `field` is `headings_address` where the headings' own address gave nothing.
- `noteFileMet`, new (`p454x5`): a reading keeps by it the hosts a file was led to and its headings, so that a limit holds from then on. Those, and what a measure met, are kept by the file's address and never taken off (`UseLimit`); they are exported.
- `ListedLimit`: a host stands for every host under it too, with no dot written before it.
- `ListedReader` and `RegisterWord`, new (`kgbb6h`): the profiles give the words that names and addresses of registers' files are written with. `fileSaid` tells a text only where every word of it is given, so "since 2020", "never final" or `?amount=2000` tell nothing.
- `openRegisterFile`: takes the place a reading goes on from, so the file's beginning isn't read again at each step; and it keeps what the profiles now say, which `RegisterFrom` tells (`nnapet`).
- `RegisterUse.moved`: also called where a file is found to be under another limit.
- `correctRegister`: what stays as it was isn't judged again.

## Owed by others

- `slice/registers`: takes `list` in its start and fills `RegisterUse` (`registerRegisterUse`). A part's key, in `proved` too, is its file's name. `moved` is called inside the correction's transaction, at most once for each of its two codes, and only where the name, the source or the address changed, or the limit did.
- `slice/registers`: `forgetStatedWords` answers the older names, sources and addresses that what stands doesn't have, an empty list where only other things differ, and `null` where nothing older is held. It asks nothing of the record: the register's bundle holds no word. The hold is asked over the register's own id.
- `slice/registers`: `describedNow` and `registerOf` read the profiles anew at each call; one that shows many rows of one register asks once.
- `slice/register-imports`: `openRegisterFile` takes, last, the `ReadFrom` the reading goes on from, `null` at the start. It reads the stretch that begins there, some 256 KB; the first `stretch` from there gives it, whatever size is asked, and the source isn't asked again. It is called outside a transaction.
- `slice/register-imports`: headings that stand at an address of their own are had by `readStretch` over that file, with the same form and `first_row`; a file of one line answers its headings and no rows.
- `slice/register-imports`: `fileSaid` tells no period of a pair of years that follow each other ("2023-2024", a cycle or one fiscal year), of a fiscal year, of folders by year and month, of a name with a word the profiles don't give, or where a file's name and its address differ; and it doesn't read the name a member gave a part. The member then says it, so the screen asks and doesn't take silence for "as it stands", which is never told.
- `slice/register-imports`: calls `noteFileMet` in the transaction that notes a file as given, before any row of it is kept, also where `openRegisterFile` refused it: with every address its bytes came by (`Observed.redirects`, `servedFrom`), those of its headings, and what it told. Of a document, with its address and those of its fetches (`transportOf` of `intake/capture`).
- `app/plane`, in the landing: `startRegisterList` first of the three, once: `store`, `ops`, the hold on the record with `REGISTERS_BUNDLES`, `fetching`, `capturing`, `reviewing`, `safety`, `time`, `view`, `listed` (which now answers `words` too, empty until the profiles have them), `contribute`, `clock`, `randomness`. It registers no consumer, no item and no resting reader. `REGISTER_LIST_PACKAGE` joins the packages of the corpus, `REGISTER_LIST_READINGS` the readings, `registerListRebuild` the rebuilds before `registersRebuild`. The five ops have the names they had.
- `edge/words`, in the landing: the codes that members meet, with sentences to begin from, are under "Words" below.
- `ui/find`, in the landing: `Register.held.lastRead` may be `null`; `Register.stated` fills the form that corrects a register; a figure `estimated` is said to be one; `RegisterFound.readsStreets` `false` says that street addresses would be kept; a register with `listed.from` `no_longer_listed` is read no more. A register is looked at and measured only at a member's press.
- `found/jurisdictions`: gives `words` beside the registers and the limits (`ListedReader`): each standing's words ("final", "preliminary", "provisional", "revised"), the word for a quarter ("Q") and a year, and the plain ones ("contributions", "report", "list"). None that turns another round is plain ("not", "since", "over", "fiscal", "ended", "start"). Until it does, only a text with no word but months' names is told, and the member says the rest. A limit's hosts are written bare (`fec.gov`). **Until it gives a limit there is none to find:** `listed` in `app/plane` answers empty lists, so a file of the federal campaign finance register that a member names carries no notice of the law's limit unless that member states it, which `p454x5` promises (a fault, the same on `main`; `OWED.md`, "Foundations").

### Words

Refusals: `source_unread` "The source gave nothing that could be read." with `reason`, `why`, `status`, `size`, `bound`, `part`; `statement_malformed` "Something you said of the register can't stand." with `field`, `value`, `size`, `bound`; `column_is_contact` "This column holds telephone numbers or street addresses." with `column`, `reads`; `register_listed` "A register is listed at that address already." with `register`, `name`; `register_unknown`, `register_known`, `register_in_use`, `no_longer_listed`, `act_required`, `document_limited`, `officers_wait` as the old package had them. `space_unknown`, `own_host` and the codes of an address carry `value` or `field` now.

- `not_that_register` is met as a `reason` of `source_unread`: "What the source gave is not this register: its columns are others."
- The codes of the fact `field`: `name`, `source`, `address`, `limit_law`, `limit_words`, `files`, `file`, `file_inside`, `file_address`, `headings_address`, `columns`, `sheet`, `heading`, `key`, `name_part`, `amendment`. `lookAtRegister` tells `file_address` or `headings_address` with the codes of an address and `own_host`. Of `reads`: `address`, `phone`.
- The fact `reason` is a code of `intake/fetch`, `found/register-files` or `intake/file-safety`; `why` one of `intake/fetch` or `intake/addresses`. Each names its owner.
- In answers: the codes of `Figure.how` and `why`, `RegisterKind`, `RegisterAccess`, `ColumnRole`, `RegisterFrom.from`, `ColumnLeftOut`, `FileCovers`, `FileDate.dated`, `FilePassage.in`.
- Nobody meets: `registration_refused`, `slot_filled`, the codes of `RegisterWord.is`, and `columns_unsaid`, `part_unknown` and `file_misstated` by this package, which only declares or answers them to the two above.

## For the canon

- Nothing.

## Must act

- `slice/register-list` * -> none: it is new, and its users are written on the branches after this one.
