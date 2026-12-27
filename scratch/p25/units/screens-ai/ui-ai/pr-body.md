Seven screens of `ui/ai`, a new package (canon `fwe55q`), joined in `ui/interface`. The screens go on in the order of `docs/engineering/slices/port/e-ui-port.md` (harvest map §6 item 493). What is owed: `docs/engineering/slices/port/owed/ui-ai.md`. Where a screen differs from its drawing, and why: `docs/engineering/slices/port/ui-drawings.md`.

## What is on each screen, and what it lacks

- **AI providers** (`/app/ai-providers`, `a77h97`): what waits; the team's accounts in the order they are used, with all that is set on each; every AI by provider and plan, with the provider's own words where they leave a doubt; limits and use; checks; which AIs members may use; keeping material away; the search engine; every change. A member reads what is theirs to read, with no act. *Lacks:* a bar over all accounts, since no op answers a total.
- **AI for this project** (`/app/project-ai/<project>`, `s8y8kv`): which AIs its work uses, its limits, the accounts that pay in order, those that may be added, its checks, and its own "no AI". Project leads there.
- **Connect an AI** (`/app/connect-ai/<plan or account>/<whose>`, `7gsw18`): who receives what is sent, terms and doubtful words, signing up, each way of giving a key or signing in, the warning to accept, and switching on. *Lacks:* the test of a connection, which waits for `ui-ai-panel`.
- **The way back** (`/app/ai-connected`): finishes, by a press, what the keyholder sent the browser back with, or says why nothing came of it.
- **Your AI** (`/app/your-ai`, `62q7rj`): what serves the member and in what order, their own accounts, lending one, checks, suggestions, search, use, and which providers they were told of.
- **Test an AI that isn't listed** (`/app/test-ai`, `jg6v82`): stating it, the step at Cloudflare where it is needed, the estimate, the key, the test as it runs, its result, and exactly what would be sent.
- **Results other teams sent** (`/app/ai-results`, `npzxaq`): each part and grade as the results give it.

All lack "Help me write this" and handing the assistant a reading (`slice/assistant`) and "Show me how" (`ui/wizards`). The queue has no items on AI, since `slice/ai-use` raises none (`nw7g5vgd9`).

Changed beside it: Setup, Settings and Project lead to these screens; Settings says where the assistant isn't connected; `ui/shell` hands a key by a form straight to the keyholder, opens a provider's page beside ours, and lets one screen take what the address brought.

## Mended in other packages while landing

- **`app/plane`** (`n7wwzdh0k`): the page's policy forbade every form, so no browser could send a key. A form may now go to the keyholder's address, and to this one, since the keyholder sends the browser back here. It may go nowhere where the installation names no keyholder, or names it by anything but one host's plain address: a `*` or a `;` in it is refused. `KEYHOLDER_ADDRESS` is the setting, and `dist/bundler` binds it from the `keyholder_address` it already asks for.
- **`ui/projects`** (`nw408vgaf`): agreeing to a new owner and voting to remove one now ask for their reason on the dashboard.

## How it was checked

- A blind check compared the screens with the canon and the contracts: 27 findings, all real, all mended here or, for A1, A3 and V6, by pull request 977 and its use here.
- A second reader read the two commits made while landing (dadd19e3d, 6551d53fb: the two mends above, and the use of `doubtful`, `canAdd` and `ownForms`), the merge's conflicts among them. One fault, mended in the last commit: an address with a wildcard, or with another rule in it, passed into the page's policy.
- **Nobody but its writer has checked** that last commit, nor the mends of the blind check's findings (3e57094e3).
- `pnpm check` passed for `ui/ai`, `ui/projects`, `ui/entry`, `ui/document`, `edge/words`, `app/plane` and `dist/bundler`, with `main` as of pull request 977, and for `app/plane` again after the last commit, with `main` as of pull request 979. `ui/settings`, `ui/shell` and `ui/interface` are left to `ci`. Biome is clean, and the key lists are current.
- Drawn on made-up answers. Two tests of an AI, with one of them removed, were drawn again after the mends.
- **Not checked:** the screens against a running program; a key sent by a real browser to a real keyholder; what was added while landing, as drawn; V3 (a field keeps its words when its recorded value changes), which the tests can't type into.

## Contract changes, and who must act

- `ui/ai` *: new. Nobody.
- `ui/shell` `handOver`, `HandedOver`, `linkBeside`: new; `Screen.takesBrought` may be left out. Nobody.
- `ui/settings` `settings`: its comment. Nobody.
- `app/plane` `Installed`: `KEYHOLDER_ADDRESS` is new and may be left out. Nobody: `dist/bundler` binds it here.

`canon merged --dry-run` would raise no notice.

## Decisions, for harvest map §6

The number is to come from the discussion session.

