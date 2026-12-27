The assistant had a contract and no code. This is its code, and the main program with the assistant in it. It rests on `slice/plan-replies`.

## What it does

- **A run, from asking to end.** A member is shown what a run would do, on whose account and at what cost, and starts it. It is driven step by step by the worker, under its own credential, within its bounds. It waits where a member, a sign-in, a payer or a provider is needed, goes on after a stop from what is written, and ends once.
- **What it says.** An answer is shown only after the system's check. An offer names an act that only a member makes, an address the AI made up is suggested and never visited, and a sentence that says something was done is withheld (`rf0e22`, `fz5105`).
- **What it proposes** goes out one by one, each text checked, and is held by its owner until a member acts. After a stop each is looked for before it is sent again, and one that can't be told to be this run's is said to be not known.
- **What is held of its words** goes once the member's device has them, or a day after, unless a litigation hold covers them. Expunging a run or a document takes the words out of later runs too, and leaves no plain digest (item 925).
- **With nobody there:** a standing question is read as news comes, within the days a member allowed; finds are kept apart from the record; an AI is asked for a translation, a page's transcription and the test of a connection.
- **`app/plane`** starts it, gives it 143 tools (127 at most in one part), and has the entrypoint `AssistantDesk` for the worker. A page may now send a form to the keyholder, so that a member can give it a key.

## How it was checked

- The tests of `slice/assistant`, `slice/ai-use`, `fleet/agent`, `slice/run-kinds`, `app/plane` and `edge/words`, and their type-checks, passed.
- **The real desk was tried against the real accounts**, with stand-ins for the AI (`tools/ai-first-tests`, branch `claude/ai-first-tests`), which no package's tests do. That found four flaws that would have kept every run from asking an AI, or left a limit unmet; each is mended here with a test: an account was told of no call; the run's own gate refused what an account is chosen by; trouble behind a connection's first statement ended a run as `unreadable`; and trouble was lost where the telling of a call failed once.
- Two blind verifiers read the unit against its contract; what they found is mended, but for one finding, which was no fault of this package. The mends were read by the lander, who mended one thing more: of two runs cut off as they proposed a reading by the same op, neither now says that it made the one found.
- *Not tested:* a whole run through the main program with the real tools. It needs an AI of a signed list with a connected account, which no case of the program has.

## Contract changes, and who must act

Nobody must act.

- `slice/assistant`: `AssistantStart` gains `concerns`, `explorers` and `mayHandOver`; `RunConditions.question` is a keyed digest; `draftMade`'s `words` may be `null`; `testConnection` may refuse `seal_key_missing` and `secret_unreadable`; four rows or rules in the tables of runs; the comments of `startRun`, `expungeFromAssistant` and `RunMade`. No contract imports it.
- `slice/ai-use`: `UseAsked` and `chooseToExplore` gain `reads`, and `ChooseDetail` `leaves`: an account whose limit leaves too little for the step's next call is at its limit, and the next account serves.
- `fleet/agent`: the comment of `CallTold`: a call that its provider refused by its status took nothing but what is stated.
- `slice/assistant` `assistantGate`: it admits what an account is chosen by, in every run that hasn't ended.
- `slice/ai-use`: `AccountsForWork` gains `fits`, by which a call takes no more than what is left of its step's room, in money too; before, a step could spend all its tokens with a cent left of a limit. `slice/assistant` alone uses it.
- `slice/ai-use`: a step's hold lapses half an hour after the last call it was allowed, so the room of a call under way is not given to others.
- `slice/run-kinds`: `made` is given what was sent, `open.args` the run, and `same` `isOurs`; `ProposedAs` gains `within`. Its only users are the two packages here.
- `app/plane`: `Installed` gains `AGENT` and `KEYHOLDER_ADDRESS`, both of which may be left out; `MainProgram` gains `AssistantDesk`, which `e2e/journeys` exports here.

## Decisions, as the text of a harvest map §6 item

> **The assistant's runs, and what they may say, propose and keep** (27 December 2026, technical, decided by the sessions that built it, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words).
>
> (1) What a run spent stands in a ledger that travels with it; its calls and uses don't. (2) Past a bound the AI writes from what it has; that is checked and shown, and nothing is proposed. *Tradeoff:* a run that only proposes loses its last pass. (3) A step holds the room of all the run may still take. *Tradeoff:* near an account's limit another run may wait a minute. (4) An account picked while another is down is agreed to by itself only where its owner was before. (5) *Reading* of `86ma6q`: every text proposed is checked, single words too, but for what one word can't be judged by. (6) A proposal is this run's where its owner says so. Where its owner doesn't, and another run's isn't settled, it is told as not known. *Tradeoff:* one that was taken in may be told so. (7) *Reading* of `qx9bnd`: what must be recognized is keyed by a secret of the team's copy. (8) Expunging removes a run's words from every run they were given back in, each by the hold on that run's project. (9) *Reading* of item 397: a search in words is no look for the log. *Tradeoff:* after one alone the assistant may not say that something is missing. (10) A part has 128 tools at most, the fewest that a provider's page read on 27 December states.
>
> Nothing to fold. The rest: `owed/six-assistant.md`.

