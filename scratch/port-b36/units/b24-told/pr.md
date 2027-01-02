What stays inside the team no longer says that someone outside will see it

(Unit 2, its first half; goes into the one landing of units 1 to 7.)

Taking an account off the public page, and looking at, planning, bringing in or reading again a register's rows from a document your team holds, said "This leaves your team's Civicsmith. Someone outside will see it." No site is asked by them, and nobody outside sees anything. Each is now an act of its own that can't ask a site. What does ask one keeps its warning.

## What a member sees
- **Who your team is, "Take it off your public page":** "Your public page no longer says it. From then on nobody reads it there any more. Whoever has read it can't be made to forget it." The dialog stays.
- **Public registers, with a document chosen:** "Look at this document", "Work out what it would add", "Count every row first", "Work it out again with what you say of its files", "Bring in this register" (or "Read it ahead, for the team") and "Read it again from this document" say that no site is asked, and run at one press. With an address they ask as before, with the warning and its dialog.
- **What a plan from a document says of its size:** "bytes read from the document", and no longer "bytes asked of its site".
- **A register that keeps its headings at an address of their own:** its site has to be asked even for rows from a document. The first press is refused and asks nothing; the page then says why and offers the act that says that it goes out.

## Decided, as rulings (sessions, under Bob's delegation of technical questions; none of it his words)
1. **What stays inside is an op of its own, declared with nothing outside**, and not the old op with other arguments: `take_account_off`, `look_at_held_register`, `plan_held_register_import`, `import_held_register`, `read_held_register_again`. The sentence stands on the button before the arguments are known, and the document alone can't tell of headings that stand apart. *Tradeoff:* five ops more.
2. **The op refuses what would ask a site** (`site_needed`), before any is asked, by the very description of the register that a run is begun with and goes by. So a wrong screen is refused and never sends unsaid. `look_at_held_register` takes no form of the file, and its code has no way to ask. *Tradeoff:* for the rare register with its headings apart, one press more.
3. **The page learns of such a register from the refusal**, and no field is added to what `registers` answers, which an AI reads too. It remembers the last one met, until the page is left.
4. **`showAccount` no longer takes `null`.** A page opened before the update that still sends it is refused, and nothing is shown or lost. `declare_team_stake` with `null` stays outward, since "none" is itself told to the public.
5. **A register behind an account or a fee, with no document chosen yet, offers the act that asks no site**, since its source is never asked; the press then asks for the document.
6. **The act "Plan it" of a document says "It is worked out here, from the document"** and not that the rows are counted, since an estimate reads a part of them.

7. **"No site is asked" is of the register's site, and stays.** Looking, planning and counting keep nothing and send nothing. Bringing in and reading again keep files of rows, and each is stamped as any document that comes in: a timestamp service is sent its fingerprint alone, and a second time after the day has ended where a person gave the document. No archive is asked, since such a file came from no address by itself. *Tradeoff:* the act doesn't tell of the stamp, as "Finish" of an upload doesn't either; the two contracts do.

## Contracts
- `slice/public-read`: `showAccount` without `null`; `takeAccountOff` new.
- `slice/register-list`: `lookAtHeldRegister` new.
- `slice/register-imports`: `planHeldImport`, `importHeldRegister`, `readHeldImportAgain`, `SiteNeeded` new; `planImport`, `importRegister` and `readImportAgain` say that of a document the site is asked for the headings alone, where they stand apart.
- No table, stored row or migration changes. Nobody must act: docs/engineering/slices/port/owed/b24-told.md.
- `edge/words`: the new words in `src/words/staying-in.ts`; "Look at this file" and "Plan it" no longer say that no site is asked.

## Canon texts asked of Arch
- testvy Who your team is, **Acts:** add "Show it on the public page; Take it off the public page".
- 6w0wxd Public registers: after "and outside alerts." add "Rows from a document that the record holds are brought in with no site asked, and where a register's site has to be asked for its headings all the same, the screen says so first."

## Notices met
nfcx4qwyt (its first point stood in the code already) and n6xsf3nf9 (its second point stood already; its third is by design: a register said to be open to anyone needs its file's address).

## Old cases changed
- `slice/public-read` test/workers/face.cases.ts: taking off is `take_account_off`; `show_account` with `null` is malformed; the history says who took it off.
- `ui/find` test/find.test.ts: the names of `slice/register-list`'s ops are checked against that package, since `slice/registers` doesn't pass the new one on.

New: test/held.test.ts of `slice/register-list` and of `slice/register-imports`; test/staying-in.test.ts of `ui/find` and of `ui/settings`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekyGjxgZcNDsUfBhyc
