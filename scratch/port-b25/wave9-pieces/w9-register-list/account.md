w9-register-list: slice/register-list is written, on claude/w9-register-list at 3527e3e56 (local worktree /home/user/w9-register-list, starting from origin/main f3ccae624). Not pushed and no pull request, since the task asks for neither. claude/w9-registers-pieces starts from this branch.

DONE
- The paper is now packages/slice/register-list/contract.ts (47,672 bytes), every item bound, no src/later.ts. 13 source files (about 97 KB; estimated 60), CLAUDE.md with its key list, root tsconfig.json, pnpm-lock.yaml.
- 10 cases in workerd over tools/world, all passing. `pnpm check packages/slice/register-list`: passed, 110 tasks. biome is clean. `canon merged --dry-run`: no contract notice.
- The unit's page: docs/engineering/slices/port/owed/w9-register-list.md (what slice/registers, slice/register-imports, app/plane, edge/words and ui/find need; new codes with sentences). Two older pages link to the moved paper anew.
- The old slice/registers was not opened. Of other packages only `canon item` and `outline` were read, but for one grep of substrate/time's contract that showed four lines naming `CitedPassage`.
- edge/words' tests were not run: they are due before a pull request, and its words are claude/w9-registers-joined's.

CONTRACT CHANGES (nobody uses the package yet)
1. FileDate `stated`: words are null for a day a document states; teamTime of substrate/time gives no words.
2. REGISTER_LIST_PACKAGE: what the profiles last said of each register is exported too; else a copy put back can't tell of one no longer listed.
3. SourceUnread: also tells `part` where the register has several files; what the others came to is kept.
4. measureRegister: a register of many files may take more than one asking, those asked longest ago first.
The types of Bob's rule on figures and beginning_too_long fit as the paper had them.

GAPS LEFT IN THE CONTRACT, with a recommendation (also on the page)
- p454x5: a limit should hold from the moment a redirect leads to a host under it. measureRegister and lookAtRegister do so; a reading's own fetch is slice/register-imports', and no item takes the hosts it was led to. Recommended: `noteLedTo(list, tx, register, file, hosts, headings)` here, over the table `measured`. Decide it before claude/w9-registers and claude/w9-register-imports are written.
- nnapet: what the profiles last said of a register is kept when an op here is called. If they change it and then drop it with only unattended readings between, it is told as somebody was last shown it. Recommended: let openRegisterFile keep it (one sentence of its comment, "writes nothing").

NOTICES
- nsp705 has none open. Of ndq3mkvfv, four of the five are met here; PartUnknown is only declared here and is told by whoever refuses with it. The landing closes it.
- n3jgfs3k5 (jfhj0y), nyc4xngpb (atzwkk), nkd028mj3 (3gq50j), ns51gq5c6 (6w0wxd): met for this piece's part alone (what a file says of itself, the list, naming a register). The landing closes them.

TECHNICAL DECISIONS, with the tradeoff
- A named register's words stand in the table `stated` alone, and its bundle holds none: forgetStatedWords has no call context, so it can't expunge the record's history. Tradeoff: the bundle by itself doesn't say what the register is.
- A part's key is its file's name. Tradeoff: a file renamed is another part; a correction can't do that while the register is in use.
- `registers`, a look, writes what the profiles now say where that changed. Tradeoff: a read that sometimes writes, never on a member's behalf.
- fileSaid tells nothing where sources differ or words read two ways: "2023-2024" (a cycle or one fiscal year), a fiscal year, "2024_01", folders by year and month. A heading counts only where all columns of amounts say the same. Tradeoff: a member states the period more often.
- A bare "2024" is read as the calendar year. Tradeoff: it may be a cycle's or fiscal year's name; the member confirms it, with the words shown.
- A day still to come is no file's date.
- Standing is read by a short list of English words, used only where the profiles' language is English, since languageWords of found/jurisdictions has no kind for them. Tradeoff: undetermined elsewhere until a member says it.
- Sizes: the latest figure wins, but a count of rows is kept over a later estimate while the file's size is the same. A total is as sure as its least sure part and as old as its oldest.
- measureRegister starts no further file after 40 seconds, and stops at a host's pace once something was learned; any other failure refuses, after keeping what the other files came to.
- While in use, a register may get a further column and another form (encoding, delimiter); its files, key and kept columns stay.
- A limit's words are at most 2,000 characters, its law 200.
- A limit's host beginning with a dot covers every host under it; whoever writes the profiles' section must know this.

QUESTIONS FOR BOB: none.
