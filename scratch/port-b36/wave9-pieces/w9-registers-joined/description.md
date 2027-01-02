<!-- The part of claude/w9-registers-joined, for the description of claude/w9-registers-family. The parts of the three pieces are description.md of w9-register-list, w9-registers and w9-register-imports; where this one differs, this one governs, being the later. -->
## The three packages of the registers, joined, started and worded

**What it does.** `slice/register-list`, `slice/registers` and `slice/register-imports` work together, with `main` as of 836 merged in.

- `app/plane` starts the three in that order. Interests, their turns and who stands behind one are `slice/register-imports`'.
- The limit of the federal campaign finance register is told of every team, whatever its profiles state, and a file's name is read by the words that the profiles give (`listed` passes on `publicRegisters`).
- `edge/words` has the words of the three packages, each under its own, and says why a file of a register can't be read. The acts bear their present names, and those that ask a source outside are warned of.
- A register asked for one number that it has no more is told so: the rows held of that number are `not_found`, whether the answer is headings alone, an empty list in JSON, or blank text.
- The reason a member gives for bringing in a lesser file stays with the document kept from it, as theirs.
- What a project's reading found is told to others where that project isn't hidden.
- An address that was cut back as a paid result's, or whose document was expunged, is told of no file any more, and the feed that voids what is held of a case says so.
- `ui/subjects` takes `registers` and `identifierSubject` from their new packages.

**How it was checked.**

- A blind check of the code against its contracts gave nine findings. All were real, and all are mended (55bc033e6). It also read whole the four commits that only their writers had read: 4b2020c55, 65d49e0f8, a7008a815 and 02431d17b. So the three pieces' lines that say nobody has read their mends are over.
- `pnpm check` passed on `slice/register-list`, `slice/registers`, `slice/register-imports` and `edge/words` after those mends, and on `app/plane` and `ui/subjects` before them; neither has changed since.
- The last commit came after the check: the address cut back (`nz270fskv`). **Nobody but its author has read it.** `pnpm check packages/slice/registers` passed on it, with a case of its own. Of `slice/register-list` it changes comments alone.
- Three cases cross the three packages: a register named, imported for a project, read twice and a row removed; an older file and one of another period brought in afterward; a copy put back in the midst of a reading.
- One case of `slice/register-imports` ("a reading stopped after any of its writes...") failed once with a TypeError, its message not kept, while the machine was out of memory; it passed in the two runs after, unchanged.
- Not tried: CourtListener's real answers, for want of a key; the programs of export and restore themselves. `ui/find` does not type-check until `claude/w9-registers-family` has brought it into step. No walk was made.

**Contract changes, beside those of the three pieces.** Must act: none.

1. `slice/register-list` `openRegisterFile`: a last argument, `of`, which may be left out, says whether it is a part's file or an answer for one number. An answer with no row is opened; a part's file with none is refused `no_rows`. `NotThatRegister` speaks of other headings alone. User: `slice/register-imports`, done here.
2. `slice/register-list` `FileOrigin`: `null` also for an address cut back. Words alone; the type is as it was.
3. `slice/registers` `RowMoved`, `rowsMovedAfter`: a new line of the register, `origin_changed`. Its one reader, `slice/case-checks`, is a contract without code.
4. `slice/registers` `keepRows`, `KeptOf`: words alone.

**Notices that this landing closes** (each read on 26 December 2026; every open one on the three packages is here).

- On `slice/registers`: `n5xgxk5p4`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y`, `ndq3mkvfv`, `ne3tezdp4`, `n4df3fj3s`, `nkd028mj3`, `ns51gq5c6`, `ncfd20abg`, `n29z840w1`, `nyc4xngpb`, `n3jgfs3k5`, `nnpdkxr3q`, `nae866m3v`, `nnkp9131b`.
  - `nz270fskv` was added to on 26 December, after the pieces were finished; what it now asks is met by the last commit here.
  - `nnkp9131b` (`headingReads`) asks nothing of the code as it now is: the package has no copy of its own, and `slice/register-list` asks `found/register-files`.
- On `slice/register-imports`: `n40j35hz8`, `n9ka54wtx`, `nwahwd564`, `ndxc5gnx7`, `nsf1swrdj`, `ngfk4knp9`, `np8nd3zgk`, `npy8e4dhw`.
- On `slice/register-list`, `ui/subjects`, `app/plane` and `edge/words`: none is open.
- Left to `claude/w9-registers-family`: `n8069cb71` and `ny06faz37` on `ui/find`, once its screens show what they ask.
- Not of this unit: `nxvmjcb0z` (a case that states such an address), whose writer finds here what it needs. `canon notices --below` with `app/plane` or `edge/words` names some 49 more, all on contracts of later waves that nothing here changes; asked for the three packages alone it names only those above.

**Technical decisions, as the text of a harvest map §6 item** (this piece's part)

> **How the three packages of the registers work together** (26 December 2026, decided by the sessions that joined them, under Bob's delegation, items 208 and 243; readings, and none of it Bob's words). For items 713, 770 (d) and 777. (1) Whoever opens a register's file says whether it answers for one number; such an answer with no row tells that number's rows as not found, and a part's whole file with none is refused. *Tradeoff:* in JSON an empty list counts as none unless `error` or `errors` stands filled beside it, so a source that tells its failure under another name reads as none; the next answer that has the rows undoes it. (2) A reason that another member gave for a file is kept by `intake/review`, the reader's own by `intake/gathering`. *Tradeoff:* two ways to one place. (3) An address cut back is told as none, not as what is left of it, since that names no file. *Tradeoff:* the host is no longer shown with the row. (4) That an address was cut is found by `register-rows` in the firing that follows, and told once for the register. *Tradeoff:* it is not in the commit of the cut, and what is held of a case on another file of that register is judged again too. (5) An import for a project in plain sight counts as open. (6) Each package's refusals are worded in its main vocabulary, the rest by type; `no_rows` has words of its own for registers. *Tradeoff:* two sentences for one code.

**Known faults:** none. Those that the parts of the pieces name are gone: the federal limit (`p454x5`), the answer without rows said to have other headings (`ktanx7`), and the second change of a kept file told to nobody (`ndjebgje8`).

**What is left open**

- CourtListener's answers, untried with a key: it stands in `OWED.md` before alerts are offered, and the landing puts its row under `slice/register-imports`.
- What `ui/find` has to change, whole, with a table of the vocabularies that moved: [`w9-registers-joined.md`](docs/engineering/slices/port/owed/w9-registers-joined.md). Two words there compile and now say something else (`amount` and `words` of `registers`).
- For the discussion session: `1a76ee` says that one who brings in a part of a register can't give a reason yet, which this landing makes untrue; and the fold that takes `0vxfpt` away.
- The landing merges `origin/main` again: 837 to 845 are not in, and 6b90aa5dc among them changed `edge/words`.

**Questions for Bob:** none.