> **The screens of AI** (27 December 2026, technical, decided by the sessions that built them, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words).
>
> (1) No bar adds up all accounts, and use is drawn by money only where every call stated it in one currency, else by calls, as its label says. *Tradeoff:* the drawing's one figure is missing. (2) What the keyholder sends back is finished by one press, so that a link somebody else wrote does nothing by being opened. *Tradeoff:* a press more, and it is lost if the page is loaded anew first. (3) AI providers shows the team's matters alone; a member's stand on Your AI. *Tradeoff:* one more step for an administrator. (4) *Reading* of `7gsw18`: a sign-in is finished by whoever began it, a key in the gateway's store by anybody who sets that account. (5) An AI's test isn't run without prices, and its spending limit begins blank. *Tradeoff:* a team that doesn't know the prices can't test. (6) Sealed results are shown whole, as data, before sending is offered. *Tradeoff:* long to read. (7) A page may send a form to the keyholder and to this address, and nowhere else. *Tradeoff:* an installation that names the keyholder and not its address can take no key.
>
> Nothing to fold.

Smaller ones: an account's settings and limits fold beneath it, so limits show twice; each check is required by a press of its own; eight lines of use at first; days follow the team's zone, else UTC, so a team whose zone comes from its profiles alone may see its last bar begin late; changes say what was changed and not to what; a receipt doesn't tell an account from a search engine's key, so an administrator chooses; a member is offered no federated account; on the way back each project the reader owns is looked at, and Settings asks each joined project's AI where nothing else pays; an account never switched on can't be placed in the order on Your AI; without tiers for long requests an estimate may come out high; another team's grade stands as its text; a test's key form is lost if the page is left, and the screen says to begin again; an own AI's open folds close once it is saved; `kernel/grammar` is imported for `JsonValue`.

## Notices

**Closes** `n7wwzdh0k`, `nw408vgaf`, `njc24xxxz`, `nrrcw12ds` and `nv1tnctq7`; and `nzmc2brt0`, which asks nothing of the code here: which key goes along is for whatever takes the copy (`n0djzesdy`), and what Settings says of the two kinds stays true.

**Left open on a package changed here:** `ns4q2n2nb` (`app/plane` gives the assistant the accounts that explore): `app/plane` starts no assistant yet; the branch that starts it does this.

**Left open too:** `nzjcd9bs3` (`app/plane`, on the published form of a finding against an office: cited by one of its tests alone, on a finding that names no duty, which the change leaves as it was) and `n3127b7gv` (`app/plane`, the call of `registerSentLetters`, which waits for others by its own words).

**Left open on packages this only uses,** none touched by these screens:

- what waits for an account's owners isn't in the queue: `nw7g5vgd9`. AI providers and Your AI show it by `aiAttention`.
- the feed: `nsrcm8z9f`, `nvz918v73`, `nbh710tqp`.
- a changed rule on telephone numbers (`vkn739`): `n990hegzh`, `n4v1a2xx0`, `nvvxm9m1n`, `n04n9c37c`, `nja4j5qwd`, `nqtfgkrv0`, `nrbc6ntyd`, `n63npa5s1`, `nb021mxsq`; on a team's copy (`5871np`): `nfrv3a7h8`, `nf8wpzdf7`, `ndtz921bd`, `n0djzesdy`, `nz0rwrx20`. No screen of AI shows a source's numbers or takes a copy.
- removing words, reading files and gathering: `nk34awmqs`, `n90cjhnrm`, `nesz30c95`, `nedtcxjvg`, `ns3nzkw7x`, `nd40xjwgh`, `ny08gx8nx`, `nzqt6b68z`, `nzxggwxxq`, `nak4cnqct`, `nq7gh8sab`, `n58czv8kk`, `nqh5zx0ct`, `n7rk0wb7r`, `npcgem4bx`, `nv1vmzgtd`, `n33c4cax9`, `n3svbmjgc`.
- actions, cases, filings, dockets and the rest: `nd7x99v6j`, `n4fh9ga3g`, `nnp66pceb`, `nrqgnx3d7`, `n8rfyvhqh`, `n9xwqhfc7`, `nteejx6fw`, `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `n04wdshqh`, `nt6ptzn01`, `n0eydwcsg`, `ntgfk1rjj`, `nawfrsjzb`, `nm9665gwp`, `naym66txk`, `n36ptdmte`.
- a note where a passage was removed from a letter: `n0ts8gnyx`, `nkp2v3dyf`, `n24anftec`, `nbc3z53wx`, `ndgxpr5m5`, `nzq4ww22d`, `nf2njmtee`, `nhr2e48cy`, `na68fatab`, `nsq4z07h9`, `ngfy4f4jk`, `n4798yckh`, `nsxj7vxta`, `n2vvk3m87`.
- whom a policy binds and how a finding is published: `n72a0thfv`, `n825wgym1`, `nfdyt29y7`, `n0qebwezn`, `n9z6dt3m0`, `neb1839tv`, `nsapf3b8r`, `nnap2xyfq`, `naa488ms6`, `nv691neya`, `nnkpxzfxq`, `nb76wtw12`, `n8razm03h`, `n0e7z2ttr`.
- what other screens lack: `nb711pwe9`, `n24xd5k4h`, `njmnczmqp`, `nq2tprmth`.

**Raised:** a flaw on `ui/subjects` (`moneyTrail`), the like of `nw408vgaf`: saying whether figures are one payment sends no reason. It is mended there, since that package has notices of its own open.

No question was raised for Bob. No fault is known in what this changes.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhceeJEABVR49faWuQ39m
