A page of the interface is now sent the screens and words that its address needs, and the rest only once somebody is signed in or a drawing asks for it.

**What a stranger's page loads.** It begins with the shell's frame and the words that somebody outside the team can meet. Under `/public/` and `/review` it adds the four published screens (a published case, one edition, its docket, a review copy) and nothing of `ui/entry`. At any other address outside `/app/` it adds the screens of `ui/entry` (the team's page, the tour, joining, setup, a forgotten password, the doorbell, `/give`, About). No member's screen is sent at an address of a page open to everybody. Whoever isn't signed in and opens an address under `/app/` is sent the whole interface and led to `/`, since who they are isn't known yet; they are shown nothing of it. A word that isn't there is never shown as its key or left out: the drawing brings the rest of the words and is made again.

**What a member's page loads.** Under `/app/` the whole interface is asked for at once, words first and then every screen. A member who opens `/` or a public page gets that page's screens first and the rest once it is known that they are signed in, before anything of theirs is drawn: one wait more than before.

**What is said when something can't be had.**
- While the first screens are on their way the page says that it is loading. If they can't be had it says so and asks again, then loads the page anew, since a replaced release no longer gives its files.
- A refusal whose words can't be had is said by its code, with what was typed kept, on the locked page too. The page isn't loaded anew for it.
- If the rest fails after a sign-in, the member is led on to where they were going once all is here.

It meets the row of `OWED.md` on `edge/words`, "A way to say some of the words without all of them"; see `docs/engineering/slices/port/owed/p14-published-light.md`.

## How it was checked

- `pnpm check` of `edge/words`, `ui/shell` and `ui/interface`: 0 failed. A blind check found six faults (V1 to V6). All six are mended; V2, V3, V5 and V6 are held by a test, V1 and V4 by reading. V4 was also seen in a bundle looked at once and not committed: a published case, its docket and a review copy bring in no module of `ui/entry`.
- `main` was merged in twice, the second time (with 495 and 496) with conflicts in `screens.ts` of `edge/words` and of `ui/interface`. People and Person of `ui/subjects` are now among the members' screens and their words among the rest, and the four words `ui/shell` gained are sent to every page. After it `pnpm check` of the three packages and `pnpm typecheck` of all: 0 failed.
- Tests added, four in all: one in `edge/words` (`say.test.ts`), three in `ui/shell` (`session.test.ts`).

## Contract changes, and who must act

`canon merged --dry-run`: the merge would raise no contract notice.

- **`edge/words`:** `bringWords` and `withWords` are added, with the rule "what a page is sent". The four programs' words (`CHECKER_WORDS`, `TEAM_COPY_WORDS`, `FEED_WORDS`, `BROWSER_TOOL_WORDS`) throw if read in a browser; only `dist/bundler` reads any of them, as it builds. **Must act: none.**
- **`ui/shell`:** `InterfaceParts` may have a `rest`, and what that brings may have one too. `startInterface`'s comment says what comes later. **Must act: none.**
- **`ui/interface`:** `interfaceParts` is now a function that brings the parts in; no other package uses it. `startCivicsmith`'s comment says which address is sent what. It now depends on `edge/words`. **Must act: none.**

## Technical decisions, as the text of a harvest map §6 item

The number is still to be taken from the discussion session.

> **A page is sent the screens and words its address needs, and the rest later** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). (a) A bundler's condition, `browser`, says that a program begins with the words an outsider can meet; everywhere else every word is there from the start, so no package that uses the words changes. *Tradeoff:* a browser bundler that doesn't set it gets them all. (b) Whatever is drawn asks for its words within `withWords`; a missing one brings the rest and the drawing is made again. (c) The published screens and those of `ui/entry` are two files. *Tradeoff:* whoever opens one page of `ui/entry` gets them all, setup's and `/give`'s code with it, since its contract is one file. (d) A link between the published pages and the team's page is followed as a page load, or it would bring in the members' interface. (e) `remedies.ts` is sent whole, about 4 KB, so an act's own advice after a refusal isn't passed over. (f) The words come before the members' screens, not beside them, since a screen may ask for a word as its module loads. *Tradeoff of (c) and (f):* a member who begins at `/` or a public page waits once more. *Reading:* "outside" is whoever is not signed in, somebody at `/setup` without an account among them.

