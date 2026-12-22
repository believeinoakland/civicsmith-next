# Is OpenAI's support sufficient?

22 December 2026, for harvest map §6 item 335. Two reports hold the evidence: [what OpenAI and Cloudflare offer](i-openai/routes.md) and [how our contracts fit it](i-openai/contract-gaps.md). From documentation only: nothing was tried on a live account. OpenAI's policy pages (`openai.com`, `help.openai.com`, `platform.openai.com`) were blocked when these were written and are being read now; what they change is added here.

## The routes

| Route | Verdict |
|---|---|
| An API key held by Cloudflare's gateway | Works. The shortest way in |
| An organization's own account by a federated credential | Works, once an owner of the OpenAI organization sets it up. Beside the gateway, so without its logs, budgets or regional hosts |
| Sign in with ChatGPT, through the keyholder | In doubt until its terms are read. It is reported to require tokens to be kept locally, not in a remote or managed environment |
| Codex with a ChatGPT sign-in | Its page refuses it for commercial or hosted services. Before Bob, on `wrnn3d` |
| ChatGPT Pro and Business subscribers' monthly API credits | Those members can connect by API key. Not offered to Plus, Go or Enterprise |

## What blocks OpenAI

1. `slice/assistant`, `fleet/agent`, `found/ai-gate`, `fleet/ai-tester` and `dist/ai-list` are not written, and no key is set for signing the list of AIs (`AI_LIST_KEYS`).
2. All seven privacy checks are required by default and one left unanswered is not met (`x28xse`). For OpenAI's API, training, retention and origin are answered. Whether people read its abuse logs, where it runs and under whose law, and whom it passes material to are not yet.
3. ChatGPT subscriptions have no route that is settled.

## What `slice/ai-accounts` must change

1. `ConnectWay` gains a provider's own program, the keyholder and a federated credential. A federated credential is a binding in the Worker's deployed configuration, one to an account, that calls `api.openai.com` directly.
2. No sign-in token passes through the main program (`mwzw51`, `wrnn3d`).
3. The opening statement of `pc2n6f` has a place: that it was sent, any reply, and an objection to show the owner.
4. Privacy answers belong to a model on a plan, since OpenAI's vary by plan and organization.
5. A moving model name is told by what the provider says of it, not by the lack of a date: OpenAI's models since GPT-5.6 have undated ids.
6. The ChatGPT-plan route takes no `max_output_tokens`, `safety_identifier`, `background`, file search or hosted MCP, so it needs an adapter of its own, and a step's token limit cannot hold there.
7. An empty credit is not retried every hour; an answer cut short has an ending of its own; past 272K input tokens the long price covers the whole request.

At the gateway, `byok_only` is on, or a missing key is billed to Cloudflare in silence, and content is left out of its logs, which keep prompts by default.

## Models

As read on 22 December 2026: `gpt-6.2-sol` ($2 in, $10 out per million tokens) as the ordinary choice, `gpt-6.3-astra` ($8, $40) for hard work, `gpt-6-luna` ($0.10, $0.50) for volume. Each reads about 1.05 million tokens. The test gate decides which are offered (`nyh9e4`).

## What only a live trial can settle

Background runs and file upload through the gateway; the smallest permission a key needs; long runs on a federated credential; how exactly the models quote; and whether they refuse work that names public officials.
