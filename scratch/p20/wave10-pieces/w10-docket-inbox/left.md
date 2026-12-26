# slice/docket-inbox: what the next worker must know (both parts written)

## State
Every item is bound to code; src/later.ts is gone. Type check and Biome pass. origin/claude/w10-docket was merged at 153595332
(its part 1 of 3). No contract item or comment of this package changed. Not run: `pnpm check packages/slice/docket-inbox`, since
startDocketInbox calls registerFilingExpunged of slice/docket, still `later` there: until it is code EVERY workers case fails in
the tree as committed. shapes.test.ts passes.

## Run over what
- Over the docket's real code as merged, with registerFilingExpunged alone stood in for: 14 of 18 cases pass.
- Over a stand-in of the whole docket (./fake): all 18 pass, those four included.
## Cases that haven't run over the real slice/docket, and the items they wait for
1. filing.cases.ts, "any member who holds contribute files what the subject sent, once, ...": filings, readFiling, takeBackFiling
2. suggesting.cases.ts, "what the assistant or a member suggests is held apart, ...": filings (all before that line passes)
3. suggesting.cases.ts, "a member takes one up as their own filing, once, ...": readFiling (taking up itself passes)
4. expunging.cases.ts, "the suggestion that a filing was taken up from goes ...": expungeFromDocket, registerFilingExpunged
Once origin/claude/w10-docket has them: merge it, `pnpm install`, then `pnpm check packages/slice/docket-inbox` once.
To use a stand-in meanwhile: `ln -sfn <this folder>/fake packages/slice/docket-inbox/node_modules/@civicsmith/slice-docket`, then
`CASES=filing,suggesting node --test <this folder>/run.test.ts`, and put the link back:
`ln -sfn ../../../docket packages/slice/docket-inbox/node_modules/@civicsmith/slice-docket`. NEVER run `pnpm check` over a stand-in:
the shared cache would keep a pass that isn't one.

## To watch
- slice/docket's FilingExpunged has no answer of the hold (the unit's page). If its writer adds `hold`, filingExpunged in
  src/expunging.ts becomes an `expunge`, and DECIDED_WORDS append-only.
- slice/docket's gone.at and gone.by are kept as given.
- docket package-keys list: what the canon says. Notices aren't marked done: no pull request yet.
- What app/plane and edge/words need is on the unit's page.
