# Is OpenAI's support sufficient?

**Superseded on terms (22 December 2026):** what this page says of whether a provider's terms allow a use is replaced by [`../PROVIDERS.md`](../PROVIDERS.md). What it says of technique stands.

22 December 2026, for harvest map §6 item 335. Two reports hold the evidence: [what OpenAI and Cloudflare offer](i-openai/routes.md) and [how our contracts fit it](i-openai/contract-gaps.md). From documentation only: nothing was tried on a live account. OpenAI's policy pages were then read at their source the same day, and this page is corrected to them.

## The routes

| Route | Verdict |
|---|---|
| An API key held by Cloudflare's gateway | Works. The shortest way in |
| An organization's own account by a federated credential | Works, once an owner of the OpenAI organization sets it up. Beside the gateway, so without its logs, budgets or regional hosts |
| Sign in with ChatGPT, through the keyholder | Barred by its published terms (4 November 2026): "Any persistent storage of Authentication Tokens must be local and under the user's control, not in a remote or managed environment." Before Bob, on `mcrxm7` |
| Codex with a ChatGPT sign-in | Its page refuses it for commercial or hosted services. Before Bob, on `wrnn3d` |
| ChatGPT Pro and Business subscribers' monthly API credits | Those members can connect by API key. Not offered to Plus, Go or Enterprise |

## What blocks OpenAI

1. `slice/assistant`, `fleet/agent`, `found/ai-gate`, `fleet/ai-tester` and `dist/ai-list` are not written, and no key is set for signing the list of AIs (`AI_LIST_KEYS`).
2. All seven privacy checks are required by default and one left unanswered is not met (`x28xse`). For OpenAI's API six of the seven can be answered (below); whether people read what is sent, by default, is before Bob on `x28xse`.
3. ChatGPT subscriptions have no route its terms allow.

## What `slice/ai-accounts` must change

1. `ConnectWay` gains a provider's own program, the keyholder and a federated credential. A federated credential is a binding in the Worker's deployed configuration, one to an account, that calls `api.openai.com` directly.
2. No sign-in token passes through the main program (`mwzw51`, `wrnn3d`).
3. The opening statement of `pc2n6f` has a place: that it was sent, any reply, and an objection to show the owner.
4. Privacy answers belong to a model on a plan, since OpenAI's vary by plan and organization.
5. A moving model name is told by what the provider says of it, not by the lack of a date: OpenAI's models since GPT-5.6 have undated ids.
6. The ChatGPT-plan route takes no `max_output_tokens`, `safety_identifier`, `background`, file search or hosted MCP, so it needs an adapter of its own, and a step's token limit cannot hold there.
7. An empty credit is not retried every hour; an answer cut short has an ending of its own; past 272K input tokens the long price covers the whole request.

8. **The API comes first:** a key held by the gateway, then the federated credential. The Sign in with ChatGPT row stays, and can connect nobody, until Bob answers on `mcrxm7`; it is not the keyholder's first proven case.
9. **A pasted key goes from the browser to the keyholder's own route,** which puts it in Cloudflare's store, so the main program never carries it (`mwzw51`). *Limit:* the main program serves the page the key is typed into, so a changed page could read it. That is the same limit as whoever controls the team's Cloudflare account.
10. **No key ever leaves the team's account for anything of Civicsmith's makers:** OpenAI's agreement bars passing one to a third party.
11. **Each call carries an opaque id for the member** (`safety_identifier`), never a handle.

At the gateway, `byok_only` is on, or a missing key is billed to Cloudflare in silence, and content is left out of its logs, which keep prompts by default.

## The privacy checks, for the API

| Check | OpenAI's words | Met? |
|---|---|---|
| Trains on nothing sent | Not used to train its models by default. For "a limited subset of API customers" it "may use API content to train safety classifiers" | Yes, with that exception stated |
| Nobody there reads it by default | Access is limited to "authorized employees that require access for engineering support, investigating potential platform abuse, and legal compliance" and contractors "solely to review for abuse and misuse" ([enterprise privacy](https://openai.com/enterprise-privacy/)) | Before Bob |
| How long it is kept is stated | Abuse logs up to 30 days; `store: false` does not remove them. Zero retention needs a "qualifying use-case" and approval | Yes |
| Where it runs and under whose law | Its [list of sub-processors](https://openai.com/policies/sub-processor-list/) gives places; California law outside Europe ([services agreement](https://openai.com/policies/services-agreement/)) | Yes |
| Passed on to nobody unnamed | The same list names each, last updated 15 December 2026 | Yes |
| Keep-away and first-use notice hold | Civicsmith's own | Yes, when built |
| Developer is not a Chinese organization | | Yes |

## Its rules, against what Civicsmith is for

- **The API's agreement fits.** A team may make the application available to its end users, volunteers included. An API key may not pass to a third party, so a team's key never comes to Civicsmith's makers.
- **The consumer terms do not,** and Sign in with ChatGPT carries them: "You must not use any Output relating to a person for any purpose that could have a legal or material impact on that person". The API's agreement has no such clause.
- **The usage policies** name no exemption for journalism, research or civic work, and no bar on naming people or on public officials. They do bar "evaluation or classification of individuals based on their social behavior, personal traits, or biometric data (including social scoring, profiling, or inferring sensitive attributes)", identifying people in images, defamation, tailored legal advice, campaign messages at scale, and high-stakes acts in legal and government matters "without human review", submissions among them. Civicsmith's own rules already keep most of this: no scores of people, a member signs and sends, every sentence cited. "Lobbying" is not defined, so a letter urging a council's vote is a risk to watch.
- **An opaque id for each person** lets OpenAI limit one person, not the whole organization.

## ChatGPT subscribers' way in

Pro ($100, $200 or $500 a month, by plan) and Business ($20 or $100 a paid seat, up to $500) claim monthly API credits. They land in one API organization the subscriber owns, lapse each month and cannot be pooled. Plus and Go get none; Enterprise and Edu are not established. With credits they connect by API key.

## Models

As read on 22 December 2026: `gpt-6.2-sol` ($2 in, $10 out per million tokens) as the ordinary choice, `gpt-6.3-astra` ($8, $40) for hard work, `gpt-6-luna` ($0.10, $0.50) for volume. Each reads about 1.05 million tokens. The test gate decides which are offered (`nyh9e4`).

## What only a live trial can settle

Background runs and file upload through the gateway; the smallest permission a key needs; long runs on a federated credential; how exactly the models quote; and whether they refuse work that names public officials.
