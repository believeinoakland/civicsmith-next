A new package, `slice/wizard-scripts` (canon `a9j964`): what a team keeps of its wizards. It is joined in `app/plane` and has its words in `edge/words`. The screens go on in the order of `docs/engineering/slices/port/e-ui-port.md` (harvest map §6 item 493); `ui/wizards` will rest on this. What is owed: `docs/engineering/slices/port/owed/wizard-scripts.md`.

## What it does

- **A team's own scripts:** a member keeps a recorded walk, revises its words and order, copies one, puts a version in use, retires it, and reads every version with who wrote it and how its words began (by a member, as a machine's draft, edited, or in another team).
- **Refused scripts:** one that names a screen or act that isn't there, lacks a step's why, or offers a draft where it would tell a member what to conclude (`3f44sq`).
- **Between teams:** a script is shared as a file. One taken in waits until a member approves it.
- **From the assistant:** a member asks for a script; what is proposed is taken up, changed or set aside by a member. No run answers yet (see "Left open").
- **Finishing:** how often each wizard was finished, never who finished it.
- **A broken script** is told as an item, worked out at each reading.
- **Removing words for good,** with the feed of removals under a hold; readings and rebuild for a team's copy.

## How it was checked

- 18 cases in workerd. `pnpm check` of `slice/wizard-scripts`, `app/plane` and `edge/words` passed at f73679853, before main was merged in. After the merge (main as of pull request 984) only types were checked, of `app/plane` and `edge/words`. Biome is clean and the key lists are current.
- A blind check compared the package with the canon and its contract. All ten findings (V1 to V8, A1, A2) were mended in f73679853: eight in code, V4 and V7 in the contract's words.
- fb3cde11b, after the merge, lets a script name the seven screens of `ui/home`, three of which borrow their title and so weren't told by the types.
- **Read by its writer alone:** f73679853 and fb3cde11b. TO FILL IN: who read them, and what was found.

## Contract changes

- `slice/wizard-scripts` is new. Who must act: nobody. No contract of `app/plane` or `edge/words` changes. `canon merged --dry-run` would raise no notice.

## For harvest map §6

The number is to come from the discussion session.

> **A team's own wizard scripts** (27 December 2026, technical, decided by the sessions that built it, under Bob's delegation, items 208 and 243; none of it Bob's words).
>
> (1) A revision never adds a screen or act that wasn't recorded. *Tradeoff:* a new step means recording again. (2) No version is written with a fault but missing words. *Tradeoff:* a copy of a script whose side trip is gone waits for a revision. (3) *Reading* of `3f44sq`: "tells a member what to conclude" is judged by structure, by a list of the 14 acts that take a draft. *Tradeoff:* no sentence is judged, and a new act needs its line. (4) Broken is worked out at each reading. *Tradeoff:* no instant since when. (5) A side trip that is gone breaks nothing. *Tradeoff:* the guide has to pass over it. (6) Using a version takes retiring back. (7) A team shares a script as a file with a digest. *Tradeoff:* the digest shows an altered file, not who made it. (8) A copy of Civicsmith's own script must be the text this release ships. *Tradeoff:* a page open over a release is reloaded. (9) Finishing counts as often as it is sent. *Tradeoff:* it can be counted twice, since nothing may say who finished. (10) *Reading* of `1zf3sf` with `ka5293` and `qb6wyp`: approving is for another team's script alone.
>
> The entry is folded (`chka6n86h`). Still to fold: `1zf3sf`'s acts "Submit for approval; Approve" to read "Put in use; Approve one from another team".

## Left open

- `ui/wizards` gives the ids and digests of Civicsmith's own scripts; until then `library` answers none, and none of them can be copied, taken as a side trip or counted.
- `slice/run-kinds` and `slice/assistant` give the run for `wizard_script`; until then only a member can answer a request.
- A screen that borrows its title needs its id added by hand in `app/plane/src/screens.ts`; no type tells one that is missing.
- `kernel/store` writes a row for every commit, so the instant of a finishing stands there with this package's name, and neither the wizard nor the member. The contract says so.

**Known faults:** none.

**Questions for Bob:** none.

## Notices this lands past

TO FILL IN from `canon notices --below slice/wizard-scripts,app/plane,edge/words` as it then is (96 on 27 December, in below.txt; the form is in pull request 984's description). None is on `slice/wizard-scripts` or `edge/words`.

- **On `app/plane`,** of which this changes only what the package's start needs: `ns4q2n2nb` waits for `slice/assistant`, which isn't on main; `n3127b7gv` says itself that no pull request adds its call yet; `nzjcd9bs3` is cited by a test of how acts name an office, which this doesn't touch.
- **Beneath `slice/wizard-scripts`:** `nfrv3a7h8` on `kernel/store`, about the key that goes along in a team's copy; this package keeps no such mark.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq
