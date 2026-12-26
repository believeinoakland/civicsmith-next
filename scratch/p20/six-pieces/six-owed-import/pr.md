## What it does

`slice/filings` waits for two items of `slice/import`, and this gives them.

- `registerPublisherWordsCopied`: a package that copies a publisher's words into files of its own registers what empties them. `expungeImported` asks each package before it removes an edition whole, or what a publisher says of itself, and once more after. A hold that keeps a copy stops the whole before anything goes here. Once it is gone here, the act is answered as done, with what each package left (`copiesLeft`) and the documents still filed. The same act given again goes on from wherever it stopped.
- `workNamed`: what everything resting on an accepted finding names of it (team, case, edition, who is shown to have published it, what the publisher says of itself, when it was accepted), read at once inside a transaction. `null` for a finding never accepted.

An edition is removed only if its id is among those every package was asked of; where it went and came in again meanwhile, all begins anew.

What was owed is met: `docs/engineering/slices/port/owed/six-owed-import.md`.

## How it was checked

- `pnpm check packages/slice/import` passed on the final code. `slice/import-lens` and `slice/import-arrivals`, which use `expungeImported`, passed once on the changed answer.
- A blind check of the first commit found five faults and two points of its page and of `slice/filings`' page; all are mended in the second commit, with two new tests and one widened. The second commit was then read whole against the contract, and nothing was found.
- `main` merged in without a conflict. It changes no package that this branch changes, so nothing was run again. The key lists are what the canon says, and `canon merged --dry-run` raises no contract notice.

## Contract changes, and who must act

- `slice/import` `registerPublisherWordsCopied`, `PublisherWordsCopied`, `CopiesLeft`, `workNamed`: new. Nobody: `slice/filings` has no code yet and takes them with its own.
- `slice/import` `expungeImported`: its answer gains `copiesLeft`, empty while no package is registered. An edition gone already is answered as done while a document filed from it is still held, and a malformed ground or reason is refused first. Nobody: the one test of `slice/import-lens` that reads the whole answer is changed here.
- `slice/import` `ImportSlotFilled`: its comment alone. Nobody.

## Technical decisions (as the text of a harvest map §6 item)

**The copies other packages made of a publisher's words.** 26 December, the session. (1) Every package that copied is asked before `slice/import` removes an edition or a publisher's words, and again after. A refusal therefore always means that this act removed nothing here. (2) Once the thing is gone, the act is answered as done, and what a hold keeps, or a package that failed, is told in `copiesLeft` and not thrown. *Tradeoff:* a defect of a package shows only as copies that may be left. (3) The litigation hold on what is held here is asked before any copy is emptied, so it is asked twice; of what is gone here already it is not asked, and each package asks of its own copies. (4) An edition that went and came in again meanwhile is asked for anew, and each package is asked by the id of every edition of that number. *Tradeoff:* extra askings. (5) The history keeps, for this package alone, which documents were filed from an edition that went, so the act given again tells those still filed; `edition_expunged` is answered once nothing is left. *Tradeoff:* another member's act on an edition gone already leaves no line of its own in the history. (6) A slot filled twice is `import_slot_filled`, no new code. *Reading:* `workNamed` answers `null` too for a finding held but never accepted.

## Left open

Nothing in `slice/import`. For whoever writes `slice/filings`: judge by `workNamed` in the transaction that makes an approved file; the registered function is given `edition: null` for what a publisher says of itself, and may be asked several times for the same thing.

No question was raised for Bob. No fault of this change is known.

## Open notices this lands past

None is on `slice/import` or `slice/import-lens`.

- `slice/filings`, whose page alone changes here, by one phrase; the package has no code. Flaws of its contract, for its own contract job: nycr84pmv, nn26qb5gn, nd769mwqm, npkrne1nr, n4n4mt5xs, nb42zqkk4, nhhkz177h. Changed requirements that it meets with its code: ny5y1n583, n04wdshqh, nt6ptzn01, n0eydwcsg, ntgfk1rjj.
- `slice/case-document` nv96jkexf (the words of a side of a contradiction): only used from here, and nothing here states one.
- `slice/case-facts` nk9v8h8fs, nkbsefffz, ns23mdbj0, nwygsmhfd; `slice/case-judging` n7aqs4ssz, n8jb54py3, ng7bjf55w, nhvjbqsyj; `tool/case-checker` nht6agymd: home addresses and phone numbers in a case this team publishes, which nothing here makes.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emhh9YZu8pKScEPNya
