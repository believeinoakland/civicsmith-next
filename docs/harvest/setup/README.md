# Is this account ready for Civicsmith?

For the first session on a new Claude account. It finds what is missing for Civicsmith development, and walks Bob through each change until nothing is. It develops nothing: Port's next session does that, afterwards, from [`NEXT-SESSION-PROMPT.md`](../NEXT-SESSION-PROMPT.md).

| File | What |
|---|---|
| [`check.sh`](check.sh) | the test: seconds long, changes nothing, prints no secret |
| [`allowed-hosts.txt`](allowed-hosts.txt) | the hosts that the environment's network allows, one a line |
| [`setup-script.sh`](setup-script.sh) | the environment's setup script, without Bob's private rules |

## The prompt for it

Bob starts a session on this repository, in any environment, with this prompt; and once more, word for word, in the environment `Civicsmith` when the first one says so. It may be run again at any time: what is right already is left alone.

```
Get this Claude account ready for Civicsmith development, and develop nothing. Work in believeinoakland/civicsmith-next.

Bring the checkout to origin/main, read docs/harvest/setup/README.md whole, and run `bash docs/harvest/setup/check.sh`. Then do what is under "How the session goes about it": mend with your own tools whatever you can, so that Bob, the owner, who sends you this, only approves it or enters a secret in the form you open; walk him through the rest with exact clicks, one thing at a time; and check again after each change that this session can see. He edits no file and types no command. Never ask for a secret in chat, and never print one.

End with a table of what is right, what is missing and what can wait. Then tell him one of two things: to start a new session in the environment Civicsmith with this same prompt, or that this account is READY.
```

## How the session goes about it

1. Run `bash docs/harvest/setup/check.sh`, and look at what the script can't see (below). Tell Bob in a few lines what is right and what is missing, and which of it stops the work. `LATER` stops nothing.
2. **GitHub first** (A): without it nothing else can be tried. He connects it himself.
3. **The environment, with `create_environment`,** if `get_environment` shows neither this session in one named `Civicsmith` nor one by that name. One call holds: the name `Civicsmith`; `scope` personal; `repositories` this one; `switch_session` "network_only"; `allow_package_managers` and `allow_mcp_servers` true; the variables of B but the last; as hosts those marked "first" under E; and [`setup-script.sh`](setup-script.sh) whole, as it stands, as its setup script. He sees all of it and approves. Ask him for the Cloudflare account's id beforehand: it is no secret, but this repository is public and doesn't hold it. Where the environment is there and lacks something, `update_environment` from a session in it adds that alone.
4. **The network secrets, with `request_credential`,** one after the other (C and D): it opens a form in which he pastes the value, and saves it on the environment that the session is in. So only once this session is in `Civicsmith`; if it couldn't be moved there, that waits for the new session. Try the canon and Cloudflare again after each, within a minute or so.
5. **What no tool here can do** he enters in the environment's settings: `CIVICSMITH_ADMIN_TOKEN`, a secret that has to be a variable, and his private rules in the setup script, if he wants them there and not in the account's memory. Both can wait.
6. Where a tool is missing or refused, fall back on clicks: read the current steps with `read_documentation` (topics `github.access`, `environment.secrets`, `environment.network`, `environment.setup_script`), which shows him a button to the page too. Those pages govern over the clicks written here.
7. **A variable and the setup script reach only a new session.** When all is entered, tell him to start one in the environment `Civicsmith`, on this repository, with the same prompt.
8. It is done when the script says `READY` in a session of that environment and the list below is right too. Then say so in one line, and tell him that Arch's prompt comes next: he has it from the chat of the last Arch session, and without his private rules it is prompt 1 at the end of [`NEXT-SESSION-PROMPT.md`](../NEXT-SESSION-PROMPT.md). Start no development.

**Never** ask for a secret's value in chat, print one, or write one to a file. He enters each himself, in the settings. Bob's saved rules are private: they are never copied into this repository, which is public.

## The fixes, by the script's letter

**A. GitHub.** At https://claude.ai/connect-github he connects the GitHub account that may push to `believeinoakland/civicsmith-next`, and installs the Claude GitHub App on that repository, or sees that it is there. `neobobkrause/civicsmith-copy` is public and only read, so it needs nothing. If `gh` answers and `git` doesn't, or the other way round, he connects again.

**The environment.** One of its own, named `Civicsmith`, personal, for this repository, made from the menu of cloud environments. The Default won't do: every other project would share its secrets. Then, in its settings:

**B. Variables.**

| Name | Value | For |
|---|---|---|
| `CANON_URL` | `https://civicsmith-canon.believeinoakland.workers.dev` | where the canon is |
| `CANON_TOKEN` | `proxy` | this very word: a placeholder, which the network secret replaces |
| `NODE_USE_ENV_PROXY` | `1` | without it Node goes past the session's proxy, and the canon isn't reached |
| `CLOUDFLARE_ACCOUNT_ID` | the id of the Cloudflare account of harvest map §6 item 97 | the record of passed tests. He finds it in that account's dashboard, or in the old environment's variables |
| `FIRST_TESTS_GATEWAY` | `default` | the name of the AI gateway, which `canon ai-tests ready` asks for. It allows no AI run by itself |
| `CIVICSMITH_ADMIN_TOKEN` | a GitHub token with administration of this repository | optional: only to change the repository's settings and rulesets. Without it such a change waits for him |

**C and D. Network secrets.** Two, each with the header `Authorization` and the word `Bearer` before the value; and a third, with another header and only for AI runs, which waits until Bob allows one (harvest map §6 items 1135 and 1303):

| Host | Value |
|---|---|
| `civicsmith-canon.believeinoakland.workers.dev` | the canon's session token: the same as the secret `SESSION_TOKEN` of the Worker `civicsmith-canon` |
| `api.cloudflare.com` | an API token of that Cloudflare account that may read and edit Workers scripts, D1 and R2 storage |
| `gateway.ai.cloudflare.com`, **only for AI runs** | a token of that account that may only run its AI gateway; its header is `cf-aig-authorization`, not `Authorization`, with the word `Bearer`: on this host `Authorization` is the AI provider's own |

Neither can be read back from where it is kept, so he takes it from where he stored it.

- **If the canon's token is lost,** a new one has to be put in every place at once, or `ci` and the old account stop reaching the canon: the Worker's secret `SESSION_TOKEN` (Cloudflare dashboard, Workers, `civicsmith-canon`, Settings, Variables and Secrets), the network secret here, the network secret of any other account still in use, and the repository's Actions secret `CANON_TOKEN` (GitHub, the repository's Settings, Secrets and variables, Actions). His own key to the viewer, `BOB_TOKEN`, is another and stays.
- **If the Cloudflare token is lost,** he makes a second one (dashboard, My Profile, API Tokens); the first can stay.

**E. Network access.** Limited, with the package managers and the MCP servers allowed. **First,** with the environment: `civicsmith-canon.believeinoakland.workers.dev`, `api.cloudflare.com`, `developers.cloudflare.com`, `leginfo.legislature.ca.gov`, `oaklandca.gov`, `www.oaklandca.gov`, `data.oaklandca.gov`, `oakland.legistar.com`, `webapi.legistar.com`, `alamedacountyca.gov`, `www.alamedacountyca.gov`, `acgov.org`, `www.acgov.org`, `gsa.acgov.org`, `bos.acgov.org`, `agendadocsearch.acgov.org`, `www.fec.gov`, `www.calhr.ca.gov`, `grandjury.acgov.org`. That is enough to begin: the account before worked with fewer. The whole list, [`allowed-hosts.txt`](allowed-hosts.txt), is what research on AI providers and laws once read; he pastes it into the settings, or a session adds a host when a job needs it.

**F. The setup script.** [`setup-script.sh`](setup-script.sh), whole; `create_environment` sets it. Bob's saved rules are private and aren't in it: he adds them where it says, if he has his own copy, or a session saves them to this account's memory when he gives them in chat. Without them the work can go on by `workflows/README.md`, but ask him for them.

**G. The machine.** Node, pnpm, `gh`, Python and the browser come with the container. If one is missing, say so and look at the setup script's own errors before asking anything of him.

## What the script can't see

The session looks at these with its own tools:

- **The environment,** with `get_environment`: it is named `Civicsmith` and isn't the Default; its allowed hosts are those under E, "First" (name only what is lacking); the first two network secrets are listed; the repository stands among its repositories.
- **The session,** with `get_session` and no id: the model is Opus, its context 1,000,000 tokens (`max_tokens`), and compaction is at about 95% of it or later. The permission mode is Auto; if not, he picks it in the menu beside the prompt box, for this session and for the next.
- **The tools:** `Agent` and `Workflow` for the runs, `SendMessage`, and those of `claude-code-remote` (`create_session`, `send_message`, `get_session`). Name any that isn't there: without `Workflow` no unit can be run as the scripts have it.
- **The account:** nothing shows its weekly allowance. Ask him whether it is an Ultra account with its week still ahead.

What nobody has tried until the work begins: that the Cloudflare token may also *write* the record of passed tests. The first `pnpm check` of a changed package says "new passes kept for everyone" if it may.
