Each change or removal found at a source now flags what cites the document, also where the document stood as changed before; and two acts of `slice/operations` that look at one address tell a document of one change once. These are the flaws `ndjebgje8` (canon `j2vacr`) and `nek537473`. It is the unit claude/cs-1.

**It must not merge yet: see "Known faults".**

## What it does

- `intake/capture`: `recordSourceStatus` no longer compares the status with the one before. Each call that says `modified` or `removed` flags what cites the document; `unchanged` and `unwatchable` flag nobody. A new optional last argument, `only`, parts the two: `"status"` writes how the source stands and flags nobody; `"flag"` flags and leaves the status and its instant.
- `slice/operations`: before a look tells a document of a change or a removal, every act's looks at that address are read for one that told it already. The change is told again only after the source was found to serve that document again (of a change, also after a removal told since; of a removal, after anything was served there since). A source that serves again what was told, an application's shell in between, has its status written and flags nobody. A look that settles late flags what is new and never writes over the status that a later one gave. `flagged`, the news and the items stay each act's own. The table of looks gains two columns, and its migration fills them for looks that flagged before now.

## How it was checked

- `pnpm check packages/slice/operations packages/intake/capture`: 74 tasks, 0 failed, after the last change of code. `slice/following` and `slice/registers` typecheck. `main` was merged in afterwards without a conflict and had changed neither package, so nothing was run again.
- `slice/operations` has three new cases: the one that `nek537473` names, with a shell in between; a look that settles late; and the migration. The one case of `intake/capture` covers `only`. They were not run against the old code.
- Another worker read the unit against its contracts and the canon. Its fixes (e57771bc6) came after that reading and were read again only by the worker who brought this description up to date.

## Contract changes, and who must act

- `intake/capture` `recordSourceStatus`: the optional argument and its comment. A call without it follows the comment above. Used by `slice/operations`, brought into step here, `slice/following` and `slice/registers`, and by type in `edge/words` and `ui/document`. Must act: none by this change; the callers with a flaw of their own have a notice each, below.
- `slice/operations` `Look`: its comment alone. Used by `edge/words`, `ui/document` and `ui/intake`. Must act: none.
- `canon merged --dry-run`: the merge raises no contract notice.

## Technical decisions, for harvest map §6

**Each change told of a source flags what cites the document, and a package tells each change once** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings, and none of it Bob's words). `recordSourceStatus` of `intake/capture` flags at every call that says `modified` or `removed`, whatever the status was; it had flagged only where the status differed, so whoever cited a document after its first change never learned of a second. (1) Whoever finds a change says so once, and may write the status alone or flag alone, since a source that serves again what was told, or a look that settles late, could not else be written truly. *Tradeoff:* one argument more. (2) `slice/operations` keeps with each look what it told, and does not work it out from `flagged`, since a look can tell without flagging and flag without telling. *Tradeoff:* two columns and a migration. (3) A look is compared with every act's looks at the same address, and no answer to a call shows it, so that nobody learns that another project watches there. *Tradeoff:* one version found at two addresses counts as two changes, at two sources. (4) A document that holds many rows of a register is told at each stretch of reading in which a row moved, since a citer settled after the first must still hear of a later one. *Tradeoff:* one new version of a register can flag a citer more than once.

Nothing to fold.

## Known faults

- **One change is told twice where two packages look at one page** (notice `nsqcq09ne`, its second part). Where a page is both followed (`slice/following`) and watched or asked for (`slice/operations`), and the follow finds the change first, the watch tells it again, and what cites the document is flagged twice. On `main` a second equal status flagged nobody, so this change brings it out. Neither package can see what the other told. The mend: the call names the version found, and `intake/capture` keeps the last change told. It mends the notice's first part with it, that a second call of one status moves the status' instant, which is so on `main` already. Found by reading, not by running.

## Left open

- `slice/following` on `main` tells a document only where the status would differ, so a second change still flags nobody there (`n40ecwjhq`). This change makes it no worse, and claude/w8-following replaces that code.
- claude/w8-following itself, not on `main`, can tell one version of a policy's text twice (`ne2em9a9w`).
- What is owed: `docs/engineering/slices/port/owed/cs-1.md`.

No question was raised for Bob.

## Notices

Closed by this pull request: `ndjebgje8`; `nek537473`; and `nrnjhygqn` (`9pvqmf`), which asks nothing of `intake/capture`, since `intake/review` keeps the reason.

Landed past:

- `nae866m3v` (`slice/registers`): on `main` a row newly gone tells the files of rows gone before once more. claude/w9-registers replaces that code whole and meets the notice before anything is installed.
- `nfbztdag1`, on the clock that the tests of many packages keep. This branch doesn't touch it, and it is to be mended for all of them at once.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emo7ZpmN9Vde1ZVC14