## Left open

Nothing in this unit, and no question for Bob. Each tradeoff above was read against the three contracts, and none lets a promise fail. No known fault.

For whoever adds to it: a new word of a page open to everybody goes to `src/words/outside/` of `edge/words`, and a new public screen to `src/entry.ts` or `src/published.ts` of `ui/interface`, or to a file of its own named in `firstParts` of `src/start.ts`.

## Open notices

None is on a package this changes, and this closes none. `canon notices --below edge/words,ui/shell,ui/interface` names 67, because `edge/words` uses nearly every package. Each was read.

**15 are not flaws but changed requirements. Item 533 lets work land past flaws alone, so this pull request waits for them, or for a decision on them.** None asks anything of the three packages changed here:

- A team's copy is of two kinds (item 556): `nc81j0dzq`, `nzc2vycb5` (`kernel/provenance`), `nth26ce81` (`kernel/store`), `n4hm1vaqs` (`intake/sources`), `n3vnae3ns`, `ng9whkjat`, `nmdz5sztv` (`slice/export`), `neqnpx95g`, `nzk02016z` (`slice/restore`).
- A member sees their own cover on Your account (item 543): `n44x1xgev`, `nqpdcgc5e` (`kernel/authority`).
- Civicsmith tells the gateway of an unlisted AI's address (item 534): `njc92xw4h` (`fleet/agent`), `nrqxn8dxj` (`fleet/ai-tester`), `ne2r2j8zp` (`slice/ai-accounts`).
- A member may take an item out of a stage again: `nj4eqstbz` (`substrate/time`).

**52 are flaws that this doesn't touch and that can't be mended at once here (item 533).** This changes which file a word or a screen comes in, and no act, answer or record of these packages:

- **`intake/capture`:** `nee07ts06`, `n9n5sk9q0`, `njh20b4hs`: what a capture answers. Written anew in wave 4.
- **`kernel/provenance`:** `nt24c0r7d`: two arrivals in one instant. Mended with the unit of `intake/fetch`.
- **`slice/action`:** `nrc1mh7ag`; **`slice/filings`:** `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `npkrne1nr`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`: contracts without code, changed before any is written.
- **`slice/contradiction`:** `n0febwv3y`: a warning that `ui/document` doesn't show yet. Its words are in `edge/words` and stay as they are; mended in wave 9 with that page.
- **`slice/docket`:** `nc2c5ew9c`, `nw64wzkr0`, `ng4vytzhb`: what may be placed on a docket, and files left behind. Written anew in wave 10.
- **`slice/following`:** `n115fsra4`, `n78qx3m7p`, `nakhwgshs`, `nvxazjeqv`, `npsqh258p`: follows and their notes. Written anew in wave 8.
- **`slice/inquiry`:** `nwzbapbnm`, `nwn652cc4`, `nmrthqe10`, `n0x4kyta4`, `nsebscrpg`, `nh6bnf90p`, `nc31fb0qs`, `nb2csc3hn`, `nv84d3xgn`, `nhcsqv9qm`, `n67v3w6ae`: members' questions. Written anew in wave 8.
- **`slice/looks`:** `njkw330j4`: the log of looks. Pull request 403 has the mend.
- **`slice/publication`:** `nsge677kq`, `n66wnxbqy`, `n8a83rg7f`: what a court order reaches. Pull request 401 has the mend; the published screens show what the public door gives them.
- **`slice/registers`:** `n5xgxk5p4`, `neef2n7at`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y`: imports of registers. Written anew.
- **`substrate/analysis`:** `ndr821k2t`, `n6a7ev269`; **`substrate/norms`:** `nq7rqpe67`: calculations, and what a rule rests on. Mended as those packages are divided.
- **`substrate/time`:** `n7tfaedzg`, `namzcrbh7`, `n6kdt9e6v`, `n800w5111`, `nyxxf5yaz`: what a call may see of an event, and the grade and staleness of a dated fact. Mended as the package is divided.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhceeaP173JYcjbhbhiCz
