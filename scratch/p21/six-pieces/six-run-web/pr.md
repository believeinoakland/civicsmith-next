## What it does

`slice/run-web` is the open web in a run of the assistant's: its searches, the pages it reads, and which addresses it was shown. The package is new, with its code; its paper has left `splits/contracts/`. No package uses it yet: `slice/assistant` will.

- **Searches.** `searchWeb` asks the engine that serves the run's member; `ownSearches` keeps those an AI makes by itself. Each is kept with how it came out, and has one look in the log, which never carries its words. One that was refused is told with the engines that stand ready, and no other is tried until the member chooses.
- **Pages.** `readWebPage` reads a public page as the act of the run's member. Nothing of it enters the record.
- **Addresses.** One judge says how an address stands to a run: found, the member's own, varied from one found, in confidence, or composed. A page read, a capture asked for and a fetch directed all go by it.
- **Forgetting.** `forgetRunWeb` and `forgetWebOf` take what an expunging takes, a hold keeping only what it covers.
- `app/plane` starts it and registers `placesProposed` at both levels. `edge/words` has its refusals, facts and how a search came out.
- `slice/web-search` gains `enginesReady`; one comment of `slice/looks` is made true; `slice/restore`'s test binds the new tables.

What was owed, and what `slice/assistant` must do: `docs/engineering/slices/port/owed/six-run-web.md`.

## How it was checked

- A blind check found eleven faults; all are mended, with new cases. The mends to forgetting and `enginesReady` were then read by another worker against the contract, and nothing was found.
- `claude/w12-project-stances` (pull request 859), with `main` up to pull request 858, was merged in. One conflict, in `edge/words`: both sides had worded the fact `status`, and it stands once, as that branch has it.
- After the merge, one `pnpm check` of `slice/run-web`, `app/plane`, `edge/words`, `slice/web-search`, `slice/restore` and `slice/looks`: all type checks and all tests passed but three, in `forgetting` and `shown` of `slice/run-web` and `program` of `app/plane`, each stopped by "storage operation exceeded timeout" on a machine out of memory. Those three files, run again alone, once each, passed whole.
- `canon package-keys --check --since origin/main`: right. `canon merged --dry-run`: it raises no contract notice.

## Contract changes, and who must act

- `slice/run-web`: new. Nobody. Against its paper: `beginRunWeb` is told `over`; `ExpungingWith` has `by`; `forgetRunWeb` and `forgetWebOf` answer `WebForgotten` or a code; `ownSearches` returns a promise; `ResultsUntold`, `RunClosed` and `WebUnreadable` are new.
- `slice/web-search` `enginesReady`: new. Nobody.
- `slice/looks` `WebSearchSubject`: its comment alone. Nobody.

## Technical decisions (as the text of a harvest map §6 item)

**The open web in a run.** 26 December, the session. (1) Whether an address of a document may be visited is judged by what may be told to anybody at all of its source. *Tradeoff:* a source that only the team may know counts as confidential, and its addresses are left to a member. (2) A page is asked of its publisher alone, never of an archive. *Tradeoff:* a page that is down is not read. (3) Pages are HTML, text, JSON and XML, 5 MB at most. *Tradeoff:* anything else must be captured to be read. (4) Links anywhere on a page count as found, written addresses only in its content. *Tradeoff:* one that a page's furniture writes without a link is not told. (5) What a run sent is held by digest, and a try stays counted when its document is expunged. (6) Words of searches that a hold over the run's project keeps, after a document was expunged, are answered to nobody and go when it is released. (7) An AI's own search whose results its provider keeps is logged as `looked_indeterminate`, `results_untold`. (8) Looks name the assistant's class as who looked, for its own searches and the system's. *Reading:* a member's choice of engine counts as made since a failure where it came after the failure was known here.

## Left open

Nothing in this package. `slice/assistant`, with its code, hands on the expunging member and asks the hold of each thing in `WebForgotten.left`. No question was raised for Bob. No fault of this change is known.

## Notices

Met here, to be closed by this pull request: nqhsfn0j5 (`slice/web-search`), npxnvcscy (`slice/looks`). Met in part, and staying for `slice/assistant`: nc8yv90eh, nny38n1pz.

Landed past (item 533): each is on a package that this branch only uses, or that only `app/plane` and `edge/words` rest on; none is on what it changes, and `slice/run-web` uses none of the items named.

- A reader of what a hold is on, not registered: `nqry8tjqm` (`intake/capture`), `nmk948zbq` (`substrate/contracts`), `nh3fz228s` (`slice/register-list`).
- No court order deletes published things any more: `n2qfkhbnv`, `ntzaj0qr3` (`kernel/store`).
- Something more that a published case or a determination needs told: `nw38hr10m` (`intake/sources`), `n6pntc9rk`, `nn4vka7ja`, `n5xgwc82b` (`substrate/analysis`), `nehfdky7q` (`substrate/norm-binding`), `n0cd7hk4d` (`slice/import`), `n344h1a9j` (`slice/content`).
- How a seeded office's entry is written isn't promised: `nrwqxkb0h` (`substrate/organisations`).
- What time read of an expunged document stays: `ntw3924qd` (`substrate/time`).
- A listed response can stand as owed after a copy is put back: `nf4ymd91k` (`slice/docket-signing`).
- Determinations, which have no code yet: `ndts44z8h`, `np71q4whx` (`slice/determinations`).
- What the texts of filings show, state or keep: `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `n04wdshqh`, `nt6ptzn01`, `n0eydwcsg`, `ntgfk1rjj` (`slice/filings`).

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ejo7mHJp7qf4ztwgAs
