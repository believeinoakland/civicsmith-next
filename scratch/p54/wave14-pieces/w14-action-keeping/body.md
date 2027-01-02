`slice/action-keeping` is written whole from its contract, in the split of the packages over 100 KB (harvest map §6 items 525, 528 and 529, wave 14). `slice/action`, `slice/action-dates` and `slice/litigation-holds` build on it and come next.

## What it does

- Keeps what an action says, its letters, promises, marks of pressure and history. `writeAction` is the one way to change it, and works out how it stands. Who sees an action is judged in one place, `sightOf`.
- Gives the root its readers: what was sent, the team's own acts, requests pursued, answers that no such record exists, and what rests on a document.
- Says what the place's profiles state of a kind of action, and what of it is for the body of an office. A request to a federal agency goes by the rules of a records request under its own law, and a venue or a law of another body's isn't given as the office's (`flb2-foia.md`, "Must act").
- `app/plane` starts it, and `edge/words` has its words. Nothing opens an action in the running product until `slice/action` has its code.
- `tools/world-actions` is new: a world for the tests of this package and of those that build on it.

## How it was checked

- Its cases run in workerd over worlds of the packages beneath. With main at 915 merged in, `pnpm typecheck` passed whole, and so did `pnpm check` of `slice/action-keeping`, `edge/words`, `app/plane` and `tools/world-actions`.
- Main was merged in twice since, to 922 and then to 913, without a conflict. After the first, `pnpm check` of `app/plane` and `edge/words` passed; after the second, that of `edge/words`, the one package here that both sides had changed. `ci` runs the rest.
- The key lists agree with the canon.

## Contract changes, and who must act

- `slice/action-keeping` `kindNow` -> `slice/filings`: the venue of a text for an office is `kindForOffice`'s to give, and a kind whose venue the profile can't know goes to a venue all the same. That code is on `claude/six-filings`.
- `slice/action-keeping` `requestsSent` -> none: a duty that names no rule is started by any kind of records request, and a duty to decide an appeal by the appeal.
- `slice/action-keeping`, the rest (`ActionKeepingStart`, `EntryShown`, `ResponseShown`, `ActionDeed`, `ActionSays`, `kindForOffice`, `ruleForOffice`) -> none, each explained on [the unit's page](https://github.com/believeinoakland/civicsmith-next/blob/claude/w14-action-keeping/docs/engineering/slices/port/owed/w14-action-keeping.md).

## Technical decisions, as the text of a harvest map §6 item

**How a team's actions are held** (26 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words).

In `slice/action-keeping`. (1) How an action stands is one fold over what stands, in the order recorded. A sending recorded late leaves the action where the other order would have. (2) *Reading* of `yref5t` and `687gyk`: a body's duty to answer is started by the first thing sent under an action and by each whose stage is `request`, not by a reminder. *Tradeoff:* a second request that a member doesn't mark as one starts none. (3) Words that a change repeats stay the act's that wrote them first, so one expunging takes them everywhere. *Tradeoff:* the page names the earlier act beside them. (4) An expunging of a name, a request or an outcome removes the versions of the bundle that held those words, and no other. (5) An office's level is that of the profiles' entry it was made from, or whose body it is named by, never by a role's title alone. *Tradeoff:* a department that no profile names has none, though its city is known; the state's law is then offered and the city's said to be uncertain. (6) *Reading:* a petition is judged by the body whose records were asked for, not by the court. (7) *Reading:* a kind with no records law whose venue or date is for some bodies alone, as the Brown Act's, can't be told for an office of unknown level.

The rest is under "Decided" on the unit's page. Nothing to fold.

## Left open

- `slice/action` owes words for `why` of `no_reply_owed`, which nobody can meet before its operations exist.
- `slice/network` has no place for `actionsChangedAfter`.
- In `tools/world-actions`, `preparedOf` still stands in for `slice/case-preparation`, whose code came to main since, and it has no drafts; no test needs either.
- Another team's finding in a determination an action rests on is handled and has no test, since no world brings one in.

Known faults: none.

## Notices

Closed by this: `n5w9a03y0`, `nt86ycmd0`, `nt33ek19d`, `nvq01m806`.

Open on what this uses, and passed by, since the branch touches none of what they speak of (item 533):

- `app/plane`: `nskt0cra0`, `n05sr445d`, `neghax7v9`, `nyadcsz8p`: wiring for what is expunged or held from other packages; the last three wait for `slice/litigation-holds`.
- What a package keeps of an expunged document, each its own package's to mend: `nnkv475yw`, `npgyc4c6c`, `nr991nqsq`, `n9451g4j7`, `nm0cjpkhb`, `n0yvv2abf`, `nbpt7z43f`, `nyf25jxyw`, `n3j4w5ps3`, `n8zddmx2v`, `nh6ngtmtb`.
- What the assistant reads of a text kept inside the team, in packages that this leaves as they are: `nmsnp2n9k`, `nh2xfqeqs`, `ny5j1sk55`, `n4v6swqf7`, `nec5t75vb`, `ntcysax42`, `nbnvd8dr9`, `n07h8sw8j`.
- The changed requirement `vkn739` (addresses and phone numbers) on packages beneath: `n5bvm445r`, `nqtfgkrv0`, `np0cg8nfd`, `ndxj3sn5p`, `n9kde17j9`, `ny0rka9bc`, `nk7v8fv17`, `n990hegzh`, `nvvxm9m1n`, `n04n9c37c`, `nja4j5qwd`, `nrbc6ntyd`, `n63npa5s1`, `nb021mxsq`, `nwa6p886w`, `neh36vsrc`, `n4v1a2xx0`.
- The changed requirement `nh6ewp` (the published form of a finding) on the case packages and determinations: `nzpfy7hjd`, `n9xwqhfc7`, `n3fd68j9k`, `npry4jngr`, `njtd3tgv7`.
- `slice/determinations`: `nmv8bna9w`, `nn1h913mj`, `nn54fvwh1`, `npddn0jnw`: what it tells of its own changes.
- `slice/filings`: `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `n04wdshqh`, `nt6ptzn01`, `n0eydwcsg`, `ntgfk1rjj`: for its own code, on `claude/six-filings`.
- One of a kind, each in its own package: `n81025sf8` (whose body a profile's fact is for), `ntx0e1d8n` (the calendar takes an office's level from its title; this package doesn't), `nesz30c95`, `nxh1d8dm8`, `nkx9tt3h6`, `nnp66pceb`, `n5fpf425m`.

Questions for Bob: none.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq
