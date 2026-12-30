# Is this account ready for Civicsmith?

For the first session on a new Claude account. It finds what is missing for Civicsmith development, and walks Bob through each change until nothing is. It develops nothing: Port's next session does that, afterwards, from [`NEXT-SESSION-PROMPT.md`](../NEXT-SESSION-PROMPT.md).

| File | What |
|---|---|
| [`check.sh`](check.sh) | the test: seconds long, changes nothing, prints no secret |
| [`allowed-hosts.txt`](allowed-hosts.txt) | the hosts that the environment's network allows, one a line |
| [`setup-script.sh`](setup-script.sh) | the environment's setup script, without Bob's private rules |

## How the session goes about it

1. Run `bash docs/harvest/setup/check.sh`. Then look at what the script can't see (below).
2. Tell Bob in a few lines what is right and what is missing. Say plainly which of it stops the work and which can wait (`LATER`).
3. Walk him through the changes **one at a time**, in the order A to G, but gather all that goes in the environment's settings (B to F) into one visit there. For each: what it is for, where he clicks, what he enters, how it will be seen to work. He edits no file and types no command. Wait for him to say that it is done.
4. Before giving clicks, read the current steps with the tool `read_documentation` (topics `github.access`, `environment.secrets`, `environment.network`, `environment.setup_script`): that shows him a button to the page too. The product changes; those pages govern over the clicks written here.
5. Test again what can be tested at once. GitHub's connection, a network secret and an allowed host work in the running session within a minute or so. **A variable, the setup script, and another environment reach only a new session:** when all of those are entered, tell him to start a new session in the environment `Civicsmith`, on this repository, with the same prompt.
6. It is done when the script says `READY` in a session of that environment and the list below is right too. Then say so in one line, and give him the three starting prompts, word for word from the end of `NEXT-SESSION-PROMPT.md`, Arch's first. Start no development. Where this session is Arch #35 itself, it goes on by its own prompt instead, and Bob then starts the other two.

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
| `CIVICSMITH_ADMIN_TOKEN` | a GitHub token with administration of this repository | optional: only to change the repository's settings and rulesets. Without it such a change waits for him |

**C and D. Network secrets.** Two, each with the header `Authorization` and the word `Bearer` before the value; and a third, only for AI runs, which waits until Bob allows one (harvest map §6 items 1135 and 1303):

| Host | Value |
|---|---|
| `civicsmith-canon.believeinoakland.workers.dev` | the canon's session token: the same as the secret `SESSION_TOKEN` of the Worker `civicsmith-canon` |
| `api.cloudflare.com` | an API token of that Cloudflare account that may read and edit Workers scripts, D1 and R2 storage |
| `gateway.ai.cloudflare.com`, **only for AI runs** | a token of that account that may only run its AI gateway; its header is `cf-aig-authorization`, with the word `Bearer` |

Neither can be read back from where it is kept, so he takes it from where he stored it.

- **If the canon's token is lost,** a new one has to be put in every place at once, or `ci` and the old account stop reaching the canon: the Worker's secret `SESSION_TOKEN` (Cloudflare dashboard, Workers, `civicsmith-canon`, Settings, Variables and Secrets), the network secret here, the network secret of any other account still in use, and the repository's Actions secret `CANON_TOKEN` (GitHub, the repository's Settings, Secrets and variables, Actions). His own key to the viewer, `BOB_TOKEN`, is another and stays.
- **If the Cloudflare token is lost,** he makes a second one (dashboard, My Profile, API Tokens); the first can stay.

**E. Network access.** Limited, with the package managers and the MCP servers allowed, and the allowed domains of [`allowed-hosts.txt`](allowed-hosts.txt), pasted whole. All but the canon's host can be entered later: workers read documentation, laws and official records there. `www.fec.gov` wasn't allowed on the account before; the headings of the federal bulk files wait for it.

**F. The setup script.** He pastes his own copy, which has his private rules in it: from the file he was given on the account before, or from the old environment's settings. If he has neither at hand, [`setup-script.sh`](setup-script.sh) does everything but the rules, and he adds them where it says. Without them the work can go on by `workflows/README.md`, but ask him for them.

**G. The machine.** Node, pnpm, `gh`, Python and the browser come with the container. If one is missing, say so and look at the setup script's own errors before asking anything of him.

## What the script can't see

The session looks at these with its own tools:

- **The environment,** with `get_environment`: it is named `Civicsmith` and isn't the Default; its allowed hosts are those of `allowed-hosts.txt` (compare the whole list, and name only what is lacking); the first two network secrets are listed; the repository stands among its repositories.
- **The session,** with `get_session` and no id: the model is Opus, its context 1,000,000 tokens (`max_tokens`), and compaction is at about 95% of it or later. The permission mode is Auto; if not, he picks it in the menu beside the prompt box, for this session and for the next.
- **The tools:** `Agent` and `Workflow` for the runs, `SendMessage`, and those of `claude-code-remote` (`create_session`, `send_message`, `get_session`). Name any that isn't there: without `Workflow` no unit can be run as the scripts have it.
- **The account:** nothing shows its weekly allowance. Ask him whether it is an Ultra account with its week still ahead.

What nobody has tried until the work begins: that the Cloudflare token may also *write* the record of passed tests. The first `pnpm check` of a changed package says "new passes kept for everyone" if it may.