No question was raised for Bob.

## Left open

No known fault. What others owe, each with its notice:

- Item 959, what an investigation says of accepted standards (`4fw5gj`): unit 12 of `owed/held-to.md`, which follows this pull request (`n5wy82mdp`).
- Which accounts explore a question is given now (`explorersOf` in `app/plane`), and no test shows it. Exploring stands behind its bar (`gws219`).
- The assistant is given no tool that proposes a recipe, a column type, a table's structure or an explanation of lint, since `substrate/analysis` tells it of none it holds (`n58czv8kk`).
- After a stop a reading may be told as not known where its owner could say (`n90cjhnrm`, `intake/interpretation`).
- The share of proposals that were cited reads as not known until their owners give a reader.
- `dist` binds the worker and states `KEYHOLDER_ADDRESS`; `ui/ai` draws the panel.

## Notices

**Closes** `nny38n1pz`, `nzmj9vjs0`, `ntgwkbxrk`, `nkvnce66w`, `n6pdrxsvh`, `nc8yv90eh`, `ndqvncn7g`, `n62nveayj`, `nxt23dkpr`, `ntjhppxat`, `n6ymnv4nf`, `nrrhvfa0r`, `n2e3yhpgx`, `n1yk3gms9`, `nphkvc1fr` (`slice/assistant`), `n7wwzdh0k` (`app/plane`); and, of pull request 977, `n1vd9gvfh` (`slice/assistant`) and `ns4q2n2nb` (`app/plane`).

**Landed past,** each on a flaw or a changed requirement that this doesn't touch and that can't be met at once here:

- Raised by this unit, for others (above): `n58czv8kk`, `n90cjhnrm`.
- Item 959, on `slice/assistant` itself: `n5wy82mdp`, whose code is unit 12's of `owed/held-to.md`, after this lands.
- `slice/restore`: `nz0rwrx20`, on the key by which marks are read; this only adds to its list of what is kept.
- What a screen can't ask or be told: `naym66txk`, `n8rfyvhqh`, `nrqgnx3d7`, `nw7g5vgd9`, `nsrcm8z9f`, `nm9665gwp`.
- Telephone numbers and home addresses (`vkn739`), in packages that read, hold or show documents: `n04n9c37c`, `nja4j5qwd`, `n63npa5s1`, `nb021mxsq`, `n990hegzh`, `nk34awmqs`, `n4v1a2xx0`, `nqtfgkrv0`, `nvvxm9m1n`, `nrbc6ntyd`, `nq7gh8sab`, `nv1vmzgtd`.
- What a team's copy holds and who signs it (`5871np`): `nf8wpzdf7`, `nfrv3a7h8`, `ndtz921bd`, `n0djzesdy`.
- What stays, or is told, once something is expunged or gave way to a copy: `nesz30c95`, `nzqt6b68z`, `nzxggwxxq`, `nd40xjwgh`, `npcgem4bx`, `nedtcxjvg`, `n4fh9ga3g`, `nak4cnqct`, `n3svbmjgc`.
- Copies of a kept text, and what the readers of files don't tell: `nqh5zx0ct`, `n7rk0wb7r`, `ns3nzkw7x`.
- One matter each, elsewhere: `nnp66pceb`, `nteejx6fw`, `n9xwqhfc7`, `nawfrsjzb`, `n36ptdmte`.
- Seen on 27 December, 01:50 UTC, on packages beneath: `n33c4cax9`, `nbh710tqp`, `nd7x99v6j`, `nvz918v73`, `ny08gx8nx`.
<!-- LANDER: slice/plans (nemag8xpe n4tscx3jk np8r8egk5 nxm14zc0f n2t9pdhcp ntyfccyqs n81m164bb nvj42kkrp) and slice/filings (nycr84pmv nn26qb5gn nd769mwqm n4n4mt5xs nb42zqkk4 nhhkz177h n04wdshqh nt6ptzn01 n0eydwcsg ntgfk1rjj) are closed by the pull requests this waits for; list any still open. Run notices --below again and correct both lists. Delete this comment. -->

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhceeJEABVR49faWuQ39m
