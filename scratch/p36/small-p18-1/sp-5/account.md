# sp-5: the federal limit on the use of campaign finance reports (branch claude/sp-5, worktree /home/user/sp-5; committed, not pushed)

## Done
- packages/found/jurisdictions: a section `public_registers` of a profile, `{limits, words}`: each limit `{limit, law, words, hosts, headings, basis}`, each word `{word, is, basis}`. New src/registers.ts (shape, reader), used by validate.ts and combine.ts. A third list, `registers`, comes later as one more entry of `registerLists`.
- The limit stands in src/profiles/oakland-alameda.ts, not in a profile of its own: there is no separate federal profile; the federal law's facts (the Freedom of Information Act) stand there. The test place states none, and a view whose profiles lack it gets none.
- Read on 2026-12-25: 52 U.S.C. 30111(a)(4) at uscode.house.gov; 11 CFR 104.15 at govinfo.gov, which does serve it (the annual edition of 1 January 2026), so nothing is marked as not re-read; and 11 CFR 1.2 there, which names www.fec.gov as the Commission's site: the source of the host. fec.gov and ecfr.gov were not gone round (one request to www.fec.gov met the proxy's refusal, and nothing more was asked).
- The headings are EMPTY: neither the canon nor a source that could be read gives them. `CMTE_ID`, `SUB_ID` in slice/register-list's tests are a stand-in, not a source. A federal file kept on another host is thus told only by what the member states; it is under "Owes" on the page.
- The notice: a sentence on individual contributors' data (not sold, nor used to solicit contributions or for commercial purposes), then the statute's words, quoted. It doesn't say that the data may not be shown or published.
- packages/app/plane src/compose.ts: `listed` answers `publicRegisters(view).limits`, registers still empty. The words go in with the registers family: the page says exactly how.
- packages/edge/words test/unmet-types.ts: `RegisterFileWord` listed as `between_packages`; its test asked for it.
- Page: docs/engineering/slices/port/owed/sp-5.md.

## Contract changes
- found/jurisdictions, additions alone: `RegisterUseLimit`, `RegisterFileWord`, `publicRegisters`, and the code `public_registers` in `ConflictCode` (no package uses that type). Must act: none.

## Notices
- None was open on found/jurisdictions, and none taken.

## Tests
- New: test/public-registers.test.ts (5), and one case in app/plane's program.cases.ts, that a register named at www.fec.gov carries the limit and one elsewhere doesn't: the mend is seen only there.
- `pnpm check` of found/jurisdictions, app/plane and edge/words passed whole, and biome is clean. No code changed since.

## Decisions, with their tradeoffs
- Profiles that differ on a limit, or on what a word says, leave it out and it is reported (`0qst79`). So two profiles that wrote the federal limit differently would show no notice: only one held profile states it, and another for the United States must give the same entry.
- A limit must name a host or a heading, or the profile is refused; and it rests on a dated reading or shows it was not re-read, never `UNMEASURED`. A limit known by a register's key alone can't be written, which nothing needs.
- Words are in small letters and of letters alone, so that profiles agree by construction. slice/register-list compares any case, so nothing is lost.
- Words given: the page's own, and "partial" and "amended", the names of the two standings it gave no word for; "provisional" is `preliminary`, "revised" is `amended`. Their basis is `UNMEASURED`, as a language's unmeasured words have. A word not given leaves a name untold, and the member says it.
- `publicRegisters` doesn't answer the bases, which `ListedReader` has no place for; they stand in the view's own entries.

## For the landing
- `canon merged --dry-run`: the merge raises no contract notice. No notice is open on the three packages; `canon notices --below` lists 110 on packages beneath app/plane, which are other units' (11 of them on slice/registers; none names what this change uses of it: `ListedReader`, `startRegisters`, `nameRegister`).
- The case in app/plane records the team's name before it names a register: setup always does, and without it the record refuses every bundle, which the slices treat as a defect of the caller (500).

## Questions for Bob
- None.
